# Noah Cares mobile automation

Maestro automation for the Noah Cares Android app (`com.noahcares`).

## Local run

Start the `Medium_Phone` emulator with the app installed, then:

```powershell
npm run doctor
npm run test:smoke
npm run test:regression
npm run test:journey
npm run test:driver
npm run test:flow -- .maestro/flows/driver/driver-home.yaml
```

Logins live in `.env` (not committed):

```
DRIVER_EMAIL=
DRIVER_PASSWORD=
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

## GitHub Actions + Sauce Labs

`.github/workflows/smoke.yml` runs on push and pull request to `main` / `master`.

1. Installs dependencies on Ubuntu.
2. Opens a Sauce Labs Android emulator in `eu-central-1` through `maestro-runner`.
3. Runs smoke-tagged onboarding, authentication, and driver journey flows.
4. Uploads the `smoke-report` artifact and publishes JUnit on the Actions run.
5. Continues the remaining suites if one suite fails, so authentication and driver reports still appear.

Where to read results:

- GitHub Actions → run summary and the **Smoke** check
- Artifact **smoke-report** → `results/*/report.html` and `junit-report.xml`
- Sauce Labs → Automated → Test Results → build `noahcares-smoke-<run-id>`

Repository secrets: `SAUCE_USERNAME`, `SAUCE_ACCESS_KEY`, `DRIVER_EMAIL`, `DRIVER_PASSWORD`.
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
.maestro/flows/onboarding|authentication|driver
.maestro/subflows/
config/                  emulator, suites, Sauce caps, sample env
scripts/execution/       local runner
.github/workflows/       Sauce Labs smoke pipeline
apk/                     local APK only (gitignored)
```
