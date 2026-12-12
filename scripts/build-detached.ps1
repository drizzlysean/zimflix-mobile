# Detached APK-only build. Started via Start-Process so it survives OpenCode
# server restarts. Output: build.log / build.err.log in the mobile repo root.
# Build the debug APK first (no device needed); install later with:
#   adb install -r android\app\build\outputs\apk\debug\app-debug.apk
# NOTE: run via a SHORT mapped drive (subst Z: <mobile>) — the real path is
# too deep for CMake/Ninja on Windows (MAX_PATH "build.ninja still dirty").
$ErrorActionPreference = 'Continue'
$env:JAVA_HOME = 'C:\Program Files\Android\Android Studio\jbr'
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
$env:PATH = "$env:JAVA_HOME\bin;$env:ANDROID_HOME\platform-tools;$env:PATH"
$m = Split-Path $PSScriptRoot -Parent
Set-Location "$m\android"
.\gradlew.bat app:assembleDebug -x lint -x test --configure-on-demand --build-cache --max-workers=2 -PreactNativeDevServerPort=8081 -PreactNativeArchitectures=arm64-v8a
Write-Output "BUILD_PROCESS_EXIT:$LASTEXITCODE"
