# Environment setup

## Required

- Windows with Node.js 22 and npm
- Java on `PATH` (this machine used Java 24; Maestro prints an `Unsafe` warning and continues)
- Maestro CLI at `%LOCALAPPDATA%\maestro-cli\maestro\bin\maestro.bat`
- Android SDK platform-tools
- Android Studio emulator `emulator-5554`, 1080x2400 at 420 dpi
- Noah Cares installed as `com.noahcares`, activity `com.noahcares.MainActivity`

Check all of the above with:

```powershell
npm run doctor
```

## App identity

The reference WebdriverIO config installs `com.noahcare` from `apps/noahcare.apk`. The emulator already has `com.noahcares`. These flows attach to the installed app. They do not reinstall an APK.

## Network

Logged-out flows do not need the API. Driver login does. The app bundle calls `staging.noahcares.com`. During framework development the emulator had a Wi-Fi interface and still could not ping `8.8.8.8` or resolve that host.

## Permissions

Launch grants notification, coarse location, fine location, and background location. If a system dialog still appears, the permission subflow taps `While using the app` or `Allow` only when that dialog is visible.

## Device contention

Appium's `io.appium.uiautomator2.server` on the emulator blocks Maestro. The runner force-stops that process before a suite. It does not change the reference WebdriverIO project.
