# Framework architecture

## Reference project

`NoahCares-Automation` is a WebdriverIO 9 + Cucumber + Appium project. Its Android coverage is one rider login feature: launch, skip the carousel, type email and password, accept terms, tap Login, and expect a dashboard. Page objects build XPath from visible text such as `Enter email address`, `Enter password`, `SKIP`, and `Login`. Credentials are hardcoded in the feature file. The config points at package `com.noahcare` and `apps/noahcare.apk`. There is no page object beyond login, no test data file, and no ride, guardian, dispatcher, or driver scenario.

Those ideas carry over to Maestro:

- One scenario per file, with a readable name.
- Selectors based on visible text, which this build exposes.
- Login steps shared instead of copied.
- Secrets kept out of the flow files. The reference feature hardcodes a password; this project does not.

WebdriverIO hooks, Allure, and the Cucumber glue are not copied. Maestro already launches the app, waits, and writes JUnit.

## Target project before this framework

The workspace was a single Maestro proof of concept:

- `driver-login.yaml` tapped percentages because an earlier hierarchy dump looked empty.
- A PowerShell runner prompted for a driver email and password and wrote output under `artifacts/`.
- Screenshot baselines lived next to the flow.

A later hierarchy dump showed real labels, hints, and content descriptions. The coordinate login flow was replaced by text selectors. The old runner, `artifacts/`, and the unused screenshots were removed. Pass and fail now depend on text and control state.

## Shape of this framework

Each flow launches the app with a cleared state, except the restart scenario, which clears state once and then launches again without clearing. Shared steps live in subflows:

- `launch-logged-out.yaml` grants notification and location permissions, waits for the carousel, and skips it.
- `dismiss-system-prompts.yaml` accepts a notification or location dialog only when that dialog is actually showing.
- `accept-terms.yaml` taps the terms icon. That control is a private-use glyph that changes after it is checked, so the tap is a percentage on the 1080x2400 emulator.

Flows carry tags. `npm run test:smoke` and the other scripts select tags from `config/execution-config.yaml`. Account and network flows are excluded from smoke, regression, and authentication so a missing password cannot fail those suites.

Non-secret sample values live in `config/test-config.yaml` and are passed with `--env`. Driver credentials are read from the process environment at execution time.
