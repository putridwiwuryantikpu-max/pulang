
import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, CheckCircle2, AlertCircle, Upload, FileText, Info, ArrowLeft } from 'lucide-react';
import { LeaveRequest, LeaveType, User, SubBagian, UserQuota } from '../types';
import { Card, CardHeader, CardContent, Button, Input, Label, Textarea, Select, Modal, Badge } from './ui/ShadcnComponents';
import DatePicker from './ui/DatePicker';
import SignatureInput from './SignatureInput';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { HOLIDAYS_2026 } from '../constants/holidays';
import { isWeekend, parseISO, eachDayOfInterval, format } from 'date-fns';

interface Props {
  user: User;
  quota: UserQuota;
  subBagian: SubBagian[];
  onSubmit: (req: LeaveRequest) => void;
  onCancel: () => void;
  activeRequests?: LeaveRequest[]; // Pengajuan aktif milik pegawai ini
}

const LeaveForm: React.FC<Props> = ({ user, quota, subBagian, onSubmit, onCancel, activeRequests = [] }) => {
  const [formData, setFormData] = useState({
    leaveType: 'Cuti Tahunan' as LeaveType,
    startDate: '',
    endDate: '',
    reason: '',
    address: '',
    phone: '',
    delegasiTugas: '',
  });
  const [totalDays, setTotalDays] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [isQuotaAlertOpen, setIsQuotaAlertOpen] = useState(false);
  const [signatureUrl, setSignatureUrl] = useState<string | null>(quota.signatureUrl && !quota.signatureUrl.includes('api.qrserver.com') ? quota.signatureUrl : null);
  const [sigError, setSigError] = useState(false);
  const [isMissingSigAlertOpen, setIsMissingSigAlertOpen] = useState(false);
  const [showDraftToast, setShowDraftToast] = useState(false);

  // Sync tanda tangan jika quota diperbarui dari luar (misal: setelah simpan di halaman Pengaturan)
  useEffect(() => {
    if (quota.signatureUrl && !quota.signatureUrl.includes('api.qrserver.com')) {
      setSignatureUrl(quota.signatureUrl);
    }
  }, [quota.signatureUrl]);

  // Hitung tanggal yang sudah diajukan dan masih aktif (belum ditolak/selesai)
  const blockedDates = React.useMemo(() => {
    const blocked = new Set<string>();
    const activeStatuses = ['Menunggu Kasubbag', 'Menunggu Sekretaris', 'Disetujui Final'];
    activeRequests
      .filter(r => activeStatuses.includes(r.status))
      .forEach(r => {
        try {
          const days = eachDayOfInterval({ start: parseISO(r.startDate), end: parseISO(r.endDate) });
          days.forEach(d => blocked.add(format(d, 'yyyy-MM-dd')));
        } catch {}
      });
    return Array.from(blocked);
  }, [activeRequests]);

  useEffect(() => {
    if (formData.startDate && formData.endDate) {
      const start = parseISO(formData.startDate);
      const end = parseISO(formData.endDate);
      
      if (start > end) {
        setTotalDays(0);
        return;
      }

      const days = eachDayOfInterval({ start, end });
      let count = 0;

      days.forEach(day => {
        const dateStr = format(day, 'yyyy-MM-dd');
        const isHoliday = HOLIDAYS_2026.some(h => h.date === dateStr);
        const isSatSun = isWeekend(day);

        if (!isHoliday && !isSatSun) {
          count++;
        }
      });

      setTotalDays(count);
    } else {
      setTotalDays(0);
    }
  }, [formData.startDate, formData.endDate]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFileName(e.target.files[0].name);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Safety check: Pastikan tidak ada pengajuan lain yang aktif
    const hasActiveRequest = activeRequests.some(r => r.status === 'Menunggu Kasubbag' || r.status === 'Menunggu Sekretaris');
    if (hasActiveRequest) {
      alert('⚠️ Anda masih memiliki pengajuan yang sedang diproses. Mohon tunggu hingga selesai.');
      return;
    }

    if (totalDays <= 0) {
      alert("Rentang tanggal tidak valid.");
      return;
    }

    // Cek apakah ada overlap dengan pengajuan aktif
    const selectedDays = eachDayOfInterval({ start: parseISO(formData.startDate), end: parseISO(formData.endDate) });
    const selectedDateStrs = selectedDays.map(d => format(d, 'yyyy-MM-dd'));
    const hasOverlap = selectedDateStrs.some(d => blockedDates.includes(d));
    if (hasOverlap) {
      alert('⚠️ Tanggal yang dipilih berbenturan dengan pengajuan cuti yang sedang aktif/diproses. Mohon pilih tanggal lain.');
      return;
    }

    if (formData.leaveType === 'Cuti Tahunan' && totalDays > quota.remaining) {
      setIsQuotaAlertOpen(true);
      return;
    }

    if (!signatureUrl) {
      setSigError(true);
      setIsMissingSigAlertOpen(true);
      return;
    }
    setSigError(false);

    setIsSubmitting(true);
    try {
      // Generate unique document ID: CUTI-YYYYMMDD-XXXX
      const now = new Date();
      const datePart = format(now, 'yyyyMMdd');
      const randomPart = Math.floor(1000 + Math.random() * 9000).toString();
      const id_dokumen = `CUTI-${datePart}-${randomPart}`;

      let snapN2 = Number(quota.nMinus2) || 0;
      let snapN1 = Number(quota.nMinus1) || 0;
      let snapN = Number(quota.nBalance) || 0;

      if (formData.leaveType === 'Cuti Tahunan') {
        let daysToDeduct = totalDays;
        if (daysToDeduct > 0) { const dec = Math.min(daysToDeduct, snapN2); snapN2 -= dec; daysToDeduct -= dec; }
        if (daysToDeduct > 0) { const dec = Math.min(daysToDeduct, snapN1); snapN1 -= dec; daysToDeduct -= dec; }
        if (daysToDeduct > 0) { const dec = Math.min(daysToDeduct, snapN); snapN -= dec; daysToDeduct -= dec; }
      }

      const submissionPayload: any = {
        id: `req-${Date.now()}`,
        id_dokumen,
        userId: user.id,
        fullName: user.name,
        nip: user.nip,
        subBagianId: user.subBagianId || '',
        leaveType: formData.leaveType,
        startDate: formData.startDate,
        endDate: formData.endDate,
        totalDays: totalDays,
        reason: formData.reason,
        address: formData.address,
        phone: formData.phone,
        delegasiTugas: formData.delegasiTugas,
        status: user.role === 'SUPERVISOR' || user.role === 'SECRETARY' ? 'Menunggu Sekretaris' : 'Menunggu Kasubbag',
        submissionDate: new Date().toISOString().split('T')[0],
        snapshot: {
          jabatan: quota.jabatan || '',
          unitKerja: quota.unitKerja || '',
          masaKerja: quota.masaKerja || '',
          nMinus2: snapN2,
          nMinus1: snapN1,
          nBalance: snapN,
        }
      };

      if (fileName) {
        submissionPayload.documentUrl = `https://storage.example.com/${fileName}`;
      }

      const qDocRef = doc(db, 'quotas', quota.userId);
      await updateDoc(qDocRef, { signatureUrl });

      await onSubmit(submissionPayload);
    } catch (err) {
      console.error("Submission error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    // Tampilkan toast jika menutup (Batal) dengan form terisi namun tanda tangan kosong
    const isFormPartiallyFilled = formData.startDate && formData.reason && formData.phone;
    if (isFormPartiallyFilled && !signatureUrl) {
      setShowDraftToast(true);
      setTimeout(() => {
         setShowDraftToast(false);
         onCancel();
      }, 4000);
    } else {
      onCancel();
    }
  };

  const getMinDate = () => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const hMinus1Types: LeaveType[] = ['Cuti Tahunan', 'Cuti Melahirkan', 'Cuti Menikah'];
    if (hMinus1Types.includes(formData.leaveType)) return tomorrow.toISOString().split('T')[0];
    return today.toISOString().split('T')[0];
  };

  return (
    <Card className="max-w-4xl mx-auto shadow-sm">
      <CardHeader 
        className="pb-8 pt-8"
        title="Pendaftaran Cuti" 
        description="Pastikan seluruh data yang diinput benar sebelum mengirim permohonan ke Kasubbag." 
        action={
          <Button onClick={onCancel} variant="ghost" size="icon" className="h-8 w-8">
            <ArrowLeft size={16} />
          </Button>
        }
      />

      <CardContent className="p-8 space-y-12">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Section: Identitas */}
          <section className="space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="w-1.5 h-6 bg-secondary rounded-full"></div>
              <h3 className="text-sm font-bold text-primary uppercase tracking-wider">Identitas Pegawai</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <Label>Nama Lengkap</Label>
                <Input value={user.name} disabled className="bg-slate-50/50 border-slate-200 text-slate-500 h-9" />
              </div>
              <div className="space-y-1.5">
                <Label>NIP / Nomor Identitas</Label>
                <Input value={user.nip} disabled className="bg-slate-50/50 border-slate-200 font-mono text-slate-500 h-9" />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <Label>Unit Kerja / Penempatan</Label>
                <Input 
                  value={subBagian.find(s => s.id === user.subBagianId)?.name || '-'} 
                  disabled
                  className="bg-slate-50/50 border-slate-200 text-slate-500 h-9"
                />
              </div>
            </div>
          </section>

          {/* Section: Detail Cuti */}
          <section className="space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="w-1.5 h-6 bg-secondary rounded-full"></div>
              <h3 className="text-sm font-bold text-primary uppercase tracking-wider">Detail Pengajuan</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2 space-y-1.5">
                <Label>Jenis Cuti Yang Diajukan</Label>
                <Select 
                  value={formData.leaveType} 
                  onChange={(e) => setFormData({...formData, leaveType: e.target.value as LeaveType})} 
                  className="h-9"
                >
                  <option value="Cuti Tahunan">Cuti Tahunan</option>
                  <option value="Cuti Sakit">Cuti Sakit</option>
                  <option value="Cuti Melahirkan">Cuti Melahirkan</option>
                  <option value="Cuti Menikah">Cuti Menikah</option>
                  <option value="Cuti Karena Alasan Penting">Cuti Karena Alasan Penting</option>
                  <option value="Cuti Besar" disabled>Cuti Besar (Hubungi SDM)</option>
                  <option value="Cuti di Luar Tanggungan Negara" disabled>Cuti di Luar Tanggungan Negara (Hubungi SDM)</option>
                </Select>
              </div>

              <div className="md:col-span-1">
                <DatePicker 
                  label="Mulai Tanggal"
                  value={formData.startDate}
                  onChange={date => setFormData({...formData, startDate: date})}
                  min={getMinDate()}
                  required
                  blockedDates={blockedDates}
                />
              </div>
              <div className="md:col-span-1">
                <DatePicker 
                  label="Sampai Dengan"
                  value={formData.endDate}
                  onChange={date => setFormData({...formData, endDate: date})}
                  min={formData.startDate || getMinDate()}
                  required
                  blockedDates={blockedDates}
                />
              </div>

              {totalDays > 0 && (
                <div className="md:col-span-2 flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-md">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-md bg-slate-900 text-white flex items-center justify-center">
                      <CalendarIcon size={20} />
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-0.5">Durasi Cuti</p>
                      <p className="text-xl font-bold text-slate-900 leading-none">{totalDays} Hari Kerja</p>
                    </div>
                  </div>
                  {formData.leaveType === 'Cuti Tahunan' && totalDays > quota.remaining && (
                    <Badge variant="destructive">Kuota Terlampaui</Badge>
                  )}
                </div>
              )}

              <div className="md:col-span-2 space-y-1.5">
                <Label>Alasan Pengajuan</Label>
                <Textarea 
                  required 
                  value={formData.reason} 
                  onChange={e => setFormData({...formData, reason: e.target.value})} 
                  placeholder="Uraikan alasan pengambilan cuti secara rinci..." 
                  className="min-h-[100px]" 
                />
              </div>
            </div>
          </section>

          {/* Section: Kontak & Delegasi */}
          <section className="space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="w-1.5 h-6 bg-secondary rounded-full"></div>
              <h3 className="text-sm font-bold text-primary uppercase tracking-wider">Konfirmasi & Delegasi</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <Label>WhatsApp Selama Cuti</Label>
                <Input 
                  required 
                  value={formData.phone} 
                  onChange={e => setFormData({...formData, phone: e.target.value})} 
                  placeholder="08XXXXXXXXXX" 
                  className="h-9"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Pegawai Delegasi Tugas</Label>
                <Input 
                  value={formData.delegasiTugas} 
                  onChange={e => setFormData({...formData, delegasiTugas: e.target.value})}
                  placeholder="Nama rekan sejawat"
                  className="h-9"
                />
              </div>
              <div className="md:col-span-2 space-y-1.5">
                <Label>Alamat Selama Cuti</Label>
                <Input 
                  required 
                  value={formData.address} 
                  onChange={e => setFormData({...formData, address: e.target.value})} 
                  placeholder="Masukkan alamat domisili selama cuti" 
                  className="h-9"
                />
              </div>
            </div>
          </section>

          <section className="space-y-3">
             <div className="flex items-center justify-between">
                <Label className="mb-0">Dokumen Pendukung (Opsional)</Label>
             </div>
            <div className="flex items-center justify-center w-full">
              <label className="flex flex-col items-center justify-center w-full h-32 border border-slate-200 border-dashed rounded-md cursor-pointer bg-slate-50/50 hover:bg-slate-100 transition-all">
                <div className="flex flex-col items-center justify-center p-4 text-center">
                  <Upload className="w-6 h-6 text-slate-300 mb-2" />
                  <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Pilih Berkas Lampiran</p>
                  <p className="text-[9px] text-slate-400 mt-1">PDF, JPG, PNG (Maks 5MB)</p>
                </div>
                <input type="file" className="hidden" onChange={handleFileChange} />
              </label>
            </div>
            {fileName && (
              <div className="flex items-center gap-3 p-5 bg-emerald-50 text-emerald-700 rounded-md border border-emerald-100/50 animate-in slide-in-from-top-2">
                <FileText size={18} className="shrink-0" />
                <div className="min-w-0">
                   <p className="text-[10px] uppercase font-black tracking-widest leading-none mb-1">Berhasil Terlampir</p>
                   <p className="text-sm font-bold truncate">{fileName}</p>
                </div>
              </div>
            )}
          </section>

          {/* Section: Signature */}
          <section className="space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="w-1.5 h-6 bg-secondary rounded-full"></div>
              <h3 className="text-sm font-bold text-primary uppercase tracking-wider">Pengesahan Dokumen</h3>
            </div>
            <div className="space-y-4">
              <Label>Tanda Tangan Pemohon <span className="text-red-500">*</span></Label>
              <SignatureInput 
                  value={signatureUrl} 
                  onChange={(val) => { setSignatureUrl(val); setSigError(false); }} 
                  error={sigError} 
              />
            </div>
          </section>

          <div className="flex flex-col sm:flex-row gap-3 pt-8 border-t border-slate-100">
            <Button 
                type="submit" 
                disabled={isSubmitting} 
                className="flex-1"
                size="default"
            >
              {isSubmitting ? 'Mengirim Data...' : 'Kirim Pengajuan'}
            </Button>
            <Button 
                variant="outline" 
                type="button" 
                onClick={handleCancel} 
                className="flex-1 border-slate-200 text-slate-500"
                size="default"
            >
              Batal
            </Button>
          </div>
        </form>
      </CardContent>

      <Modal isOpen={isQuotaAlertOpen} onClose={() => setIsQuotaAlertOpen(false)} title="Peringatan Kuota">
        <div className="space-y-6 text-center">
          <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto">
            <AlertCircle size={32} />
          </div>
          <div className="space-y-2">
            <h4 className="text-lg font-semibold text-slate-900">Kuota Tidak Mencukupi</h4>
            <p className="text-sm text-slate-500 font-medium leading-relaxed">
              Pengajuan cuti Anda ({totalDays} hari) melebihi jatah kuota yang tersedia ({quota.remaining} hari).
            </p>
          </div>
          <Button onClick={() => setIsQuotaAlertOpen(false)} className="w-full">Tanda Saya Mengerti</Button>
        </div>
      </Modal>

      <Modal isOpen={isMissingSigAlertOpen} onClose={() => setIsMissingSigAlertOpen(false)} title="🚨 Permohonan Belum Lengkap!">
        <div className="space-y-6 text-center">
          <div className="w-16 h-16 bg-red-50 text-[#7A1718] border-4 border-red-100 rounded-full flex items-center justify-center mx-auto shadow-sm">
            <AlertCircle size={32} />
          </div>
          <div className="space-y-2">
            <h4 className="text-xl font-bold text-[#7A1718]">Tanda Tangan Diperlukan</h4>
            <p className="text-sm text-slate-600 font-medium leading-relaxed max-w-sm mx-auto">
              Mohon lengkapi tanda tangan Anda (gambar langsung atau unggah foto) sebelum melanjutkan pengajuan cuti.
            </p>
          </div>
          <Button onClick={() => { setIsMissingSigAlertOpen(false); }} className="w-full bg-[#7A1718] hover:bg-red-900 h-11 text-base font-bold shadow-md shadow-red-900/20">Lengkapi Sekarang</Button>
        </div>
      </Modal>

      {/* Real-time Toast Notif */}
      {showDraftToast && (
        <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 fade-in duration-300">
           <div className="bg-slate-900 text-white rounded-xl shadow-2xl p-4 pr-12 relative flex items-start gap-3 max-w-sm border border-slate-700">
             <div className="text-secondary shrink-0 pt-0.5"><Info size={20} /></div>
             <div>
               <p className="text-sm font-bold mb-1">Draft tersimpan sementara</p>
               <p className="text-xs text-slate-400">Namun tanda tangan diperlukan untuk aktivasi pengiriman permohonan selanjutnya.</p>
             </div>
             <button onClick={() => setShowDraftToast(false)} className="absolute top-4 right-4 text-slate-500 hover:text-white">✕</button>
           </div>
        </div>
      )}
    </Card>
  );
};

export default LeaveForm;
