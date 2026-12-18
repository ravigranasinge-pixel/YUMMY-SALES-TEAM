# YUMMY FOODS — Sales Mobile App (.APK), Website & Firebase Backend Panel

Complete enterprise FMCG field-sales, distribution, and e-catalog platform for **YUMMY FOODS** (Spices, Premix Foods, Pickles & Noodles — Satara, Maharashtra).

## Project Structure

- **`mobile_app/`** — Flutter Android application wrapping all **9 Yummy Foods Stitch screens** with the upgraded Light + Dark theme, unified 19-module sidebar + mobile bottom navigation bar, offline asset server, fixed local avatars, and live Firebase Auth + Cloud Firestore sync.
- **`website/`** — React + TypeScript + Tailwind CSS public brand website + interactive 9-screen preview + APK download portal + full **Firebase Backend Admin Panel** (`#/admin`).
- **`firebase/`** — Production-grade `firestore.rules` (least-privilege RBAC across `users`, `products`, `orders`, `employees`, `partners`, `leave_requests`, `tada_claims`, `dsr_reports`, `member_notes`, `activities`, `app_settings`), `firebase.json`, and `firestore.indexes.json`.

## Quick Start

### 1. Run the Website & Backend Panel Locally
```powershell
cd "d:\ANTIGRAVITY\Yummy Foods\website"
npm.cmd install
npm.cmd run dev
```
- Open the public website at `http://localhost:5173`
- Click **Backend Panel** (or go to `/#/admin`)
- Download the Android APK directly from `/downloads/yummy-foods-sales.apk`

### 2. Connect Your Firebase Project
1. Open the Firebase Console and enable **Authentication (Email/Password)** and **Cloud Firestore**.
2. Deploy security rules from `firebase/firestore.rules`:
   ```powershell
   cd "d:\ANTIGRAVITY\Yummy Foods\firebase"
   npx.cmd firebase-tools@latest deploy --only firestore:rules
   ```
3. In the Backend Panel (`/#/admin`), paste your Firebase Web Config JSON (`apiKey`, `authDomain`, `projectId`, etc.) and click **Save & Connect Firebase**.
4. Sign in with Firebase Auth and click **Seed Firestore** to populate all 21 official SKUs, team hierarchy, partners, orders, DSRs, leaves, and TA/DA claims.

### 3. Rebuild the Android `.APK`
```powershell
cd "d:\ANTIGRAVITY\Yummy Foods\mobile_app"
flutter build apk --release
```
The release APK is generated at `mobile_app/build/app/outputs/flutter-apk/app-release.apk` and copied to `website/public/downloads/yummy-foods-sales.apk`.
