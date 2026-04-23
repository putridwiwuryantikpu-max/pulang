import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBjl0hfk3gIlHOJrdKSCqVM_uYU2i5SqKQ",
  authDomain: "cuti-5f327.firebaseapp.com",
  projectId: "cuti-5f327",
  storageBucket: "cuti-5f327.firebasestorage.app",
  messagingSenderId: "994707314525",
  appId: "1:994707314525:web:5696f27fc089fe750e7ab4",
  measurementId: "G-9R63EXPMX9"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const subBagians = [
  { id: 'KUL', name: 'Keuangan, Umum & Logistik (KUL)', isActive: true, order: 1 },
  { id: 'Rendatin', name: 'Rendatin', isActive: true, order: 2 },
  { id: 'Teknis_Hukum', name: 'Teknis Hukum', isActive: true, order: 3 },
  { id: 'SDM_Parmas', name: 'SDM Parmas', isActive: true, order: 4 }
];

async function seed() {
  for (const sb of subBagians) {
    try {
      await setDoc(doc(db, 'subBagian', sb.id), sb);
      console.log('Created Sub Bagian: ' + sb.name);
    } catch (e) {
      console.error('Error creating ' + sb.name, e);
    }
  }
  process.exit(0);
}

seed();
