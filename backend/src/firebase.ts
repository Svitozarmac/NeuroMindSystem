// Backend Firebase Admin initialization
import admin from "firebase-admin";
import dotenv from "dotenv";

// Load .env variables
dotenv.config();

// Initialize Firebase Admin SDK
admin.initializeApp({
    credential: admin.credential.applicationDefault(),
    projectId: process.env.FIREBASE_PROJECT_ID,
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET
})

// Export Firestore DB reference
export const db = admin.firestore();














// import { initializeApp } from 'firebase/app';
// import { getAuth } from 'firebase/auth';
// import { getFirestore } from 'firebase/firestore';

// const firebaseConfig = {
//     apiKey: process.env.VITE_FIREBASE_API_KEY,
//     authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
//     projectId: process.env.VITE_FIREBASE_PROJECT_ID,
//     storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
//     messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
//     appId: process.env.VITE_FIREBASE_APP_ID,
//     measurementId: "G-VZP5T61MNB"    
// }

// // Initialize Firebase
// const app = initializeApp(firebaseConfig);

// // Export commonly used services
// export const auth = getAuth(app);
// // export const db = getFirestore(app);

// export default app;