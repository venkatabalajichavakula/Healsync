import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyC7FyBASyPnIkAfaixLEwAQvAifBgXJdWg",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "healsync-25.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "healsync-25",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "healsync-25.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "951841404683",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:951841404683:web:fbd1baecbb2809b40e540e",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-FKQTTQ6YDV"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
