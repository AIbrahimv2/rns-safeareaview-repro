#!/usr/bin/env bash
# Opens the sheet with each button a few times and prints, for each opening,
# the frame rate the sheet's window drew at while it slid in.
# Usage: scripts/measure.sh [runs]   (ANDROID_SERIAL picks the device)
set -euo pipefail
PKG=com.example.rnssafeareaviewrepro
RUNS=${1:-5}
here=$(cd "$(dirname "$0")" && pwd)

center_of() { # testID -> "x y" of the view from a UI dump
  adb shell uiautomator dump /sdcard/repro-ui.xml >/dev/null
  adb shell cat /sdcard/repro-ui.xml | python3 -I -c '
import re, sys
xml = sys.stdin.read()
m = re.search(r"resource-id=\"" + sys.argv[1] + r"\"[^>]*bounds=\"\[(\d+),(\d+)\]\[(\d+),(\d+)\]\"", xml)
x1, y1, x2, y2 = map(int, m.groups())
print((x1 + x2) // 2, (y1 + y2) // 2)' "$1"
}

adb shell am force-stop $PKG
adb shell monkey -p $PKG -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1
sleep 3

for id in open-view open-safe-area-view; do
  read -r x y < <(center_of "$id")
  for _ in $(seq "$RUNS"); do
    adb shell dumpsys gfxinfo $PKG reset >/dev/null
    adb shell input tap "$x" "$y"
    sleep 2
    adb shell dumpsys gfxinfo $PKG framestats | python3 -I "$here/fps.py" "$id"
    adb shell input keyevent KEYCODE_BACK
    sleep 2
  done
done
