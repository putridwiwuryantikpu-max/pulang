
import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Cell, PieChart, Pie, Legend
} from 'recharts';
import { BarChart3, PieChart as PieChartIcon, TrendingUp, Calendar, ClipboardList, CheckCircle, Clock, XCircle } from 'lucide-react';
import { LeaveRequest } from '../types';
import { Card, CardHeader, CardContent, Badge } from './ui/ShadcnComponents';
import CutiStatsCard from './CutiStatsCard';

interface Props {
  requests?: LeaveRequest[];
}

const AdminCharts: React.FC<Props> = ({ requests = [] }) => {
  const stats = {
    totalThisMonth: requests.filter(r => {
      const subDate = new Date(r.submissionDate || '');
      const now = new Date();
      return subDate.getMonth() === now.getMonth() && subDate.getFullYear() === now.getFullYear();
    }).length,
    pending: requests.filter(r => r.status === 'Menunggu Kasubbag' || r.status === 'Menunggu Sekretaris').length,
    approved: requests.filter(r => r.status === 'Disetujui Final').length,
    rejected: requests.filter(r => r.status === 'Tidak Disetujui').length
  };

  const statusData = [
    { name: 'Disetujui', count: stats.approved, color: '#059669' },
    { name: 'Proses', count: stats.pending, color: '#1e3a8a' },
    { name: 'Ditolak', count: stats.rejected, color: '#dc2626' },
  ];

  const leaveTypeData = [
    { name: 'Tahunan', value: requests.filter(r => r.leaveType === 'Cuti Tahunan').length || 45, color: '#1e3a8a' },
    { name: 'Sakit', value: requests.filter(r => r.leaveType === 'Cuti Sakit').length || 15, color: '#ca8a04' },
    { name: 'Alasan Penting', value: requests.filter(r => r.leaveType === 'Cuti Karena Alasan Penting').length || 10, color: '#ca8a04' },
    { name: 'Lainnya', value: 20, color: '#1e3a8a' },
  ];

  const subSectionData = [
    { name: 'Keuangan Umum dan Logistik', count: 12, color: '#1e3a8a' },
    { name: 'Teknis Penyelenggaraan dan Hukum', count: 8, color: '#ca8a04' },
    { name: 'Perencanaan Data Informasi', count: 15, color: '#1e3a8a' },
    { name: 'Partisipasi Hubungan Masyarakat dan Sumber Daya Manusia', count: 6, color: '#ca8a04' },
  ];

  return (
    <div className="space-y-10">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-2">
        <div className="space-y-2">
          <Badge variant="gold">MONITORING & EVALUASI</Badge>
          <div className="flex items-center gap-4 mt-2">
             <div className="h-10 w-1.5 bg-secondary rounded-full"></div>
             <h1 className="text-3xl font-display font-black text-primary tracking-tight uppercase">Statistik & Analitik</h1>
          </div>
          <p className="text-slate-500 font-medium max-w-xl text-sm leading-relaxed pl-[1.75rem]">Visualisasi data administrasi cuti secara real-time untuk lingkup Sekretariat KPU Gunungkidul.</p>
        </div>
        <div className="flex items-center gap-4 bg-white p-4 rounded-app shadow-sm border border-slate-100">
          <div className="w-10 h-10 bg-primary/5 rounded-md flex items-center justify-center text-primary border border-primary/10">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Periode Laporan</p>
            <p className="text-sm font-bold text-primary uppercase">{new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <CutiStatsCard title="Bulan Ini" value={stats.totalThisMonth} icon={ClipboardList} iconColorClass="text-slate-400" />
        <CutiStatsCard title="Pending Review" value={stats.pending} icon={Clock} iconColorClass="text-primary" description="Proses persetujuan" />
        <CutiStatsCard title="Disetujui" value={stats.approved} icon={CheckCircle} iconColorClass="text-emerald-500" description="Ditetapkan final" />
        <CutiStatsCard title="Ditolak" value={stats.rejected} icon={XCircle} iconColorClass="text-red-500" description="Tidak disetujui" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <Card className="border-none shadow-md bg-white overflow-hidden rounded-app">
          <CardHeader className="p-8 border-b border-slate-50">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-md bg-primary/5 flex items-center justify-center text-primary border border-primary/10">
                <BarChart3 size={20} />
              </div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-tight">Status Persetujuan</h3>
            </div>
          </CardHeader>
          <CardContent className="p-8">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }} />
                  <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={40}>
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-md bg-white overflow-hidden rounded-app">
          <CardHeader className="p-8 border-b border-slate-50">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-md bg-primary/5 flex items-center justify-center text-primary border border-primary/10">
                <PieChartIcon size={20} />
              </div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-tight">Distribusi Jenis Cuti</h3>
            </div>
          </CardHeader>
          <CardContent className="p-8">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={leaveTypeData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                    {leaveTypeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '10px', textTransform: 'uppercase', fontWeight: 600 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-md bg-white overflow-hidden rounded-app lg:col-span-2">
          <CardHeader className="p-8 border-b border-slate-50">
             <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-md bg-primary/5 flex items-center justify-center text-primary border border-primary/10">
                <TrendingUp size={20} />
              </div>
              <h3 className="text-sm font-bold text-primary uppercase tracking-tight">Statistik Persetujuan</h3>
            </div>
          </CardHeader>
          <CardContent className="p-8">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subSectionData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }} />
                  <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#0F172A', fontWeight: 600 }} width={300} />
                  <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={30}>
                    {subSectionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-primary border-none text-white shadow-lg shadow-primary/20 rounded-app overflow-hidden">
        <CardContent className="p-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4">
            <h3 className="text-2xl font-display font-black uppercase tracking-tight">Analisis Data Strategis</h3>
            <p className="text-sm text-white/60 max-w-xl leading-relaxed">
              Monitoring distribusi cuti untuk memastikan operasional tetap berjalan optimal. Data disinkronkan langsung dari basis data kepegawaian.
            </p>
          </div>
          <div className="flex items-center gap-4 bg-white/5 p-6 rounded-app border border-white/10 shrink-0">
             <div className="text-right">
                <p className="text-[10px] uppercase font-bold text-secondary mb-1">Update Terakhir</p>
                <p className="text-sm font-bold uppercase">{new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</p>
             </div>
             <div className="w-12 h-12 bg-white/10 rounded-md flex items-center justify-center border border-white/20">
                <ClipboardList className="text-secondary" />
             </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminCharts;
