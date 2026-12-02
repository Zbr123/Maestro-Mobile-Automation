# Test coverage matrix

Passed means the flow ran on `emulator-5554` against `com.noahcares` and the assertions succeeded.

Twenty-six logged-out flows have passed on `emulator-5554`. Eighteen passed together in `reports/runs/2026-11-27_150909-regression`. The other eight failed on the first selector, were corrected, and then passed on their own. Driver login was executed in `reports/runs/2026-11-27_184100-driver` and stopped on the document-approval screen.

| Module | Scenario | Test Type | Automation Status | Execution Result |
|---|---|---|---|---|
| Onboarding | Skip on the first slide opens login | Regression | Automated | Passed |
| Onboarding | Welcome carousel, two swipes, PROCEED, login | Smoke | Automated | Passed |
| Authentication | Login screen content and disabled Login button | Smoke | Automated | Passed |
| Authentication | Login stays disabled until email, password, and terms | Smoke | Automated | Passed |
| Authentication | Malformed email shows "Please enter correct email address" | Regression | Automated | Passed |
| Authentication | Password eye shows, then hides, the typed password | Regression | Automated | Passed |
| Authentication | Forgot password keeps Submit disabled, enables it after an email, Cancel returns | Regression | Automated | Passed |
| Authentication | Sign up shows Rider and Driver fields and a disabled submit button | Regression | Automated | Passed |
| Authentication | Unknown email and password stay on the login screen | Regression | Automated | Passed |
| Authentication | Back asks to exit; Cancel stays on login | Regression | Automated | Passed |
| Authentication | Relaunch after onboarding stays logged out on login | Regression | Automated | Passed |
| Authentication | Home and return stays on login | Regression | Automated | Passed |
| Authentication | Email alone leaves Login disabled | Regression | Automated | Passed |
| Authentication | Password alone leaves Login disabled | Regression | Automated | Passed |
| Authentication | Terms alone leave Login disabled | Regression | Automated | Passed |
| Authentication | A valid email does not show the email error | Regression | Automated | Passed |
| Authentication | Forgot password enables Submit for any non-empty text and shows no format error | Regression | Automated | Passed |
| Authentication | Sign up rejects an invalid first name | Regression | Automated | Passed |
| Authentication | Sign up rejects an invalid last name | Regression | Automated | Passed |
| Authentication | Sign up requires an email | Regression | Automated | Passed |
| Authentication | Sign up requires a phone number | Regression | Automated | Passed |
| Authentication | Sign up shows the password rules | Regression | Automated | Passed |
| Authentication | Confirm password shows "Password not matched" | Regression | Automated | Passed |
| Authentication | Sign up password can be shown | Regression | Automated | Passed |
| Authentication | Country search changes the dial code to +92 | Regression | Automated | Passed |
| Authentication | Sign up switches between Rider and Driver | Regression | Automated | Passed |
| Authentication | Driver login reaches today's earnings | End-to-end | Executed, failed | Account signs in, then shows Waiting for approval. Vehicle Registration and Driver's License are expired. |
| Authentication | Logout | Regression | Not automated | Login is required and the API is unreachable |
| Authentication | Session expiry | Regression | Not automated | Requires a live session and backend |
| Authentication | Google, Facebook, fingerprint, Apple sign-in | Regression | Not automated | External accounts; social buttons have no accessible name |
| Client | Dashboard, profile, services, book, track, history, cancel, pay | End-to-end | Not automated | No client session; API unreachable |
| Guardian | Linked clients, book, track, cancel | End-to-end | Not automated | Guardian navigator exists in the binary only |
| Driver | Assigned rides, accept, arrive, start, complete, history | End-to-end | Not automated | Driver home was seen in an earlier manual session; it is not reachable now |
| Aid monitor | Assignments, active rides, alerts | Regression | Not automated | Copy exists in the app binary; screen was not reachable |
| Dispatcher | Unassigned rides, assign, reassign, monitor | End-to-end | Not automated | Not reachable without a dispatcher session |
| Admin | Administration | Regression | Not automated | Not exposed on the logged-out app |
| Journeys | Standard ride, guardian ride, cancel, multi-client, reassignment | End-to-end | Not automated | Each journey needs several live roles and the API |
