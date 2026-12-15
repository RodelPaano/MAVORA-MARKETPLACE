#!/usr/bin/env node
/**
 * Starts Expo with settings that fit a low-memory laptop.
 *
 * This machine has about 7 GB of RAM. The Node default heap plus one Metro
 * worker per CPU core (8 here) can exhaust memory and crash with
 * "FATAL ERROR: Committing semi space failed. Allocation failed".
 *
 * Override the values if needed:
 *   EXPO_HEAP_MB=2048 EXPO_MAX_WORKERS=4 npm start
 */

const { spawn } = require('node:child_process');

const heapMb = process.env.EXPO_HEAP_MB || '1024';
const workers = process.env.EXPO_MAX_WORKERS || '2';

const nodeOptions = `${process.env.NODE_OPTIONS || ''} --max-old-space-size=${heapMb}`.trim();
const args = ['expo', 'start', '--max-workers', workers, ...process.argv.slice(2)];

const child = spawn('npx', args, {
  stdio: 'inherit',
  shell: process.platform === 'win32',
  env: { ...process.env, NODE_OPTIONS: nodeOptions },
});

child.on('exit', (code) => process.exit(code === null ? 0 : code));
child.on('error', (error) => {
  console.error('Could not start Expo:', error.message);
  process.exit(1);
});
