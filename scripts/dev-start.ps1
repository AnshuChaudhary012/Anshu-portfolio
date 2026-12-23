<#
.SYNOPSIS
  Safely starts the anshu-portfolio Next.js dev server in the foreground.

.DESCRIPTION
  - Checks whether the target port is already in use and refuses to spawn a duplicate server.
  - Runs Next.js directly with Node.js (avoids PowerShell ExecutionPolicy blocks on npm.ps1).
  - Writes .dev-server.json so scripts\dev-stop.ps1 can verify project ownership.
  - Keeps the server attached to this terminal so Ctrl+C stops it cleanly.
#>
[CmdletBinding()]
param(
  [ValidateRange(1, 65535)]
  [int]$Port = 3000,
  [switch]$Clean
)

$ErrorActionPreference = "Stop"

$ProjectRoot = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot ".."))
$NextBin = Join-Path $ProjectRoot "node_modules\next\dist\bin\next"
$StateFile = Join-Path $ProjectRoot ".dev-server.json"

if (-not (Test-Path -LiteralPath $NextBin)) {
  Write-Error "Next.js binary not found at '$NextBin'. Run 'npm.cmd install' in '$ProjectRoot' first."
  exit 1
}

$NodeCmd = Get-Command node -ErrorAction SilentlyContinue
if (-not $NodeCmd) {
  Write-Error "Node.js ('node') was not found on PATH."
  exit 1
}
$NodeExe = $NodeCmd.Source

# Refuse to start if the requested port is already listening.
$listeners = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
if ($listeners) {
  $listenerPids = $listeners | Select-Object -ExpandProperty OwningProcess -Unique
  Write-Host "Port $Port is already in use:" -ForegroundColor Yellow
  foreach ($ownerPid in $listenerPids) {
    $proc = Get-CimInstance Win32_Process -Filter "ProcessId=$ownerPid" -ErrorAction SilentlyContinue
    if ($proc) {
      Write-Host "  PID $($proc.ProcessId) | $($proc.Name) | $($proc.CommandLine)"
      if ($proc.CommandLine -and $proc.CommandLine.IndexOf($ProjectRoot, [System.StringComparison]::OrdinalIgnoreCase) -ge 0) {
        Write-Host "  -> Looks like this project. Stop it with: powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\dev-stop.ps1 -Port $Port" -ForegroundColor Cyan
      } else {
        Write-Host "  -> Owned by another process/project. Start on a different port with: -Port 3001" -ForegroundColor Cyan
      }
    } else {
      Write-Host "  PID $ownerPid (process details unavailable)"
    }
  }
  exit 1
}

if ($Clean) {
  $NextCacheDir = [System.IO.Path]::GetFullPath((Join-Path $ProjectRoot ".next"))
  $expectedPrefix = $ProjectRoot.TrimEnd('\') + '\'
  if (-not $NextCacheDir.StartsWith($expectedPrefix, [System.StringComparison]::OrdinalIgnoreCase)) {
    Write-Error "Refusing to clean unexpected path: '$NextCacheDir'"
    exit 1
  }
  if (Test-Path -LiteralPath $NextCacheDir) {
    Write-Host "Removing build cache: $NextCacheDir" -ForegroundColor Cyan
    Remove-Item -LiteralPath $NextCacheDir -Recurse -Force
  } else {
    Write-Host "No .next cache directory found; nothing to clean."
  }
}

$launcherProc = Get-Process -Id $PID
$state = [ordered]@{
  projectRoot = $ProjectRoot
  port        = $Port
  launcherPid = $PID
  startedAt   = $launcherProc.StartTime.ToUniversalTime().ToString("o")
}

Push-Location -LiteralPath $ProjectRoot
try {
  $state | ConvertTo-Json | Set-Content -LiteralPath $StateFile -Encoding UTF8
  Write-Host "Starting anshu-portfolio in foreground at http://localhost:$Port" -ForegroundColor Green
  Write-Host "Press Ctrl+C in this terminal (or run scripts\dev-stop.ps1 -Port $Port) to stop cleanly." -ForegroundColor Gray

  # Run directly in the foreground (never Start-Process detached) so closing/Ctrl+C tears down the server.
  & $NodeExe $NextBin dev --port $Port
  exit $LASTEXITCODE
}
finally {
  Pop-Location
  if (Test-Path -LiteralPath $StateFile) {
    try {
      $saved = Get-Content -LiteralPath $StateFile -Raw | ConvertFrom-Json
      if ($saved.launcherPid -eq $PID) {
        Remove-Item -LiteralPath $StateFile -Force -ErrorAction SilentlyContinue
      }
    } catch {
      # Leave state file alone if it cannot be parsed while another instance might own it.
    }
  }
}
