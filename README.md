# 📱 TMS Driver Mobile App

## 🚀 Project Overview
TMS Driver App is a mobile application built using **React Native (Expo Dev Client)** that allows drivers to manage trips, view route points, track locations, and receive notifications.

---

## 🛠️ Tech Stack

### Frontend
- React Native (Expo)
- Expo Dev Client
- Axios
- React Navigation

### Backend
- Python (FastAPI / Flask)

#### Database 
- MYSQLite

---

## ✨ Features
- Driver Login
- Trip Management
- Route Points Handling
- Live Location Tracking
- Notifications
- Secure Token Storage

---

# 📦 notes
# Install Dependencies
npm install

# Install Expo Dependencies (if needed)
npx expo install expo
npx expo install expo-dev-client
npx expo install expo-location
npx expo install expo-notifications
npx expo install expo-secure-store
npx expo install expo-device
npx expo install expo-linear-gradient
npx expo install expo-status-bar

# Install React Native Libraries
npm install axios
npm install @react-navigation/native
npm install @react-navigation/native-stack
npm install @react-navigation/drawer
npm install react-native-gesture-handler
npm install react-native-reanimated
npm install react-native-screens
npm install react-native-safe-area-context
npm install react-native-maps
npm install react-native-webview
npm install @react-native-picker/picker
npm install @react-native-async-storage/async-storage

# ⚙️ Environment Setup
📁 Create .env file in root
EXPO_PUBLIC_API_URL=http://YOUR_IP:8000
Example:
EXPO_PUBLIC_API_URL=http://192.168.31.11:8000

# 📌 Usage in Code
const BASE_URL = process.env.EXPO_PUBLIC_API_URL;
used axiosInstance common for token

# ▶️ Running the Application
🔹 Step 1: Start Backend
python main.py
OR (FastAPI)
uvicorn main:app --reload

🔹 Step 2: Build Android App
npx expo run:android

🔹 Step 3: Start Metro Server
npx expo start

📱 Run on Physical Device
npx expo start --tunnel

🔁 Useful Commands
Clear Cache
npx expo start --clear

Check Installed Packages
npm list --depth=0

# Rebuild App
npx expo run:android --clean


# 📁 Project Structure ex
tms-driver-app/
│
├── src/
│   ├── api/
│   │   └── axiosInstance.js,authApi.js
│   ├── screens/
│   │   ├── dashboard/DashboardScreen.js
│   │   ├── trips/TripDetailsScreen.js
│   │   ├── trips/MapScreen.js
│   ├── context/
│   │   └── AuthContext.js
│   ├── utils/
│   │   └── notificationScheduler.js
│
├── App.js
├── package.json
├── .env

🌐 API Handling
Uses centralized axiosInstance
Automatically attaches:
Base URL
Authorization Token
🔐 Token Storage
Using:
expo-secure-store
Stores:
Login Token securely

# 📍 Features Explained
🚗 Trip Management
Fetch trips assigned to driver
View trip details

📌 Route Points
Add/update passenger pickup points

📍 Location Tracking
Uses expo-location

🔔 Notifications
Uses expo-notifications

# 🧪 Troubleshooting
❌ API Not Working
Check IP address
Ensure mobile & backend are on same network
❌ App Crash / Build Issue
npx expo run:android --clean
❌ Metro Issues
npx expo start --clear
❌ Location Not Working
Enable GPS
Grant permissions

# 📌 Important Notes
Always use .env for API URL
Do NOT hardcode URLs
Use axiosInstance for all API calls


# 🎯 Final Run Flow
# Start backend
python main.py

# Build app
npx expo run:android

# Start metro
npx expo start

# 📱 Android Emulator Setup (Android Studio)

## 🔹 1. Install Android Studio
Download and install:
👉 https://developer.android.com/studio

---

## 🔹 2. Install Required SDK Components

Open **Android Studio → SDK Manager**

Install:
- Android SDK Platform (latest)
- Android SDK Build-Tools
- Android Emulator
- Intel x86 Emulator Accelerator (HAXM) or Hypervisor

---

## 🔹 3. Create Android Virtual Device (AVD)

1. Open Android Studio  
2. Go to **Tools → Device Manager**  
3. Click **Create Device**  
4. Select device (Pixel 6 recommended)  
5. Select system image (API 33 or above)  
6. Click **Finish**

---

## ▶️ 4. Start Emulator

### Option 1: From Android Studio
- Go to **Device Manager**
- Click ▶️ (Play button)

---

### Option 2: From Command Line

List available emulators:
```bash
emulator -list-avds