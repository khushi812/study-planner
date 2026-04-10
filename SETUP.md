# Student Task & Study Planner - Setup Guide

## Quick Start

### Option 1: Set Up Firebase (Recommended for Production)

1. **Create a Firebase Project**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Click "Add project"
   - Name it "StudyPlanner" and create it

2. **Enable Authentication**
   - In Firebase Console, go to Authentication → Sign-in method
   - Enable "Email/Password" authentication

3. **Get Your Firebase Config**
   - In Firebase Console, go to Project Settings (gear icon)
   - Under "Your apps", click the web icon
   - Copy your Firebase config values

4. **Set Environment Variables**
   - Create a `.env.local` file in the root directory
   - Add your Firebase config values:
   ```
   VITE_FIREBASE_API_KEY=your_api_key_here
   VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```

5. **Create Firestore Database**
   - In Firebase Console, go to Firestore Database
   - Click "Create database"
   - Start in test mode (for development)
   - Choose a location and create

6. **Restart the Dev Server**
   ```bash
   pnpm dev
   ```

### Option 2: Demo Mode (For Testing)

If you just want to test the app UI without Firebase:

1. The app will work with demo credentials, but authentication won't persist
2. You can still navigate through all the UI components
3. To see full functionality, set up Firebase as shown in Option 1

## Firestore Rules (for Test/Development)

In Firestore, update your rules to allow development:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /tasks/{document=**} {
      allow read, write: if request.auth != null;
    }
    match /profiles/{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## Troubleshooting

**"Invalid API Key" Error**
- Make sure your `VITE_FIREBASE_API_KEY` is correct
- Verify the key hasn't been disabled in Firebase Console
- Check that you're using the correct project

**Authentication Not Working**
- Ensure "Email/Password" is enabled in Firebase Authentication
- Check that users are being created in the correct Firebase project

**Firestore Errors**
- Make sure Firestore database is created
- Check Firestore security rules allow authenticated read/write

## Features

✅ User Authentication (Register/Login)
✅ Task Management (Create, Read, Update, Delete)
✅ Dashboard with Task Overview
✅ Task Calendar View
✅ Completed Tasks Tracking
✅ User Profile Management
✅ Responsive Design
✅ Real-time Task Updates

## Project Structure

```
client/
├── pages/              # Page components
├── components/         # Reusable components
├── contexts/          # React contexts (Auth)
├── lib/               # Utilities (Firebase config)
└── global.css         # Global styles

server/               # Express server (optional)
```

## Development

```bash
# Install dependencies
pnpm install

# Start dev server
pnpm dev

# Build for production
pnpm build

# Run tests
pnpm test
```

## Deployment

The app can be deployed to:
- **Netlify**: Connect your repo and deploy (via MCP)
- **Vercel**: Connect your repo and deploy (via MCP)
- **Any static hosting**: Run `pnpm build` and deploy the `dist` folder
