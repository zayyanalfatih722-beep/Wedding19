import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  projectId: "gen-lang-client-0861366744",
  appId: "1:243132776184:web:c690c7495944506c98450d",
  apiKey: "AIzaSyBq5JdQqFWvwWDvgV-33HX1qfDnmetkZu4",
  authDomain: "gen-lang-client-0861366744.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-45c6b2d7-83a4-47a5-931e-be050f73fc13",
  storageBucket: "gen-lang-client-0861366744.firebasestorage.app",
  messagingSenderId: "243132776184"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
