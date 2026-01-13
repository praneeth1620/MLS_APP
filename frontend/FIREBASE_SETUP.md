# Firebase Setup Guide

## Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"** or select an existing project
3. Enter your project name (e.g., "MLS App")
4. Follow the setup wizard

## Step 2: Get Your Firebase Configuration

1. In Firebase Console, click on the **gear icon (⚙️)** next to "Project Overview"
2. Select **"Project settings"**
3. Scroll down to the **"Your apps"** section
4. Click on the **Web icon (`</>`)** to add a web app
5. Register your app:
   - Enter an app nickname (e.g., "MLS App Web")
   - Optionally enable Firebase Hosting (not required for now)
   - Click **"Register app"**
6. Copy the configuration object that looks like this:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project-id.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

## Step 3: Create .env File

1. In your project root directory (`C:\Users\HP\OneDrive\Desktop\MLS_app`), create a file named `.env`
2. Copy the template from `.env.example` and fill in your Firebase credentials:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=AIzaSy... (your actual API key)
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
EXPO_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123
```

**Important Notes:**
- Replace all placeholder values with your actual Firebase config values
- Do NOT use quotes around the values
- Make sure there are no spaces around the `=` sign
- The `.env` file should be in the root directory (same level as `package.json`)

## Step 4: Enable Firebase Services

### Enable Authentication

1. In Firebase Console, go to **"Authentication"** in the left sidebar
2. Click **"Get started"**
3. Go to the **"Sign-in method"** tab
4. Enable **"Email/Password"**:
   - Click on "Email/Password"
   - Toggle "Enable" to ON
   - Click "Save"

### Enable Firestore Database (Optional - for chat/features)

1. Go to **"Firestore Database"** in the left sidebar
2. Click **"Create database"**
3. Start in **test mode** (for development)
4. Choose a location for your database
5. Click "Enable"

### Enable Storage (Optional - for file uploads)

1. Go to **"Storage"** in the left sidebar
2. Click **"Get started"**
3. Start in **test mode** (for development)
4. Use the same location as Firestore
5. Click "Done"

## Step 5: Restart Your Development Server

After creating/updating the `.env` file:

1. Stop your current development server (Press `Ctrl+C`)
2. Clear the cache:
   ```bash
   npm start -- --clear
   ```
3. Or restart normally:
   ```bash
   npm start
   ```

## Step 6: Verify Configuration

The app should now:
- Load without Firebase errors
- Allow you to register/login users
- Store user data in Firebase

## Troubleshooting

### "Invalid API Key" Error

- Double-check that you copied the API key correctly (no extra spaces)
- Make sure the `.env` file is in the root directory
- Restart the development server after creating/updating `.env`
- Check that all environment variables start with `EXPO_PUBLIC_`

### Environment Variables Not Loading

- Expo requires the `EXPO_PUBLIC_` prefix for environment variables
- Make sure you restarted the server after creating `.env`
- Try clearing cache: `npm start -- --clear`

### Firebase Services Not Working

- Make sure you enabled Authentication in Firebase Console
- Check that your Firebase project is active (not deleted/suspended)
- Verify all credentials are correct in `.env`

## Example .env File

Here's what a complete `.env` file should look like (with example values):

```env
EXPO_PUBLIC_FIREBASE_API_KEY=AIzaSyAbCdEfGhIjKlMnOpQrStUvWxYz1234567
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=my-mls-app.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=my-mls-app
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=my-mls-app.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=987654321012
EXPO_PUBLIC_FIREBASE_APP_ID=1:987654321012:web:abcdef1234567890
```

**Remember:** Replace these example values with your actual Firebase credentials!



