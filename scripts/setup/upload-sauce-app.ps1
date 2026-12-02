param(
  [string]$ApkPath = 'apk\app-release.apk',
  [string]$Region
)

$ErrorActionPreference = 'Stop'

$projectRoot = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$envFile = Join-Path $projectRoot '.env'
if (Test-Path -LiteralPath $envFile) {
  foreach ($line in Get-Content -LiteralPath $envFile) {
    $trimmed = $line.Trim()
    if ($trimmed.Length -eq 0 -or $trimmed.StartsWith('#')) { continue }
    $eq = $trimmed.IndexOf('=')
    if ($eq -lt 1) { continue }
    $key = $trimmed.Substring(0, $eq).Trim()
    $value = $trimmed.Substring($eq + 1).Trim()
    if (($value.StartsWith('"') -and $value.EndsWith('"')) -or ($value.StartsWith("'") -and $value.EndsWith("'"))) {
      $value = $value.Substring(1, $value.Length - 2)
    }
    if ([string]::IsNullOrWhiteSpace($value)) { continue }
    if ([string]::IsNullOrWhiteSpace([Environment]::GetEnvironmentVariable($key, 'Process'))) {
      Set-Item -Path "Env:$key" -Value $value
    }
  }
}

if ([string]::IsNullOrWhiteSpace($Region)) {
  $Region = if ($env:SAUCE_DATA_CENTER) { $env:SAUCE_DATA_CENTER } else { 'us-west-1' }
}

if ([string]::IsNullOrWhiteSpace($env:SAUCE_USERNAME) -or [string]::IsNullOrWhiteSpace($env:SAUCE_ACCESS_KEY)) {
  throw 'Add SAUCE_USERNAME and SAUCE_ACCESS_KEY to .env before uploading.'
}
if (-not (Test-Path -LiteralPath $ApkPath)) {
  throw "APK was not found: $ApkPath"
}

$upload = Join-Path $env:TEMP 'noahcares.apk'
Copy-Item -LiteralPath $ApkPath -Destination $upload -Force
curl.exe -f -u "$($env:SAUCE_USERNAME):$($env:SAUCE_ACCESS_KEY)" `
  --request POST "https://api.$Region.saucelabs.com/v1/storage/upload" `
  --form "payload=@$upload" `
  --form 'name=noahcares.apk'
if ($LASTEXITCODE -ne 0) {
  Remove-Item -LiteralPath $upload -Force
  throw "Sauce Labs upload failed with exit code $LASTEXITCODE."
}
Remove-Item -LiteralPath $upload -Force
Write-Output "Uploaded as noahcares.apk in $Region."
