
import React, { useState } from 'react';
import { Search, UserPlus, Edit2, Trash2, AlertTriangle, Save, X, Users, Calendar, CalendarPlus, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { UserQuota, UserRole, SubBagian } from '../types';
import { Card, CardHeader, CardContent, Button, Input, Badge, Modal, Label, Select, Textarea } from './ui/ShadcnComponents';
import DatePicker from './ui/DatePicker';
import { isWeekend, parseISO, eachDayOfInterval, format } from 'date-fns';
import { HOLIDAYS_2026 } from '../constants/holidays';
import { doc, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../services/firebase';

interface Props {
  quotas: UserQuota[];
  subBagian: SubBagian[];
  onUpdateUserDetails: (userId: string, data: Partial<UserQuota>) => void;
  onDeleteUser: (userId: string) => void;
  onAddNewUser: (data: any) => void;
  onClearRequests?: () => Promise<void>;
  onResetQuotas?: () => Promise<void>;
  currentUserRole?: UserRole;
}

type ToastType = { message: string; type: 'success' | 'error' } | null;
type ConfirmAction = 'reset' | 'clear' | null;

const AdminUserManagement: React.FC<Props> = ({ quotas, subBagian, onUpdateUserDetails, onDeleteUser, onAddNewUser, onClearRequests, onResetQuotas, currentUserRole }) => {
  const [search, setSearch] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserQuota | null>(null);
  const [deletingUser, setDeletingUser] = useState<UserQuota | null>(null);
  const [selectedSecretary, setSelectedSecretary] = useState<UserQuota | null>(null);
  const [secForm, setSecForm] = useState({ startDate: '', endDate: '', reason: '' });
  const [secTotalDays, setSecTotalDays] = useState(0);
  const [toast, setToast] = useState<ToastType>(null);
  const [isResetting, setIsResetting] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleResetQuotas = async () => {
    if (!onResetQuotas) return;
    setIsResetting(true);
    setConfirmAction(null);
    try {
      await onResetQuotas();
      showToast(`✅ Berhasil mereset kuota ${quotas.length} pegawai ke default (N=12, N-1=0, N-2=0).`, 'success');
    } catch (err: any) {
      showToast('❌ Gagal mereset kuota: ' + (err.message || 'Unknown error'), 'error');
    } finally {
      setIsResetting(false);
    }
  };

  const handleClearRequests = async () => {
    if (!onClearRequests) return;
    setIsClearing(true);
    setConfirmAction(null);
    try {
      await onClearRequests();
      showToast('✅ Semua riwayat pengajuan cuti berhasil dihapus.', 'success');
    } catch (err: any) {
      showToast('❌ Gagal menghapus riwayat: ' + (err.message || 'Unknown error'), 'error');
    } finally {
      setIsClearing(false);
    }
  };

  React.useEffect(() => {
    if (secForm.startDate && secForm.endDate) {
      const start = parseISO(secForm.startDate);
      const end = parseISO(secForm.endDate);
      if (start > end) {
        setSecTotalDays(0);
        return;
      }
      const days = eachDayOfInterval({ start, end });
      let count = 0;
      days.forEach(day => {
        const dateStr = format(day, 'yyyy-MM-dd');
        const isHoliday = HOLIDAYS_2026.some(h => h.date === dateStr);
        const isSatSun = isWeekend(day);
        if (!isHoliday && !isSatSun) count++;
      });
      setSecTotalDays(count);
    } else {
      setSecTotalDays(0);
    }
  }, [secForm.startDate, secForm.endDate]);

  const handleSaveSecLeave = async () => {
    if (!selectedSecretary || secTotalDays <= 0 || !secForm.reason) {
      alert("Pastikan form cuti diisi lengkap dan rentang tanggal valid.");
      return;
    }

    try {
      const id = `req-${Date.now()}`;
      await setDoc(doc(db, 'requests', id), {
        userId: selectedSecretary.userId,
        fullName: selectedSecretary.fullName,
        nip: selectedSecretary.nip,
        subBagianId: selectedSecretary.subBagianId || '',
        leaveType: 'Cuti Tahunan', // Default to cuti tahunan
        startDate: secForm.startDate,
        endDate: secForm.endDate,
        totalDays: secTotalDays,
        reason: secForm.reason,
        address: 'Diinput khusus oleh Administrator',
        phone: '-',
        delegasiTugas: '-',
        status: 'Disetujui Final',
        submissionDate: new Date().toISOString().split('T')[0],
        adminNote: 'Diinput secara administratif oleh Admin'
      });

      const remainingBalance = Math.max(0, selectedSecretary.nBalance - secTotalDays);
      const newRemaining = Math.max(0, (selectedSecretary.remaining || 0) - secTotalDays);
      await updateDoc(doc(db, 'quotas', selectedSecretary.userId), {
        nBalance: remainingBalance,
        used: (selectedSecretary.used || 0) + secTotalDays,
        remaining: newRemaining
      });

      alert("Cuti Sekretaris berhasil ditambahkan dan kuota telah diotomatisasi.");
      setSelectedSecretary(null);
      setSecForm({ startDate: '', endDate: '', reason: '' });
    } catch (err: any) {
      console.error(err);
      alert("Terjadi kesalahan saat menyimpan cuti: " + err.message);
    }
  };

  const [form, setForm] = useState({
    fullName: '', nip: '', email: '', password: '',
    jabatan: '', unitKerja: '', subBagianId: '', masaKerja: '',
    nMinus2: 0, nMinus1: 0, nBalance: 12, role: 'USER' as UserRole
  });

  const filtered = quotas.filter(q => 
    q.fullName.toLowerCase().includes(search.toLowerCase()) || 
    q.nip.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = () => {
    if (editingUser) {
      // Jika password dikosongkan → jangan ubah password (pertahankan yang lama)
      // Jika password diisi → kirim password baru untuk diperbarui
      const { password, ...formWithoutPassword } = form;
      const dataToSend = password && password.length >= 6
        ? form                    // ada password baru → kirim semuanya
        : formWithoutPassword;    // password kosong → jangan ubah password
      onUpdateUserDetails(editingUser.userId, dataToSend);
      setEditingUser(null);
    } else {
      onAddNewUser(form);
      setIsAddModalOpen(false);
    }
  };

  const openAdd = () => {
    setForm({ 
      fullName: '', nip: '', email: '', password: '', 
      jabatan: '', unitKerja: '', subBagianId: '', masaKerja: '',
      nMinus2: 0, nMinus1: 0, nBalance: 12, role: 'USER'
    });
    setIsAddModalOpen(true);
  };

  const openEdit = (q: UserQuota) => {
    setForm({ 
      fullName: q.fullName, 
      nip: q.nip, 
      email: q.email, 
      password: '',           // Kosongkan — admin isi hanya jika ingin ganti password
      jabatan: q.jabatan || '',
      unitKerja: q.unitKerja || '',
      subBagianId: q.subBagianId || '',
      masaKerja: q.masaKerja || '',
      nMinus2: q.nMinus2, 
      nMinus1: q.nMinus1, 
      nBalance: q.nBalance,
      role: q.role
    });
    setEditingUser(q);
  };

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'ADMIN': return <Badge variant="destructive">Admin</Badge>;
      case 'SUPERVISOR': return <Badge variant="warning">Kasubag</Badge>;
      case 'SECRETARY': return <Badge variant="success">Sekretaris</Badge>;
      default: return <Badge variant="primary">Pegawai</Badge>;
    }
  };

  return (
    <div className="space-y-10">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-2">
        <div className="space-y-2">
          <Badge variant="gold">ADMINISTRASI KEPEGAWAIAN</Badge>
          <div className="flex items-center gap-4 mt-2">
             <div className="h-10 w-1.5 bg-secondary rounded-full"></div>
             <h1 className="text-3xl font-display font-black text-primary tracking-tight uppercase">Manajemen Pegawai</h1>
          </div>
          <p className="text-slate-500 font-medium max-w-md text-sm leading-relaxed pl-[1.75rem]">Kelola data profil dan kuota cuti seluruh ASN di lingkungan Sekretariat KPU Gunungkidul.</p>
        </div>
        {currentUserRole === 'ADMIN' && (
          <Button onClick={openAdd} variant="primary" className="px-10 py-7 uppercase tracking-[0.2em] text-[10px] font-black shadow-lg shadow-primary/20">
            <UserPlus className="mr-2 h-4 w-4" /> Tambah Pegawai
          </Button>
        )}
      </header>

      <Card className="border-none shadow-md bg-white overflow-hidden rounded-app">
        <header className="p-6 bg-slate-50/50 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center text-white shadow-md shadow-primary/10">
                <Users size={18} />
             </div>
             <h2 className="text-sm font-bold text-primary uppercase tracking-tight">Daftar Pegawai AKTIF ({quotas.length})</h2>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white" />
            <Input 
              placeholder="Cari Nama/NIP..." 
              className="pl-11 h-10 border-primary-dark bg-primary text-white placeholder:text-white/70" 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
            />
          </div>
        </header>

        <div className="w-full overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-[10px] text-slate-400 uppercase tracking-widest bg-slate-50/50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 font-bold">Pegawai</th>
                <th className="px-6 py-4 font-bold">Jabatan</th>
                <th className="px-6 py-4 font-bold">Role</th>
                <th className="px-6 py-4 font-bold">Kuota (N/N-1/N-2)</th>
                {currentUserRole === 'ADMIN' && <th className="px-6 py-4 font-bold text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400 italic">Data tidak ditemukan.</td>
                </tr>
              ) : (
                filtered.map(q => (
                  <tr key={q.userId} className="hover:bg-slate-50/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-primary">{q.fullName}</div>
                      <div className="text-[10px] text-secondary font-bold font-mono mt-0.5">{q.nip}</div>
                    </td>
                    <td className="px-6 py-4 text-slate-600 font-medium">{q.jabatan || '-'}</td>
                    <td className="px-6 py-4">{getRoleBadge(q.role)}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Badge variant="primary" className="h-6 w-8 justify-center p-0 font-bold">{q.nBalance}</Badge>
                        <Badge variant="secondary" className="h-6 w-8 justify-center p-0 font-bold text-slate-600 bg-slate-100">{q.nMinus1}</Badge>
                        <Badge variant="secondary" className="h-6 w-8 justify-center p-0 font-bold text-slate-600 bg-slate-100">{q.nMinus2}</Badge>
                      </div>
                    </td>
                    {currentUserRole === 'ADMIN' && (
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          {q.role === 'SECRETARY' && (
                            <Button onClick={() => setSelectedSecretary(q)} variant="outline" size="sm" className="h-8 w-8 p-0 text-primary border-primary hover:bg-primary/5 shadow-sm" title="Pencatatan Cuti Manual"><CalendarPlus size={14} /></Button>
                          )}
                          <Button onClick={() => openEdit(q)} variant="outline" size="sm" className="h-8 w-8 p-0"><Edit2 size={14} /></Button>
                          <Button onClick={() => setDeletingUser(q)} variant="outline" size="sm" className="h-8 w-8 p-0 text-red-500 hover:bg-red-50 hover:text-red-600 border-red-100"><Trash2 size={14} /></Button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal isOpen={isAddModalOpen || !!editingUser} onClose={() => { setIsAddModalOpen(false); setEditingUser(null); }} title={editingUser ? "Sunting Pegawai" : "Tambah Pegawai"}>
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>Nama Lengkap</Label>
              <Input value={form.fullName} onChange={e => setForm({...form, fullName: e.target.value})} placeholder="Nama Sesuai SK" />
            </div>
            <div className="space-y-2">
              <Label>NIP</Label>
              <Input value={form.nip} onChange={e => setForm({...form, nip: e.target.value})} placeholder="19xxxxxxxxxx" />
            </div>
            <div className="space-y-2">
              <Label>Jabatan</Label>
              <Input value={form.jabatan} onChange={e => setForm({...form, jabatan: e.target.value})} placeholder="cth: Kasubag, Staf Pelaksana" />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="email@kpu.go.id" />
            </div>
            <div className="space-y-2">
              <Label>
                Password Login
                {editingUser && (
                  <span className="ml-2 text-[10px] font-normal text-slate-400 italic">
                    (kosongkan jika tidak ingin mengubah)
                  </span>
                )}
              </Label>
              <Input
                type="text"
                value={form.password}
                onChange={e => setForm({...form, password: e.target.value})}
                placeholder={editingUser ? 'Isi untuk mengganti password...' : 'Minimal 6 karakter'}
              />
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Select value={form.role} onChange={e => setForm({...form, role: e.target.value as UserRole})}>
                <option value="USER">Pegawai</option>
                <option value="SUPERVISOR">Kasubag</option>
                <option value="SECRETARY">Sekretaris</option>
                <option value="ADMIN">Admin</option>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Unit Kerja / Sub Bagian</Label>
              <Select value={form.subBagianId} onChange={e => setForm({...form, subBagianId: e.target.value})}>
                <option value="">-- Pilih Unit Kerja --</option>
                {subBagian.map(sb => (
                  <option key={sb.id} value={sb.id}>{sb.name}</option>
                ))}
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
             <div className="space-y-2 text-center">
                <Label>Kuota N</Label>
                <Input type="number" className="text-center font-bold" value={form.nBalance} onChange={e => setForm({...form, nBalance: Number(e.target.value)})} />
             </div>
             <div className="space-y-2 text-center">
                <Label>Kuota N-1</Label>
                <Input type="number" className="text-center font-bold" value={form.nMinus1} onChange={e => setForm({...form, nMinus1: Number(e.target.value)})} />
             </div>
             <div className="space-y-2 text-center">
                <Label>Kuota N-2</Label>
                <Input type="number" className="text-center font-bold" value={form.nMinus2} onChange={e => setForm({...form, nMinus2: Number(e.target.value)})} />
             </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
             <Button variant="outline" onClick={() => { setIsAddModalOpen(false); setEditingUser(null); }}>Batal</Button>
             <Button onClick={handleSave}>Simpan Perubahan</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={!!deletingUser} onClose={() => setDeletingUser(null)} title="Konfirmasi Hapus" footer={
        <div className="flex gap-3 w-full">
           <Button variant="outline" className="flex-1" onClick={() => setDeletingUser(null)}>Batal</Button>
           <Button variant="destructive" className="flex-1 shadow-sm" onClick={() => { if(deletingUser) onDeleteUser(deletingUser.userId); setDeletingUser(null); }}>Hapus</Button>
        </div>
      }>
        <div className="space-y-6 text-center">
          <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto">
            <AlertTriangle size={32} />
          </div>
          <p className="text-sm text-slate-500">Anda yakin ingin menghapus <b>{deletingUser?.fullName}</b> secara permanen?</p>
        </div>
      </Modal>

      <Modal 
        isOpen={!!selectedSecretary} 
        onClose={() => { setSelectedSecretary(null); setSecForm({startDate:'', endDate:'', reason:''}); }} 
        title="Pencatatan Cuti Administratif"
        footer={
          <div className="flex gap-3 w-full">
             <Button variant="outline" className="flex-1 text-slate-500 border-slate-200" onClick={() => setSelectedSecretary(null)}>Batal</Button>
             <Button className="flex-1 bg-primary hover:bg-primary/90 shadow-md text-[13px] font-bold" onClick={handleSaveSecLeave}>Simpan & Publikasikan ke Kalender</Button>
          </div>
        }
      >
        <div className="space-y-6">
          <div className="p-4 bg-red-50 border border-red-100 rounded-lg text-sm text-[#7A1718] font-medium leading-relaxed">
            Formulir ini digunakan khusus oleh Administrator untuk mencatatkan jadwal cuti Sekretaris secara manual agar tampil di Kalender Utama (Sistem akan memotong saldonya otomatis).
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div className="md:col-span-1">
               <DatePicker 
                  label="Tanggal Mulai"
                  value={secForm.startDate}
                  onChange={date => setSecForm({...secForm, startDate: date})}
                  required
                />
             </div>
             <div className="md:col-span-1">
               <DatePicker 
                  label="Tanggal Selesai"
                  value={secForm.endDate}
                  onChange={date => setSecForm({...secForm, endDate: date})}
                  min={secForm.startDate}
                  required
                />
             </div>
             {secTotalDays > 0 && (
                <div className="md:col-span-2 flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-md">
                   <div className="flex items-center gap-4">
                     <div className="w-10 h-10 rounded-md bg-slate-900 text-white flex items-center justify-center">
                       <Calendar size={20} />
                     </div>
                     <div>
                       <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-0.5">Durasi Cuti Aktual</p>
                       <p className="text-xl font-bold text-slate-900 leading-none">{secTotalDays} Hari Kerja</p>
                     </div>
                   </div>
                   {secTotalDays > (selectedSecretary?.nBalance || 0) && (
                     <Badge variant="destructive">Di Luar Saldo N-Berjalan!</Badge>
                   )}
                </div>
             )}
             <div className="md:col-span-2 space-y-2">
               <Label>Keterangan / Alasan</Label>
               <Textarea required rows={2} className="min-h-[60px]" value={secForm.reason} onChange={e => setSecForm({...secForm, reason: e.target.value})} placeholder="Masukkan keterangan catatan administratif..." />
             </div>
          </div>
        </div>
      </Modal>

      {/* ── DANGER ZONE ───────────────────────────────────── */}
      <div className="mt-12">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-1.5 h-6 bg-red-500 rounded-full"></div>
          <h2 className="text-sm font-black text-red-600 uppercase tracking-widest">Danger Zone</h2>
        </div>
        <div className="border border-red-100 rounded-xl bg-red-50/30 p-6 space-y-4">
          <p className="text-xs text-red-500 font-medium leading-relaxed">
            ⚠️ Tindakan berikut bersifat <strong>permanen dan tidak dapat dibatalkan.</strong> Gunakan dengan sangat hati-hati.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white border border-red-100 rounded-lg p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-800">🗑️ Bersihkan Riwayat Pengajuan</h3>
              <p className="text-xs text-slate-500">Hapus semua data pengajuan cuti dari database. Profil dan akun pegawai tidak terpengaruh.</p>
              <Button 
                variant="destructive"
                className="w-full"
                disabled={isClearing}
                onClick={() => setConfirmAction('clear')}
              >
                {isClearing ? (
                  <><Loader2 size={14} className="mr-2 animate-spin" />Menghapus...</>
                ) : 'Hapus Semua Riwayat Cuti'}
              </Button>
            </div>
            <div className="bg-white border border-orange-100 rounded-lg p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-800">🔄 Reset Kuota Semua Pegawai</h3>
              <p className="text-xs text-slate-500">Reset kuota cuti semua pegawai ke nilai default (N=12, N-1=0, N-2=0). Riwayat tidak terhapus.</p>
              <Button 
                variant="outline"
                className="w-full border-orange-300 text-orange-600 hover:bg-orange-50"
                disabled={isResetting}
                onClick={() => setConfirmAction('reset')}
              >
                {isResetting ? (
                  <><Loader2 size={14} className="mr-2 animate-spin" />Mereset...</>
                ) : 'Reset Semua Kuota Cuti'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Konfirmasi Danger Zone */}
      <Modal
        isOpen={!!confirmAction}
        onClose={() => setConfirmAction(null)}
        title={confirmAction === 'reset' ? '⚠️ Konfirmasi Reset Kuota' : '⚠️ Konfirmasi Hapus Riwayat'}
        footer={
          <div className="flex gap-3 w-full">
            <Button variant="outline" className="flex-1" onClick={() => setConfirmAction(null)}>Batal</Button>
            <Button
              variant={confirmAction === 'clear' ? 'destructive' : 'outline'}
              className={`flex-1 ${confirmAction === 'reset' ? 'border-orange-300 text-orange-600 hover:bg-orange-50 font-bold' : ''}`}
              onClick={confirmAction === 'reset' ? handleResetQuotas : handleClearRequests}
            >
              {confirmAction === 'reset' ? 'Ya, Reset Semua Kuota' : 'Ya, Hapus Semua Riwayat'}
            </Button>
          </div>
        }
      >
        <div className="space-y-6 text-center">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto ${
            confirmAction === 'clear' ? 'bg-red-50 text-red-600' : 'bg-orange-50 text-orange-500'
          }`}>
            <AlertTriangle size={32} />
          </div>
          {confirmAction === 'reset' ? (
            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-800">Reset Kuota Cuti Seluruh Pegawai?</p>
              <p className="text-xs text-slate-500 leading-relaxed">
                Tindakan ini akan mereset kuota cuti <strong>{quotas.length} pegawai</strong> menjadi:
                <br /><strong className="text-slate-700">N = 12 hari, N-1 = 0, N-2 = 0.</strong>
                <br />Riwayat pengajuan cuti tidak akan terhapus.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-800">Hapus Semua Riwayat Pengajuan?</p>
              <p className="text-xs text-slate-500 leading-relaxed">
                Semua data pengajuan cuti akan <strong>dihapus permanen</strong> dari database.
                <br />Profil dan akun pegawai tidak akan terpengaruh.
              </p>
            </div>
          )}
        </div>
      </Modal>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[100] animate-in slide-in-from-bottom-4 fade-in duration-300">
          <div className={`flex items-start gap-3 px-5 py-4 rounded-xl shadow-2xl border max-w-sm ${
            toast.type === 'success'
              ? 'bg-emerald-900 text-white border-emerald-700'
              : 'bg-red-900 text-white border-red-700'
          }`}>
            <div className="shrink-0 mt-0.5">
              {toast.type === 'success'
                ? <CheckCircle2 size={18} className="text-emerald-300" />
                : <XCircle size={18} className="text-red-300" />}
            </div>
            <p className="text-sm font-medium leading-snug">{toast.message}</p>
            <button onClick={() => setToast(null)} className="ml-auto text-white/50 hover:text-white shrink-0">
              <X size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUserManagement;
