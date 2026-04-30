import React, { forwardRef } from 'react';
import { LeaveRequest, UserQuota, SubBagian } from '../types';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

interface TemplateSuratCutiProps {
  request: LeaveRequest;
  user: UserQuota;
  subBagian: SubBagian[];
  quotas: UserQuota[];
}

const TemplateSuratCuti = forwardRef<HTMLDivElement, TemplateSuratCutiProps>(({ request, user, subBagian, quotas }, ref) => {
  const today = format(new Date(), 'dd MMMM yyyy', { locale: id });
  const startDate = format(new Date(request.startDate), 'dd MMMM yyyy', { locale: id });
  const endDate = format(new Date(request.endDate), 'dd MMMM yyyy', { locale: id });

  const currentSubBagian = subBagian.find(s => s.id === request.subBagianId);
  const subBagianName = request.snapshot?.unitKerja || (currentSubBagian ? currentSubBagian.name : user.unitKerja);

  const jabatan = request.snapshot?.jabatan ?? user.jabatan;
  const masaKerja = request.snapshot?.masaKerja ?? user.masaKerja;
  const nMinus2 = request.snapshot?.nMinus2 ?? user.nMinus2;
  const nMinus1 = request.snapshot?.nMinus1 ?? user.nMinus1;
  const nBalance = request.snapshot?.nBalance ?? user.nBalance;

  const supervisor = quotas.find(q => q.role === 'SUPERVISOR' && q.subBagianId === request.subBagianId);
  const secretary = quotas.find(q => q.role === 'SECRETARY');

  const isUserKasubbag = user.role === 'SUPERVISOR';
  // Jika pemohon adalah Kasubbag, maka atasan langsungnya adalah Sekretaris
  const atasanLangsung = isUserKasubbag ? secretary : supervisor;
  const jabatanAtasan = isUserKasubbag ? 'Sekretaris KPU Kabupaten Gunungkidul' : `Kasubbag ${subBagianName}`;

  const renderCheck = (condition: boolean) => (
    condition ? '√' : ''
  );

  return (
    <div ref={ref} className="bg-white text-black font-serif text-[10px] sm:text-[11px] leading-[1.3] max-w-[210mm] mx-auto p-12 print:p-4 w-[210mm] h-[297mm] overflow-hidden" style={{fontFamily: '"Times New Roman", Times, serif', boxSizing: 'border-box'}}>
      <div className="w-full flex justify-end mb-4">
        <div className="w-[300px] text-left">
          Wonosari, {today}<br/>
          Kepada<br/>
          Yth. Sekretaris KPU<br/>
          Kabupaten Gunungkidul<br/>
          Di<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span className="underline">Wonosari</span>
        </div>
      </div>

      <div className="text-center font-bold text-[12px] mb-3 uppercase">
        FORMULIR PERMINTAAN DAN PEMBERIAN CUTI
      </div>

      {/* I. DATA PEGAWAI */}
      <table className="w-full border-collapse border border-black mb-1">
        <tbody>
          <tr>
            <td colSpan={4} className="border border-black px-1.5 py-0.5 font-bold">I. DATA PEGAWAI</td>
          </tr>
          <tr>
            <td className="border border-black px-1.5 py-0.5 w-[15%]">Nama</td>
            <td className="border border-black px-1.5 py-0.5 w-[35%]">{user.fullName}</td>
            <td className="border border-black px-1.5 py-0.5 w-[15%]">NIP/NIK</td>
            <td className="border border-black px-1.5 py-0.5 w-[35%]">{user.nip}</td>
          </tr>
          <tr>
            <td className="border border-black px-1.5 py-0.5">Jabatan</td>
            <td className="border border-black px-1.5 py-0.5">{jabatan}</td>
            <td className="border border-black px-1.5 py-0.5">Masa Kerja</td>
            <td className="border border-black px-1.5 py-0.5">{masaKerja}</td>
          </tr>
          <tr>
            <td className="border border-black px-1.5 py-0.5">Unit Kerja</td>
            <td colSpan={3} className="border border-black px-1.5 py-0.5">{subBagianName}</td>
          </tr>
        </tbody>
      </table>

      {/* II. JENIS CUTI YANG DIAMBIL */}
      <table className="w-full border-collapse border border-black mb-1">
        <tbody>
          <tr>
            <td colSpan={4} className="border border-black px-1.5 py-0.5 font-bold">II. JENIS CUTI YANG DIAMBIL **</td>
          </tr>
          <tr>
            <td className="border border-black px-1.5 py-0.5 w-[45%]">1. Cuti Tahunan</td>
            <td className="border border-black px-1.5 py-0.5 w-[5%] text-center">{renderCheck(request.leaveType === 'Cuti Tahunan')}</td>
            <td className="border border-black px-1.5 py-0.5 w-[45%]">2. Cuti Besar</td>
            <td className="border border-black px-1.5 py-0.5 w-[5%] text-center">{renderCheck(request.leaveType === 'Cuti Besar')}</td>
          </tr>
          <tr>
            <td className="border border-black px-1.5 py-0.5">3. Cuti Sakit</td>
            <td className="border border-black px-1.5 py-0.5 text-center">{renderCheck(request.leaveType === 'Cuti Sakit')}</td>
            <td className="border border-black px-1.5 py-0.5">4. Cuti Melahirkan</td>
            <td className="border border-black px-1.5 py-0.5 text-center">{renderCheck(request.leaveType === 'Cuti Melahirkan')}</td>
          </tr>
          <tr>
            <td className="border border-black px-1.5 py-0.5">5. Cuti Karena Alasan Penting</td>
            <td className="border border-black px-1.5 py-0.5 text-center">{renderCheck(request.leaveType === 'Cuti Karena Alasan Penting')}</td>
            <td className="border border-black px-1.5 py-0.5">6. Cuti diluar Tanggungan Negara</td>
            <td className="border border-black px-1.5 py-0.5 text-center">{renderCheck(request.leaveType === 'Cuti di Luar Tanggungan Negara')}</td>
          </tr>
        </tbody>
      </table>

      {/* III. ALASAN CUTI */}
      <table className="w-full border-collapse border border-black mb-1">
        <tbody>
          <tr>
            <td className="border border-black px-1.5 py-0.5 font-bold">III. ALASAN CUTI</td>
          </tr>
          <tr>
            <td className="border border-black px-1.5 py-1.5 align-top h-[30px]">{request.reason}</td>
          </tr>
        </tbody>
      </table>

      {/* IV. LAMANYA CUTI */}
      <table className="w-full border-collapse border border-black mb-1">
        <tbody>
          <tr>
            <td colSpan={6} className="border border-black px-1.5 py-0.5 font-bold">IV. LAMANYA CUTI</td>
          </tr>
          <tr>
            <td className="border border-black px-1.5 py-0.5 w-[10%]">Selama</td>
            <td className="border border-black px-1.5 py-0.5 text-center w-[25%]">{request.totalDays} (hari/bulan/tahun)*</td>
            <td className="border border-black px-1.5 py-0.5 w-[15%] text-center">Mulai tanggal</td>
            <td className="border border-black px-1.5 py-0.5 text-center w-[20%]">{format(new Date(request.startDate), 'dd-MM-yyyy')}</td>
            <td className="border border-black px-1.5 py-0.5 w-[5%] text-center">s/d</td>
            <td className="border border-black px-1.5 py-0.5 text-center w-[25%]">{format(new Date(request.endDate), 'dd-MM-yyyy')}</td>
          </tr>
        </tbody>
      </table>

      {/* V. CATATAN CUTI */}
      <table className="w-full border-collapse border border-black mb-1">
        <tbody>
          <tr>
            <td colSpan={5} className="border border-black px-1.5 py-0.5 font-bold">V. CATATAN CUTI ***</td>
          </tr>
          <tr>
            <td colSpan={3} className="border border-black px-1.5 py-0.5 w-[50%] font-bold">1. Cuti Tahunan</td>
            <td className="border border-black px-1.5 py-0.5 w-[40%]">2. Cuti Besar</td>
            <td className="border border-black px-1.5 py-0.5 w-[10%] text-center">{renderCheck(request.leaveType === 'Cuti Besar')}</td>
          </tr>
          <tr>
            <td className="border border-black px-1.5 py-0.5 text-center w-[15%]">Tahun</td>
            <td className="border border-black px-1.5 py-0.5 text-center w-[15%]">Sisa</td>
            <td className="border border-black px-1.5 py-0.5 text-center w-[20%]">Keterangan</td>
            <td className="border border-black px-1.5 py-0.5">3. Cuti Sakit</td>
            <td className="border border-black px-1.5 py-0.5 text-center">{renderCheck(request.leaveType === 'Cuti Sakit')}</td>
          </tr>
          <tr>
            <td className="border border-black px-1.5 py-0.5 text-center text-[10px]">N-2</td>
            <td className="border border-black px-1.5 py-0.5 text-center">{nMinus2}</td>
            <td className="border border-black px-1.5 py-0.5 text-center"></td>
            <td className="border border-black px-1.5 py-0.5">4. Cuti Melahirkan</td>
            <td className="border border-black px-1.5 py-0.5 text-center">{renderCheck(request.leaveType === 'Cuti Melahirkan')}</td>
          </tr>
          <tr>
            <td className="border border-black px-1.5 py-0.5 text-center text-[10px]">N-1</td>
            <td className="border border-black px-1.5 py-0.5 text-center">{nMinus1}</td>
            <td className="border border-black px-1.5 py-0.5 text-center"></td>
            <td className="border border-black px-1.5 py-0.5">5. Cuti Karena Alasan Penting</td>
            <td className="border border-black px-1.5 py-0.5 text-center">{renderCheck(request.leaveType === 'Cuti Karena Alasan Penting')}</td>
          </tr>
          <tr>
            <td className="border border-black px-1.5 py-0.5 text-center text-[10px]">N</td>
            <td className="border border-black px-1.5 py-0.5 text-center">{nBalance}</td>
            <td className="border border-black px-1.5 py-0.5 text-center"></td>
            <td className="border border-black px-1.5 py-0.5">6. Cuti diluar Tanggungan Negara</td>
            <td className="border border-black px-1.5 py-0.5 text-center">{renderCheck(request.leaveType === 'Cuti di Luar Tanggungan Negara')}</td>
          </tr>
        </tbody>
      </table>

      {/* VI. ALAMAT SELAMA MENJALANKAN CUTI */}
      <table className="w-full border-collapse border border-black mb-1">
        <tbody>
          <tr>
            <td colSpan={3} className="border border-black px-1.5 py-0.5 font-bold">VI. ALAMAT SELAMA MENJALANKAN CUTI</td>
          </tr>
          <tr>
            <td rowSpan={2} className="border border-black px-1.5 py-0.5 w-[50%] align-top">{request.address}</td>
            <td className="border border-black px-1.5 py-0.5 w-[10%] align-top">Telp.</td>
            <td className="border border-black px-1.5 py-0.5 w-[40%] align-top">{request.phone}</td>
          </tr>
          <tr>
            <td colSpan={2} className="border border-black px-1.5 py-1 text-center align-bottom h-[90px]">
              <div className="mb-0">Hormat Saya,</div>
              {user.signatureUrl ? (
                <div className="flex justify-center my-0.5">
                  <img src={user.signatureUrl} alt="Tanda Tangan" className="h-[50px] max-w-[120px] object-contain" />
                </div>
              ) : (
                <div className="h-[50px] w-[50px] mx-auto"></div>
              )}
              <div className="underline px-2 inline-block leading-tight">{user.fullName}</div>
              <div className="leading-tight">NIP. {user.nip}</div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* VII. PERTIMBANGAN ATASAN LANGSUNG */}
      <table className="w-full border-collapse border border-black mb-1">
        <tbody>
          <tr>
            <td colSpan={4} className="border border-black px-1.5 py-0.5 font-bold">VII. PERTIMBANGAN ATASAN LANGSUNG**</td>
          </tr>
          <tr>
            <td className="border border-black px-1.5 py-0.5 text-center w-[25%] font-bold">DISETUJUI</td>
            <td className="border border-black px-1.5 py-0.5 text-center w-[25%] font-bold">PERUBAHAN****</td>
            <td className="border border-black px-1.5 py-0.5 text-center w-[25%] font-bold">DITANGGUHKAN****</td>
            <td className="border border-black px-1.5 py-0.5 text-center w-[25%] font-bold">TIDAK DISETUJUI</td>
          </tr>
          <tr>
            <td className="border border-black px-1.5 py-0 text-center h-[20px]">{renderCheck(request.status === 'Menunggu Sekretaris' || request.status === 'Disetujui Final')}</td>
            <td className="border border-black px-1.5 py-0 text-center">{renderCheck(request.status === 'Perubahan')}</td>
            <td className="border border-black px-1.5 py-0 text-center">{renderCheck(request.status === 'Ditangguhkan')}</td>
            <td rowSpan={2} className="border border-black px-1.5 py-1 text-center align-bottom h-[90px]">
              <div className="mb-0">{jabatanAtasan || 'Atasan Langsung'}</div>
              {((isUserKasubbag && request.status === 'Disetujui Final') || (!isUserKasubbag && (request.status === 'Menunggu Sekretaris' || request.status === 'Disetujui Final'))) && atasanLangsung?.signatureUrl ? (
                <div className="flex justify-center my-0.5">
                  <img src={atasanLangsung.signatureUrl} alt="Tanda Tangan" className="h-[50px] max-w-[120px] object-contain" />
                </div>
              ) : (
                <div className="h-[50px] w-[50px] mx-auto"></div>
              )}
              <div className="underline px-2 inline-block leading-tight">{atasanLangsung ? atasanLangsung.fullName : 'NAMA ATASAN'}</div>
              <div className="leading-tight">NIP. {atasanLangsung ? atasanLangsung.nip : '19XXXXXXXXXXXXXX'}</div>
            </td>
          </tr>
          <tr>
            <td colSpan={3} className="border border-black px-1.5 py-0.5"></td>
          </tr>
        </tbody>
      </table>

      {/* VIII. KEPUTUSAN PEJABAT YANG BERWENANG */}
      <table className="w-full border-collapse border border-black">
        <tbody>
          <tr>
            <td colSpan={4} className="border border-black px-1.5 py-0.5 font-bold">VIII. KEPUTUSAN PEJABAT YANG BERWENANG MEMBERIKAN CUTI**</td>
          </tr>
          <tr>
             <td className="border border-black px-1.5 py-0.5 text-center w-[25%] font-bold">DISETUJUI</td>
             <td className="border border-black px-1.5 py-0.5 text-center w-[25%] font-bold">PERUBAHAN****</td>
             <td className="border border-black px-1.5 py-0.5 text-center w-[25%] font-bold">DITANGGUHKAN****</td>
             <td className="border border-black px-1.5 py-0.5 text-center w-[25%] font-bold">TIDAK DISETUJUI</td>
          </tr>
          <tr>
             <td className="border border-black px-1.5 py-0 text-center h-[20px]">{renderCheck(request.status === 'Disetujui Final')}</td>
             <td className="border border-black px-1.5 py-0 text-center">{renderCheck(request.status === 'Perubahan')}</td>
             <td className="border border-black px-1.5 py-0 text-center">{renderCheck(request.status === 'Ditangguhkan')}</td>
             <td rowSpan={2} className="border border-black px-1.5 py-1 text-center align-bottom h-[90px]">
               <div className="mb-0">Sekretaris</div>
               {request.status === 'Disetujui Final' && secretary?.signatureUrl ? (
                 <div className="flex justify-center my-0.5">
                   <img src={secretary.signatureUrl} alt="Tanda Tangan" className="h-[50px] max-w-[120px] object-contain" />
                 </div>
               ) : (
                 <div className="h-[50px] w-[50px] mx-auto"></div>
               )}
               <div className="underline px-2 inline-block leading-tight">{secretary ? secretary.fullName : 'NAMA PEJABAT'}</div>
               <div className="leading-tight">NIP. {secretary ? secretary.nip : '19XXXXXXXXXXXXXX'}</div>
             </td>
          </tr>
          <tr>
            <td colSpan={3} className="border border-black px-1.5 py-0.5"></td>
          </tr>
        </tbody>
      </table>
    </div>
  );
});

TemplateSuratCuti.displayName = 'TemplateSuratCuti';

export default TemplateSuratCuti;
