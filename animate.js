import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Scene setup
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1a1a2e);
scene.fog = new THREE.Fog(0x1a1a2e, 10, 50);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 2, 5);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
document.getElementById('canvas-container').appendChild(renderer.domElement);

// Controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.target.set(0, 1, 0);
controls.update();

// Lighting
const ambientLight = new THREE.AmbientLight(0x8899bb, 0.8);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffeedd, 2);
dirLight.position.set(5, 8, 5);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(2048, 2048);
dirLight.shadow.camera.near = 0.5;
dirLight.shadow.camera.far = 30;
dirLight.shadow.camera.left = -5;
dirLight.shadow.camera.right = 5;
dirLight.shadow.camera.top = 5;
dirLight.shadow.camera.bottom = -5;
scene.add(dirLight);

const fillLight = new THREE.DirectionalLight(0x8899ff, 0.5);
fillLight.position.set(-3, 4, -3);
scene.add(fillLight);

const rimLight = new THREE.DirectionalLight(0xffffff, 0.3);
rimLight.position.set(0, 2, -5);
scene.add(rimLight);

// Ground plane
const groundGeometry = new THREE.CircleGeometry(15, 64);
const groundMaterial = new THREE.MeshStandardMaterial({
  color: 0x222244,
  roughness: 0.9,
  metalness: 0.1,
});
const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// Grid helper
const grid = new THREE.GridHelper(20, 20, 0x444466, 0x333355);
grid.position.y = 0.01;
scene.add(grid);

// Animation state
let mixer = null;
const actions = {};
let activeAction = null;
const clock = new THREE.Clock();

// Model URL — swap this for any other GLB model
const MODEL_URL = 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/Fox/glTF-Binary/Fox.glb';

// Load model
const loader = new GLTFLoader();
loader.load(
  MODEL_URL,
  (gltf) => {
    const model = gltf.scene;

    // Auto-scale and center the model
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    const scale = 2 / maxDim;
    model.scale.setScalar(scale);

    // Recompute after scaling
    box.setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    model.position.sub(center);
    model.position.y = -box.min.y * scale;

    // Enable shadows
    model.traverse((node) => {
      if (node.isMesh) {
        node.castShadow = true;
        node.receiveShadow = true;
      }
    });

    scene.add(model);

    // Set up animations
    if (gltf.animations.length > 0) {
      mixer = new THREE.AnimationMixer(model);

      gltf.animations.forEach((clip) => {
        const action = mixer.clipAction(clip);
        actions[clip.name] = action;
      });

      // Build animation buttons
      const controlsEl = document.getElementById('controls');
      const animNames = Object.keys(actions);

      animNames.forEach((name, index) => {
        const btn = document.createElement('button');
        btn.textContent = name;
        btn.addEventListener('click', () => playAnimation(name));
        controlsEl.appendChild(btn);
      });

      // Play first animation by default
      if (animNames.length > 0) {
        playAnimation(animNames[0]);
      }
    }

    // Update camera target
    const modelCenter = new THREE.Vector3();
    new THREE.Box3().setFromObject(model).getCenter(modelCenter);
    controls.target.copy(modelCenter);
    controls.update();

    document.getElementById('loading').style.display = 'none';
  },
  (progress) => {
    if (progress.total > 0) {
      const pct = Math.round((progress.loaded / progress.total) * 100);
      document.getElementById('loading').innerHTML =
        `<div class="spinner"></div>Loading model... ${pct}%`;
    }
  },
  (error) => {
    console.error('Error loading model:', error);
    document.getElementById('loading').textContent = 'Failed to load model.';
  }
);

function playAnimation(name) {
  const newAction = actions[name];
  if (!newAction || newAction === activeAction) return;

  if (activeAction) {
    activeAction.fadeOut(0.3);
  }

  newAction.reset().fadeIn(0.3).play();
  activeAction = newAction;

  // Update button states
  document.querySelectorAll('#controls button').forEach((btn) => {
    btn.classList.toggle('active', btn.textContent === name);
  });
}

// Animation loop
function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta();
  if (mixer) mixer.update(delta);
  controls.update();
  renderer.render(scene, camera);
}
animate();

// Resize handling
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
