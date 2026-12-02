param(
  [Parameter(Mandatory = $true)]
  [string]$ApkPath,
  [string]$Region = $(if ($env:SAUCE_DATA_CENTER) { $env:SAUCE_DATA_CENTER } else { 'us-west-1' })
)

$ErrorActionPreference = 'Stop'

if ([string]::IsNullOrWhiteSpace($env:SAUCE_USERNAME) -or [string]::IsNullOrWhiteSpace($env:SAUCE_ACCESS_KEY)) {
  throw 'Set SAUCE_USERNAME and SAUCE_ACCESS_KEY in this terminal before uploading.'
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
Remove-Item -LiteralPath $upload -Force
Write-Output "Uploaded as noahcares.apk in $Region."
