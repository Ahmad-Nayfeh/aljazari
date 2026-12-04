#!/usr/bin/env bash
# Full headless build: import, web export (+ sizes/.br), Android debug + release APK.
# Needs: editor binary, export templates in ~/.local/share/godot/export_templates/4.7.2.stable,
# editor setting export/android/android_sdk_path, and a release keystore OUTSIDE the repo:
#   keytool -genkeypair -keystore "$KS" -alias aljazari -keyalg RSA -keysize 2048 -validity 10000 \
#     -storepass changeit -keypass changeit -dname "CN=aljazari prototype throwaway,O=proto,C=SA"
set -euo pipefail
cd "$(dirname "$0")/.."
G=${GODOT:-/opt/godot/Godot_v4.7.2-stable_linux.x86_64}
KS=${KS:?path to throwaway release keystore}
mkdir -p build/web build/android
"$G" --headless --import
"$G" --headless --export-release "Web" build/web/index.html
rm -f build/web/*.br
node tools/sizes.mjs > sizes.json
"$G" --headless --export-debug "Android" build/android/aljazari-godot-debug.apk
GODOT_ANDROID_KEYSTORE_RELEASE_PATH="$KS" GODOT_ANDROID_KEYSTORE_RELEASE_USER=aljazari GODOT_ANDROID_KEYSTORE_RELEASE_PASSWORD=changeit \
  "$G" --headless --export-release "Android" build/android/aljazari-godot-release.apk
ls -l build/web build/android
