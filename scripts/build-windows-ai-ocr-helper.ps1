$ErrorActionPreference = 'Stop'

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ProjectDir = Join-Path $ScriptDir 'windows-ai-ocr-helper'
$OutputDir = Join-Path $ScriptDir 'bin'
$TargetFramework = 'net8.0-windows10.0.22621.0'
$PublishDir = Join-Path $ProjectDir "bin\Release\$TargetFramework\win-x64\publish"
$TargetPath = Join-Path $OutputDir 'familiar-windows-ocr-helper.exe'

New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null

dotnet publish `
  (Join-Path $ProjectDir 'Familiar.WindowsAiOcrHelper.csproj') `
  -c Release `
  -r win-x64 `
  --self-contained $false

if ($LASTEXITCODE -ne 0) {
  throw "dotnet publish failed with exit code $LASTEXITCODE"
}

Copy-Item -Force (Join-Path $PublishDir 'familiar-windows-ocr-helper.exe') $TargetPath
Write-Host "Windows OCR helper ready at $TargetPath"
