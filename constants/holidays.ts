
export interface Holiday {
  date: string; // YYYY-MM-DD
  name: string;
  type: 'NATIONAL' | 'JOINT';
}

export const HOLIDAYS_2026: Holiday[] = [
  // National Holidays
  { date: '2026-01-01', name: 'Tahun Baru 2026 Masehi', type: 'NATIONAL' },
  { date: '2026-01-16', name: 'Isra Mikraj Nabi Muhammad SAW', type: 'NATIONAL' },
  { date: '2026-02-17', name: 'Tahun Baru Imlek 2577 Kongzili', type: 'NATIONAL' },
  { date: '2026-03-19', name: 'Hari Suci Nyepi Tahun Baru Saka 1948', type: 'NATIONAL' },
  { date: '2026-03-21', name: 'Hari Raya Idul Fitri 1447 Hijriah', type: 'NATIONAL' },
  { date: '2026-03-22', name: 'Hari Raya Idul Fitri 1447 Hijriah', type: 'NATIONAL' },
  { date: '2026-04-03', name: 'Wafat Yesus Kristus', type: 'NATIONAL' },
  { date: '2026-04-05', name: 'Hari Paskah', type: 'NATIONAL' },
  { date: '2026-05-01', name: 'Hari Buruh Internasional', type: 'NATIONAL' },
  { date: '2026-05-14', name: 'Kenaikan Yesus Kristus', type: 'NATIONAL' },
  { date: '2026-05-27', name: 'Hari Raya Idul Adha 1447 Hijriah', type: 'NATIONAL' },
  { date: '2026-05-31', name: 'Hari Raya Waisak 2570 BE', type: 'NATIONAL' },
  { date: '2026-06-01', name: 'Hari Lahir Pancasila', type: 'NATIONAL' },
  { date: '2026-06-16', name: 'Tahun Baru Islam 1448 Hijriah', type: 'NATIONAL' },
  { date: '2026-08-17', name: 'Hari Kemerdekaan Republik Indonesia', type: 'NATIONAL' },
  { date: '2026-08-25', name: 'Maulid Nabi Muhammad SAW', type: 'NATIONAL' },
  { date: '2026-12-25', name: 'Hari Raya Natal', type: 'NATIONAL' },

  // Joint Leave (Cuti Bersama)
  { date: '2026-02-16', name: 'Cuti Bersama Tahun Baru Imlek', type: 'JOINT' },
  { date: '2026-03-18', name: 'Cuti Bersama Hari Suci Nyepi', type: 'JOINT' },
  { date: '2026-03-20', name: 'Cuti Bersama Hari Raya Idul Fitri', type: 'JOINT' },
  { date: '2026-03-23', name: 'Cuti Bersama Hari Raya Idul Fitri', type: 'JOINT' },
  { date: '2026-03-24', name: 'Cuti Bersama Hari Raya Idul Fitri', type: 'JOINT' },
  { date: '2026-05-15', name: 'Cuti Bersama Kenaikan Yesus Kristus', type: 'JOINT' },
  { date: '2026-05-28', name: 'Cuti Bersama Hari Raya Idul Adha', type: 'JOINT' },
  { date: '2026-12-24', name: 'Cuti Bersama Hari Raya Natal', type: 'JOINT' },
];
