# TaskMate

TaskMate is a cross-platform personal task manager built with React Native and TypeScript. It helps users capture, organize and track tasks with categories, priorities, due dates and lightweight analytics. Data is stored per-user in Firebase Firestore and users authenticate via Firebase Auth.

---

## Quick Links
- Project root: `App.tsx`
- Navigation: `src/navigation/AppNavigator.tsx`
- Main screens: `src/screens/*` (Home, AddTask, TaskDetails, Calendar, Completed, Statistics, Settings)
- Services: `src/services/*` (Firebase initialization and Firestore helpers)
- Components: `src/components/*` (TaskCard, FilterChips, EmptyState, SearchBar, etc.)
- Hooks: `src/hooks/useTasks.ts`

---

## Table of Contents
- Purpose
- Tech stack
- Local setup (development)
- Firebase setup
- Running on Android (device/emulator)
- Building a signed release (Android)
- Common troubleshooting
- Project structure
- Contributing
- License / Notes

---

## Purpose
TaskMate provides a minimal, fast interface for creating and tracking tasks. It focuses on:
- Quick task entry and editing
- Search and filter by status/category/priority
- Per-user persistence and realtime updates via Firebase
- A compact set of screens for day-to-day task management

---

## Tech stack
- React Native (0.82.x) with TypeScript
- React Navigation (bottom tabs + native stack)
- React Native Paper for UI primitives
- Firebase (Auth + Firestore)
- react-native-vector-icons for icons

---

## Local setup (development)
Prerequisites
- Node.js (LTS recommended) — this project expects Node >= 20 as configured in `package.json`.
- Java JDK (11 or compatible) and Android SDK (for Android builds)
- Android Studio (for SDK / AVD manager) is helpful but not required for adb/emulator use

Install dependencies
```powershell
cd C:\Users\Asus\Desktop\poject\TaskMate
npm install
# or for a clean reproducible install (with lockfile):
# npm ci
```

Start Metro
```powershell
npx react-native start --reset-cache
```

Run on an attached device or running emulator
```powershell
npx react-native run-android
```

Notes
- If you change native dependencies, run `cd android && .\gradlew clean` before `run-android` to force a native rebuild.
- Use `npx react-native doctor` to diagnose environment issues.

---

## Firebase setup (required for Auth + Firestore)
This project expects you to create your own Firebase project and add native configuration files.

1. Create a Firebase project at https://console.firebase.google.com/
2. Enable Firestore and Authentication (Email/Password or other providers you use).
3. Add Android app in Firebase settings and download `google-services.json`. Place it at:
   - `android/app/google-services.json`
4. (Optional iOS) Add iOS app and download `GoogleService-Info.plist` into the iOS project.

Security rules recommendation (simplest per-user block):
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/tasks/{taskId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

Important: Do NOT commit `google-services.json`, `android/key.properties`, or keystore files to version control. Add them to `.gitignore`.

---

## Build a signed Android release
1. Generate a keystore (if you don't have one):
```powershell
keytool -genkeypair -v -keystore android/app/my-release-key.keystore -alias taskmate-key -keyalg RSA -keysize 2048 -validity 10000
```
2. Add `android/key.properties` (example format):
```
storePassword=YOUR_STORE_PASSWORD
keyPassword=YOUR_KEY_PASSWORD
keyAlias=taskmate-key
storeFile=android/app/my-release-key.keystore
```
3. Ensure `android/app/build.gradle` reads `key.properties` into the `signingConfigs` section (this project includes that setup).
4. Build the signed AAB or APK:
```powershell
cd android
.\gradlew bundleRelease   # produces AAB
.\gradlew assembleRelease # produces signed APK
```
5. The artifacts will be in `android/app/build/outputs/`.

---

## Common troubleshooting
- "Missing icons in release": make sure `react-native-vector-icons` fonts are bundled. Rebuild release and reinstall app.
- "Hooks used outside component": ensure hook calls (useEffect/useState) are inside functional components (check `App.tsx`).
- Metro caching issues: use `npx react-native start --reset-cache`.
- If native build fails after dependency change: `cd android && .\gradlew clean` then rebuild.

---

## Project structure (high level)
```
TaskMate/
  App.tsx
  src/
    components/
    config/
    context/
    hooks/
    navigation/
    screens/
    services/
    theme/
    types/
  android/
  ios/
  package.json
```

Key files: `src/navigation/AppNavigator.tsx`, `src/screens/HomeScreen.tsx`, `src/screens/AddTaskScreen.tsx`, `src/services/firestore.ts`, `src/context/AuthContext.tsx`.

---

## Contributing
- Fork the repo and open a pull request against `main`.
- Keep changes focused and include tests for non-trivial logic when possible.
- Run lint and type checks before submitting:
```powershell
npm run lint
npx tsc --noEmit
```

---

## Notes & Security
- Keep API keys and platform files out of version control.
- Restrict Firebase API key usage in Google Cloud for production.
- Consider adding Crashlytics/Sentry for release monitoring.

---


