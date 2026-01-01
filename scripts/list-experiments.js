#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const configPath = path.join(__dirname, '..', 'experiments', 'experiment.config.json');

try {
  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

  console.log('\n📊 Available Experiments\n');
  console.log('=' .repeat(50));

  for (const [id, experiment] of Object.entries(config.experiments)) {
    const isDefault = id === config.defaultExperiment;
    const statusEmoji = experiment.status === 'active' ? '🟢' : '🔴';

    console.log(`\n${statusEmoji} ${experiment.name}${isDefault ? ' (default)' : ''}`);
    console.log(`   ID: ${id}`);
    console.log(`   Description: ${experiment.description}`);
    console.log(`   Path: experiments/${id}/`);
  }

  console.log('\n' + '=' .repeat(50));
  console.log(`\nTotal: ${Object.keys(config.experiments).length} experiments\n`);
} catch (error) {
  console.error('Error reading experiment config:', error.message);
  process.exit(1);
}
