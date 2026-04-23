import React, { useState } from 'react';
import { UserQuota } from '../types';
import { Card, CardHeader, CardContent, Button, Input, Label } from './ui/ShadcnComponents';
import { Phone, Mail, CheckCircle2, AlertCircle, Loader2, ShieldCheck, Signature, Info } from 'lucide-react';
import { doc, updateDoc } from 'firebase/firestore';
import { db, auth } from '../services/firebase';
import { updatePassword } from 'firebase/auth';
import SignatureInput from './SignatureInput';

interface Props {
  quota: UserQuota;
  onUpdateSuccess: () => void;
}

const SettingsPage: React.FC<Props> = ({ quota, onUpdateSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  
  const [formData, setFormData] = useState({
    phone: quota.phone || '',
    email: quota.email || '',
    subBagianId: quota.subBagianId,
    newPassword: '',
    confirmPassword: ''
  });

  const [signaturePreview, setSignaturePreview] = useState<string | null>(quota.signatureUrl || null);

  const handleSave = async () => {
    setLoading(true);
    setMessage(null);

    try {
      if (formData.newPassword) {
        if (formData.newPassword !== formData.confirmPassword) {
          throw new Error("Konfirmasi kata sandi tidak cocok.");
        }
        if (auth.currentUser) {
          await updatePassword(auth.currentUser, formData.newPassword);
        }
      }

      const userRef = doc(db, 'quotas', quota.userId);
      await updateDoc(userRef, {
        phone: formData.phone,
        subBagianId: formData.subBagianId,
        signatureUrl: signaturePreview || ''
      });

      setMessage({ type: 'success', text: 'Pengaturan berhasil disimpan!' });
      onUpdateSuccess();
    } catch (err: any) {
      console.error("Update Settings Error:", err);
      setMessage({ type: 'error', text: err.message || 'Gagal menyimpan pengaturan.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <div className="mb-10 space-y-1">
        <h1 className="text-2xl font-bold text-primary tracking-tight font-display uppercase tracking-widest">Pengaturan Sistem</h1>
        <p className="text-slate-500 font-medium text-sm">Kelola profil personal dan konfigurasi administrasi Anda.</p>
      </div>

      {message && (
        <div className={`p-3 rounded-md border flex items-center gap-2 ${
           message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-red-50 text-red-700 border-red-100'
        }`}>
          {message.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <p className="text-xs font-semibold">{message.text}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="border-slate-200">
          <CardHeader title="Profil Personal" description="Data dasar Kepegawaian Anda yang terdaftar di sistem." />
          <CardContent className="space-y-6">
            <div className="space-y-1.5">
              <Label>Nomor WhatsApp</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="pl-9 h-9" placeholder="08xxxxxxxxxx" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input value={formData.email} disabled className="pl-9 bg-slate-50/50 text-slate-400 border-slate-100 h-9" />
              </div>
            </div>
            <div className="pt-6 border-t border-slate-100 space-y-4">
              <div className="space-y-1.5">
                 <Label>Kata Sandi Baru</Label>
                 <Input type="password" value={formData.newPassword} onChange={e => setFormData({...formData, newPassword: e.target.value})} placeholder="Biarkan kosong" className="h-9" />
              </div>
              <div className="space-y-1.5">
                 <Label>Konfirmasi Kata Sandi</Label>
                 <Input type="password" value={formData.confirmPassword} onChange={e => setFormData({...formData, confirmPassword: e.target.value})} className="h-9" />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-8">
          <Card className="border-slate-200 overflow-hidden">
            <CardHeader title="Penempatan" description="Unit kerja dan penugasan struktural Anda." />
            <div className="bg-primary p-6 py-8 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mb-4 text-secondary shadow-inner">
                 <ShieldCheck size={32} />
              </div>
              <p className="text-[10px] font-bold text-slate-300 uppercase tracking-[0.2em] mb-1">Unit Kerja Aktif</p>
              <h4 className="text-lg font-display font-bold text-white tracking-wide leading-snug break-words w-full px-4">
                {quota.unitKerja || formData.subBagianId || 'Belum Terpetakan'}
              </h4>
            </div>
            <CardContent className="p-6">
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                <p className="text-[10px] leading-relaxed text-slate-500 font-medium text-center">
                  Perubahan unit kerja hanya dapat dilakukan oleh <span className="text-primary font-bold">Administrator Utama</span> melalui panel manajemen pegawai.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader title="Tanda Tangan Digital" description="Digunakan untuk pengesahan otomatis pada dokumen cuti Anda." />
            <CardContent className="space-y-4 pt-4">
              <SignatureInput value={signaturePreview} onChange={setSignaturePreview} />
              <div className="flex items-start gap-3 p-4 bg-slate-50 border border-slate-100 rounded-lg">
                <Info size={16} className="text-secondary shrink-0 mt-0.5" />
                <p className="text-xs text-slate-500 leading-relaxed">
                  Data tanda tangan grafis disimpan secara terenkripsi menggunakan format Base64. Data Anda tidak dibagikan kepada pihak ketiga.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <Button onClick={handleSave} disabled={loading} className="px-8 bg-slate-800 hover:bg-slate-900">
          {loading ? <Loader2 className="animate-spin mr-2" /> : <CheckCircle2 size={16} className="mr-2" />}
          Simpan Seluruh Pengaturan
        </Button>
      </div>
    </div>
  );
};

export default SettingsPage;
