# Known limitations

## Ping is not a connectivity check

`adb shell ping` from the emulator reports 100% packet loss even when the PC has internet. The emulator does resolve `staging.noahcares.com` and can open TCP port 443. The driver command checks that port, not ping.

The unknown-account flow checks that Login is enabled again and the driver earnings card is not shown. A server error message is not asserted, because none stays on screen.

## No role accounts are configured

`npm run test:driver` reads `DRIVER_EMAIL` and `DRIVER_PASSWORD` from the gitignored `.env`. That account signs in and lands on Waiting for approval, because Vehicle Registration and Driver's License are expired. The earnings screen is not reachable until those documents are accepted.

The login screen has no role picker. Rider and Driver are choices on sign up only. The signed-in experience depends on the account.

## Modules present in the app binary, not reachable here

Strings and navigators in `assets/index.android.bundle` include guardian tabs, assigned dispatcher, aid monitor, ride accept/cancel confirmations, earnings, and logout. Opening them requires a signed-in session. They are not automated.

Not automated, and why:

- Client dashboard, profile edit, ride request, history, cancel, and tracking.
- Guardian linked clients and ride requests.
- Driver assigned rides, accept/reject, pickup, start, and complete.
- Aid monitor assignments.
- Dispatcher assignment and reassignment.
- Admin.
- Multi-role journeys.
- Logout, session expiry, and push notification inbox.
- Google, Facebook, fingerprint, and Apple sign-in. Those controls are visible and have no accessible name, and completing them needs an external account.

## Selector limits

Most controls match their text. Two do not:

- The terms checkbox is an icon font and moves when an email error is shown. The shared tap assumes the keyboard is closed and the form has no inline error.
- The password eye glyph changes after the first tap. The flow uses both glyphs.

Hardware Back on the login screen opens “Do you want to exit?”. The flow taps CANCEL. It does not confirm YES, which would leave the app.

## Screen size

Percentage taps are calibrated to 1080x2400. `npm run doctor` fails the resolution check on a different size. Text selectors themselves are not tied to that size.
