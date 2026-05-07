# 🇮🇳 BHARATDRIVE — Android Studio Setup & Run Guide

This project is fully prepared to run as a native Android application inside **Android Studio** using **Capacitor**. This allows you to compile, run on physical devices, simulate on an Android Emulator, and bundle a ready-to-install Android APK.

---

## 🛠️ Step 1: Install Android Prerequisites on Your PC
Make sure you have the following installed on your machine:
1. **Node.js** (v18 or higher)
2. **Android Studio** (Giraffe, Hedgehog, or newer)
3. **Android SDK** (API Level 33 or 34 recommended) with **Command Line Tools** configured.

---

## 🚀 Step 2: Build and Export to Android Studio
Run the following commands in your project directory terminal:

### 1. Build the Web Assets
This compiles the high-performance React and Tailwind CSS assets into the `dist/` folder:
```bash
npm run build
```

### 2. Install the Native Android Platform Dependency
Add the native Android wrapper to the project:
```bash
npm install @capacitor/android
```

### 3. Generate the Android Studio Project folder
This command reads `capacitor.config.ts` and automatically creates a native `/android` Gradle folder:
```bash
npx cap add android
```

### 4. Sync the Assets
This copies the React app, styling, and images directly into the native Android folder assets:
```bash
npx cap sync
```

---

## 💻 Step 3: Open & Run in Android Studio

1. Open **Android Studio**.
2. Click **Open an Existing Project** or **File > Open**.
3. Select the **`android`** folder inside this project directory.
4. Wait for Gradle to finish downloading dependencies and syncing the project (usually takes 1-2 minutes).

Important: do not open WhatsApp Desktop or any installed phone app. The screenshot you shared is **WhatsApp for Windows**, not the BHARATDRIVE Android app. You must open this project's generated **`android`** folder in **Android Studio**.

If Android Studio opens the wrong application:
1. In Android Studio, look at the top toolbar near the green Run button.
2. The run configuration must be **`app`**, not WhatsApp or another package.
3. The selected device must be an emulator such as **Pixel_7_API_34** or your connected Android phone.
4. Click **Run** only after selecting the **`app`** module.
5. On the emulator or phone, the installed app name should be **BHARATDRIVE**.

### 📱 Running on an Emulator or Physical Device:
* **For Emulator**: Click on the device manager in Android Studio, select a device (e.g. Pixel 7), and click the green **Run (Play)** button in the top menu bar.
* **For Physical Android Device**: Enable **USB Debugging** on your phone (under Developer Options), connect it via USB, select your phone in Android Studio's device selector, and click **Run**.

### ✅ Quick Correct Run Checklist
Use this checklist if another interface opens:
1. Close WhatsApp Desktop completely.
2. Open terminal inside this BHARATDRIVE project folder.
3. Run `npm install`.
4. Run `npm run build`.
5. Run `npx cap add android` only once. If the `android` folder already exists, skip this.
6. Run `npx cap sync android`.
7. Open Android Studio and select this path: `BHARATDRIVE/android`.
8. Choose run configuration: `app`.
9. Choose emulator/phone device.
10. Press the green Run button.

---

## 📦 Step 4: Building the APK for Installation

To share the app with friends or test it directly on any Android phone without Android Studio:
1. Inside Android Studio, go to the top menu and select **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
2. Android Studio will compile the Gradle task. Once finished, a notification popup will appear at the bottom right.
3. Click **Locate** in the notification.
4. You will find `app-debug.apk` inside `android/app/build/outputs/apk/debug/`.
5. Copy this file to your Android device and install it instantly!

---

## 🔋 Android Native Features Pre-configured:
* **RTO GPS Tracking**: Runs on native WebView geolocation coordinates.
* **Responsive Layouts**: Designed using Tailwind mobile-first breakpoints (`sm:`, `md:`, `lg:`) to fit screens of all sizes (foldables, tablets, and mobile phones).
* **Payment Simulator**: Compatible with UPI deep links on real Android devices.

---

## 🔐 Role-Based Login Routes
The app now starts with protected authentication screens:
1. `/login` - single login page for Customer, Driver, and Admin.
2. `/register` - single registration page where the user selects a role.
3. `/customer-dashboard` - only Customer sessions can open this route.
4. `/driver-dashboard` - only Driver sessions can open this route.
5. `/admin-dashboard` - only Admin sessions can open this route.

If a user manually opens a route that does not match their authenticated role, the app shows:
`Access Denied / Unauthorized`

For this Android prototype, user records and role sessions are stored in localStorage as a lightweight local database. For production, connect the same flow to a backend API with hashed passwords and JWT/session tokens.
