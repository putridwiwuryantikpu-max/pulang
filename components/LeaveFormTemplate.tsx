
import React from 'react';
import { LeaveRequest, UserQuota } from '../types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Props {
  request: LeaveRequest;
  quota: UserQuota;
}

const LeaveFormTemplate: React.FC<Props> = ({ request, quota }) => {
  const today = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  
  return (
    <div id="leave-form-template" className="p-12 bg-white text-black font-serif text-[11px] leading-relaxed w-[210mm] min-h-[297mm] mx-auto border border-slate-200 shadow-2xl" style={{ boxSizing: 'border-box' }}>
      <div className="flex justify-between items-start mb-8 border-b-2 border-navy pb-4">
        <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">E-CUTI PULANG / KPU-GK</div>
        <div className="text-center">
          <div className="font-serif font-black text-navy text-sm uppercase tracking-tight mb-1">Formulir Permintaan dan Pemberian Cuti</div>
          <div className="bg-navy text-white px-4 py-1 inline-block font-black text-[10px] uppercase tracking-[0.2em] rounded-sm">FORM 1</div>
        </div>
        <div className="w-24 text-right">
          <div className="text-[8px] font-bold text-slate-300 italic">Salinan Digital</div>
        </div>
      </div>

      <div className="flex justify-end mb-10">
        <div className="w-1/2 space-y-1">
          <div className="font-bold">Gunungkidul, <span className="border-b border-dotted border-slate-400 pb-0.5">{today}</span></div>
          <div className="pt-4">Kepada Yth. <span className="font-black text-navy uppercase">Sekretaris KPU</span></div>
          <div>Kabupaten Gunungkidul</div>
          <div className="font-black text-navy underline decoration-2 underline-offset-4 mt-2">DI GUNUNGKIDUL</div>
        </div>
      </div>

      <div className="text-center font-serif font-black text-navy text-base uppercase tracking-[0.1em] mb-10 border-y border-slate-100 py-3">
        FORMULIR PERMINTAAN DAN PEMBERIAN CUTI
      </div>

      {/* I. DATA PEGAWAI */}
      <table className="w-full border-collapse border border-navy mb-6 shadow-sm">
        <thead>
          <tr className="bg-navy text-white">
            <th colSpan={4} className="border border-navy text-left px-4 py-2 font-black uppercase tracking-widest text-[10px]">I. DATA PEGAWAI</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border border-navy px-4 py-2 w-1/4 font-bold bg-slate-50/50">Nama</td>
            <td className="border border-navy px-4 py-2 w-1/4 font-black text-navy uppercase">{request.fullName}</td>
            <td className="border border-navy px-4 py-2 w-1/4 font-bold bg-slate-50/50">NIP</td>
            <td className="border border-navy px-4 py-2 w-1/4 font-mono font-bold">{request.nip}</td>
          </tr>
          <tr>
            <td className="border border-navy px-4 py-2 font-bold bg-slate-50/50">Jabatan</td>
            <td className="border border-navy px-4 py-2">{quota.jabatan || '-'}</td>
            <td className="border border-navy px-4 py-2 font-bold bg-slate-50/50">Masa Kerja</td>
            <td className="border border-navy px-4 py-2">{quota.masaKerja || '-'}</td>
          </tr>
          <tr>
            <td className="border border-navy px-4 py-2 font-bold bg-slate-50/50">Unit Kerja</td>
            <td colSpan={3} className="border border-navy px-4 py-2 font-bold text-navy">{quota.unitKerja || '-'}</td>
          </tr>
        </tbody>
      </table>

      {/* II. JENIS CUTI YANG DIAMBIL */}
      <table className="w-full border-collapse border border-navy mb-6 shadow-sm">
        <thead>
          <tr className="bg-navy text-white">
            <th colSpan={4} className="border border-navy text-left px-4 py-2 font-black uppercase tracking-widest text-[10px]">II. JENIS CUTI YANG DIAMBIL **</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border border-navy px-4 py-2 w-1/2">
              <div className="flex items-center justify-between">
                <span className="font-bold">1. Cuti Tahunan</span>
                <span className={cn("w-5 h-5 border border-navy flex items-center justify-center font-black", request.leaveType === 'Cuti Tahunan' && "bg-navy text-white")}>
                  {request.leaveType === 'Cuti Tahunan' ? '✓' : ''}
                </span>
              </div>
            </td>
            <td className="border border-navy px-4 py-2 w-1/2">
              <div className="flex items-center justify-between">
                <span className="font-bold">2. Cuti Besar</span>
                <span className={cn("w-5 h-5 border border-navy flex items-center justify-center font-black", request.leaveType === 'Cuti Besar' && "bg-navy text-white")}>
                  {request.leaveType === 'Cuti Besar' ? '✓' : ''}
                </span>
              </div>
            </td>
          </tr>
          <tr>
            <td className="border border-navy px-4 py-2 w-1/2">
              <div className="flex items-center justify-between">
                <span className="font-bold">3. Cuti Sakit</span>
                <span className={cn("w-5 h-5 border border-navy flex items-center justify-center font-black", request.leaveType === 'Cuti Sakit' && "bg-navy text-white")}>
                  {request.leaveType === 'Cuti Sakit' ? '✓' : ''}
                </span>
              </div>
            </td>
            <td className="border border-navy px-4 py-2 w-1/2">
              <div className="flex items-center justify-between">
                <span className="font-bold">4. Cuti Melahirkan</span>
                <span className={cn("w-5 h-5 border border-navy flex items-center justify-center font-black", request.leaveType === 'Cuti Melahirkan' && "bg-navy text-white")}>
                  {request.leaveType === 'Cuti Melahirkan' ? '✓' : ''}
                </span>
              </div>
            </td>
          </tr>
          <tr>
            <td className="border border-navy px-4 py-2 w-1/2">
              <div className="flex items-center justify-between">
                <span className="font-bold">5. Cuti Karena Alasan Penting</span>
                <span className={cn("w-5 h-5 border border-navy flex items-center justify-center font-black", request.leaveType === 'Cuti Karena Alasan Penting' && "bg-navy text-white")}>
                  {request.leaveType === 'Cuti Karena Alasan Penting' ? '✓' : ''}
                </span>
              </div>
            </td>
            <td className="border border-navy px-4 py-2 w-1/2">
              <div className="flex items-center justify-between">
                <span className="font-bold">6. Cuti di Luar Tanggungan Negara</span>
                <span className={cn("w-5 h-5 border border-navy flex items-center justify-center font-black", request.leaveType === 'Cuti di Luar Tanggungan Negara' && "bg-navy text-white")}>
                  {request.leaveType === 'Cuti di Luar Tanggungan Negara' ? '✓' : ''}
                </span>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* III. ALASAN CUTI */}
      <table className="w-full border-collapse border border-navy mb-6 shadow-sm">
        <thead>
          <tr className="bg-navy text-white">
            <th className="border border-navy text-left px-4 py-2 font-black uppercase tracking-widest text-[10px]">III. ALASAN CUTI</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border border-navy px-4 py-4 italic text-slate-600 font-medium">
              "{request.reason}"
            </td>
          </tr>
        </tbody>
      </table>

      {/* IV. LAMANYA CUTI */}
      <table className="w-full border-collapse border border-navy mb-6 shadow-sm">
        <thead>
          <tr className="bg-navy text-white">
            <th colSpan={6} className="border border-navy text-left px-4 py-2 font-black uppercase tracking-widest text-[10px]">IV. LAMANYA CUTI</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border border-navy px-4 py-3 w-1/6 font-bold bg-slate-50/50">Selama</td>
            <td className="border border-navy px-4 py-3 w-1/6 text-center font-black text-navy">{request.totalDays} Hari</td>
            <td className="border border-navy px-4 py-3 w-1/6 font-bold bg-slate-50/50">Mulai Tanggal</td>
            <td className="border border-navy px-4 py-3 w-1/6 text-center font-bold">{request.startDate}</td>
            <td className="border border-navy px-4 py-3 w-1/6 text-center font-bold bg-slate-50/50">s/d</td>
            <td className="border border-navy px-4 py-3 w-1/6 text-center font-bold">{request.endDate}</td>
          </tr>
        </tbody>
      </table>

      {/* V. CATATAN CUTI */}
      <table className="w-full border-collapse border border-navy mb-6 shadow-sm">
        <thead>
          <tr className="bg-navy text-white">
            <th colSpan={5} className="border border-navy text-left px-4 py-2 font-black uppercase tracking-widest text-[10px]">V. CATATAN CUTI ***</th>
          </tr>
        </thead>
        <tbody>
          <tr className="bg-slate-50/50 font-bold">
            <td colSpan={3} className="border border-navy px-4 py-2 w-1/2">1. CUTI TAHUNAN</td>
            <td colSpan={2} className="border border-navy px-4 py-2 w-1/2">2. CUTI BESAR</td>
          </tr>
          <tr className="text-[9px] font-black uppercase tracking-tighter text-slate-400">
            <td className="border border-navy px-4 py-1 text-center">Tahun</td>
            <td className="border border-navy px-4 py-1 text-center">Sisa</td>
            <td className="border border-navy px-4 py-1 text-center">Keterangan</td>
            <td colSpan={2} className="border border-navy px-4 py-1">3. CUTI SAKIT</td>
          </tr>
          <tr>
            <td className="border border-navy px-4 py-1 text-center font-bold">N-2</td>
            <td className="border border-navy px-4 py-1 text-center font-black text-navy">{quota.nMinus2}</td>
            <td className="border border-navy px-4 py-1"></td>
            <td colSpan={2} className="border border-navy px-4 py-1">4. CUTI MELAHIRKAN</td>
          </tr>
          <tr>
            <td className="border border-navy px-4 py-1 text-center font-bold">N-1</td>
            <td className="border border-navy px-4 py-1 text-center font-black text-navy">{quota.nMinus1}</td>
            <td className="border border-navy px-4 py-1"></td>
            <td colSpan={2} className="border border-navy px-4 py-1">5. CUTI KARENA ALASAN PENTING</td>
          </tr>
          <tr>
            <td className="border border-navy px-4 py-1 text-center font-bold">N</td>
            <td className="border border-navy px-4 py-1 text-center font-black text-navy">{quota.nBalance}</td>
            <td className="border border-navy px-4 py-1"></td>
            <td colSpan={2} className="border border-navy px-4 py-1">6. CUTI DI LUAR TANGGUNGAN NEGARA</td>
          </tr>
        </tbody>
      </table>

      {/* VI. ALAMAT SELAMA MENJALANKAN CUTI */}
      <table className="w-full border-collapse border border-navy mb-10 shadow-sm">
        <thead>
          <tr className="bg-navy text-white">
            <th colSpan={3} className="border border-navy text-left px-4 py-2 font-black uppercase tracking-widest text-[10px]">VI. ALAMAT SELAMA MENJALANKAN CUTI</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border border-navy px-4 py-10 w-1/2 text-center align-top">
              <div className="font-black text-navy uppercase mb-2 text-[9px] tracking-widest">Alamat Lengkap</div>
              <div className="font-medium italic">"{request.address}"</div>
            </td>
            <td className="border border-navy px-4 py-10 w-1/4 text-center align-top">
              <div className="font-black text-navy uppercase mb-2 text-[9px] tracking-widest">Telpon</div>
              <div className="font-mono font-bold">{request.phone}</div>
            </td>
            <td className="border border-navy px-4 py-10 w-1/4 text-center">
              <div className="mb-12 font-bold">Hormat Saya,</div>
              <div className="font-black text-navy uppercase underline decoration-2 underline-offset-4">{request.fullName}</div>
              <div className="text-[9px] font-mono mt-1">NIP. {request.nip}</div>
            </td>
          </tr>
        </tbody>
      </table>

      <div className="grid grid-cols-2 gap-8 mb-10">
        {/* VII. PERTIMBANGAN ATASAN LANGSUNG */}
        <div className="space-y-4">
          <div className="bg-navy text-white px-4 py-2 font-black uppercase tracking-widest text-[9px] rounded-t-sm">VII. PERTIMBANGAN ATASAN LANGSUNG</div>
          <div className="border border-navy p-4 space-y-4 min-h-[150px] relative">
            <div className="grid grid-cols-2 gap-2 text-[9px] font-bold">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border border-navy flex items-center justify-center">
                  {request.status === 'Menunggu Sekretaris' || request.status === 'Disetujui Final' ? '✓' : ''}
                </div>
                <span>DISETUJUI</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border border-navy flex items-center justify-center">
                  {request.status === 'Perubahan' ? '✓' : ''}
                </div>
                <span>PERUBAHAN</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border border-navy flex items-center justify-center">
                  {request.status === 'Ditangguhkan' ? '✓' : ''}
                </div>
                <span>DITANGGUHKAN</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border border-navy flex items-center justify-center">
                  {request.status === 'Tidak Disetujui' ? '✓' : ''}
                </div>
                <span>TIDAK DISETUJUI</span>
              </div>
            </div>
            <div className="absolute bottom-4 right-4 text-center">
              <div className="mb-8 font-bold text-slate-300 italic">(...................................................)</div>
              <div className="text-[8px] font-mono">NIP. ...................................................</div>
            </div>
          </div>
        </div>

        {/* VIII. KEPUTUSAN PEJABAT YANG BERWENANG */}
        <div className="space-y-4">
          <div className="bg-navy text-white px-4 py-2 font-black uppercase tracking-widest text-[9px] rounded-t-sm">VIII. KEPUTUSAN PEJABAT BERWENANG</div>
          <div className="border border-navy p-4 space-y-4 min-h-[150px] relative">
            <div className="grid grid-cols-2 gap-2 text-[9px] font-bold">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border border-navy flex items-center justify-center">
                  {request.status === 'Disetujui Final' ? '✓' : ''}
                </div>
                <span>DISETUJUI</span>
              </div>
              <div className="flex items-center gap-2 opacity-30">
                <div className="w-4 h-4 border border-navy"></div>
                <span>PERUBAHAN</span>
              </div>
              <div className="flex items-center gap-2 opacity-30">
                <div className="w-4 h-4 border border-navy"></div>
                <span>DITANGGUHKAN</span>
              </div>
              <div className="flex items-center gap-2 opacity-30">
                <div className="w-4 h-4 border border-navy"></div>
                <span>TIDAK DISETUJUI</span>
              </div>
            </div>
            <div className="absolute bottom-4 right-4 text-center">
              <div className="mb-8 font-bold text-slate-300 italic">(...................................................)</div>
              <div className="text-[8px] font-mono">NIP. ...................................................</div>
            </div>
          </div>
        </div>
      </div>

      <div className="text-[9px] space-y-1 p-4 bg-slate-50 border border-slate-200 rounded-lg">
        <div className="font-black text-navy underline uppercase tracking-widest mb-1">Catatan Penting:</div>
        <div className="flex gap-2"><span>*)</span> <span>Coret yang tidak perlu</span></div>
        <div className="flex gap-2"><span>**)</span> <span>Pilih salah satu dengan memberi tanda centang ( ✓ )</span></div>
        <div className="flex gap-2"><span>***)</span> <span>Diisi oleh pejabat yang menangani bidang kepegawaian sebelum PNS mengajukan Cuti</span></div>
        <div className="flex gap-2"><span>****)</span> <span>Diberi tanda centang dan alasannya</span></div>
        <div className="grid grid-cols-3 gap-4 mt-2 font-bold text-navy">
          <div>N = Cuti tahun berjalan</div>
          <div>N-1 = Sisa cuti 1 tahun sebelumnya</div>
          <div>N-2 = Sisa cuti 2 tahun sebelumnya</div>
        </div>
      </div>

      <div className="flex justify-between items-center mt-8 pt-4 border-t border-slate-100">
        <div className="text-[10px] font-black text-navy tracking-[0.3em] uppercase">SUMADYA</div>
        <div className="text-[10px] font-black text-navy tracking-[0.2em] uppercase underline decoration-kpu-yellow decoration-2 underline-offset-4">jdih.kpu.go.id</div>
      </div>
    </div>
  );
};

export default LeaveFormTemplate;
