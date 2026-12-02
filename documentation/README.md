# Noah Cares mobile automation

This framework drives the installed Noah Cares Android app with Maestro. Flows are independent, tagged, and asserted against visible text rather than screenshots.

## What is covered

Twenty-six logged-out flows cover onboarding, login validation, forgot password, and sign-up for Rider and Driver, including field errors, the password rules, the country picker, and returning to a logged-out login screen. The full list is in [test-coverage-matrix.md](test-coverage-matrix.md).

Signed-in driver, client, guardian, dispatcher, aid-monitor, and admin journeys are not executable on this emulator. See [known-limitations.md](known-limitations.md) and [test-coverage-matrix.md](test-coverage-matrix.md).

## How the pieces fit

| Piece | Role |
|---|---|
| `.maestro/flows` | Business checks, one file per scenario |
| `.maestro/subflows` | Launch, permission prompts, terms checkbox |
| `config/` | Emulator identity, non-secret data, suite tags |
| `scripts/execution/run-suite.js` | The command behind every `npm run test:*` script |
| `reports/runs` | JUnit, HTML summary, logs, and screenshots for each run |

Start with [execution-guide.md](execution-guide.md) to run a suite, and [framework-architecture.md](framework-architecture.md) for the design choices.
