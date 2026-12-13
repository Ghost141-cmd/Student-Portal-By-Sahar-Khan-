import rootBuildGradle from '../../android-app/build.gradle?raw';
import settingsGradle from '../../android-app/settings.gradle?raw';
import appBuildGradle from '../../android-app/app/build.gradle?raw';
import androidManifest from '../../android-app/app/src/main/AndroidManifest.xml?raw';
import studentJava from '../../android-app/app/src/main/java/com/campus/studentportal/model/Student.java?raw';
import signupActivityJava from '../../android-app/app/src/main/java/com/campus/studentportal/SignupActivity.java?raw';
import loginActivityJava from '../../android-app/app/src/main/java/com/campus/studentportal/LoginActivity.java?raw';
import profileActivityJava from '../../android-app/app/src/main/java/com/campus/studentportal/ProfileActivity.java?raw';
import activitySignupXml from '../../android-app/app/src/main/res/layout/activity_signup.xml?raw';
import activityLoginXml from '../../android-app/app/src/main/res/layout/activity_login.xml?raw';
import activityProfileXml from '../../android-app/app/src/main/res/layout/activity_profile.xml?raw';
import colorsXml from '../../android-app/app/src/main/res/values/colors.xml?raw';
import stringsXml from '../../android-app/app/src/main/res/values/strings.xml?raw';
import themesXml from '../../android-app/app/src/main/res/values/themes.xml?raw';
import databaseRulesJson from '../../android-app/database.rules.json?raw';
import firebaseSetupMd from '../../android-app/FIREBASE_SETUP.md?raw';

export type ProjectFileCategory = 'java' | 'xml' | 'gradle' | 'config';

export interface AndroidProjectFile {
  id: string;
  name: string;
  path: string;
  category: ProjectFileCategory;
  summary: string;
  content: string;
}

export const ANDROID_PROJECT_FILES: AndroidProjectFile[] = [
  {
    id: 'signup-java',
    name: 'SignupActivity.java',
    path: 'app/src/main/java/com/campus/studentportal/SignupActivity.java',
    category: 'java',
    summary: 'Validates 10 fields, registers auth user, and writes Student POJO to Students/{uid}.',
    content: signupActivityJava,
  },
  {
    id: 'login-java',
    name: 'LoginActivity.java',
    path: 'app/src/main/java/com/campus/studentportal/LoginActivity.java',
    category: 'java',
    summary: 'Checks active session in onStart() and authenticates with email and password.',
    content: loginActivityJava,
  },
  {
    id: 'profile-java',
    name: 'ProfileActivity.java',
    path: 'app/src/main/java/com/campus/studentportal/ProfileActivity.java',
    category: 'java',
    summary: 'Fetches Students/{uid} via ValueEventListener with loading/error states and logout.',
    content: profileActivityJava,
  },
  {
    id: 'student-java',
    name: 'Student.java',
    path: 'app/src/main/java/com/campus/studentportal/model/Student.java',
    category: 'java',
    summary: 'Firebase model class with empty constructor, getters, and setters (no raw password).',
    content: studentJava,
  },
  {
    id: 'activity-signup-xml',
    name: 'activity_signup.xml',
    path: 'app/src/main/res/layout/activity_signup.xml',
    category: 'xml',
    summary: 'ScrollView layout containing all 10 Material outlined registration inputs and ProgressBar.',
    content: activitySignupXml,
  },
  {
    id: 'activity-login-xml',
    name: 'activity_login.xml',
    path: 'app/src/main/res/layout/activity_login.xml',
    category: 'xml',
    summary: 'ScrollView login layout with email/password fields, error banner, and ProgressBar.',
    content: activityLoginXml,
  },
  {
    id: 'activity-profile-xml',
    name: 'activity_profile.xml',
    path: 'app/src/main/res/layout/activity_profile.xml',
    category: 'xml',
    summary: 'ScrollView profile screen displaying all 9 saved details, loading/error states, and Logout.',
    content: activityProfileXml,
  },
  {
    id: 'manifest-xml',
    name: 'AndroidManifest.xml',
    path: 'app/src/main/AndroidManifest.xml',
    category: 'xml',
    summary: 'Declares INTERNET permission and LoginActivity, SignupActivity, and ProfileActivity.',
    content: androidManifest,
  },
  {
    id: 'app-gradle',
    name: 'app/build.gradle',
    path: 'app/build.gradle',
    category: 'gradle',
    summary: 'App module Gradle dependencies with Firebase BoM, firebase-auth, and firebase-database.',
    content: appBuildGradle,
  },
  {
    id: 'root-gradle',
    name: 'build.gradle',
    path: 'build.gradle',
    category: 'gradle',
    summary: 'Project-level Gradle configuration declaring Google Services plugin.',
    content: rootBuildGradle,
  },
  {
    id: 'settings-gradle',
    name: 'settings.gradle',
    path: 'settings.gradle',
    category: 'gradle',
    summary: 'Gradle repositories and root project module inclusion.',
    content: settingsGradle,
  },
  {
    id: 'strings-xml',
    name: 'strings.xml',
    path: 'app/src/main/res/values/strings.xml',
    category: 'xml',
    summary: 'Localized string resources for all three activities.',
    content: stringsXml,
  },
  {
    id: 'colors-xml',
    name: 'colors.xml',
    path: 'app/src/main/res/values/colors.xml',
    category: 'xml',
    summary: 'Material color palette tokens used across layouts and themes.',
    content: colorsXml,
  },
  {
    id: 'themes-xml',
    name: 'themes.xml',
    path: 'app/src/main/res/values/themes.xml',
    category: 'xml',
    summary: 'Material 3 light theme configuration.',
    content: themesXml,
  },
  {
    id: 'database-rules',
    name: 'database.rules.json',
    path: 'database.rules.json',
    category: 'config',
    summary: 'Firebase Realtime Database security rules scoping Students/{uid} to authenticated owner.',
    content: databaseRulesJson,
  },
  {
    id: 'firebase-setup',
    name: 'FIREBASE_SETUP.md',
    path: 'FIREBASE_SETUP.md',
    category: 'config',
    summary: 'Step-by-step instructions for Firebase Assistant, google-services.json, Auth, and RTDB.',
    content: firebaseSetupMd,
  },
];
