#Requires -Version 5.1
<#
  Builds a Walnut64 release on Windows into dist\:
    Walnut64-<ver>-setup-x64.exe     Inno Setup installer
    Walnut64-<ver>-portable-x64.exe  standalone executable
    Walnut64-<ver>-portable-x64.zip  executable + LICENSE, CREDITS, README, licenses\
    Walnut64-<ver>-source.zip        allowlisted corresponding source (same as embedded)
    SHA256SUMS.txt
  Needs Go 1.24.2+, Node.js 24, Python 3 and Inno Setup 6.3+ on PATH/default location.
  Run from anywhere:  powershell -ExecutionPolicy Bypass -File installer\build-release.ps1
#>
param(
  [string]$InnoCompiler = "${env:ProgramFiles(x86)}\Inno Setup 6\ISCC.exe",
  [switch]$SkipTests
)
$ErrorActionPreference = "Stop"
Set-Location (Split-Path -Parent $PSScriptRoot)

function Invoke-Step([string]$Exe, [string[]]$Arguments) {
  Write-Host ">> $Exe $($Arguments -join ' ')"
  & $Exe @Arguments
  if ($LASTEXITCODE -ne 0) { throw "$Exe failed with exit code $LASTEXITCODE" }
}

if (-not (Test-Path $InnoCompiler)) { throw "Inno Setup compiler not found at $InnoCompiler" }
$version = (Get-Content package.json -Raw | ConvertFrom-Json).version
Remove-Item dist, staging -Recurse -Force -ErrorAction SilentlyContinue
New-Item -ItemType Directory dist | Out-Null

Invoke-Step npm @("ci")
Invoke-Step npm @("run", "build")
if (-not $SkipTests) { Invoke-Step npm @("test") }
Invoke-Step python @("scripts/check_branding.py")
Invoke-Step go @("run", "github.com/tc-hib/go-winres@latest", "make", "--in", "winres.json", "--arch", "amd64")
Invoke-Step python @("scripts/package.py")
Invoke-Step python @("scripts/check_branding.py", "--zip", "source.zip")
Invoke-Step python @("-B", "-m", "unittest", "discover", "-s", "tests", "-p", "*_test.py")

$env:GOOS = "windows"; $env:GOARCH = "amd64"
Invoke-Step go @("build", "-mod=vendor", "-buildvcs=false", "-trimpath", "-ldflags=-s -w -H=windowsgui", "-o", "dist\Walnut64.exe", ".")
Invoke-Step $InnoCompiler @("/DAppVersion=$version", "installer\Walnut64.iss")

$portable = "Walnut64-$version-portable-x64"
New-Item -ItemType Directory "staging\$portable" | Out-Null
Copy-Item dist\Walnut64.exe, LICENSE, CREDITS.md, README.md "staging\$portable"
Copy-Item licenses "staging\$portable\licenses" -Recurse
Compress-Archive -Path "staging\$portable" -DestinationPath "dist\$portable.zip"
Copy-Item source.zip "dist\Walnut64-$version-source.zip"
Move-Item dist\Walnut64.exe "dist\$portable.exe"
Remove-Item staging -Recurse -Force
Invoke-Step python @("installer\sha256sums.py", "dist")
Write-Host "Release files are in $(Resolve-Path dist)"
