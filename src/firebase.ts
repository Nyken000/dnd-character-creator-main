// src/firebase.ts
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDM2jeDgwJWiT7NwZpVTlu94FeAjA10fpw",
  authDomain: "dnd-web-ivan.firebaseapp.com",
  projectId: "dnd-web-ivan",
  storageBucket: "dnd-web-ivan.firebasestorage.app",
  messagingSenderId: "220243388627",
  appId: "1:220243388627:web:91dd0bf5c97ca057a10c26",
  measurementId: "G-W6Y1RJPHMC"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
