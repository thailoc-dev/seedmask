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

/** Runs the CLI and returns the process exit code. Never calls process.exit. */
export async function run(argv: readonly string[], io: Io = defaultIo): Promise<ExitCode> {
  try {
    const [command] = argv

    if (command === undefined || command === 'help' || command === '-h' || command === '--help') {
      io.stdout(helpText)
      return ExitCode.Ok
    }
    if (command === 'version' || command === '-v' || command === '--version') {
      io.stdout(`${version}\n`)
      return ExitCode.Ok
    }

    throw new SeedmaskError(
      `Unknown command "${command}". Run "seedmask --help" to see available commands.`,
      ExitCode.Usage,
    )
  } catch (error) {
    if (error instanceof SeedmaskError) {
      io.stderr(`error: ${error.message}\n`)
      return error.exitCode
    }
    const detail = error instanceof Error ? (error.stack ?? error.message) : String(error)
    io.stderr(
      `Unexpected error. This is a bug, please report it:\nhttps://github.com/thailoc-dev/seedmask/issues/new?template=bug_report.yml\n\n${detail}\n`,
    )
    return ExitCode.Failure
  }
}
