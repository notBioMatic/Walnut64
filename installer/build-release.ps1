#Requires -Version 5.1
<#
  Builds a Woodpush release on Windows into dist\:
    Woodpush-<ver>-setup-x64.exe     Inno Setup installer
    Woodpush-<ver>-portable-x64.exe  standalone executable
    Woodpush-<ver>-portable-x64.zip  executable + LICENSE, CREDITS, README, licenses\
    Woodpush-<ver>-source.zip        allowlisted corresponding source (same as embedded)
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
Invoke-Step python @("check_branding.py")
Invoke-Step go @("run", "github.com/tc-hib/go-winres@latest", "make", "--in", "winres.json", "--arch", "amd64")
Invoke-Step python @("package.py")
Invoke-Step python @("check_branding.py", "--zip", "source.zip")
Invoke-Step python @("-B", "-m", "unittest", "package_test.py")

$env:GOOS = "windows"; $env:GOARCH = "amd64"
Invoke-Step go @("build", "-mod=vendor", "-buildvcs=false", "-trimpath", "-ldflags=-s -w -H=windowsgui", "-o", "dist\Woodpush.exe", ".")
Invoke-Step $InnoCompiler @("/DAppVersion=$version", "installer\Woodpush.iss")

$portable = "Woodpush-$version-portable-x64"
New-Item -ItemType Directory "staging\$portable" | Out-Null
Copy-Item dist\Woodpush.exe, LICENSE, CREDITS.md, README.md "staging\$portable"
Copy-Item licenses "staging\$portable\licenses" -Recurse
Compress-Archive -Path "staging\$portable" -DestinationPath "dist\$portable.zip"
Copy-Item source.zip "dist\Woodpush-$version-source.zip"
Move-Item dist\Woodpush.exe "dist\$portable.exe"
Remove-Item staging -Recurse -Force
Invoke-Step python @("installer\sha256sums.py", "dist")
Write-Host "Release files are in $(Resolve-Path dist)"
