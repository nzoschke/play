# Branch-based QA Deployment Guide

This project uses GitHub Actions to automatically deploy experiment previews from feature branches for QA review.

## How It Works

```
┌─────────────────────────────────────────────────────────────────┐
│                    Branch-based QA Deployment                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. Developer creates feature branch                             │
│                    │                                             │
│                    ▼                                             │
│  2. Push changes to branch                                       │
│                    │                                             │
│                    ▼                                             │
│  3. GitHub Actions automatically deploys                         │
│                    │                                             │
│                    ▼                                             │
│  4. QA accesses unique preview URL                               │
│     https://<owner>.github.io/<repo>/preview/<branch>/           │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Quick Start

### 1. Create a Feature Branch

```bash
git checkout -b feature/my-new-experiment
```

### 2. Make Your Changes

Add or modify experiments in the `experiments/` directory.

### 3. Push to GitHub

```bash
git push -u origin feature/my-new-experiment
```

### 4. Access the Preview

After the GitHub Action completes, your preview will be available at:

```
https://<owner>.github.io/<repo>/preview/feature-my-new-experiment/preview-index.html
```

Note: Branch names with `/` are converted to `-` in the URL.

## Experiments Structure

```
experiments/
├── experiment.config.json    # Experiment metadata
├── index.html                # Experiments gallery
├── baseline/                 # Control variant
│   ├── index.html
│   └── click-counter.js
├── variant-a/                # Test variant A
│   ├── index.html
│   └── click-counter.js
└── variant-b/                # Test variant B
    ├── index.html
    └── click-counter.js
```

## Adding a New Experiment

1. Create a new directory under `experiments/`:

```bash
mkdir experiments/variant-c
```

2. Add your experiment files:

```bash
cp experiments/baseline/* experiments/variant-c/
# Modify the files as needed
```

3. Update `experiments/experiment.config.json`:

```json
{
  "experiments": {
    "variant-c": {
      "name": "My New Variant",
      "description": "Description of what this variant tests",
      "status": "active"
    }
  }
}
```

4. Update `experiments/index.html` to include a card for your new experiment.

## Local Development

### List Available Experiments

```bash
npm run list:experiments
```

### Serve Locally

```bash
npm run serve:experiment
```

Then open http://localhost:3000 in your browser.

### Build Preview Locally

```bash
npm run deploy:preview
```

This creates a local build in `dist/preview/<branch-name>/`.

## GitHub Actions Workflows

### deploy-preview.yml

Triggered on:
- Push to any branch (except main/master)
- Pull request opened, synchronized, or reopened

Actions:
- Builds the preview
- Deploys to GitHub Pages under `/preview/<branch-name>/`
- Comments on PR with preview URLs (for PRs)

### cleanup-preview.yml

Triggered on:
- Pull request closed
- Branch deleted

Actions:
- Removes the preview directory from GitHub Pages

## Preview URLs

| Type | URL Pattern |
|------|-------------|
| Preview Index | `/preview/<branch>/preview-index.html` |
| Root App | `/preview/<branch>/index.html` |
| Experiments Gallery | `/preview/<branch>/experiments/index.html` |
| Specific Experiment | `/preview/<branch>/experiments/<variant>/index.html` |

## Troubleshooting

### Preview Not Appearing

1. Check the GitHub Actions tab for any failed runs
2. Ensure GitHub Pages is enabled in repository settings
3. Wait a few minutes for DNS propagation

### Old Preview Still Showing

GitHub Pages may cache content. Try:
- Hard refresh (Ctrl+Shift+R / Cmd+Shift+R)
- Append a query string: `?v=timestamp`

### Permission Errors

Ensure the repository has:
- GitHub Actions enabled
- GitHub Pages configured (Settings > Pages > Source: Deploy from a branch > gh-pages)
