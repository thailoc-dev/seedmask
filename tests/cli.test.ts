import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'
import pkg from '../package.json' with { type: 'json' }
import { ExitCode } from '../src/errors.ts'
import { type Io, run } from '../src/main.ts'

function capture(): Io & { out: string; err: string } {
  const io = {
    out: '',
    err: '',
    stdout: (text: string) => {
      io.out += text
    },
    stderr: (text: string) => {
      io.err += text
    },
  }
  return io
}

describe('cli', () => {
  it('prints help with no arguments', async () => {
    const io = capture()
    assert.equal(await run([], io), ExitCode.Ok)
    assert.match(io.out, /Usage:/)
    assert.equal(io.err, '')
  })

  for (const flag of ['--version', '-v', 'version']) {
    it(`prints the package version for ${flag}`, async () => {
      const io = capture()
      assert.equal(await run([flag], io), ExitCode.Ok)
      assert.equal(io.out, `${pkg.version}\n`)
    })
  }

  it('rejects unknown commands with a usage exit code', async () => {
    const io = capture()
    assert.equal(await run(['nope'], io), ExitCode.Usage)
    assert.match(io.err, /Unknown command "nope"/)
    assert.equal(io.out, '')
  })

  it('rejects unknown options with a usage exit code', async () => {
    const io = capture()
    assert.equal(await run(['--nope'], io), ExitCode.Usage)
    assert.match(io.err, /--nope/)
  })

  it('runs as a real process and sets the exit code', () => {
    const cli = fileURLToPath(new URL('../src/cli.ts', import.meta.url))
    const result = spawnSync(process.execPath, [cli, 'nope'], { encoding: 'utf8' })
    assert.equal(result.status, ExitCode.Usage)
    assert.match(result.stderr, /Unknown command/)
    assert.doesNotMatch(result.stderr, /ExperimentalWarning/)
  })

  it('stays loadable on old Node.js so it can print the version requirement', () => {
    // The entry point is the only file that old runtimes execute before the version check.
    const source = readFileSync(new URL('../src/cli.ts', import.meta.url), 'utf8')
    assert.match(source, /minimumMajor = 26/)
    assert.doesNotMatch(source, /^import /m, 'static imports would run before the check')
  })
})
