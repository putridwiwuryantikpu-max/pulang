
import React from 'react';
import { Calendar, CheckCircle, Clock, FileText, PieChart, TrendingUp, UserCheck, ArrowRight, Bell, Search, User as UserIcon, LogOut } from 'lucide-react';
import { UserQuota, LeaveRequest } from '../types';
import { Card, CardHeader, CardContent, Badge, Button, Input } from './ui/ShadcnComponents';
import LeaveCalendar from './LeaveCalendar';
import NotificationCenter from './NotificationCenter';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Props {
  quota: UserQuota;
  requests: LeaveRequest[];
  onDownloadPdf: (req: LeaveRequest) => void;
  onApplyLeave: () => void;
  onLogout: () => void;
}

const UserDashboard: React.FC<Props> = ({ quota, requests, onDownloadPdf, onApplyLeave, onLogout }) => {
  const [showNotifications, setShowNotifications] = React.useState(false);
  const myRequests = requests
    .filter(r => r.nip === quota.nip)
    .sort((a, b) => {
      // Urutkan terbaru di atas: bandingkan submissionDate, fallback ke id_dokumen
      const dateA = a.submissionDate ?? a.id_dokumen ?? '';
      const dateB = b.submissionDate ?? b.id_dokumen ?? '';
      return dateB.localeCompare(dateA);
    });
  
  // Deteksi pengajuan aktif (belum disetujui final atau ditolak)
  const activeRequest = React.useMemo(() => {
    return myRequests.find(r => r.status === 'Menunggu Kasubbag' || r.status === 'Menunggu Sekretaris');
  }, [myRequests]);
  
  const unreadCount = requests.filter(r => 
    (r.userId === quota.userId && (r.status === 'Disetujui Final' || r.status === 'Tidak Disetujui'))
  ).length;

  return (
    <div className="h-full w-full overflow-y-auto p-6 space-y-10">
      {/* Top Bar - Minimalist */}
      <div className="flex flex-col sm:flex-row items-center justify-between bg-white p-4 rounded-lg border border-slate-200 gap-4">
        <div className="relative w-full sm:max-w-xs transition-all duration-300">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white w-4 h-4" />
          <Input 
            placeholder="Cari fitur atau bantuan..." 
            className="pl-11 h-10 border-primary-dark bg-primary text-white placeholder:text-white/70 shadow-inner rounded-md" 
          />
        </div>
        <div className="flex items-center gap-4">
          <Button 
            onClick={onApplyLeave} 
            variant="gold" 
            className="h-10 px-6 font-bold"
            disabled={!!activeRequest}
          >
            <FileText className="w-4 h-4 mr-2" />
            {activeRequest ? 'Sedang Diproses' : 'Ajukan Cuti Saya'}
          </Button>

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
                  currentUser={{ id: quota.userId, name: quota.fullName, nip: quota.nip, email: quota.email, role: quota.role, subBagianId: quota.subBagianId }} 
                  onClose={() => setShowNotifications(false)}
                />
              </div>
            )}
          </div>
          
          <div className="flex flex-col sm:flex-row items-center gap-4 pl-4 border-l border-slate-100">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-slate-900 leading-tight">{quota.fullName}</p>
              <p className="text-[10px] text-secondary font-bold uppercase mt-0.5 tracking-wider">
                 {quota.role === 'SUPERVISOR' ? 'Kasubbag' : quota.role === 'SECRETARY' ? 'Sekretaris' : 'Pegawai'}
              </p>
            </div>
            <div className="w-9 h-9 rounded-md bg-slate-50 flex items-center justify-center text-primary border border-slate-200 shadow-sm">
              <UserIcon size={16} />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Main Content Area */}
        <div className="lg:col-span-3 space-y-10">
          {/* Kuota Cuti Card */}
          <Card className="border-slate-200 shadow-sm">
            <CardHeader title="Informasi Kuota Cuti" description="Pantau sisa jatah cuti tahunan Anda secara real-time." />
            <CardContent className="space-y-8">
              <div className="flex justify-between items-end">
                <div className="space-y-1">
                  <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Sisa Jatah Cuti</h2>
                  <div className="flex items-baseline gap-2">
                    <span className="text-6xl font-display font-bold text-primary tracking-tight">{quota.remaining}</span>
                    <span className="text-sm font-bold text-secondary uppercase tracking-wider ml-1">Hari Kerja</span>
                  </div>
                </div>
                <div className="hidden sm:block">
                  <Badge variant="gold" className="px-3 py-1">TA {new Date().getFullYear()}</Badge>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary rounded-full transition-all duration-1000" 
                    style={{ width: `${Math.min((quota.remaining / 18) * 100, 100)}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider px-0.5">
                   <span>Ambang Batas 0 Hari</span>
                   <span className="text-secondary">Maksimum 18 Hari</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: 'Tahun N-2', value: quota.nMinus2 },
                  { label: 'Tahun N-1', value: quota.nMinus1 },
                  { label: 'Tahun N', value: quota.nBalance, active: true },
                ].map((item, i) => (
                  <div key={i} className={`p-4 rounded-lg border ${item.active ? 'bg-slate-50 border-slate-200' : 'bg-white border-slate-100'} text-center`}>
                    <p className={`text-[10px] font-semibold uppercase tracking-wider mb-1 ${item.active ? 'text-slate-900' : 'text-slate-400'}`}>{item.label}</p>
                    <p className="text-xl font-bold text-slate-900 leading-none">{item.value} <span className="text-[10px] font-medium text-slate-400">hari</span></p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Riwayat Table */}
          <Card>
            <CardHeader title="Riwayat Pengajuan" description="Daftar pengajuan cuti terakhir Anda." />
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-[10px] text-slate-500 uppercase tracking-[0.2em] bg-slate-50/50 border-b border-slate-100 font-bold">
                  <tr>
                    <th className="px-6 py-4">ID Dokumen</th>
                    <th className="px-6 py-4">Jenis Layanan</th>
                    <th className="px-6 py-4">Timeline</th>
                    <th className="px-6 py-4 text-center">Durasi</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {myRequests.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-8 py-20 text-center text-slate-400 italic font-medium">Belum ada riwayat pengajuan cuti.</td>
                    </tr>
                  ) : (
                    myRequests.map(r => (
                      <tr key={r.id} className="hover:bg-slate-50/30 transition-colors">
                        <td className="px-6 py-4">
                          {r.id_dokumen ? (
                            <span className="font-mono text-[10px] font-bold text-primary bg-primary/5 border border-primary/10 px-2 py-1 rounded-md whitespace-nowrap">
                              {r.id_dokumen}
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-400 italic">—</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-semibold text-slate-900">{r.leaveType}</div>
                          {r.subCategory && <div className="text-[10px] text-slate-500 mt-0.5">{r.subCategory}</div>}
                        </td>
                        <td className="px-6 py-4 text-slate-500 font-medium text-xs">
                          <span className="font-bold text-slate-900">{r.startDate}</span>
                          <span className="mx-2 text-slate-200 font-light">|</span>
                          <span className="font-bold text-slate-900">{r.endDate}</span>
                        </td>
                        <td className="px-6 py-4 text-center">
                           <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">{r.totalDays} Hari</span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col items-start gap-2">
                            <Badge variant={
                              r.status === 'Disetujui Final' ? 'success' : 
                              r.status === 'Menunggu Kasubbag' || r.status === 'Menunggu Sekretaris' ? 'warning' : 
                              'destructive'
                            }>
                              {r.status}
                            </Badge>
                            {(r.supervisorNote || r.secretaryNote || r.adminNote) && (
                              <div className="w-full mt-2 p-2.5 rounded-md bg-slate-50 border border-slate-100 text-[10px] space-y-1.5 animate-in fade-in">
                                {r.supervisorNote && (
                                  <div className="flex flex-col gap-0.5">
                                    <span className="font-bold text-slate-700 uppercase tracking-wider text-[9px]">Keterangan Kasubbag</span>
                                    <span className="text-slate-600 font-medium">{r.supervisorNote}</span>
                                  </div>
                                )}
                                {r.secretaryNote && (
                                  <div className="flex flex-col gap-0.5">
                                    <span className="font-bold text-slate-700 uppercase tracking-wider text-[9px]">Keterangan Sekretaris</span>
                                    <span className="text-slate-600 font-medium">{r.secretaryNote}</span>
                                  </div>
                                )}
                                {r.adminNote && (
                                  <div className="flex flex-col gap-0.5">
                                    <span className="font-bold text-slate-700 uppercase tracking-wider text-[9px]">Catatan Admin</span>
                                    <span className="text-slate-600 font-medium">{r.adminNote}</span>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          {r.status === 'Disetujui Final' && (
                            <Button 
                              variant="ghost"
                              size="icon"
                              onClick={() => onDownloadPdf(r)}
                              className="text-primary hover:bg-slate-50"
                            >
                              <FileText size={16} />
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Sidebar Area */}
        <div className="lg:col-span-1 space-y-8">
          <LeaveCalendar requests={requests} />
          
          <Card className="bg-primary border-none text-white overflow-hidden relative shadow-lg shadow-primary/20">
            <CardContent className="p-8 space-y-7 relative z-10">
              <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-secondary shadow-inner">
                <Clock size={24} />
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <h4 className="text-xl font-display font-bold tracking-tight leading-none text-white uppercase">Status Cuti</h4>
                  <p className="text-xs text-slate-400 font-medium leading-relaxed">
                    {activeRequest 
                      ? "Anda memiliki pengajuan yang sedang diproses. Tunggu hingga selesai untuk mengajukan kembali."
                      : "Saat ini tidak ada pengajuan cuti yang sedang diproses."}
                  </p>
                </div>

                {activeRequest && (
                  <div className="bg-white/5 rounded-xl p-4 border border-white/10 space-y-4">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-secondary">Progres Saat Ini</p>
                    <div className="space-y-3">
                      {[
                        { label: 'Pengajuan', done: true },
                        { label: 'Kasubbag', done: activeRequest.status !== 'Menunggu Kasubbag', current: activeRequest.status === 'Menunggu Kasubbag' },
                        { label: 'Sekretaris', done: false, current: activeRequest.status === 'Menunggu Sekretaris' },
                        { label: 'Selesai', done: false }
                      ].map((step, i, arr) => (
                        <div key={i} className="flex items-center gap-3">
                          <div className={cn(
                            "w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold border shrink-0",
                            step.done ? "bg-secondary border-secondary text-primary" : 
                            step.current ? "bg-primary border-secondary text-secondary animate-pulse" : 
                            "bg-transparent border-white/20 text-white/40"
                          )}>
                            {step.done ? "✓" : i + 1}
                          </div>
                          <span className={cn(
                            "text-[11px] font-bold tracking-wide",
                            step.done ? "text-white" : 
                            step.current ? "text-secondary" : 
                            "text-white/40"
                          )}>
                            {step.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
            {/* Decoration */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
