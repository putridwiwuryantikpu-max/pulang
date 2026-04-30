
import React, { useState, useEffect } from 'react';
import { initializeApp, deleteApp } from 'firebase/app';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  getAuth,
  updateEmail,
  updatePassword,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  collection, 
  query, 
  onSnapshot, 
  doc, 
  setDoc, 
  addDoc, 
  updateDoc,
  deleteDoc,
  where,
  orderBy
} from 'firebase/firestore';
import { auth, db, firebaseConfig } from './services/firebase';
import { 
  CheckCircle,
  LayoutDashboard, 
  FileText, 
  Users, 
  LogOut, 
  Calendar, 
  Clock,
  User as UserIcon,
  ShieldCheck,
  Loader2,
  ChevronRight,
  Info,
  Home,
  HelpCircle,
  BarChart3,
  Layers,
  ClipboardList,
  Menu,
  X,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Settings,
  AlertCircle
} from 'lucide-react';
import { User, UserRole, LeaveRequest, UserQuota, LeaveStatus, SubBagian } from './types';
import UserDashboard from './components/UserDashboard';
import AdminDashboard from './components/AdminDashboard';
import AdminUserManagement from './components/AdminUserManagement';
import AdminCharts from './components/AdminCharts';
import SubBagianManagement from './components/SubBagianManagement';
import SOPBagan from './components/SOPBagan';
import LeaveForm from './components/LeaveForm';
import TemplateSuratCuti from './components/TemplateSuratCuti';
import SettingsPage from './components/SettingsPage';
import ErrorBoundary from './components/ErrorBoundary';
import { Card, CardHeader, CardContent, Button, Input, Label, Badge, Modal } from './components/ui/ShadcnComponents';
import { useReactToPrint } from 'react-to-print';
import { motion, AnimatePresence } from 'motion/react';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string;
    email?: string;
    emailVerified?: boolean;
    isAnonymous?: boolean;
    tenantId?: string | null;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email || undefined,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
};

