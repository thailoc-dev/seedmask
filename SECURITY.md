# Security Policy

seedmask touches databases that may contain real personal data, so we take security reports
seriously.

## Supported versions

Until 1.0, only the latest released `0.x` version receives security fixes.

## Reporting a vulnerability

**Please do not open a public issue for security problems.**

Report privately through GitHub:
[Security → Report a vulnerability](https://github.com/thailoc-dev/seedmask/security/advisories/new).

Include what you can of:

- the affected version and command,
- the database dialect and version,
- steps to reproduce, and the impact you observed.

You can expect an acknowledgement within 72 hours and a status update within 7 days.
Once a fix is released we will credit you in the advisory, unless you prefer to stay anonymous.

## What counts as a vulnerability

Examples that are in scope:

- masking that leaves original PII recoverable when the documented strategy promises otherwise,
- writing to a database that seedmask's safety checks should have refused,
- SQL injection through table names, column names, config or CLI arguments,
- leaking connection strings or credentials in logs or error output.
