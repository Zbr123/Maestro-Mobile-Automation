# Execution guide

## Commands

| Command | What it runs |
|---|---|
| `npm run doctor` | Java, Maestro, adb, emulator, package, and 1080x2400 resolution |
| `npm run test` | Every logged-out flow |
| `npm run test:smoke` | Onboarding, login screen, and login-button validation |
| `npm run test:regression` | Every flow that does not need an account or the API |
| `npm run test:onboarding` | The carousel flow |
| `npm run test:authentication` | Login, validation, forgot password, sign up, exit, and restart |
| `npm run test:flow -- <path>` | One YAML file |
| `npm run test:driver` | Driver login, using `.env` |
| GitHub Actions `Smoke` | The three smoke flows on Sauce Labs |

There is no `test:client`, `test:guardian`, `test:admin`, or `test:journeys` script. Those modules are not reachable from the running app, and a script with nothing to run would be a placeholder.

## Output

Each command creates `reports/runs/<timestamp>-<suite>/`:

- `index.html` — flow counts, pass/fail/blocked, duration, and environment
- `junit.xml` — Maestro JUnit
- `execution.log` — console output, with driver credentials redacted when they were set
- `environment.txt` — device, package, resolution, Maestro version
- `maestro/` — per-flow logs, hierarchy, and screenshots

A blocked driver run still writes the HTML report and a skipped JUnit case. The process exit code is `2`. A failed flow exits `1`.

## Driver login

Put the account in `.env` once. The runner loads it automatically:

```powershell
npm run test:driver
```

The emulator must be able to open port 443 on `staging.noahcares.com`. Ping from the emulator fails even when that port is open, so the runner does not use ping.
