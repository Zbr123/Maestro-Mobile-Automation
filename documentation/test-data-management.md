# Test data

Secrets are not stored in YAML.

| Value | Where it lives | Used for |
|---|---|---|
| `SAMPLE_EMAIL`, `SAMPLE_PASSWORD` | `config/test-config.yaml` | Enabling Login and showing the password |
| `INVALID_EMAIL` | same | Inline email error |
| `UNKNOWN_EMAIL`, `UNKNOWN_PASSWORD` | same | Submitting an account that must not sign in |
| `CLIENT_EMAIL`, `CLIENT_PASSWORD` | `.env` | Rider account |
| `DRIVER_EMAIL`, `DRIVER_PASSWORD` | `.env` | Driver login |

`test-data/users/accounts.example.yaml` names the environment variables. It does not contain a password.

Sample addresses use `example.com`. The unknown-account flow submits them and asserts that the login screen remains. Do not point these flows at a shared production account.

The terms checkbox has no stable text. `accept-terms.yaml` taps `10%,53%`, which matches this emulator after the keyboard is closed and when no inline error has shifted the form. The password eye does have a glyph: U+F164 hides the password and U+F163 shows it. Flows assert that text and control state, not screenshots.
