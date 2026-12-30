# Test APK

Wraps the working design preview (`design/room-phone.html`) as an Android app, so it can be tried on a phone. It is not the real app; that will be built in Flutter.

- Build: `node android/build.js`. Result: `android/out/pizhy-preview.apk`. It always packs the current files in `design/`.
- Needs Java 17+ and, in `~/Android/Sdk`, Google's build-tools 35.0.1 and platform 35.
- `debug.keystore` is the test signing key (not in Git). Keep it: with the same key, a new APK installs over the old one.
- `app.js` joins the page to the phone: back button, turning, sharing and saving pictures.
- `fonts/`: Sofia Sans, so the app works offline. SIL Open Font License.
- Raise `VERSION` in `build.js` for each APK given to someone.
- Nothing is saved when the app is closed, and the camera and scan are examples only.
