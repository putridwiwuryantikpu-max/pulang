
import React, { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import TemplateRekapitulasi from './TemplateRekapitulasi';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Cell
} from 'recharts';
import { CheckCircle, XCircle, Clock, Users, Calendar, ArrowRight, FileText, ClipboardList, ShieldCheck, Briefcase, Bell, Download } from 'lucide-react';
import { LeaveRequest, LeaveStatus, UserRole, SubBagian, UserQuota } from '../types';
import { Card, CardHeader, CardContent, Button, Badge } from './ui/ShadcnComponents';
import LeaveCalendar from './LeaveCalendar';
import CutiStatsCard from './CutiStatsCard';
import NotificationCenter from './NotificationCenter';
import SignatureInput from './SignatureInput';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { Modal, Textarea, Label } from './ui/ShadcnComponents';

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Props {
  requests: LeaveRequest[];
  subBagian: SubBagian[];
  quotas?: UserQuota[];
  onUpdateStatus: (id: string, status: LeaveStatus, note?: string) => void;
  onViewUsers: () => void;
  onApplyLeave?: () => void;
  userRole: UserRole;
  onDownloadPdf: (req: LeaveRequest) => void;
  currentUserNip?: string;
  currentUserSubBagianId?: string;
}

const AdminDashboard: React.FC<Props> = ({ requests, quotas, subBagian, onUpdateStatus, onViewUsers, onApplyLeave, userRole, onDownloadPdf, currentUserNip, currentUserSubBagianId }) => {
  const [showNotifications, setShowNotifications] = React.useState(false);
  const [actionModal, setActionModal] = React.useState<{isOpen: boolean, id: string, status: LeaveStatus, title: string} | null>(null);
  const [actionNote, setActionNote] = React.useState('');
  
  const currentUserQuota = quotas?.find(q => q.nip === currentUserNip);
  const [signatureUrl, setSignatureUrl] = React.useState<string | null>(currentUserQuota?.signatureUrl && !currentUserQuota.signatureUrl.includes('api.qrserver') ? currentUserQuota.signatureUrl : null);
  const [sigError, setSigError] = React.useState(false);

  React.useEffect(() => {
     if (currentUserQuota?.signatureUrl && !currentUserQuota.signatureUrl.includes('api.qrserver')) {
        setSignatureUrl(currentUserQuota.signatureUrl);
     }
  }, [currentUserQuota]);

  const rekapRef = useRef<HTMLDivElement>(null);
  
  const handlePrintRekap = useReactToPrint({
    contentRef: rekapRef,
    documentTitle: `Rekapitulasi_Cuti_Bulanan_${new Date().toISOString().slice(0, 10)}`,
  });

  const handleExportPDF = () => {
    handlePrintRekap();
  };

  const handleOpenActionModal = (id: string, status: LeaveStatus) => {
    setActionModal({
      isOpen: true,
      id,
      status,
      title: status === 'Tidak Disetujui' ? 'Tolak Pengajuan' : 'Setujui Pengajuan'
    });
    setActionNote('');
  };

  const handleConfirmAction = async () => {
    if (actionModal) {
      if (actionModal.status !== 'Tidak Disetujui' && !signatureUrl) {
        setSigError(true);
        return; // Mencegah submit jika tanda tangan persetujuan kosong
      }
      setSigError(false);

      if (actionModal.status !== 'Tidak Disetujui' && currentUserQuota && signatureUrl) {
         try {
           const qDocRef = doc(db, 'quotas', currentUserQuota.userId);
           await updateDoc(qDocRef, { signatureUrl });
         } catch (e) {
           console.error("Failed to save signature during approval", e);
         }
      }

      onUpdateStatus(actionModal.id, actionModal.status, actionNote);
      setActionModal(null);
    }
  };
  
  const unreadCount = requests.filter(r => 
    (userRole === 'SUPERVISOR' && r.status === 'Menunggu Kasubbag' && r.subBagianId === currentUserSubBagianId) ||
    (userRole === 'SECRETARY' && r.status === 'Menunggu Sekretaris')
  ).length;

  const scopedRequests = React.useMemo(() => {
    if (userRole === 'SUPERVISOR') {
      return requests.filter(r => r.subBagianId === currentUserSubBagianId);
    }
    return requests;
  }, [requests, userRole, currentUserSubBagianId]);

  const pendingRequests = scopedRequests.filter(r => r.status === 'Menunggu Kasubbag');
  const supervisorApproved = scopedRequests.filter(r => r.status === 'Menunggu Sekretaris');
  const finalApproved = scopedRequests.filter(r => r.status === 'Disetujui Final');
  const rejectedRequests = scopedRequests.filter(r => r.status === 'Tidak Disetujui');

  const displayRequests = userRole === 'SUPERVISOR' 
    ? pendingRequests 
    : userRole === 'SECRETARY' 
      ? requests.filter(r => r.status === 'Menunggu Sekretaris') 
      : requests;

  const statusData = [
    { name: 'Final', count: finalApproved.length, color: '#059669' },
    { name: 'Antrean', count: pendingRequests.length + supervisorApproved.length, color: '#1e3a8a' },
    { name: 'Ditolak', count: rejectedRequests.length, color: '#dc2626' },
  ];

  return (
    <div className="space-y-10">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <Badge variant="gold" className="mb-2">
            <ShieldCheck className="h-3 w-3 mr-1" /> {userRole} Access
          </Badge>
          <h1 className="text-2xl font-bold text-primary tracking-tight font-display">
            {userRole === 'SUPERVISOR' ? 'Dashboard Atasan' : userRole === 'SECRETARY' ? 'Dashboard Sekretaris' : 'Panel Administrator'}
          </h1>
          <p className="text-slate-500 font-medium text-sm">Kelola persetujuan cuti pegawai secara terpusat.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Button 
              variant="ghost" 
              size="icon" 
              className={cn("relative text-slate-400 hover:text-primary transition-all", showNotifications && "bg-slate-100 text-primary")}
              onClick={() => setShowNotifications(!showNotifications)}
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 bg-secondary rounded-full border-2 border-white shadow-sm"></span>
              )}
            </Button>
            
            {showNotifications && (
              <div className="absolute right-0 mt-2 z-50">
                <NotificationCenter 
                  requests={requests} 
                  currentUser={{ id: '', name: '', nip: currentUserNip || '', email: '', role: userRole, subBagianId: currentUserSubBagianId }} 
                  onClose={() => setShowNotifications(false)}
                />
              </div>
            )}
          </div>
          
          <div className="flex flex-col sm:flex-row gap-2 pl-4 border-l border-slate-100">
            {userRole === 'ADMIN' && (
              <Button onClick={handleExportPDF} variant="outline" className="px-6 h-10 bg-white border-slate-200">
                <Download className="w-4 h-4 mr-2" /> Rekapitulasi (PDF)
              </Button>
            )}
            {userRole === 'ADMIN' && (
              <Button onClick={onViewUsers} variant="secondary" className="px-6 h-10">
                <Users className="w-4 h-4 mr-2" /> Manajemen Pegawai
              </Button>
            )}
            {onApplyLeave && (
              <Button onClick={onApplyLeave} variant="gold" className="px-6 h-10">
                <FileText className="w-4 h-4 mr-2" /> Ajukan Cuti Saya
              </Button>
            )}
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <CutiStatsCard title="Total Pengajuan" value={scopedRequests.length} icon={ClipboardList} iconColorClass="text-primary" />
        <CutiStatsCard title="Pending Review" value={pendingRequests.length} icon={Clock} iconColorClass="text-primary" />
        <CutiStatsCard title="Menunggu Final" value={supervisorApproved.length} icon={CheckCircle} iconColorClass="text-secondary" />
        <CutiStatsCard title="Disetujui" value={finalApproved.length} icon={CheckCircle} iconColorClass="text-secondary" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
        <div className="lg:col-span-3 space-y-10">
          <Card>
            <CardHeader 
              title="Antrean Persetujuan" 
              description={userRole === 'SUPERVISOR' ? "Daftar pengajuan yang memerlukan reviu Anda." : "Daftar pengajuan yang menunggu persetujuan final."} 
            />
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-[10px] text-slate-500 uppercase tracking-[0.2em] bg-slate-50/50 border-b border-slate-100 font-bold">
                  <tr>
                    <th className="px-6 py-3">Pegawai</th>
                    <th className="px-6 py-3">Jenis & Durasi</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {displayRequests.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-20 text-center text-slate-400 italic">
                        Tidak ada antrean pengajuan saat ini.
                      </td>
                    </tr>
                  ) : (
                    displayRequests.map(r => (
                      <tr key={r.id} className="hover:bg-slate-50/30 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-semibold text-slate-900">{r.fullName}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1 uppercase">
                            <span className="font-mono">{r.nip}</span>
                            <span className="mx-1">•</span>
                            <span>{subBagian.find(s => s.id === r.subBagianId)?.name || '-'}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-bold text-slate-700">{r.leaveType}</div>
                          <div className="text-[10px] text-slate-500 mt-1 font-medium italic">
                            <span className="text-secondary font-bold">{r.totalDays} HARI</span>
                            <span className="mx-2 text-slate-200">|</span>
                            <span>{r.startDate} s/d {r.endDate}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant={
                            r.status === 'Disetujui Final' ? 'success' : 
                            r.status === 'Menunggu Kasubbag' || r.status === 'Menunggu Sekretaris' ? 'warning' : 
                            'destructive'
                          }>
                            {r.status}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button 
                              variant="ghost"
                              size="icon"
                              onClick={() => onDownloadPdf(r)}
                              className="text-primary hover:bg-primary/5 h-8 w-8"
                            >
                              <FileText size={16} />
                            </Button>
                            {userRole === 'SUPERVISOR' && r.status === 'Menunggu Kasubbag' && (
                              <>
                                <Button onClick={() => handleOpenActionModal(r.id, 'Menunggu Sekretaris')} size="sm" className="h-7 text-[10px] bg-primary">Setujui</Button>
                                <Button onClick={() => handleOpenActionModal(r.id, 'Tidak Disetujui')} size="sm" variant="ghost" className="h-7 text-[10px] text-red-600 hover:bg-red-50">Tolak</Button>
                              </>
                            )}
                            {userRole === 'SECRETARY' && r.status === 'Menunggu Sekretaris' && (
                              <>
                                <Button onClick={() => handleOpenActionModal(r.id, 'Disetujui Final')} size="sm" className="h-7 text-[10px] bg-primary">Setujui Final</Button>
                                <Button onClick={() => handleOpenActionModal(r.id, 'Tidak Disetujui')} size="sm" variant="ghost" className="h-7 text-[10px] text-red-600 hover:bg-red-50">Tolak</Button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-1 space-y-8">
          <LeaveCalendar requests={requests} />
          
          <Card>
            <CardHeader title="Persentase Status" />
            <CardContent className="pb-8">
              <div className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statusData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 500, fill: '#94a3b8' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 500, fill: '#94a3b8' }} />
                    <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.05)' }} />
                    <Bar dataKey="count" radius={[2, 2, 0, 0]} barSize={24}>
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} opacity={0.8} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-primary border-none text-white shadow-lg shadow-primary/20">
            <CardContent className="p-6">
              <h4 className="font-bold text-secondary text-[10px] uppercase tracking-widest mb-2">Aksi Pengelola</h4>
              <p className="text-xs text-slate-400 mb-6 leading-relaxed">Kelola jatah cuti tahunan dan sinkronisasi profil Pegawai.</p>
              <Button onClick={onViewUsers} variant="gold" className="w-full font-bold h-10 uppercase tracking-wider text-[10px]">
                Buka Manajemen <ArrowRight size={14} className="ml-2" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <Modal 
        isOpen={actionModal?.isOpen || false} 
        onClose={() => setActionModal(null)} 
        title={actionModal?.title || 'Tindakan'}
        footer={
          <div className="flex justify-end gap-3 w-full">
            <Button variant="ghost" onClick={() => setActionModal(null)}>Batal</Button>
            <Button onClick={handleConfirmAction} variant={actionModal?.status === 'Tidak Disetujui' ? 'destructive' : 'default'} className="shadow-sm">Konfirmasi</Button>
          </div>
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-500 font-medium">
            Anda akan menandai pengajuan ini sebagai <span className="font-bold text-slate-900">{actionModal?.status}</span>.
          </p>
          <div className="space-y-1.5">
            <Label>Keterangan / Catatan (Opsional)</Label>
            <Textarea 
              value={actionNote} 
              onChange={e => setActionNote(e.target.value)} 
              placeholder="Berikan keterangan atas persetujuan / penolakan ini..." 
              rows={2}
              className="min-h-[60px]"
            />
          </div>
          
          {actionModal?.status !== 'Tidak Disetujui' && (
            <div className="space-y-3 pt-2">
              <Label>Tanda Tangan Elektronik <span className="text-red-500">*</span></Label>
              <SignatureInput value={signatureUrl} onChange={(val) => { setSignatureUrl(val); setSigError(false); }} error={sigError} />
              {sigError && <p className="text-xs text-red-500 font-medium">🚨 Tanda tangan wajib diisi untuk memberikan persetujuan Dokumen Cuti.</p>}
            </div>
          )}
        </div>
      </Modal>

      {/* Hidden PDF Template for Rekapitulasi */}
      <div className="hidden print:block">
         <TemplateRekapitulasi ref={rekapRef} requests={requests} subBagian={subBagian} quotas={quotas} />
      </div>
    </div>
  );
};

export default AdminDashboard;

