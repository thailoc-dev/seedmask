#!/usr/bin/env node
// Keep this file free of modern syntax and built-ins: it must run on old Node versions
// long enough to explain why seedmask will not. Everything else is loaded after the check.
const minimumMajor = 26
const currentMajor = Number(process.versions.node.split('.')[0])

if (currentMajor < minimumMajor) {
  process.stderr.write(
    `error: seedmask requires Node.js ${minimumMajor} or newer, but this is Node.js ${process.versions.node}.\n` +
      'Install the current LTS from https://nodejs.org and try again.\n',
  )
  process.exitCode = 1
} else {
  const { run } = await import('./main.ts')
  process.exitCode = await run(process.argv.slice(2))
}
