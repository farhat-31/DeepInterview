# Starts the DeepInterview agent API on this PC, exposes it through a
# Cloudflare quick tunnel, and points the deployed Worker (havins-technology)
# at the new tunnel URL. Keep this window open while using the site.
#
# Run:  powershell -ExecutionPolicy Bypass -File .\start-backend.ps1

$ErrorActionPreference = "Stop"
$root = $PSScriptRoot
$log  = Join-Path $env:TEMP "deepinterview-tunnel.log"
$cloudflared = "C:\Program Files (x86)\cloudflared\cloudflared.exe"

# 1. Agent API (skip if already running on :8000)
$up = $false
try { $up = (Invoke-WebRequest http://127.0.0.1:8000/health -UseBasicParsing -TimeoutSec 3).StatusCode -eq 200 } catch {}
if (-not $up) {
    Write-Host "Starting agent API on http://127.0.0.1:8000 ..."
    $env:PYTHONPATH = Join-Path $root "apps\agent\src"
    $agent = Start-Process -FilePath (Join-Path $root "apps\agent\.venv\Scripts\python.exe") `
        -ArgumentList "-m","uvicorn","deepinterview_agent.app:app","--host","127.0.0.1","--port","8000" `
        -WorkingDirectory $root -PassThru -NoNewWindow
    for ($i = 0; $i -lt 60 -and -not $up; $i++) {
        Start-Sleep 1
        try { $up = (Invoke-WebRequest http://127.0.0.1:8000/health -UseBasicParsing -TimeoutSec 3).StatusCode -eq 200 } catch {}
    }
    if (-not $up) { throw "Agent API did not start." }
}
Write-Host "Agent API is up."

# 2. Quick tunnel
if (Test-Path $log) { Remove-Item $log -Force }
$tunnel = Start-Process -FilePath $cloudflared `
    -ArgumentList "tunnel","--url","http://127.0.0.1:8000","--no-autoupdate","--logfile",$log `
    -PassThru -WindowStyle Hidden
$url = $null
for ($i = 0; $i -lt 60 -and -not $url; $i++) {
    Start-Sleep 1
    if (Test-Path $log) {
        $m = Select-String -Path $log -Pattern 'https://[a-z0-9-]+\.trycloudflare\.com' | Select-Object -First 1
        if ($m) { $url = $m.Matches[0].Value }
    }
}
if (-not $url) { throw "Tunnel URL not found; see $log" }
Write-Host "Tunnel: $url"

# 3. Point the Worker at the tunnel
Push-Location (Join-Path $root "apps\web")
$url | npx wrangler secret put AGENT_API_URL
Pop-Location

Write-Host ""
Write-Host "Backend live. Site: https://havins-technology.cloudgcp08.workers.dev"
Write-Host "Leave this window open. Press Ctrl+C to stop."
try { Wait-Process -Id $tunnel.Id } finally {
    if ($tunnel -and -not $tunnel.HasExited) { Stop-Process -Id $tunnel.Id -Force }
    if ($agent  -and -not $agent.HasExited)  { Stop-Process -Id $agent.Id -Force }
}