const AppContent: React.FC = () => {
  const [fbUser, setFbUser] = useState<FirebaseUser | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authError, setAuthError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const [activeTab, setActiveTab] = useState<'dashboard' | 'apply' | 'admin-users' | 'admin-requests' | 'admin-charts' | 'admin-subbagian' | 'admin-sop' | 'settings'>('dashboard');
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSecretaryModalOpen, setIsSecretaryModalOpen] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [selectedRequestForPdf, setSelectedRequestForPdf] = useState<LeaveRequest | null>(null);
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [quotas, setQuotas] = useState<UserQuota[]>([]);
  const [subBagian, setSubBagian] = useState<SubBagian[]>([]);

  // FIX: Gunakan ref agar handlePrint selalu membaca request terbaru (bukan closure lama)
  const selectedRequestRef = React.useRef<LeaveRequest | null>(null);
  const componentRef = React.useRef<HTMLDivElement>(null);
  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: selectedRequestRef.current
      ? `Surat_Cuti_${selectedRequestRef.current.id_dokumen || selectedRequestRef.current.id}`
      : 'Surat_Cuti',
  });

  // 1. Monitor Auth State
  useEffect(() => {

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFbUser(user);
      if (user) {
        // Set placeholder – role will be overwritten from Firestore quotas doc
        setCurrentUser({
          id: user.uid,
          name: user.displayName || user.email?.split('@')[0] || 'Pegawai',
          nip: '',
          email: user.email || '',
          role: 'USER'   // default, segera di-overwrite saat quotas snapshot tiba
        });
      } else {
        setCurrentUser(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // 2. Real-time Data Sync dari Firestore
  useEffect(() => {
    if (!currentUser) return;

    // Fetch semua quotas
    const unsubAllQuotas = onSnapshot(collection(db, 'quotas'), (snapshot) => {
      const quotaData = snapshot.docs.map(doc => ({ ...doc.data() } as UserQuota));
      setQuotas(quotaData);

      // MAPPING CERDAS: Cocokkan fbUser dengan database quotas (menangani kasus duplikat jika dia mendaftar sendiri)
      let targetEmail = fbUser.email?.toLowerCase() || '';
      let potentialNip = targetEmail.endsWith('@kpu.go.id') ? targetEmail.split('@')[0] : '';
      
      const possibleQuotas = quotaData.filter(q => 
        (q.email && q.email.toLowerCase() === targetEmail) ||
        (q.userId === fbUser.uid) ||
        (potentialNip && q.nip === potentialNip)
      );

      // Prioritas: Pilih data yang disiapkan Admin (memiliki role spesifik / NIP asli, bukan random dummy UID)
      let myQuota = possibleQuotas.find(q => q.role !== 'USER') || 
                    possibleQuotas.find(q => q.nip !== '' && !q.nip.startsWith(fbUser.uid.substring(0,5).toUpperCase())) ||
                    possibleQuotas[0];
      
      if (myQuota) {
        setCurrentUser({
            id: fbUser.uid,
            name: myQuota.fullName,
            nip: myQuota.nip,
            email: targetEmail,
            role: myQuota.role as UserRole,
            subBagianId: myQuota.subBagianId || ''
        });
        
        if (myQuota.role === 'SECRETARY' || myQuota.role === 'SUPERVISOR') {
          setActiveTab(prev => prev === 'dashboard' ? 'admin-requests' : prev);
        }
      } else {
        setCurrentUser({
          id: fbUser.uid,
          name: fbUser.displayName || targetEmail.split('@')[0] || 'Pegawai',
          nip: '',
          email: targetEmail,
          role: 'USER'
        });
      }
    }, (err) => {
      console.error('Quotas Listener Error:', err);
    });

    // Requests listener - Fetch ALL requests for everyone so calendar works
    const requestsRef = collection(db, 'requests');
    const qRequests = query(requestsRef);

    const unsubRequests = onSnapshot(qRequests, (snapshot) => {
      // Gunakan doc.id (Firestore Document ID) sebagai id, bukan field 'id' di dalam data
      const reqData = snapshot.docs.map(d => {
        const data = d.data();
        const { id: _ignoredId, ...rest } = data; // buang field 'id' dari data
        return { id: d.id, ...rest } as LeaveRequest;
      });
      
      // FIX: Perform sorting client-side to bypass "The query requires an index" error
      const sortedData = [...reqData].sort((a, b) => {
        const dateA = a.submissionDate || "";
        const dateB = b.submissionDate || "";
        return dateB.localeCompare(dateA); // Descending order
      });
      
      setRequests(sortedData);
    }, (err) => {
      console.error('Requests Listener Error:', err);
      handleFirestoreError(err, OperationType.LIST, 'requests');
    });

    // SubBagian listener
    const unsubSubBagian = onSnapshot(collection(db, 'subBagian'), (snapshot) => {
      const sbData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SubBagian));
      setSubBagian(sbData.sort((a, b) => a.order - b.order));
    }, (err) => {
      console.error('SubBagian Listener Error:', err);
      handleFirestoreError(err, OperationType.LIST, 'subBagian');
    });

    return () => {
      unsubAllQuotas();
      unsubRequests();
      unsubSubBagian();
    };
  }, [fbUser]);

  const handleAuth = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAuthError('');
    // Hapus spasi tambahan (sering terjadi jika auto-complete mobile)
    let targetEmail = email.trim();
    const targetPassword = password.trim();

    try {
      if (authMode === 'login') {
        const demoEmails = ['admin@kpu.go.id', 'atasan@kpu.go.id', 'sekretaris@kpu.go.id', 'pegawai@kpu.go.id'];
        const isDemo = demoEmails.includes(targetEmail);

        try {
          await signInWithEmailAndPassword(auth, targetEmail, password);
        } catch (err: any) {
          // If demo account login fails, it might not exist yet
          if (isDemo) {
            if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
              try {
                // Try to register it if it doesn't exist
                const credential = await createUserWithEmailAndPassword(auth, targetEmail, password);
                
                let role: UserRole = 'USER';
                if (targetEmail.includes('admin')) role = 'ADMIN';
                if (targetEmail.includes('atasan')) role = 'SUPERVISOR';
                if (targetEmail.includes('sekretaris')) role = 'SECRETARY';

                await setDoc(doc(db, 'quotas', credential.user.uid), {
                  userId: credential.user.uid,
                  fullName: targetEmail.split('@')[0].toUpperCase(),
                  nip: `198${Math.floor(Math.random() * 1000000000)}`,
                  email: targetEmail,
                  role: role,
                  jabatan: role === 'ADMIN' ? 'Admin HRD' : role === 'SUPERVISOR' ? 'Kasubag' : role === 'SECRETARY' ? 'Sekretaris' : 'Staf Pelaksana',
                  unitKerja: role === 'ADMIN' ? 'Hukum & SDM' : role === 'SUPERVISOR' ? 'Teknis Pemilu' : role === 'SECRETARY' ? 'Sekretariat' : 'Perencanaan Data',
                  nMinus2: 0,
                  nMinus1: 0,
                  nBalance: 12,
                  used: 0,
                  remaining: 12
                });
              } catch (createErr: any) {
                // If it already exists, then the password provided was simply wrong
                if (createErr.code === 'auth/email-already-in-use') {
                  setAuthError("Password salah untuk akun demo ini. Gunakan password '123456'.");
                } else {
                  throw createErr;
                }
              }
            } else {
              throw err;
            }
          } else {
            // ── FALLBACK FIRESTORE: Tangani akun yang tidak sinkron ──────────────
            // Terjadi ketika Admin mengubah email/password tapi Firebase Auth belum terupdate
            const isCredentialError = [
              'auth/user-not-found',
              'auth/invalid-credential',
              'auth/wrong-password',
              'auth/invalid-email',
            ].includes(err.code);

            if (isCredentialError) {
              try {
                const { getDocs, query: fsQuery, where: fsWhere, collection: fsCol } = await import('firebase/firestore');
                const fsSnapshot = await getDocs(
                  fsQuery(fsCol(db, 'quotas'), fsWhere('email', '==', targetEmail))
                );

                if (!fsSnapshot.empty) {
                  const userDoc = fsSnapshot.docs[0].data() as UserQuota;

                  // Cocokkan password yang tersimpan di Firestore
                  if (userDoc.password && userDoc.password === targetPassword) {
                    // Kredensial valid di Firestore tapi Firebase Auth tidak sinkron
                    // Buat akun Firebase Auth baru dengan email & password terbaru
                    try {
                      const newCred = await createUserWithEmailAndPassword(auth, targetEmail, targetPassword);
                      const newUid = newCred.user.uid;
                      const oldUid = userDoc.userId;

                      // Pindahkan dokumen Firestore ke UID baru
                      if (newUid !== oldUid) {
                        await setDoc(doc(db, 'quotas', newUid), {
                          ...userDoc, userId: newUid, _authPassword: targetPassword
                        });
                        await deleteDoc(doc(db, 'quotas', oldUid));
                      } else {
                        await updateDoc(doc(db, 'quotas', newUid), { _authPassword: targetPassword });
                      }
                      // Login berhasil — onAuthStateChanged otomatis mendeteksi
                      return;
                    } catch (createErr: any) {
                      if (createErr.code === 'auth/email-already-in-use') {
                        // Email sama, hanya password yang berubah
                        // Gunakan _authPassword untuk sign-in lama, lalu update ke password baru
                        const authPwd = (userDoc as any)._authPassword || (userDoc as any)._prevAuthPassword;
                        if (authPwd) {
                          let syncApp;
                          try {
                            syncApp = initializeApp(firebaseConfig, 'SyncApp' + Date.now());
                            const syncAuth = getAuth(syncApp);
                            const syncCred = await signInWithEmailAndPassword(syncAuth, targetEmail, authPwd);
                            await updatePassword(syncCred.user, targetPassword);
                            await deleteApp(syncApp);
                            // Sekarang masuk ke main auth dengan password baru
                            await signInWithEmailAndPassword(auth, targetEmail, targetPassword);
                            // Update _authPassword di Firestore agar sinkron
                            await updateDoc(doc(db, 'quotas', userDoc.userId), {
                              _authPassword: targetPassword,
                              _prevAuthPassword: ''
                            });
                            return;
                          } catch (syncErr: any) {
                            if (syncApp) await deleteApp(syncApp);
                            console.warn('Sync password failed:', syncErr);
                          }
                        }
                        setAuthError('Password tidak dapat diperbarui otomatis. Minta Administrator untuk membuka panel Admin → Manajemen Pegawai → Edit akun ini → simpan ulang.');
                        return;
                      }
                      throw createErr;
                    }
                  }
                }
              } catch (fallbackErr: any) {
                if (fallbackErr.message?.includes('Administrator')) {
                  setAuthError(fallbackErr.message);
                  return;
                }
                console.warn('Firestore fallback auth error:', fallbackErr);
              }
            }

            throw err;
          }
        }
      } else {
        if (!targetEmail.includes('@')) {
            setAuthError("Untuk pendaftaran, silakan gunakan format Alamat Email yang valid.");
            return;
        }

        const credential = await createUserWithEmailAndPassword(auth, targetEmail, password);
        await setDoc(doc(db, 'quotas', credential.user.uid), {
          userId: credential.user.uid,
          fullName: targetEmail.split('@')[0],
          nip: credential.user.uid.substring(0,8).toUpperCase(),
          email: targetEmail,
          role: 'USER',
          nMinus2: 0,
          nMinus1: 0,
          nBalance: 12,
          used: 0,
          remaining: 12
        });
      }
    } catch (err: any) {
      console.error("Auth error:", err);
      if (err.message?.includes('Administrator')) {
        setAuthError(err.message);
        return;
      }
      // Uniform error message as requested by user
      setAuthError("Kredensial tidak valid. Periksa kembali Email dan Kata Sandi Anda.");
    }
  };

  const handleLogout = async () => {
    setCurrentUser(null);
    setFbUser(null);
    setActiveTab('dashboard');
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  const addRequest = async (req: LeaveRequest) => {
    try {
      // Logic Persetujuan Kasubbag: Jika pemohon adalah Pejabat Pengawas (Kasubbag/SUPERVISOR), 
      // maka alur persetujuan langsung ke Sekretaris.
      const finalReq = {
        ...req,
        userId: currentUser?.id,
        subBagianId: currentUser?.subBagianId || req.subBagianId || '',
        status: currentUser?.role === 'SUPERVISOR' ? 'Menunggu Sekretaris' : 'Menunggu Kasubbag'
      };

      await addDoc(collection(db, 'requests'), finalReq);
      setActiveTab('dashboard');
      setIsSuccessModalOpen(true);
    } catch (err) {
      console.error("Gagal mengirim cuti:", err);
    }
  };

  const updateRequestStatus = async (id: string, status: LeaveStatus, note?: string) => {
    try {
      const requestRef = doc(db, 'requests', id);
      const req = requests.find(r => r.id === id);

      if (!req) {
        alert(`Pengajuan tidak ditemukan di daftar lokal (id: ${id}). Coba refresh halaman.`);
        return;
      }

      // Final approval logic: deduct quota
      if (status === 'Disetujui Final' && req.status !== 'Disetujui Final' && req.leaveType === 'Cuti Tahunan') {
        const q = quotas.find(quota => quota.nip === req.nip);
        if (q) {
          let daysToDeduct = Number(req.totalDays) || 0;
          let newN2 = Number(q.nMinus2) || 0;
          let newN1 = Number(q.nMinus1) || 0;
          let newN = Number(q.nBalance) || 0;
          let currentUsed = Number(q.used) || 0;

          if (daysToDeduct > 0) { const dec = Math.min(daysToDeduct, newN2); newN2 -= dec; daysToDeduct -= dec; }
          if (daysToDeduct > 0) { const dec = Math.min(daysToDeduct, newN1); newN1 -= dec; daysToDeduct -= dec; }
          if (daysToDeduct > 0) { const dec = Math.min(daysToDeduct, newN); newN -= dec; daysToDeduct -= dec; }

          const quotaRef = doc(db, 'quotas', q.userId);
          await updateDoc(quotaRef, {
            nMinus2: newN2,
            nMinus1: newN1,
            nBalance: newN,
            used: currentUsed + (Number(req.totalDays) || 0),
            remaining: newN2 + newN1 + newN
          });
        } else {
          console.error(`Gagal memotong kuota: Pegawai dengan NIP ${req.nip} tidak ditemukan di database quotas.`);
        }
      }

      const updateData: any = { status };
      if (currentUser?.role === 'SUPERVISOR') updateData.supervisorNote = note || '';
      if (currentUser?.role === 'SECRETARY') updateData.secretaryNote = note || '';
      if (currentUser?.role === 'ADMIN') updateData.adminNote = note || '';

      await updateDoc(requestRef, updateData);

      // Alert sukses
      const statusLabels: Record<string, string> = {
        'Menunggu Sekretaris': '✅ Pengajuan berhasil disetujui oleh Kasubbag dan diteruskan ke Sekretaris.',
        'Disetujui Final': '✅ Pengajuan berhasil disetujui final oleh Sekretaris. Cuti disetujui!',
        'Tidak Disetujui': '❌ Pengajuan telah ditolak dan pegawai akan diberitahu.',
      };
      alert(statusLabels[status] || `✅ Status berhasil diubah menjadi: ${status}`);
    } catch (err: any) {
      console.error("Gagal update status:", err);
      alert("Gagal memberikan persetujuan: " + err.message);
    }
  };

  const updateUserDetails = async (userId: string, data: Partial<UserQuota>) => {
    try {
      const quotaRef = doc(db, 'quotas', userId);
      const q = quotas.find(item => item.userId === userId);
      if (!q) {
        alert('Error: Data pegawai tidak ditemukan di cache lokal. Coba refresh halaman.');
        return;
      }

      const n2 = data.nMinus2 ?? q.nMinus2;
      const n1 = data.nMinus1 ?? q.nMinus1;
      const n = data.nBalance ?? q.nBalance;

      const updatedData: any = {
        ...data,
        remaining: n2 + n1 + n
      };

      console.log('[updateUserDetails] Menyimpan data untuk userId:', userId);
      console.log('[updateUserDetails] Data yang akan disimpan:', updatedData);

      // ── UPDATE FIREBASE AUTH (email & password) ────────────────────────────
      const emailChanged = data.email && data.email !== q.email;
      const passwordChanged = data.password && data.password.length >= 6 && data.password !== q.password;

      console.log('[updateUserDetails] emailChanged:', emailChanged, '| passwordChanged:', passwordChanged);

      if (emailChanged || passwordChanged) {
        const oldEmail = q.email;
        // _authPassword = password yang BENAR-BENAR aktif di Firebase Auth
        // Fallback ke q.password jika _authPassword belum pernah disimpan
        const authPassword = (q as any)._authPassword || q.password || '';
        const newEmail = (data.email || q.email) as string;
        const newPassword = (passwordChanged ? data.password : authPassword) as string;

        console.log('[updateUserDetails] Mencoba update Auth:', { oldEmail, newEmail, authPassword: authPassword ? '***' : '(kosong)', newPassword: newPassword ? '***' : '(kosong)' });

        let authUpdateSuccess = false;
        let secondaryApp;
        try {
          secondaryApp = initializeApp(firebaseConfig, 'UpdateAuthApp' + Date.now());
          const secondaryAuth = getAuth(secondaryApp);

          // Coba sign-in dengan credential LAMA (menggunakan _authPassword)
          const userCred = await signInWithEmailAndPassword(secondaryAuth, oldEmail, authPassword);

          if (emailChanged) await updateEmail(userCred.user, newEmail);
          if (passwordChanged) await updatePassword(userCred.user, newPassword);

          await deleteApp(secondaryApp);
          authUpdateSuccess = true;
          console.log('[updateUserDetails] ✅ Firebase Auth berhasil diupdate');

          // Catat bahwa _authPassword sekarang sudah sinkron dengan password baru
          updatedData._authPassword = newPassword;
        } catch (authErr: any) {
          if (secondaryApp) await deleteApp(secondaryApp);

          console.warn('[updateUserDetails] Auth update gagal:', authErr.code, authErr.message);

          const isAuthMissing = ['auth/user-not-found', 'auth/invalid-credential', 'auth/wrong-password'].includes(authErr.code);
          const isEmailInUse = authErr.code === 'auth/email-already-in-use';

          if (isAuthMissing) {
            // Akun Auth tidak ada — buat baru
            console.log('[updateUserDetails] Akun Auth tidak ada, mencoba membuat ulang...');
            let repairApp;
            try {
              repairApp = initializeApp(firebaseConfig, 'RepairApp' + Date.now());
              const repairAuth = getAuth(repairApp);
              const cred = await createUserWithEmailAndPassword(repairAuth, newEmail, newPassword);

              if (cred.user.uid !== userId) {
                const newUid = cred.user.uid;
                await setDoc(doc(db, 'quotas', newUid), {
                  ...q, ...updatedData, userId: newUid, _authPassword: newPassword
                });
                await deleteDoc(doc(db, 'quotas', userId));
                await deleteApp(repairApp);
                console.log('[updateUserDetails] ✅ Akun dipindahkan ke UID baru:', newUid);
                alert(`✅ Data pegawai berhasil diperbarui (akun dipindahkan ke ID baru).`);
                return;
              }
              await deleteApp(repairApp);
              updatedData._authPassword = newPassword;
              authUpdateSuccess = true;
            } catch (createErr: any) {
              if (repairApp) await deleteApp(repairApp);
              if (createErr.code !== 'auth/email-already-in-use') {
                console.error('Gagal membuat ulang akun Auth:', createErr);
              }
            }
          } else if (!isEmailInUse) {
            console.error('Gagal update kredensial Auth:', authErr);
          }
          // Jika isEmailInUse: email sama, password sudah berubah sebelumnya.
          // Simpan _prevAuthPassword agar login fallback bisa mencoba keduanya.
          if (!authUpdateSuccess) {
            updatedData._prevAuthPassword = authPassword;
          }
        }
      }

      // Selalu perbarui data Firestore
      console.log('[updateUserDetails] Menyimpan ke Firestore dokumen:', userId);
      await updateDoc(quotaRef, updatedData);
      console.log('[updateUserDetails] ✅ Firestore berhasil diupdate');
      alert(`✅ Data pegawai berhasil disimpan.${(emailChanged || passwordChanged) ? ' Kredensial login juga diperbarui.' : ''}`);
    } catch (err: any) {
      console.error('Gagal update user:', err);
      alert('❌ Gagal menyimpan perubahan: ' + (err.message || String(err)));
    }
  };

  const deleteUser = async (userId: string) => {
    try {
      await deleteDoc(doc(db, 'quotas', userId));
    } catch (err) {
      console.error("Gagal menghapus user:", err);
    }
  };

  const addNewUser = async (data: any) => {
    try {
      let tempId = data.nip || `user-${Date.now()}`;
      let emailAlreadyExists = false;

      let secondaryApp;
      try {
        secondaryApp = initializeApp(firebaseConfig, "SecondaryApp" + Date.now());
        const secondaryAuth = getAuth(secondaryApp);

        if (data.email && data.password && data.password.length >= 6) {
          const cred = await createUserWithEmailAndPassword(secondaryAuth, data.email, data.password);
          tempId = cred.user.uid;
        }
        await deleteApp(secondaryApp);
      } catch (authErr: any) {
        if (secondaryApp) await deleteApp(secondaryApp);
        if (authErr.code === 'auth/email-already-in-use') {
          emailAlreadyExists = true;
          // Cari dokumen yang sudah ada di Firestore berdasarkan email
          const { getDocs, query: fsQuery, where: fsWhere, collection: fsCollection } = await import('firebase/firestore');
          const existingDocs = await getDocs(fsQuery(fsCollection(db, 'quotas'), fsWhere('email', '==', data.email)));
          if (!existingDocs.empty) {
            tempId = existingDocs.docs[0].id; // Gunakan ID dokumen yang sudah ada
          }
        } else {
          console.error("Firebase Auth Error: ", authErr);
          const confirmBypass = window.confirm(
            "Gagal membuat akun login (Error: " + authErr.code + "). Firebase mungkin membatasi pembuatan akun beruntun. Tetap simpan data pegawai ke tabel (tanpa akun login)?"
          );
          if (!confirmBypass) {
            throw authErr;
          }
        }
      }

      const n2 = data.nMinus2 || 0;
      const n1 = data.nMinus1 || 0;
      const n = data.nBalance || 12;

      // Resolve unitKerja name from subBagianId if provided
      let unitKerja = data.unitKerja || '';
      if (data.subBagianId) {
        const sb = subBagian.find(s => s.id === data.subBagianId);
        if (sb) unitKerja = sb.name;
      }

      await setDoc(doc(db, 'quotas', tempId), {
        userId: tempId,
        fullName: data.fullName,
        nip: data.nip,
        email: data.email,
        password: data.password || '',
        _authPassword: data.password || '', // Merekam password aktif di Firebase Auth
        jabatan: data.jabatan || '',
        unitKerja: unitKerja,
        subBagianId: data.subBagianId || '',
        masaKerja: data.masaKerja || '',
        nMinus2: n2,
        nMinus1: n1,
        nBalance: n,
        used: 0,
        remaining: n2 + n1 + n,
        role: data.role || 'USER'
      });

      if (emailAlreadyExists) {
        alert(`Akun Firebase untuk ${data.email} sudah ada. Data profil berhasil diperbarui dengan role: ${data.role || 'USER'}`);
      }
    } catch (err: any) {
      console.error("Gagal tambah user:", err);
      alert("Gagal menambahkan pegawai: " + err.message);
    }
  };

  const addSubBagian = async (data: Omit<SubBagian, 'id'>) => {
    try {
      const id = data.name.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_]/g, '');
      await setDoc(doc(db, 'subBagian', id), { ...data, id });
    } catch (err) {
      console.error("Gagal tambah sub bagian:", err);
    }
  };

  const updateSubBagian = async (id: string, data: Partial<SubBagian>) => {
    try {
      const sbRef = doc(db, 'subBagian', id);
      await updateDoc(sbRef, data);

      // Bulk Update: If name changed, update all quotas using this subBagianId
      if (data.name) {
        const affectedQuotas = quotas.filter(q => q.subBagianId === id);
        for (const q of affectedQuotas) {
          await updateDoc(doc(db, 'quotas', q.userId), { unitKerja: data.name });
        }
      }
    } catch (err) {
      console.error("Gagal update sub bagian:", err);
    }
  };

  const deleteSubBagian = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'subBagian', id));
    } catch (err) {
      console.error("Gagal hapus sub bagian:", err);
    }
  };

  const clearAllRequests = async () => {
    const { getDocs, collection: col } = await import('firebase/firestore');
    const snapshot = await getDocs(col(db, 'requests'));
    const deletes = snapshot.docs.map(d => deleteDoc(doc(db, 'requests', d.id)));
    await Promise.all(deletes);
  };

  const resetAllUserQuotas = async () => {
    // Gunakan static imports (updateDoc & doc sudah di-import di atas)
    const { getDocs, collection: col } = await import('firebase/firestore');
    const snapshot = await getDocs(col(db, 'quotas'));
    console.log(`[Reset] Ditemukan ${snapshot.docs.length} dokumen kuota, mulai mereset...`);
    for (const d of snapshot.docs) {
      await updateDoc(doc(db, 'quotas', d.id), {
        nMinus2: 0, nMinus1: 0, nBalance: 12, used: 0, remaining: 12
      });
      console.log(`[Reset] Berhasil reset kuota untuk dokumen ID: ${d.id}`);
    }
    console.log(`[Reset] Selesai. Semua ${snapshot.docs.length} kuota telah direset.`);
  };

  const handleDownloadPdf = (request: LeaveRequest) => {
    // FIX: Simpan ke ref DULU agar handlePrint membaca data yang benar (bukan closure stale)
    selectedRequestRef.current = request;
    setSelectedRequestForPdf(request);
    // Beri waktu React me-render ulang template tersembunyi sebelum print dipanggil
    setTimeout(() => {
      handlePrint();
    }, 150);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-white"><Loader2 className="w-6 h-6 animate-spin text-slate-400" /></div>;


  if (!currentUser) {
    return (
      <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 relative overflow-hidden">
        {/* Left Side: Identity */}
        <div className="hidden md:flex md:w-5/12 relative overflow-hidden bg-primary">
          <div className="relative z-10 w-full h-full flex flex-col p-12 justify-center">
            <div className="space-y-10">
              <div className="flex items-center gap-5">
                <div className="w-[72px] h-[72px] flex items-center justify-center shrink-0 drop-shadow-md">
                  <img 
                    src="https://ik.imagekit.io/gambarid/file%20kpu/KPU_Logo.svg.png?updatedAt=1768041033309" 
                    alt="KPU Logo" 
                    className="w-full h-full object-contain"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div>
                  <p className="text-xs font-bold text-secondary uppercase tracking-[0.2em] leading-none mb-1.5">Sekretariat KPU</p>
                  <p className="text-xl font-display font-bold text-white uppercase tracking-wider">Gunungkidul</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="h-1 w-20 bg-secondary rounded-full"></div>
                <h1 className="text-6xl font-display font-bold text-white tracking-tight">PULANG</h1>
                <p className="text-lg text-slate-300 font-medium leading-relaxed max-w-sm">
                  Pusat Layanan Administrasi Cuti Digital Pegawai KPU Gunungkidul.
                </p>
              </div>
            </div>
          </div>
          {/* Subtle background decoration */}
          <div className="absolute -bottom-24 -left-20 w-80 h-80 bg-secondary opacity-10 rounded-full blur-3xl"></div>
        </div>

        {/* Right Side: Login Form */}
        <div className="w-full md:w-7/12 flex items-center justify-center p-8 bg-slate-50 relative">
          <div className="w-full max-w-md">
            <Card className="shadow-sm border-slate-200">
              <CardContent className="p-8 md:p-12">
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Selamat Datang</h2>
                  <p className="text-slate-500 mt-2 text-sm">Silakan masuk untuk mengakses panel layanan.</p>
                </div>
                
                <form onSubmit={handleAuth} className="space-y-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-slate-600">Alamat Email</Label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                        <Input 
                          name="email" 
                          type="email" 
                          placeholder="nama@kpu.go.id" 
                          required 
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="h-11 pl-11 focus:ring-primary/5 focus:border-primary border-slate-200"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                       <Label className="text-slate-600">Kata Sandi</Label>
                       <div className="relative">
                         <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                         <Input 
                          name="password" 
                          type={showPassword ? "text" : "password"} 
                          placeholder="••••••••" 
                          required 
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="h-11 pl-11 pr-11 focus:ring-primary/5 focus:border-primary border-slate-200"
                        />
                         <button 
                             type="button" 
                             onClick={() => setShowPassword(!showPassword)} 
                             className="absolute right-0 top-0 bottom-0 px-3.5 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors focus:outline-none"
                             tabIndex={-1}
                         >
                           {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                         </button>
                       </div>
                    </div>
                  </div>

                  {authError && (
                    <div className="text-xs text-red-600 font-medium bg-red-50 p-3 rounded-md border border-red-100 flex items-center gap-2">
                       <AlertCircle size={14} className="shrink-0" />
                       {authError}
                    </div>
                  )}

                  <Button type="submit" className="w-full h-11 bg-primary hover:bg-primary-dark transition-all duration-300 shadow-md font-semibold" size="default">
                    {authMode === 'login' ? 'Masuk Ke Panel Layanan' : 'Daftar Akun Baru'}
                  </Button>
                  
                  <div className="text-center mt-4">
                    <button 
                      type="button" 
                      onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
                      className="text-primary hover:underline text-xs font-semibold"
                    >
                      {authMode === 'login' ? 'Belum punya akun? Daftar di sini' : 'Sudah punya akun? Masuk'}
                    </button>
                  </div>
                </form>

              </CardContent>
            </Card>
            <p className="mt-8 text-center text-[10px] font-medium text-slate-400 uppercase tracking-widest">Secretariat KPU Gunungkidul &copy; 2026</p>
          </div>
        </div>
      </div>
    );
  }

  const userQuota = quotas.find(q => 
    (q.nip && q.nip === currentUser.nip) || 
    (q.email && q.email.toLowerCase() === currentUser.email.toLowerCase())
  ) || { 
    userId: currentUser.id, fullName: currentUser.name, nip: currentUser.nip, email: currentUser.email,
    role: currentUser.role, subBagianId: currentUser.subBagianId || '', jabatan: '', unitKerja: '', masaKerja: '',
    nMinus2: 0, nMinus1: 0, nBalance: 12, used: 0, remaining: 12 
  };

  return (
    <div className="h-screen w-full bg-[#fbfcfd] flex flex-col md:flex-row overflow-hidden font-sans relative">
      <div className="md:hidden bg-primary border-b border-white/10 px-6 py-4 flex items-center justify-between z-40 shadow-sm shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 flex items-center justify-center shrink-0 drop-shadow-sm">
            <img 
              src="https://ik.imagekit.io/gambarid/file%20kpu/KPU_Logo.svg.png?updatedAt=1768041033309" 
              alt="Logo" 
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <span className="text-lg font-bold text-white tracking-tight">PULANG</span>
        </div>
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 text-white hover:bg-white/10 rounded-md transition-colors"
        >
          {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 w-64 bg-primary border-r border-white/10 flex flex-col z-[50] transition-all duration-300 transform 
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} 
        md:relative md:translate-x-0 md:flex h-full shrink-0
      `}>
        <div className="flex items-center gap-4 px-6 py-8">
          <div className="w-[84px] h-[84px] flex items-center justify-center shrink-0 drop-shadow-md">
            <img 
              src="https://ik.imagekit.io/gambarid/file%20kpu/KPU_Logo.svg.png?updatedAt=1768041033309" 
              alt="Logo KPU Resmi" 
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="flex flex-col justify-center">
            <span className="text-3xl font-extrabold leading-none text-white tracking-tight drop-shadow-sm">PULANG</span>
            <span className="text-xs text-white/80 font-semibold uppercase tracking-widest mt-1.5">E-Cuti Services</span>
          </div>
        </div>
        
        <div className="px-4 mb-6">
          <div className="bg-white/10 rounded-lg p-3 border border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-md bg-white text-primary flex items-center justify-center font-bold text-sm">
                {currentUser.name.charAt(0)}
              </div>
              <div className="flex flex-col overflow-hidden">
                <span className="text-sm font-semibold text-white truncate">{currentUser.name}</span>
                <span className="text-[10px] text-white/70 font-medium uppercase truncate">{currentUser.role}</span>
              </div>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 space-y-1.5 overflow-y-auto custom-scrollbar">
          <NavItem icon={<LayoutDashboard size={20} />} label="Dasbor Utama" active={activeTab === 'dashboard'} onClick={() => { setActiveTab('dashboard'); setIsMobileMenuOpen(false); }} />
          {currentUser.role === 'ADMIN' && (
            <NavItem icon={<BarChart3 size={20} />} label="Statistik & Grafik" active={activeTab === 'admin-charts'} onClick={() => { setActiveTab('admin-charts'); setIsMobileMenuOpen(false); }} />
          )}
          {(currentUser.role === 'USER' || currentUser.role === 'SUPERVISOR' || currentUser.role === 'SECRETARY') && (
            <NavItem 
              icon={<FileText size={20} />} 
              label="Formulir Cuti" 
              active={activeTab === 'apply'} 
              onClick={() => {
                if (currentUser.role === 'SECRETARY') {
                  setIsSecretaryModalOpen(true);
                } else {
                  setActiveTab('apply');
                  setIsMobileMenuOpen(false);
                }
              }} 
            />
          )}
          {(currentUser.role === 'ADMIN' || currentUser.role === 'SUPERVISOR' || currentUser.role === 'SECRETARY') && (
            <NavItem icon={<Clock size={20} />} label="Permohonan Masuk" active={activeTab === 'admin-requests'} onClick={() => { setActiveTab('admin-requests'); setIsMobileMenuOpen(false); }} />
          )}
          <div className="h-4" />
          {(currentUser.role === 'ADMIN' || currentUser.role === 'SECRETARY' || currentUser.role === 'SUPERVISOR') && (
            <>
              <p className="px-6 text-[10px] font-semibold text-white/50 uppercase tracking-widest mt-4 mb-2">Manajemen</p>
              <NavItem icon={<Users size={18} />} label="Data Pegawai" active={activeTab === 'admin-users'} onClick={() => { setActiveTab('admin-users'); setIsMobileMenuOpen(false); }} />
              
              {currentUser.role === 'ADMIN' && (
                <>
                  <NavItem icon={<Layers size={18} />} label="Data Unit Kerja" active={activeTab === 'admin-subbagian'} onClick={() => { setActiveTab('admin-subbagian'); setIsMobileMenuOpen(false); }} />
                  <NavItem icon={<ClipboardList size={18} />} label="Bagan SOP" active={activeTab === 'admin-sop'} onClick={() => { setActiveTab('admin-sop'); setIsMobileMenuOpen(false); }} />
                </>
              )}
            </>
          )}
          <div className="pt-6 mt-6 border-t border-white/10">
            <NavItem icon={<Settings size={20} />} label="Pengaturan Akun" active={activeTab === 'settings'} onClick={() => { setActiveTab('settings'); setIsMobileMenuOpen(false); }} />
            <NavItem icon={<HelpCircle size={20} />} label="Pusat Bantuan" active={isGuideOpen} onClick={() => { setIsGuideOpen(true); setIsMobileMenuOpen(false); }} />
          </div>
        </nav>

        <div className="p-4 mt-auto">
          <Button variant="ghost" onClick={handleLogout} className="w-full justify-start text-white/70 hover:text-white hover:bg-white/10 h-10 px-3">
            <LogOut size={18} className="mr-3" /> Keluar
          </Button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-6 md:p-12 bg-slate-50/30 transition-all duration-300">
        <div className="max-w-7xl mx-auto pb-20">
            {activeTab === 'dashboard' && currentUser.role !== 'ADMIN' && (
              <UserDashboard 
                quota={userQuota} 
                requests={requests}
                onDownloadPdf={handleDownloadPdf} 
                onApplyLeave={() => {
                  if (currentUser.role === 'SECRETARY') {
                    setIsSecretaryModalOpen(true);
                  } else {
                    setActiveTab('apply');
                  }
                }}
                onLogout={handleLogout}
              />
            )}
            {activeTab === 'dashboard' && currentUser.role === 'ADMIN' && (
              <AdminDashboard 
                requests={requests} 
                subBagian={subBagian}
                quotas={quotas}
                onUpdateStatus={updateRequestStatus} 
                onViewUsers={() => setActiveTab('admin-users')} 
                userRole={currentUser.role} 
                onDownloadPdf={handleDownloadPdf} 
                currentUserNip={currentUser.nip}
                currentUserSubBagianId={currentUser.subBagianId}
              />
            )}
            {activeTab === 'admin-charts' && <AdminCharts requests={requests} />}
            {activeTab === 'apply' && <LeaveForm user={currentUser} quota={userQuota} subBagian={subBagian} onSubmit={addRequest} onCancel={() => setActiveTab('dashboard')} activeRequests={requests.filter(r => r.userId === currentUser.id)} />}
            {activeTab === 'admin-users' && <AdminUserManagement currentUserRole={currentUser.role} quotas={quotas} subBagian={subBagian} onUpdateUserDetails={updateUserDetails} onDeleteUser={deleteUser} onAddNewUser={addNewUser} onClearRequests={clearAllRequests} onResetQuotas={resetAllUserQuotas} />}
            {activeTab === 'admin-subbagian' && <SubBagianManagement subBagian={subBagian} onAdd={addSubBagian} onUpdate={updateSubBagian} onDelete={deleteSubBagian} />}
            {activeTab === 'admin-sop' && <SOPBagan subBagian={subBagian} />}
            {activeTab === 'admin-requests' && <AdminDashboard requests={requests} subBagian={subBagian} quotas={quotas} onUpdateStatus={updateRequestStatus} onViewUsers={() => setActiveTab('admin-users')} userRole={currentUser.role} onDownloadPdf={handleDownloadPdf} currentUserNip={currentUser.nip} currentUserSubBagianId={currentUser.subBagianId} />}
            {activeTab === 'settings' && <SettingsPage quota={userQuota} onUpdateSuccess={() => {}} />}
          </div>

          {/* Subtle Footer Branding */}
          <div className="max-w-7xl mx-auto pb-6 text-center select-none">
            <div className="inline-flex items-center gap-2 opacity-50 hover:opacity-100 transition-opacity grayscale hover:grayscale-0 cursor-default">
              <img 
                src="https://ik.imagekit.io/gambarid/file%20kpu/KPU_Logo.svg.png?updatedAt=1768041033309" 
                alt="KPU Logo" 
                className="h-4 w-4 object-contain"
                referrerPolicy="no-referrer"
              />
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Layanan E-Cuti • KPU Kabupaten Gunungkidul</span>
            </div>
          </div>
      </main>

      {/* Hidden PDF Template — selalu render agar ref siap, data diambil dari state terbaru */}
      <div className="hidden print:block">
        {selectedRequestForPdf && (
          <TemplateSuratCuti 
            ref={componentRef}
            request={selectedRequestForPdf}
            subBagian={subBagian}
            quotas={quotas}
            user={quotas.find(q => q.nip === selectedRequestForPdf.nip) || {
              userId: '',
              fullName: selectedRequestForPdf.fullName,
              nip: selectedRequestForPdf.nip,
              email: '',
              role: 'USER',
              subBagianId: selectedRequestForPdf.subBagianId || '',
              jabatan: selectedRequestForPdf.fullName || '',
              unitKerja: '',
              masaKerja: '',
              nMinus2: 0,
              nMinus1: 0,
              nBalance: 12,
              used: 0,
              remaining: 12
            }} 
          />
        )}
      </div>

      {/* Modal Informasi Cuti Sekretaris */}
      <Modal 
        isOpen={isSecretaryModalOpen} 
        onClose={() => setIsSecretaryModalOpen(false)} 
        title="Informasi Pengajuan Cuti Sekretaris"
      >
        <div className="space-y-6">
          <div className="flex items-center justify-center w-16 h-16 bg-navy/10 rounded-full mx-auto text-navy">
            <Info size={32} />
          </div>
          <div className="text-center">
            <p className="text-slate-600 leading-relaxed font-medium">
              Pengajuan cuti Sekretaris dilakukan secara manual/luar sistem karena memerlukan persetujuan dari Sekretaris KPU Provinsi DIY.
            </p>
          </div>
          <Button 
            onClick={() => setIsSecretaryModalOpen(false)} 
            className="w-full h-12 bg-navy hover:bg-navy/90 text-white rounded-xl font-bold"
          >
            Saya Mengerti
          </Button>
        </div>
      </Modal>

      {/* Modal Panduan Penggunaan */}
      <Modal 
        isOpen={isGuideOpen} 
        onClose={() => setIsGuideOpen(false)} 
        title="Panduan Penggunaan Aplikasi"
      >
        <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
          <section className="space-y-2">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <Info className="w-4 h-4 text-orange-600" /> Cara Meminta Cuti
            </h3>
            <ol className="list-decimal list-inside text-sm text-slate-600 space-y-1 ml-2">
              <li>Klik menu <b>"Minta Cuti Baru"</b> di samping kiri.</li>
              <li>Pilih alasan cuti Anda (Tahunan, Sakit, dll).</li>
              <li>Pilih tanggal mulai dan tanggal selesai.</li>
              <li>Tuliskan alasan lengkap Anda di kotak yang tersedia.</li>
              <li>Klik tombol <b>"Kirim Permintaan Cuti"</b>.</li>
            </ol>
          </section>

          <section className="space-y-2">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <Info className="w-4 h-4 text-orange-600" /> Melihat Sisa Cuti
            </h3>
            <p className="text-sm text-slate-600 ml-6">
              Anda bisa melihat sisa jatah cuti Anda di kotak-kotak berwarna di <b>"Halaman Utama"</b>. 
              Total sisa cuti adalah gabungan dari sisa jatah <b>N-2</b> (2 tahun lalu), <b>N-1</b> (tahun lalu), dan <b>N</b> (tahun berjalan).
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <Info className="w-4 h-4 text-orange-600" /> Status Permintaan
            </h3>
            <p className="text-sm text-slate-600 ml-6">
              Di bagian bawah Halaman Utama, Anda bisa melihat apakah permintaan cuti Anda sudah <b>Disetujui</b>, masih <b>Menunggu</b>, atau <b>Ditolak</b> oleh Admin.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <Info className="w-4 h-4 text-orange-600" /> Aturan Waktu Pengajuan
            </h3>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                Pengajuan <b>Cuti Tahunan/Menikah/Melahirkan</b> maksimal <b>H-1</b>. <br />
                <b>Cuti Sakit & Alasan Penting</b> dapat diajukan pada hari pelaksanaan.
              </p>
            </div>
          </section>

          <div className="pt-4 border-t border-slate-100">
            <Button onClick={() => setIsGuideOpen(false)} className="w-full">Saya Mengerti</Button>
          </div>
        </div>
      </Modal>

      {/* Modal Sukses Pengajuan */}
      <Modal 
        isOpen={isSuccessModalOpen} 
        onClose={() => setIsSuccessModalOpen(false)} 
        title="Permohonan Terkirim"
      >
        <div className="space-y-8 text-center p-2">
          <div className="flex items-center justify-center w-24 h-24 bg-emerald-50 text-emerald-500 rounded-full mx-auto animate-in zoom-in duration-500 shadow-sm">
            <CheckCircle size={56} />
          </div>
          <div className="space-y-3">
            <h3 className="text-2xl font-serif font-black text-navy uppercase tracking-tight">Berhasil Terkirim!</h3>
            <p className="text-sm text-slate-500 font-medium leading-relaxed">
              Permohonan cuti Anda telah berhasil masuk ke sistem. <br />
              Silakan tunggu reviu dari Atasan Langsung Anda.
            </p>
          </div>
          <Button 
            onClick={() => setIsSuccessModalOpen(false)} 
            className="w-full h-14 bg-navy hover:bg-navy-dark text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-navy/20 transition-all transform hover:-translate-y-1"
          >
            Kembali ke Dashboard
          </Button>
        </div>
      </Modal>
    </div>
  );
};

const NavItem = ({ icon, label, active, onClick }: any) => (
  <button 
    onClick={onClick} 
    className={`w-full flex items-center gap-4 px-8 py-4 text-[11px] font-black uppercase tracking-[0.15em] transition-all relative group overflow-hidden ${
      active 
        ? 'text-white' 
        : 'text-white/60 hover:text-white'
    }`}
  >
    {/* Background Hover Effect */}
    <div className={`absolute inset-0 transition-opacity duration-300 ${
      active ? 'bg-secondary/20 opacity-100' : 'bg-white/5 opacity-0 group-hover:opacity-100'
    }`} />
    
    {/* Active Indicator (Smooth Transition) */}
    {active && (
      <motion.div 
        layoutId="active-nav-indicator"
        className="absolute left-0 top-0 bottom-0 w-1.5 bg-secondary shadow-[0_0_15px_rgba(242,175,0,0.4)]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      />
    )}

    <span className={`relative z-10 transition-colors duration-300 ${active ? 'text-secondary' : 'text-white/60 group-hover:text-white'}`}>
      {icon}
    </span>
    <span className="relative z-10 transition-colors duration-300">
      {label}
    </span>
  </button>
);

export default App;
