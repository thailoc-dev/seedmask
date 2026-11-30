import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'
import { ExitCode } from '../src/errors.ts'
import { type Io, run } from '../src/main.ts'

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as {
  version: string
}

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

  it('runs as a real process and sets the exit code', () => {
    const cli = fileURLToPath(new URL('../src/cli.ts', import.meta.url))
    const result = spawnSync(process.execPath, [cli, 'nope'], { encoding: 'utf8' })
    assert.equal(result.status, ExitCode.Usage)
    assert.match(result.stderr, /Unknown command/)
  })
})
