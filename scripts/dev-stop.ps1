<#
.SYNOPSIS
  Safely stops ONLY the anshu-portfolio dev server on the specified port.

.DESCRIPTION
  Inspects processes listening on -Port (default 3000) and optional .dev-server.json metadata.
  Refuses to terminate any unrelated Node.js, Antigravity, Gemini plugin, VS Code, or Chrome process.
#>
[CmdletBinding()]
param(
  [ValidateRange(1, 65535)]
  [int]$Port = 3000
)

$ErrorActionPreference = "Stop"

$ProjectRoot = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot ".."))
$StateFile = Join-Path $ProjectRoot ".dev-server.json"

$ProtectedPattern = '(?i)(antigravity|\.gemini|\\mcp\\|mcp-server|code\.exe|vscode|language_server|chrome\.exe|explorer\.exe)'

function Get-ProcessInfo {
  param([int]$ProcessId)
  return Get-CimInstance Win32_Process -Filter "ProcessId=$ProcessId" -ErrorAction SilentlyContinue
}

function Is-ProtectedProcess {
  param($Proc)
  if (-not $Proc) { return $true }
  $haystack = "$($Proc.Name) $($Proc.ExecutablePath) $($Proc.CommandLine)"
  return ($haystack -match $ProtectedPattern)
}

function Get-ProjectState {
  if (-not (Test-Path -LiteralPath $StateFile)) { return $null }
  try {
    $data = Get-Content -LiteralPath $StateFile -Raw | ConvertFrom-Json
    if ($data.projectRoot -and ([System.IO.Path]::GetFullPath($data.projectRoot) -ieq $ProjectRoot)) {
      return $data
    }
  } catch {
    return $null
  }
  return $null
}

function Test-LauncherMatchesState {
  param($State)
  if (-not $State -or -not $State.launcherPid) { return $false }
  $p = Get-Process -Id ([int]$State.launcherPid) -ErrorAction SilentlyContinue
  if (-not $p) { return $false }
  if (-not $State.startedAt) { return $false }
  try {
    $expected = [DateTimeOffset]::Parse($State.startedAt).UtcDateTime
    $actual = $p.StartTime.ToUniversalTime()
    return ([Math]::Abs(($actual - $expected).TotalSeconds) -lt 5)
  } catch {
    return $false
  }
}

function Get-ProcessChain {
  param([int]$StartPid)
  $chain = @()
  $visited = @{}
  $current = $StartPid
  while ($current -gt 0 -and -not $visited.ContainsKey($current)) {
    $visited[$current] = $true
    $proc = Get-ProcessInfo -ProcessId $current
    if (-not $proc) { break }
    $chain += $proc
    $current = [int]$proc.ParentProcessId
  }
  return $chain
}

function Test-OwnedByProject {
  param(
    [int]$TargetPid,
    $State,
    [bool]$LauncherVerified
  )
  $chain = Get-ProcessChain -StartPid $TargetPid
  if ($chain.Count -eq 0) { return $null }

  $target = $chain[0]
  if (Is-ProtectedProcess -Proc $target) { return $null }
  if ($target.Name -ine "node.exe") { return $null }

  # Case 1: Target itself references this exact project path.
  if ($target.CommandLine -and $target.CommandLine.IndexOf($ProjectRoot, [System.StringComparison]::OrdinalIgnoreCase) -ge 0) {
    return $target
  }

  # Case 2: Target is a Next.js dev worker/server child whose ancestor matches this project.
  $isNextWorker = $target.CommandLine -and ($target.CommandLine -match '(?i)(next[\\/]dist[\\/]server[\\/]lib[\\/]start-server|next[\\/]dist[\\/]bin[\\/]next|node_modules[\\/]\.bin[\\/]next)')
  $isChildOfProjectNode = $false
  $rootNode = $null

  for ($i = 1; $i -lt $chain.Count; $i++) {
    $ancestor = $chain[$i]
    if (Is-ProtectedProcess -Proc $ancestor) { break }

    if ($ancestor.CommandLine -and $ancestor.CommandLine.IndexOf($ProjectRoot, [System.StringComparison]::OrdinalIgnoreCase) -ge 0) {
      if ($ancestor.Name -ieq "node.exe") {
        $isChildOfProjectNode = $true
        $rootNode = $ancestor
        break
      }
      if ($LauncherVerified -and $ancestor.ProcessId -eq [int]$State.launcherPid) {
        $isChildOfProjectNode = $true
        $rootNode = $target
        break
      }
    }

    if ($LauncherVerified -and $ancestor.ProcessId -eq [int]$State.launcherPid) {
      $isChildOfProjectNode = $true
      $rootNode = $target
      break
    }
  }

  if ($isChildOfProjectNode -or ($isNextWorker -and $isChildOfProjectNode)) {
    return $rootNode
  }

  # Case 3: Target is Next.js start-server.js directly without full project path in ancestor
  # (e.g., started via 'npm run dev' where cmd.exe hides cwd). Inspect sibling/parent npm cmd only if cwd matches isn't needed:
  # Check via state port match only if we positively know it's not another project.
  if ($LauncherVerified -and $State.port -eq $Port) {
    $childMatch = Get-CimInstance Win32_Process -Filter "ParentProcessId=$([int]$State.launcherPid)" -ErrorAction SilentlyContinue |
      Where-Object { $_.ProcessId -eq $TargetPid -or $_.Name -ieq "node.exe" }
    if ($childMatch) {
      return $childMatch | Select-Object -First 1
    }
  }

  return $null
}

