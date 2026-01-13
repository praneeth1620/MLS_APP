# MLS App - Setup and Run Guide

## Prerequisites

1. **Node.js** (v18 or higher recommended)
2. **npm** or **yarn** package manager
3. **Expo CLI** (optional, but recommended)
   ```bash
   npm install -g expo-cli
   ```

## Step 1: Install Dependencies

```bash
npm install
```

or if you're using yarn:

```bash
yarn install
```

## Step 2: Configure Environment Variables

Create a `.env` file in the root directory with your Firebase credentials:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
EXPO_PUBLIC_EAS_PROJECT_ID=your_eas_project_id
```

**Note:** If you don't have Firebase setup yet, you can:
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select an existing one
3. Enable Authentication (Email/Password)
4. Enable Firestore Database
5. Enable Storage
6. Copy your config values from Project Settings

## Step 3: Run the Application

### Option 1: Start Expo Development Server

```bash
npm start
```

or

```bash
expo start
```

This will:
- Start the Expo development server
- Show a QR code in the terminal
- Open Expo DevTools in your browser

### Option 2: Run on Specific Platform

**For Android:**
```bash
npm run android
```

**For iOS (Mac only):**
```bash
npm run ios
```

**For Web:**
```bash
npm run web
```

## Step 4: Run on Device/Emulator

### Using Expo Go App (Recommended for Development)

1. Install **Expo Go** on your phone:
   - [iOS App Store](https://apps.apple.com/app/expo-go/id982107779)
   - [Google Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)

2. Scan the QR code shown in your terminal with:
   - **iOS**: Camera app
   - **Android**: Expo Go app

### Using Android Emulator

1. Make sure Android Studio is installed
2. Start an Android emulator
3. Run `npm run android`

### Using iOS Simulator (Mac only)

1. Make sure Xcode is installed
2. Run `npm run ios`

## Step 5: Additional Setup (Optional)

### For Media Picker (Chat attachments)

Install additional packages:
```bash
npx expo install expo-image-picker expo-document-picker
```

### For Network Status Monitoring

```bash
npx expo install @react-native-community/netinfo
```

### For WebRTC Video Calls (React Native)

```bash
npm install react-native-webrtc
```

## Troubleshooting

### Common Issues:

1. **Port already in use:**
   - Kill the process using the port or use: `expo start --port 8082`

2. **Metro bundler cache issues:**
   ```bash
   npm start -- --clear
   ```

3. **Node modules issues:**
   ```bash
   rm -rf node_modules
   npm install
   ```

4. **Firebase connection errors:**
   - Verify your `.env` file has correct values
   - Make sure Firebase services are enabled in Firebase Console

5. **TypeScript errors:**
   - Run `npx tsc --noEmit` to check for type errors
   - Make sure all dependencies are installed

## Project Structure

```
MLS_app/
├── app/                 # App screens (file-based routing)
├── components/          # Reusable components
├── constants/           # App constants and config
├── context/             # React Context providers
├── hooks/               # Custom React hooks
├── services/            # API and service integrations
├── utils/               # Utility functions
└── assets/              # Images and static assets
```

## Next Steps

1. **Configure Firebase**: Set up your Firebase project with Authentication, Firestore, and Storage
2. **Set up Backend API**: Configure your backend API URL in `constants/config.ts`
3. **Test Authentication**: Try logging in/registering users
4. **Customize Theme**: Modify colors in `constants/colors.ts`
5. **Add Features**: Extend functionality as needed

## Development Tips

- Use Expo DevTools (opens automatically when you run `npm start`)
- Hot reloading is enabled by default
- Check the terminal for any errors or warnings
- Use React Native Debugger for advanced debugging



