
import React from 'react';
import { Card, CardHeader, CardContent, Badge } from './ui/ShadcnComponents';
import { SubBagian } from '../types';
import { FileText, UserCheck, ShieldCheck, CheckCircle2, LogIn, MousePointerClick, Bell, Layers, Clock } from 'lucide-react';

interface Props {
  subBagian: SubBagian[];
}

const SOPBagan: React.FC<Props> = ({ subBagian }) => {
  const sopSteps = [
    {
      no: 1,
      kegiatan: 'Login & Cek Sisa Cuti: Pegawai masuk ke sistem dan melihat dasbor sisa cuti transparan.',
      pelaksana: 'Pegawai',
      icon: <LogIn className="text-primary" size={20} />,
      waktu: '5 Menit',
      output: 'Dashboard Kuota'
    },
    {
      no: 2,
      kegiatan: 'Pengisian e-Form Cuti: Pegawai mengisi formulir menggunakan dropdown jenis cuti dan date picker.',
      pelaksana: 'Pegawai',
      icon: <MousePointerClick className="text-primary" size={20} />,
      waktu: '5 Menit',
      output: 'Draft e-Form'
    },
    {
      no: 3,
      kegiatan: 'Submit & Notifikasi Digital: Sistem mengirimkan notifikasi reviu ke dasbor Atasan Langsung.',
      pelaksana: 'Sistem',
      icon: <Bell className="text-secondary" size={20} />,
      waktu: 'Otomatis',
      output: 'Notifikasi Reviu'
    },
    {
      no: 4,
      kegiatan: 'Pertimbangan Atasan Langsung: Pemberian status (Disetujui/Perubahan/Ditangguhkan/Tolak).',
      pelaksana: 'Kasubag',
      isDynamic: true,
      icon: <UserCheck className="text-primary" size={20} />,
      waktu: '10 Menit',
      output: 'Rekomendasi'
    },
    {
      no: 5,
      kegiatan: 'Persetujuan Final Sekretaris: Penetapan keputusan akhir oleh Sekretaris.',
      pelaksana: 'Sekretaris',
      isDynamic: true,
      icon: <CheckCircle2 className="text-secondary" size={20} />,
      waktu: '15 Menit',
      output: 'Surat Izin (PDF)'
    }
  ];

  return (
    <div className="space-y-10">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-2">
        <div className="space-y-2">
          <Badge variant="gold">TATA KELOLA DIGITAL</Badge>
          <div className="flex items-center gap-4 mt-2">
             <div className="h-10 w-1.5 bg-secondary rounded-full"></div>
             <h1 className="text-3xl font-display font-black text-primary tracking-tight uppercase">Bagan SOP e-Cuti</h1>
          </div>
          <p className="text-slate-500 font-medium max-w-2xl text-sm leading-relaxed pl-[1.75rem]">Standar Operasional Prosedur digital yang transparan dan akuntabel untuk lingkungan Sekretariat KPU Gunungkidul.</p>
        </div>
        <div className="flex items-center gap-4 bg-white p-4 rounded-app border border-slate-100 shadow-sm">
          <div className="w-10 h-10 bg-primary/5 rounded-md flex items-center justify-center text-primary border border-primary/10">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Target SLA</p>
            <p className="text-sm font-bold text-slate-900 uppercase">30 Menit Selesai</p>
          </div>
        </div>
      </header>

      <Card className="border-none shadow-md bg-white overflow-hidden rounded-app">
        <header className="p-8 border-b border-slate-100">
           <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-md bg-primary/5 flex items-center justify-center text-primary border border-primary/10">
                <Layers size={20} />
              </div>
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-tight">Matriks Alur Kerja Digital</h2>
           </div>
        </header>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="text-[10px] text-slate-400 uppercase tracking-widest bg-slate-50/50 border-b border-slate-100">
              <tr>
                <th className="px-8 py-4 font-bold w-16">No</th>
                <th className="px-8 py-4 font-bold">Kegiatan</th>
                <th className="px-8 py-4 font-bold">Pelaksana</th>
                <th className="px-8 py-4 font-bold">Waktu</th>
                <th className="px-8 py-4 font-bold">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {sopSteps.map((step) => (
                <tr key={step.no} className="hover:bg-slate-50/30 transition-colors">
                  <td className="px-8 py-6">
                    <span className="w-8 h-8 rounded-md bg-slate-100 flex items-center justify-center font-bold text-slate-400 text-xs">
                      {step.no}
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex gap-4 items-center">
                       <div className="w-10 h-10 shrink-0 bg-primary/5 rounded-md flex items-center justify-center border border-primary/10">
                          {step.icon}
                       </div>
                       <div className="space-y-0.5">
                          <p className="text-sm font-bold text-slate-900 uppercase tracking-tight leading-none">{step.kegiatan.split(':')[0]}</p>
                          <p className="text-[11px] text-slate-500 font-medium italic">{step.kegiatan.split(':')[1] || ''}</p>
                       </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    {step.isDynamic ? (
                      <div className="space-y-2">
                        <Badge variant="secondary" className="bg-slate-100 text-slate-500 border-slate-200">Sesuai Unit</Badge>
                        <p className="text-[10px] font-bold text-primary uppercase tracking-widest pl-1 border-l-2 border-secondary">{step.pelaksana}</p>
                      </div>
                    ) : (
                      <Badge variant="secondary" className="bg-slate-100 text-slate-500 border-slate-200">{step.pelaksana}</Badge>
                    )}
                  </td>
                  <td className="px-8 py-6">
                     <span className="text-[10px] font-bold text-slate-600 bg-slate-50 px-2 py-1 rounded-md border border-slate-100">{step.waktu}</span>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-md border border-emerald-100 uppercase tracking-tight">
                        <CheckCircle2 size={12} />
                        {step.output}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { icon: <Layers size={24} />, title: 'Integritas Struktur', desc: 'Mapping pendelegasian wewenang secara otomatis merujuk pada basis data Sub Bagian yang terdaftar.' },
          { icon: <Clock size={24} />, title: 'Mutu Baku Terjamin', desc: 'Setiap tahapan dikawal oleh sistem pemberitahuan real-time untuk menjamin pelayanan maksimal 30 menit.' },
          { icon: <ShieldCheck size={24} />, title: 'Validasi Berlapis', desc: 'Pengecekan sisa kuota (N, N-1, N-2) dilakukan secara algoritmik sebelum pengajuan diteruskan.' }
        ].map((item, idx) => (
          <Card key={idx} className="bg-white border-slate-100 shadow-sm p-8 rounded-app hover:shadow-md transition-all group">
            <div className="w-12 h-12 rounded-lg bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all mb-6 shadow-inner">
              {item.icon}
            </div>
            <h3 className="font-bold text-primary uppercase tracking-tight mb-2">{item.title}</h3>
            <p className="text-xs text-slate-500 font-medium leading-relaxed">{item.desc}</p>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default SOPBagan;