function Get-DescendantsBottomUp {
  param([int]$RootPid)
  $all = Get-CimInstance Win32_Process -ErrorAction SilentlyContinue
  $byParent = @{}
  foreach ($p in $all) {
    $ppid = [int]$p.ParentProcessId
    if (-not $byParent.ContainsKey($ppid)) { $byParent[$ppid] = @() }
    $byParent[$ppid] += $p
  }

  $ordered = New-Object System.Collections.Generic.List[object]
  $visited = @{}

  function Visit([int]$id) {
    if ($visited.ContainsKey($id)) { return }
    $visited[$id] = $true
    if ($byParent.ContainsKey($id)) {
      foreach ($child in $byParent[$id]) {
        Visit ([int]$child.ProcessId)
      }
    }
    $self = $all | Where-Object { [int]$_.ProcessId -eq $id } | Select-Object -First 1
    if ($self) { $ordered.Add($self) }
  }

  Visit $RootPid
  return $ordered
}

$state = Get-ProjectState
$launcherVerified = Test-LauncherMatchesState -State $state

$listeners = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
$listenerPids = @()
if ($listeners) {
  $listenerPids = @($listeners | Select-Object -ExpandProperty OwningProcess -Unique)
}

if ($listenerPids.Count -eq 0 -and -not $launcherVerified) {
  Write-Host "No server is listening on port $Port." -ForegroundColor Green
  if (Test-Path -LiteralPath $StateFile) {
    Remove-Item -LiteralPath $StateFile -Force -ErrorAction SilentlyContinue
    Write-Host "Cleaned up stale .dev-server.json." -ForegroundColor Gray
  }
  exit 0
}

$rootsToStop = @{}
$foreignPids = @()

foreach ($ownerPid in $listenerPids) {
  $ownerProc = Get-ProcessInfo -ProcessId $ownerPid
  $verifiedRoot = Test-OwnedByProject -TargetPid $ownerPid -State $state -LauncherVerified $launcherVerified
  if ($verifiedRoot) {
    $rootsToStop[[int]$verifiedRoot.ProcessId] = $verifiedRoot
    # Also stop the listening worker itself if different from root.
    if ($ownerProc -and -not (Is-ProtectedProcess -Proc $ownerProc) -and $ownerProc.Name -ieq "node.exe") {
      $rootsToStop[[int]$ownerProc.ProcessId] = $ownerProc
    }
  } else {
    $foreignPids += $ownerPid
  }
}

# If dev-start.ps1 is still active on this port with a verified PID, include its node children.
if ($launcherVerified -and $state.port -eq $Port) {
  $launcherChildren = Get-CimInstance Win32_Process -Filter "ParentProcessId=$([int]$state.launcherPid)" -ErrorAction SilentlyContinue
  foreach ($c in $launcherChildren) {
    if ($c.Name -ieq "node.exe" -and -not (Is-ProtectedProcess -Proc $c)) {
      $rootsToStop[[int]$c.ProcessId] = $c
    }
  }
}

if ($foreignPids.Count -gt 0 -and $rootsToStop.Count -eq 0) {
  Write-Host "Refusing to terminate unverified process(es) on port ${Port}:" -ForegroundColor Red
  foreach ($fp in $foreignPids) {
    $proc = Get-ProcessInfo -ProcessId $fp
    if ($proc) {
      Write-Host "  PID $($proc.ProcessId) | $($proc.Name) | $($proc.CommandLine)"
    } else {
      Write-Host "  PID $fp (details unavailable)"
    }
  }
  Write-Host "These processes could not be confirmed to belong to '$ProjectRoot'." -ForegroundColor Yellow
  exit 1
}

$stoppedCount = 0
foreach ($rootId in $rootsToStop.Keys) {
  $tree = Get-DescendantsBottomUp -RootPid $rootId
  foreach ($proc in $tree) {
    if (Is-ProtectedProcess -Proc $proc) {
      Write-Host "Skipping protected process PID $($proc.ProcessId) ($($proc.Name))." -ForegroundColor Yellow
      continue
    }
    if ($proc.ProcessId -eq $PID) { continue }
    $stillRunning = Get-Process -Id ([int]$proc.ProcessId) -ErrorAction SilentlyContinue
    if ($stillRunning) {
      Write-Host "Stopping project process PID $($proc.ProcessId) ($($proc.Name))..." -ForegroundColor Cyan
      Stop-Process -Id ([int]$proc.ProcessId) -Force -ErrorAction SilentlyContinue
      $stoppedCount++
    }
  }
}

# Wait briefly for Windows to release the socket.
$deadline = (Get-Date).AddSeconds(5)
do {
  Start-Sleep -Milliseconds 200
  $remaining = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
} while ($remaining -and (Get-Date) -lt $deadline)

if ($remaining) {
  Write-Host "Port $Port is still listening:" -ForegroundColor Red
  $remaining | Select-Object -ExpandProperty OwningProcess -Unique | ForEach-Object {
    $proc = Get-ProcessInfo -ProcessId $_
    if ($proc) { Write-Host "  PID $($proc.ProcessId) | $($proc.Name) | $($proc.CommandLine)" }
  }
  exit 1
}

if (Test-Path -LiteralPath $StateFile) {
  Remove-Item -LiteralPath $StateFile -Force -ErrorAction SilentlyContinue
}

Write-Host "Stopped $stoppedCount process(es). Port $Port is now free." -ForegroundColor Green
exit 0
