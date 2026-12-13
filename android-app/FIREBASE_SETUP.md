# Firebase Setup Guide (Android Studio — Java + XML)

Follow these steps to connect **CampusPass Student Portal** to your Firebase project.

## 1. Create or Connect Your Firebase Project
1. Open the project folder in **Android Studio**.
2. Option A — **Firebase Console (Manual `google-services.json`)**:
   - Go to the [Firebase Console](https://console.firebase.google.com/) and click **Add project**.
   - Click the **Android** icon to register an app with package name:
     `com.campus.studentportal`
   - Download `google-services.json` and move it into:
     `app/google-services.json`
3. Option B — **Firebase Assistant (Inside Android Studio)**:
   - Open **Tools > Firebase** in Android Studio.
   - Expand **Authentication > Authenticate using a custom authentication system** (or **Email and Password**) and click **Connect to Firebase**.
   - Expand **Realtime Database > Get started with Realtime Database** to verify Gradle sync.

## 2. Enable Email/Password Authentication
1. In the Firebase Console, open **Build > Authentication**.
2. Click **Get started** if Authentication is not initialized yet.
3. Under **Sign-in method**, click **Email/Password**.
4. Toggle **Enable** on (leave *Email link (passwordless sign-in)* disabled) and click **Save**.

## 3. Create Firebase Realtime Database & Apply Security Rules
1. In the Firebase Console, open **Build > Realtime Database** and click **Create Database**.
2. Choose your closest region and start in **Locked mode**.
3. Open the **Rules** tab and paste the contents of `database.rules.json`:

```json
{
  "rules": {
    "Students": {
      "$uid": {
        ".read": "auth != null && auth.uid == $uid",
        ".write": "auth != null && auth.uid == $uid",
        ".validate": "newData.hasChildren(['fullName', 'rollNumber', 'fatherName', 'email', 'phoneNumber', 'studentClass', 'semester', 'department', 'section'])"
      }
    }
  }
}
```

4. Click **Publish**. Each authenticated student can only read and write their own node at `Students/{uid}`.

## 4. Sync Gradle & Run
1. Click **Sync Project with Gradle Files** in Android Studio.
2. Run the app on an emulator or physical Android device (API 24+).
3. Register a new student in `SignupActivity`, verify the record under `Students/{uid}` in Realtime Database, sign out from `ProfileActivity`, and sign back in via `LoginActivity`.
