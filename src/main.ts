import { parseArgs, styleText } from 'node:util'
import { ExitCode, SeedmaskError } from './errors.ts'
import { version } from './version.ts'

export interface Io {
  stdout: (text: string) => void
  stderr: (text: string) => void
}

const defaultIo: Io = {
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
}

export const helpText = `seedmask ${version}
Seed foreign-key-consistent test data and mask PII across databases.

Usage:
  seedmask <command> [options]

Commands:
  help              Show this help
  version           Print the version

Options:
  -h, --help        Show this help
  -v, --version     Print the version

Docs: https://github.com/thailoc-dev/seedmask#readme
`

const globalOptions = {
  help: { type: 'boolean', short: 'h' },
  version: { type: 'boolean', short: 'v' },
} as const

/** Runs the CLI and returns the process exit code. Never calls process.exit. */
export async function run(argv: readonly string[], io: Io = defaultIo): Promise<ExitCode> {
  try {
    const { values, positionals } = parseCli(argv)
    const [command] = positionals

    if (values.version || command === 'version') {
      io.stdout(`${version}\n`)
      return ExitCode.Ok
    }
    if (values.help || command === undefined || command === 'help') {
      io.stdout(helpText)
      return ExitCode.Ok
    }

    throw new SeedmaskError(
      `Unknown command "${command}". Run "seedmask --help" to see available commands.`,
      ExitCode.Usage,
    )
  } catch (error) {
    if (error instanceof SeedmaskError) {
      io.stderr(`${styleText('red', 'error:', { stream: process.stderr })} ${error.message}\n`)
      return error.exitCode
    }
    const detail = Error.isError(error) ? (error.stack ?? error.message) : String(error)
    io.stderr(
      `Unexpected error. This is a bug, please report it:\nhttps://github.com/thailoc-dev/seedmask/issues/new?template=bug_report.yml\n\n${detail}\n`,
    )
    return ExitCode.Failure
  }
}

function parseCli(argv: readonly string[]) {
  try {
    return parseArgs({ args: [...argv], options: globalOptions, allowPositionals: true })
  } catch (error) {
    // node:util parseArgs throws a TypeError with an ERR_PARSE_ARGS_* code on bad input.
    // Its messages are long; keep only the offending option.
    const raw = Error.isError(error) ? error.message : String(error)
    const option = /'([^']+)'/.exec(raw)?.[1]
    const message =
      option !== undefined && raw.startsWith('Unknown option')
        ? `Unknown option "${option}"`
        : raw.replace(/\.$/, '')
    throw new SeedmaskError(`${message}. Run "seedmask --help" for usage.`, ExitCode.Usage)
  }
}
