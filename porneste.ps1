$ErrorActionPreference = 'Stop'
Set-Location -Path $PSScriptRoot

function Test-Node {
  try {
    $version = & node -v
    return [int]($version.TrimStart('v').Split('.')[0]) -ge 20
  } catch {
    return $false
  }
}

function Refresh-Path {
  $machine = [System.Environment]::GetEnvironmentVariable('Path', 'Machine')
  $user = [System.Environment]::GetEnvironmentVariable('Path', 'User')
  $env:Path = "$machine;$user"
}

if (-not (Test-Node)) {
  if (Get-Command winget -ErrorAction SilentlyContinue) {
    Write-Host 'Instalez Node.js.'
    winget install -e --id OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements
    Refresh-Path
  } else {
    Write-Host 'Lipsește Node.js 20+. Instalează-l de pe https://nodejs.org și rulează din nou porneste.ps1'
    exit 1
  }
}

node scripts/setup.mjs --start @args
