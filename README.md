# Noah Cares mobile automation

Maestro automation for the Noah Cares Android app (`com.noahcares`).

## Local run

Start the `Medium_Phone` emulator with the app installed, then:

```powershell
npm run doctor
npm run test:smoke
npm run test:regression
npm run test:driver
npm run test:client
npm run test:journey
npm run test:flow -- .maestro/flows/client/client-home.yaml
```

Logins live in `.env` (not committed):

```
DRIVER_EMAIL=
DRIVER_PASSWORD=
CLIENT_EMAIL=
CLIENT_PASSWORD=
SAUCE_USERNAME=
SAUCE_ACCESS_KEY=
SAUCE_DATA_CENTER=eu-central-1
```

Reports are written to `reports/runs/`.

## What is covered

| Area | Flows |
|---|---|
| Onboarding | Carousel and skip |
| Authentication | Login screen, validation, incomplete form, invalid email/login, password visibility, forgot password, signup roles and field rules, exit, session restart |
| Driver journeys | Home earnings, history, schedule calendar, My ID, notifications, logout |
| Client journeys | Home booking entry, My Rides, schedule, My ID, notifications, logout |

## GitHub Actions + Sauce Labs

Single workflow: `.github/workflows/mobile-tests.yml`

- Push/PR → **smoke**
- Manual run → choose **smoke** or **regression**

Each run covers onboarding, authentication, driver, and client (secrets required), then publishes:

- Job summary table (passed/failed per area)
- JUnit check
- Artifact `smoke-report` / `regression-report`

Repository secrets:

| Secret | Required for |
|---|---|
| `SAUCE_USERNAME` | Sauce Labs |
| `SAUCE_ACCESS_KEY` | Sauce Labs |
| `DRIVER_EMAIL` | Driver journeys |
| `DRIVER_PASSWORD` | Driver journeys |
| `CLIENT_EMAIL` | Client journeys |
| `CLIENT_PASSWORD` | Client journeys |

Repository variable: `SAUCE_DATA_CENTER=eu-central-1`.

The APK is stored in Sauce Labs App Storage as `noahcares.apk` (too large for this GitHub repo without LFS). If onboarding never shows after `clearState`, re-upload the current build:

```powershell
curl.exe -u "$env:SAUCE_USERNAME:$env:SAUCE_ACCESS_KEY" `
  --request POST "https://api.eu-central-1.saucelabs.com/v1/storage/upload" `
  --form "payload=@apk\app-release.apk" `
  --form "name=noahcares.apk"
```

## Layout

```text
.maestro/flows/onboarding|authentication|driver|client
.maestro/subflows/
config/                  emulator, suites, Sauce caps, sample env
scripts/execution/       local runner
.github/workflows/       Mobile Tests (smoke | regression)
apk/                     local APK only (gitignored)
```
