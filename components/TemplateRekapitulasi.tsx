import React, { forwardRef } from 'react';
import { LeaveRequest, SubBagian, UserQuota } from '../types';

interface TemplateRekapitulasiProps {
  requests: LeaveRequest[];
  subBagian: SubBagian[];
  quotas?: UserQuota[];
}

const TemplateRekapitulasi = forwardRef<HTMLDivElement, TemplateRekapitulasiProps>(({ requests, subBagian, quotas }, ref) => {
  const sortedRequests = [...requests].sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
  const headerMonth = sortedRequests.length > 0 && sortedRequests[0].startDate 
      ? new Date(sortedRequests[0].startDate).toLocaleString('id-ID', { month: 'long', year: 'numeric' })
      : new Date().toLocaleString('id-ID', { month: 'long', year: 'numeric' });
  
  const secretary = quotas?.find(q => q.role === 'SECRETARY');
  const secretaryName = secretary?.fullName || '.........................';
  const secretaryNip = secretary?.nip || '.........................';

  return (
    <div ref={ref} className="bg-white text-black font-sans text-[12px] max-w-[297mm] mx-auto p-12 print:p-8 w-[297mm] min-h-[210mm]">
      <div className="text-center mb-6 space-y-1">
        <h1 className="font-bold text-lg uppercase tracking-wide">REKAPITULASI PEMBERIAN CUTI PEGAWAI</h1>
        <p className="font-bold text-base">Bulan: {headerMonth}</p>
        <p className="font-bold text-base">Sekretariat KPU Kabupaten Gunungkidul</p>
      </div>

      <table className="w-full border-collapse border border-black mb-4 print:text-[11px]">
        <thead>
          <tr className="bg-[#FFE699]">
            <th className="border border-black p-2.5 w-[5%] text-center font-bold">No</th>
            <th className="border border-black p-2.5 w-[20%] text-center font-bold">Nama</th>
            <th className="border border-black p-2.5 w-[15%] text-center font-bold">NIP</th>
            <th className="border border-black p-2.5 w-[15%] text-center font-bold">Jenis Cuti</th>
            <th className="border border-black p-2.5 w-[20%] text-center font-bold">Tanggal (Mulai<br/>s.d Selesai)</th>
            <th className="border border-black p-2.5 w-[10%] text-center font-bold">Durasi (Hari)</th>
            <th className="border border-black p-2.5 w-[15%] text-center font-bold">Alasan Cuti</th>
          </tr>
        </thead>
        <tbody>
          {sortedRequests.map((r, index) => {
            return (
              <tr key={r.id}>
                <td className="border border-black p-2 text-center">{index + 1}</td>
                <td className="border border-black p-2">{r.fullName}</td>
                <td className="border border-black p-2 text-center">{r.nip}</td>
                <td className="border border-black p-2 text-center">{r.leaveType}</td>
                <td className="border border-black p-2 text-center">{r.startDate} s.d {r.endDate}</td>
                <td className="border border-black p-2 text-center">{r.totalDays}</td>
                <td className="border border-black p-2">{r.reason}</td>
              </tr>
            );
          })}
          {sortedRequests.length === 0 && (
            <tr>
              <td colSpan={7} className="border border-black p-6 text-center italic text-gray-500">Belum ada data pengajuan cuti</td>
            </tr>
          )}
        </tbody>
      </table>
      
      <div className="flex justify-end mt-12 print:mt-12">
         <div className="text-center w-64">
            <p className="font-bold">Sekretaris KPU Kabupaten Gunungkidul</p>
            <div className="h-24"></div>
            <p className="font-bold underline">{secretaryName}</p>
            <p>NIP. {secretaryNip}</p>
         </div>
      </div>
    </div>
  );
});

TemplateRekapitulasi.displayName = 'TemplateRekapitulasi';
export default TemplateRekapitulasi;
