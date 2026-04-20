# Diamond Metrics Mobile

React Native app for viewing baseball stats.

## Prerequisites

- Node.js installed
- Backend API running (see diamond-metrics-api repo)

## Setup

1. **Install dependencies:**
```bash
   npm install
```

2. **Update API URL:**

   Open `src/services/api.js` and set your IP address:
```javascript
   const API_URL = 'http://YOUR_IP_HERE:8000'
```

Find your IP:
```bash
   ipconfig
```
Look for WiFi IPv4 Address (like `192.168.x.x` or `10.0.0.x`)

3. **Start the app:**
```bash
   npm start
```

4. **View the app:**
    - Press `w` for web browser
    - Or scan QR code with Expo Go app on your phone

## Important

- Backend must be running first
- For phone: Computer and phone must be on same WiFi
- Start backend with: `uvicorn app.main:app --reload --host 0.0.0.0`

## Troubleshooting

**Can't load data:**
- Check backend is running
- Verify API_URL has correct IP address
- Make sure devices on same WiFi