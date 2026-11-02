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

2. **Configure the API URL:**

   Set your computer's Wi-Fi address in `.env.local`:
```dotenv
   EXPO_PUBLIC_API_URL=http://YOUR_IP_HERE:8000
```

Find your IP:
```bash
   ipconfig
```
Look for WiFi IPv4 Address (like `192.168.x.x` or `10.0.0.x`)

3. **Start the app:**
```bash
   npm run start:phone
```

   `start:phone` detects your LAN address automatically. To start PostgreSQL,
   FastAPI, game sync, and Expo together, run `npm run dev:phone` with the API
   repository in the sibling `diamond-metrics-api` directory. For the browser,
   use `npm run dev:web`.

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
- Verify `EXPO_PUBLIC_API_URL` has the correct IP address; restart Expo after changing `.env.local`
- Make sure devices on same WiFi
