
export type LeaveType = 
  | 'Cuti Tahunan' 
  | 'Cuti Besar' 
  | 'Cuti Sakit' 
  | 'Cuti Melahirkan' 
  | 'Cuti Karena Alasan Penting' 
  | 'Cuti di Luar Tanggungan Negara'
  | 'Cuti Menikah';

export type LeaveStatus = 
  | 'Menunggu Kasubbag' 
  | 'Menunggu Sekretaris' 
  | 'Disetujui Final' 
  | 'Perubahan' 
  | 'Ditangguhkan' 
  | 'Tidak Disetujui';

export type SubBagianId = string;

export interface SubBagian {
  id: string;
  name: string;
  isActive: boolean;
  order: number;
}

export interface LeaveRequest {
  id: string;
  id_dokumen?: string; // Unique document ID, e.g. "CUTI-20260423-1234"
  fullName: string;
  nip: string;
  userId: string;
  subBagianId: SubBagianId;
  leaveType: LeaveType;
  subCategory?: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string;
  status: LeaveStatus;
  submissionDate: string;
  address: string;
  phone: string;
  delegasiTugas?: string;
  documentUrl?: string;
  adminNote?: string;
  supervisorNote?: string;
  secretaryNote?: string;
  hplDate?: string;
  deadlineAtasan?: string; // ISO string for 30 min deadline
  deadlinePejabat?: string; // ISO string for 30 min deadline
  snapshot?: {
    jabatan: string;
    unitKerja: string;
    masaKerja: string;
    nMinus2: number;
    nMinus1: number;
    nBalance: number;
  };
}

export interface UserQuota {
  userId: string;
  fullName: string;
  nip: string;
  email: string;
  password?: string;
  role: UserRole;
  subBagianId: SubBagianId;
  jabatan: string;
  unitKerja: string;
  masaKerja: string;
  nMinus2: number;
  nMinus1: number;
  nBalance: number;
  used: number;
  remaining: number;
  phone?: string;
  signatureUrl?: string;
}

export type UserRole = 'USER' | 'SUPERVISOR' | 'SECRETARY' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  nip: string;
  email: string;
  role: UserRole;
  subBagianId?: string;
}
