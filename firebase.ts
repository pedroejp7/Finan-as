import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDRk6DpnKHse14MfNJKrcr0D1PWvVqalsA",
  authDomain: "finwise-2ad1d.firebaseapp.com",
  projectId: "finwise-2ad1d",
  storageBucket: "finwise-2ad1d.firebasestorage.app",
  messagingSenderId: "923620718742",
  appId: "1:923620718742:web:d1a52e7a9b3c39313faab7",
  measurementId: "G-EGQ66QQR50"
};

// Singleton pattern to prevent "Firebase App named '[DEFAULT]' already exists" error
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);