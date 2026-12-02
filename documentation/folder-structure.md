# Folder structure

```text
.maestro/
├── config.yaml
├── flows/
│   ├── onboarding/
│   └── authentication/
└── subflows/
    ├── common/
    ├── authentication/
    └── permissions/
apk/                         # com.noahcares APK, stored with Git LFS
.github/workflows/smoke.yml
config/
├── environments/emulator.yaml
├── execution-config.yaml
├── sauce/android-emulator.json
└── test-config.yaml
scripts/
├── setup/check-environment.js
├── setup/upload-sauce-app.ps1
├── execution/run-suite.js
├── reporting/render-report.js
└── utilities/parse-yaml.js
test-data/users/accounts.example.yaml
reports/runs/                  # generated, not committed
documentation/
.env                           # local logins, not committed
package.json
```

Empty role folders were not created. Client, guardian, driver operations, aid monitor, dispatcher, and admin screens are compiled into the app, but none of them can be opened without an authenticated session. Adding empty directories would look like coverage that does not exist.

Run everything through the npm scripts in `package.json`. Generated HTML, JUnit, logs, and screenshots stay under `reports/runs/`.
