# Reusable Windows 11 Development Server Workflow

A practical, safe workflow for Next.js, Vite, and React projects on Windows 11 (especially when using PowerShell, Chrome, VS Code, and Antigravity).

---

## 1. Golden Rules

- **Never kill all Node.js processes** (`taskkill /IM node.exe /F` or `Stop-Process -Name node`). Antigravity, Gemini MCP plugins, and VS Code run essential `node.exe` processes.
- **Always run dev servers in the foreground** so pressing `Ctrl+C` tears them down cleanly.
- **Remember: Service Workers are scoped by origin (`http://localhost:3000`), not by folder.** A Service Worker registered by one project on port `3000` will hijack **every other project** you later run on port `3000`.
- **On Windows PowerShell 5.1**, if `npm` fails with `npm.ps1 cannot be loaded because running scripts is disabled`, use `npm.cmd` (for example `npm.cmd run dev`) or invoke `node` directly.

---

## 2. Starting Dev Servers Properly

Always start from the project folder in a normal visible terminal (so you can see logs and press `Ctrl+C` later):

| Framework | Command (PowerShell) | Default URL | Custom Port |
| --- | --- | --- | --- |
| **Next.js** | `npm.cmd run dev` | `http://localhost:3000` | `npx.cmd next dev --port 3001` |
| **Vite (React/TS/JS)** | `npm.cmd run dev` | `http://localhost:5173` | `npm.cmd run dev -- --port 5174` |
| **Create React App (legacy)** | `npm.cmd start` | `http://localhost:3000` | `$env:PORT=3001; npm.cmd start` |

> **Tip:** Assign different ports to different projects (e.g., `3000` for portfolio, `3001` for experiments, `5173` for Vite apps). That prevents both port conflicts and cross-project Service Worker / `localStorage` collisions.

---

## 3. Stopping Dev Servers Correctly

1. Switch to the terminal where the server is running.
2. Press **`Ctrl + C`**.
3. If prompted `Terminate batch job (Y/N)?`, press **`Y`** and **`Enter`**.
4. Avoid simply clicking the terminal close (`X`) button while the server is still running — on Windows, child `node.exe` workers can occasionally survive as orphaned processes.

---

## 4. Detecting Port Conflicts & Orphaned Server Processes

When `localhost:3000` behaves unexpectedly or a port says `EADDRINUSE`:

### Check what is listening on a specific port (PowerShell)

```powershell
$port = 3000
Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue |
  ForEach-Object {
    Get-CimInstance Win32_Process -Filter "ProcessId=$($_.OwningProcess)" |
      Select-Object ProcessId, ParentProcessId, Name, CommandLine
  } | Format-List
```

### Quick check using `netstat`

```powershell
netstat -ano | findstr :3000
```

Take the PID from the last column, then inspect it before doing anything:

```powershell
Get-CimInstance Win32_Process -Filter "ProcessId=<PID>" |
  Select-Object ProcessId, Name, CommandLine | Format-List
```

### Inspect ALL Node.js processes safely (read-only)

```powershell
Get-CimInstance Win32_Process -Filter "Name='node.exe'" |
  Select-Object ProcessId, ParentProcessId, CommandLine | Format-List
```

**How to tell what is safe to stop vs. what to leave alone:**

| CommandLine contains | What it is | Safe to stop? |
| --- | --- | --- |
| `<your-project-path>\node_modules\next\...` | Your Next.js server | **Yes** |
| `<your-project-path>\node_modules\vite\...` | Your Vite server | **Yes** |
| `.gemini\config\plugins\...` or `mcp` | Antigravity / Gemini plugin | **NO — leave running** |
| `Microsoft VS Code` or `vscode` | VS Code extension host | **NO — leave running** |
| Another project's folder path | Another app's server | Only if you meant to stop that project |

### Stop ONE verified PID

```powershell
Stop-Process -Id <VERIFIED_PID> -Force
```

Verify the port is released:

```powershell
Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue
```

(No output means nothing is listening.)

---

## 5. Handling Service Workers & Browser Caching

If a site **still loads when nothing is listening on its port**, it is almost certainly a **Service Worker** or browser cache — not a running server.

### One-time cleanup in Chrome

1. Open Chrome and navigate to `http://localhost:3000` (or the port in question).
2. Press **`F12`** to open DevTools → **Application** tab.
3. Click **Service Workers** on the left:
   - Check **Bypass for network** while debugging, or
   - Click **Unregister** next to any leftover worker (for example `http://localhost:3000/sw.js`).
4. Click **Storage** on the left → **Clear site data** (to wipe leftover `CacheStorage`, such as `localtunes-cache-v1`).
5. Alternatively, visit **`chrome://serviceworker-internals`**, find `Scope: http://localhost:3000/`, and click **Unregister**.
6. Close any extra tabs open to that `localhost` origin so the old Service Worker is immediately released.

### Hard reload (bypass HTTP cache)

- Press **`Ctrl + Shift + R`** (or open DevTools → Network → check **Disable cache** temporarily while debugging).
- Note for Next.js 16: keeping **Disable cache** on permanently can trigger a harmless dev warning about bypassed server caches; turn it back off once you're done debugging.

### Best practices for future projects

- **Do not register Service Workers in development** — guard registration with `if (process.env.NODE_ENV === "production")`.
- If you build a PWA locally, either run it on its own dedicated port (e.g., `4173` / `5175`) or unregister its SW when done.
- For Next.js apps that do NOT need a Service Worker, set `Cache-Control: no-store, must-revalidate` only in development (`process.env.NODE_ENV === "development"`).

---

## 6. Avoiding Unnecessary Background Processes

- Do not launch dev servers with `Start-Process` (unless you intentionally track and stop their PID) or `nohup` / detached shells.
- Keep one terminal tab per project server so you always know which servers are running.
- If a script wraps a server start, run it in the foreground and record its PID in a gitignored state file (like `.dev-server.json`) so a companion stop script can safely verify and stop only that project.
- Before restarting a project after a crash, run the port check in Section 4 instead of launching a second server on another random port.

---

## 7. Safely Cleaning Up a Project (Without Affecting Anything Else)

Inside the project folder only:

```powershell
# Next.js build/dev cache (safe to delete; regenerated on next start)
Remove-Item -LiteralPath .\.next -Recurse -Force -ErrorAction SilentlyContinue

# Vite cache (safe to delete; regenerated on next start)
Remove-Item -LiteralPath .\node_modules\.vite -Recurse -Force -ErrorAction SilentlyContinue
```

- Always double-check `Get-Location` before running `Remove-Item -Recurse -Force`.
- Never delete `%APPDATA%`, `.gemini`, `.vscode`, or global Node/npm caches just to fix one project.
- If you ever need to reinstall dependencies, delete only that project's `node_modules` folder (never `package-lock.json` unless intentionally upgrading) and run `npm.cmd ci`.
