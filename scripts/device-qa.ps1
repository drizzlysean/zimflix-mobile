<#
.SYNOPSIS
  Zimflix USB device QA: builds (first run), installs and launches the app on a
  connected Android phone, and optionally captures a screenshot + logcat.

.DESCRIPTION
  Sets JAVA_HOME (Android Studio JBR) and ANDROID_HOME (local SDK) for this
  session only — nothing is written to your persistent PATH.
  First run performs `expo prebuild` (if android/ is missing) and a full
  Gradle debug build, which can take 10-30 minutes on a slow network.
  Subsequent runs reuse the Gradle cache and are much faster.

.EXAMPLE
  .\scripts\device-qa.ps1
.EXAMPLE
  .\scripts\device-qa.ps1 -Screenshot
#>
param(
    [string]$DeviceSerial = '',
    [switch]$Screenshot,
    [switch]$NoLaunch
)

$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$env:JAVA_HOME = 'C:\Program Files\Android\Android Studio\jbr'
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
$env:PATH = "$env:JAVA_HOME\bin;$env:ANDROID_HOME\platform-tools;$env:PATH"

$adb = Join-Path $env:ANDROID_HOME 'platform-tools\adb.exe'
if (-not (Test-Path $adb)) { throw "adb not found at $adb - install the Android SDK platform-tools." }
if (-not (Test-Path (Join-Path $env:JAVA_HOME 'bin\java.exe'))) { throw "JDK not found at $env:JAVA_HOME - install Android Studio (bundled JBR)." }

& $adb start-server | Out-Null
$devices = (& $adb devices) | Select-String "`tdevice$"
if (-not $devices) { throw 'No authorised Android device found. Connect the phone, enable USB debugging, and tap Allow.' }

if (-not $DeviceSerial) {
    $DeviceSerial = ($devices[0] -split '\s+')[0]
    Write-Host "Using device: $DeviceSerial" -ForegroundColor Cyan
}

Set-Location $root
if (-not (Test-Path 'android\gradlew.bat')) {
    Write-Host 'Generating native Android project (expo prebuild)...'
    npx expo prebuild --platform android
    if ($LASTEXITCODE -ne 0) { throw 'Prebuild failed.' }
}

if ($NoLaunch) {
    Write-Host 'Building debug APK only (-NoLaunch)...'
    & .\android\gradlew.bat -p android assembleDebug
    if ($LASTEXITCODE -ne 0) { throw 'Gradle build failed.' }
    $apk = Get-ChildItem 'android\app\build\outputs\apk\debug\*.apk' | Select-Object -First 1
    Write-Host "APK built: $($apk.FullName)"
    exit 0
}

Write-Host 'Building, installing and launching (Metro dev server stays attached)...'
npx expo run:android --device $DeviceSerial

if ($Screenshot) {
    Start-Sleep -Seconds 8
    $out = Join-Path $root 'qa-artifacts'
    New-Item -ItemType Directory -Force -Path $out | Out-Null
    $stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
    & $adb -s $DeviceSerial exec-out screencap -p > (Join-Path $out "screenshot-$stamp.png")
    & $adb -s $DeviceSerial logcat -d -t 400 > (Join-Path $out "logcat-$stamp.txt")
    Write-Host "Saved screenshot + logcat to $out"
}
