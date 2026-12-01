# Experimental SafeAreaView cancels draws inside a Compose sheet

Repro for react-native-screens' experimental `SafeAreaView` on Android
(`react-native-screens/experimental`), Expo SDK 58, React Native 0.88.1,
react-native-screens 4.30.1, `@expo/ui` 58.0.30.

`App.tsx` opens a Compose Material 3 `ModalBottomSheet` (`@expo/ui`) that hosts
React Native content through `RNHostView`. One button puts a plain `View` in
the sheet, the other a `SafeAreaView` with `edges={{ left: true, right: true }}`.

Compose's `AndroidViewHolder` re-dispatches window insets to the hosted view
whenever it moves. The `SafeAreaView` treats each dispatch as an insets change
(it compares an `androidx.core.graphics.Insets` with an `EdgeInsets`, which are
never equal, and counts edges it doesn't apply), so `onPreDraw` cancels a draw
and requests a layout on each one while the sheet slides.

## Run

```bash
npm install
npx expo prebuild --platform android
cd android && ./gradlew app:assembleRelease && cd ..
adb install -r android/app/build/outputs/apk/release/app-release.apk
scripts/measure.sh 5
```

`scripts/measure.sh` opens the sheet with each button five times and prints how
many frames the window drew while the sheet slid in, read from
`adb shell dumpsys gfxinfo <package> framestats`.

To try the fix, apply `patches/react-native-screens+4.30.1.patch`
(`git apply patches/react-native-screens+4.30.1.patch`, or `npx patch-package`)
and build again.

## Results

Pixel 10a, Android 16, 120 Hz, release build:

Frames drawn while the sheet slides in (about 880 ms), five openings each,
every opening gave the same count give or take one:

| Sheet content | 4.30.1 | 4.30.1 with the patch |
| --- | --- | --- |
| `View` | 108 frames (about 120 fps) | 108 frames |
| `SafeAreaView`, `edges` left and right | 75 frames (about 85 fps) | 107 frames (about 120 fps) |

Raw output: `before.txt` and `after.txt`.
