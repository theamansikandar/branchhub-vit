import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBz4FO2WiN2v6B-Sa7FVkVt-sKDyKJO-IQ",
  authDomain: "branchhub-a3fde.firebaseapp.com",
  projectId: "branchhub-a3fde",
  storageBucket: "branchhub-a3fde.appspot.com",
  messagingSenderId: "361354682233",
  appId: "1:361354682233:web:317b47901e23f5a12cd9a8",
  measurementId: "G-DMZW8N1RZB"
};


const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();