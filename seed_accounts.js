import { initializeApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";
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
const auth = getAuth(app);
const db = getFirestore(app);

const accounts = [
  {
    email: 'admin@kpu.go.id',
    password: 'password123',
    role: 'ADMIN',
    fullName: 'Dewi Admin',
    jabatan: 'Admin HRD',
    unitKerja: 'Hukum & SDM'
  },
  {
    email: 'atasan@kpu.go.id',
    password: 'password123',
    role: 'SUPERVISOR',
    fullName: 'Siti Aminah (Kasubag)',
    jabatan: 'Kasubag',
    unitKerja: 'Teknis Pemilu',
    subBagianId: 'Teknis_Hupmas'
  },
  {
    email: 'sekretaris@kpu.go.id',
    password: 'password123',
    role: 'SECRETARY',
    fullName: 'Hendra Wijaya (Sekretaris)',
    jabatan: 'Sekretaris',
    unitKerja: 'Sekretariat',
    subBagianId: 'Keuangan_Umum_Logistik'
  },
  {
    email: 'pegawai@kpu.go.id',
    password: 'password123',
    role: 'USER',
    fullName: 'Budi Pegawai',
    jabatan: 'Staf Pelaksana',
    unitKerja: 'Perencanaan Data',
    subBagianId: 'Rendatin'
  }
];

async function seed() {
  for (const acc of accounts) {
    try {
      const credential = await createUserWithEmailAndPassword(auth, acc.email, acc.password);
      await setDoc(doc(db, 'quotas', credential.user.uid), {
        userId: credential.user.uid,
        fullName: acc.fullName,
        nip: `198${Math.floor(Math.random() * 1000000000)}`,
        email: acc.email,
        role: acc.role,
        jabatan: acc.jabatan,
        unitKerja: acc.unitKerja,
        subBagianId: acc.subBagianId || '',
        nMinus2: 0,
        nMinus1: 0,
        nBalance: 12,
        used: 0,
        remaining: 12
      });
      console.log('Created: ' + acc.email);
    } catch (e) {
      if (e.code === 'auth/email-already-in-use') {
        console.log('Already exists: ' + acc.email);
        // Could update doc here if necessary
      } else {
        console.error('Error creating ' + acc.email, e);
      }
    }
  }
  process.exit(0);
}

seed();
