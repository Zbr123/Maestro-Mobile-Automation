# Noah Cares mobile automation

Maestro framework for the Noah Cares Android app installed on the emulator as `com.noahcares`. Twenty-six logged-out flows have passed. The WebdriverIO project under `New Automation\NoahCares-Automation` only contains rider login, and it is a reference only.

## Run

```powershell
npm run doctor
npm run test
npm run test:smoke
npm run test:regression
npm run test:onboarding
npm run test:authentication
npm run test:flow -- .maestro/flows/authentication/login-screen.yaml
```

Logins are read from `.env` in this folder. That file is not committed. `npm run test:driver` uses `DRIVER_EMAIL` and `DRIVER_PASSWORD` from it.

HTML, JUnit, logs, and screenshots are written to `reports/runs/<timestamp>-<suite>/`.

## GitHub Actions

`.github/workflows/smoke.yml` runs the three smoke flows on a Sauce Labs Android emulator. The full logged-out suite stays on `npm run test` locally.

Before the first cloud run, upload the `com.noahcares` APK once. The file is about 122 MB, so it is not stored in git.

```powershell
$env:SAUCE_USERNAME = "your-sauce-username"
$env:SAUCE_ACCESS_KEY = "your-sauce-access-key"
.\scripts\setup\upload-sauce-app.ps1 -ApkPath "C:\path\to\noahcares.apk"
```

Then add `SAUCE_USERNAME` and `SAUCE_ACCESS_KEY` as repository secrets. The workflow uses the `us-west-1` data center unless the `SAUCE_DATA_CENTER` repository variable is set to `eu-central-1` or `us-east-4`.

Client-facing detail is in [documentation/README.md](documentation/README.md).
