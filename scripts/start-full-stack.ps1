param(
    [ValidateSet('web', 'phone')]
    [string]$Mode = 'web'
)

$ErrorActionPreference = 'Stop'

$mobileRoot = Split-Path -Parent $PSScriptRoot
$apiRoot = Join-Path (Split-Path -Parent $mobileRoot) 'diamond-metrics-api'
$apiPython = Join-Path $apiRoot 'venv\Scripts\python.exe'

if (-not (Test-Path -LiteralPath $apiPython)) {
    throw "API Python environment not found at $apiPython"
}

function Get-LanIPv4Address {
    $adapter = [System.Net.NetworkInformation.NetworkInterface]::GetAllNetworkInterfaces() |
        Where-Object {
            $_.OperationalStatus -eq [System.Net.NetworkInformation.OperationalStatus]::Up -and
            $_.NetworkInterfaceType -ne [System.Net.NetworkInformation.NetworkInterfaceType]::Loopback -and
            $_.NetworkInterfaceType -ne [System.Net.NetworkInformation.NetworkInterfaceType]::Tunnel -and
            ($_.GetIPProperties().GatewayAddresses | Where-Object {
                $_.Address.AddressFamily -eq [System.Net.Sockets.AddressFamily]::InterNetwork
            })
        } |
        Sort-Object -Property @{ Expression = {
            if ($_.NetworkInterfaceType -eq [System.Net.NetworkInformation.NetworkInterfaceType]::Wireless80211) { 0 } else { 1 }
        } } |
        Select-Object -First 1

    if (-not $adapter) {
        throw 'Could not find an active Wi-Fi or Ethernet connection with an IPv4 gateway.'
    }

    $address = $adapter.GetIPProperties().UnicastAddresses |
        Where-Object {
            $_.Address.AddressFamily -eq [System.Net.Sockets.AddressFamily]::InterNetwork -and
            $_.Address.ToString() -notlike '169.254.*'
        } |
        Select-Object -First 1 -ExpandProperty Address

    if (-not $address) {
        throw 'Could not find a usable LAN IPv4 address.'
    }

    return $address.ToString()
}

Push-Location $apiRoot
try {
    Write-Host 'Starting PostgreSQL...' -ForegroundColor Cyan
    & docker compose up -d db
    if ($LASTEXITCODE -ne 0) {
        throw 'Docker Compose could not start PostgreSQL.'
    }
}
finally {
    Pop-Location
}

$apiProcess = Start-Process -FilePath $apiPython `
    -ArgumentList @('-m', 'uvicorn', 'app.main:app', '--host', '0.0.0.0', '--port', '8000', '--reload') `
    -WorkingDirectory $apiRoot `
    -WindowStyle Hidden `
    -PassThru

$gameSyncProcess = $null
try {
    $logDirectory = Join-Path $mobileRoot '.expo\logs'
    New-Item -ItemType Directory -Path $logDirectory -Force | Out-Null
    $gameSyncProcess = Start-Process -FilePath $apiPython `
        -ArgumentList @('-u', '-m', 'app.sync_games', '--watch') `
        -WorkingDirectory $apiRoot -WindowStyle Hidden -PassThru `
        -RedirectStandardOutput (Join-Path $logDirectory 'game-sync.log') `
        -RedirectStandardError (Join-Path $logDirectory 'game-sync-error.log')
    Write-Host "Game sync logs: $logDirectory\game-sync-error.log" -ForegroundColor DarkGray
    Write-Host 'Waiting for FastAPI...' -ForegroundColor Cyan
    $apiReady = $false

    for ($attempt = 1; $attempt -le 30; $attempt++) {
        if ($apiProcess.HasExited) {
            throw "FastAPI stopped during startup with exit code $($apiProcess.ExitCode)."
        }

        try {
            $health = Invoke-RestMethod -Uri 'http://127.0.0.1:8000/health' -TimeoutSec 1
            if ($health.status -eq 'ok') {
                $apiReady = $true
                break
            }
        }
        catch {
            Start-Sleep -Milliseconds 500
        }
    }

    if (-not $apiReady) {
        throw 'FastAPI did not become healthy at http://127.0.0.1:8000/health.'
    }

    if ($Mode -eq 'phone') {
        $lanAddress = Get-LanIPv4Address
        $env:EXPO_PUBLIC_API_URL = "http://${lanAddress}:8000"
        $expoArguments = @('expo', 'start', '--lan', '--web')
        Write-Host "Starting Expo Go + Web with API URL: $env:EXPO_PUBLIC_API_URL" -ForegroundColor Green
    }
    else {
        $env:EXPO_PUBLIC_API_URL = 'http://127.0.0.1:8000'
        $expoArguments = @('expo', 'start', '--web')
        Write-Host "Starting Expo Web with API URL: $env:EXPO_PUBLIC_API_URL" -ForegroundColor Green
    }

    Push-Location $mobileRoot
    try {
        & npx @expoArguments
        $expoExitCode = $LASTEXITCODE
    }
    finally {
        Pop-Location
    }

    exit $expoExitCode
}
finally {
    if ($gameSyncProcess -and -not $gameSyncProcess.HasExited) {
        Write-Host 'Stopping game sync...' -ForegroundColor DarkGray
        & taskkill.exe /PID $gameSyncProcess.Id /T /F | Out-Null
    }
    if ($apiProcess -and -not $apiProcess.HasExited) {
        Write-Host 'Stopping FastAPI...' -ForegroundColor DarkGray
        & taskkill.exe /PID $apiProcess.Id /T /F | Out-Null
    }
}
