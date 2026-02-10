// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBDh6RvThJNl7HWfl06yIlZcs0typRFr7Y",
  authDomain: "randommessage-6e983.firebaseapp.com",
  projectId: "randommessage-6e983",
  storageBucket: "randommessage-6e983.firebasestorage.app",
  messagingSenderId: "539391248789",
  appId: "1:539391248789:web:135511b0a2a364293a4e9c",
  measurementId: "G-WXSSHHX2Z2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const auth = getAuth(app);
export const db = getFirestore(app);