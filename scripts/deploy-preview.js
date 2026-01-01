#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

function run(cmd) {
  console.log(`$ ${cmd}`);
  return execSync(cmd, { encoding: 'utf8', stdio: 'inherit' });
}

function getBranchName() {
  return execSync('git rev-parse --abbrev-ref HEAD', { encoding: 'utf8' }).trim();
}

function sanitizeBranchName(branch) {
  return branch.replace(/\//g, '-').toLowerCase();
}

async function main() {
  const branch = getBranchName();
  const safeBranch = sanitizeBranchName(branch);

  console.log('\n🚀 Deploy Preview Script\n');
  console.log(`Branch: ${branch}`);
  console.log(`Safe branch name: ${safeBranch}`);
  console.log('');

  // Check for uncommitted changes
  try {
    const status = execSync('git status --porcelain', { encoding: 'utf8' });
    if (status.trim()) {
      console.log('⚠️  Warning: You have uncommitted changes.\n');
      console.log('Uncommitted files:');
      console.log(status);
    }
  } catch (e) {
    // Not a git repo or git not available
  }

  // Build the dist directory
  const distDir = path.join(__dirname, '..', 'dist', 'preview', safeBranch);
  const srcDir = path.join(__dirname, '..');

  console.log(`\n📦 Building preview in: ${distDir}\n`);

  // Create dist directory
  fs.mkdirSync(distDir, { recursive: true });

  // Copy files
  const filesToCopy = ['index.html', 'click-counter.js'];
  for (const file of filesToCopy) {
    const src = path.join(srcDir, file);
    const dest = path.join(distDir, file);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, dest);
      console.log(`  ✓ Copied ${file}`);
    }
  }

  // Copy experiments directory
  const experimentsDir = path.join(srcDir, 'experiments');
  if (fs.existsSync(experimentsDir)) {
    const destExperiments = path.join(distDir, 'experiments');
    fs.cpSync(experimentsDir, destExperiments, { recursive: true });
    console.log('  ✓ Copied experiments/');
  }

  console.log('\n✅ Preview build complete!\n');
  console.log('To test locally, run:');
  console.log(`  npx serve ${distDir}\n`);
  console.log('To deploy to GitHub Pages:');
  console.log('  git push origin ' + branch + '\n');
  console.log('The GitHub Action will automatically deploy the preview.\n');

  // Show expected preview URL
  try {
    const remoteUrl = execSync('git remote get-url origin', { encoding: 'utf8' }).trim();
    const match = remoteUrl.match(/github\.com[:/](.+?)\/(.+?)(?:\.git)?$/);
    if (match) {
      const [, owner, repo] = match;
      console.log('📍 Expected preview URL:');
      console.log(`   https://${owner}.github.io/${repo}/preview/${safeBranch}/preview-index.html\n`);
    }
  } catch (e) {
    // Not a GitHub remote
  }
}

main().catch(console.error);
