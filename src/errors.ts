/**
 * Process exit codes. Every failure exits non-zero with a short English message.
 * Keep these stable: scripts and CI pipelines depend on them.
 */
export const ExitCode = {
  Ok: 0,
  Failure: 1,
  Usage: 2,
  Connection: 3,
  Schema: 4,
} as const

export type ExitCode = (typeof ExitCode)[keyof typeof ExitCode]

/** An expected, user-facing error. Anything else is treated as a bug. */
export class SeedmaskError extends Error {
  readonly exitCode: ExitCode

  constructor(message: string, exitCode: ExitCode = ExitCode.Failure) {
    super(message)
    this.name = 'SeedmaskError'
    this.exitCode = exitCode
  }
}
