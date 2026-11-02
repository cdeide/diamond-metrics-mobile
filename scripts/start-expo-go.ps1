$ErrorActionPreference = 'Stop'

$activeAdapter = [System.Net.NetworkInformation.NetworkInterface]::GetAllNetworkInterfaces() |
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

if (-not $activeAdapter) {
    throw 'Could not find an active Wi-Fi or Ethernet connection with an IPv4 gateway.'
}

$lanAddress = $activeAdapter.GetIPProperties().UnicastAddresses |
    Where-Object {
        $_.Address.AddressFamily -eq [System.Net.Sockets.AddressFamily]::InterNetwork -and
        $_.Address.ToString() -notlike '169.254.*'
    } |
    Select-Object -First 1 -ExpandProperty Address |
    ForEach-Object { $_.ToString() }

if (-not $lanAddress) {
    throw 'Could not find a usable LAN IPv4 address.'
}

$env:EXPO_PUBLIC_API_URL = "http://${lanAddress}:8000"

Write-Host "Starting Expo Go with API URL: $env:EXPO_PUBLIC_API_URL" -ForegroundColor Cyan
Write-Host 'The FastAPI server must be running with --host 0.0.0.0 --port 8000.' -ForegroundColor DarkGray

& npx expo start --lan
exit $LASTEXITCODE
