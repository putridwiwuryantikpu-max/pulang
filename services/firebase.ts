
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

export const firebaseConfig = {
  apiKey: "AIzaSyBjl0hfk3gIlHOJrdKSCqVM_uYU2i5SqKQ",
  authDomain: "cuti-5f327.firebaseapp.com",
  projectId: "cuti-5f327",
  storageBucket: "cuti-5f327.firebasestorage.app",
  messagingSenderId: "994707314525",
  appId: "1:994707314525:web:5696f27fc089fe750e7ab4",
  measurementId: "G-9R63EXPMX9"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
