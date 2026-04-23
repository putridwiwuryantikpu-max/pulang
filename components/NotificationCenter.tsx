
import React from 'react';
import { Bell, Clock, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { Badge, Button } from './ui/ShadcnComponents';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { User, LeaveRequest } from '../types';
import { formatDistanceToNow } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Props {
  requests: LeaveRequest[];
  currentUser: User;
  onClose?: () => void;
}

interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'info' | 'success' | 'warning' | 'error';
  isRead: boolean;
}

const NotificationCenter: React.FC<Props> = ({ requests, currentUser, onClose }) => {
  const getNotifications = (): Notification[] => {
    const notifications: Notification[] = [];

    if (currentUser.role === 'SUPERVISOR') {
      const pendingForMe = requests.filter(r => 
        r.status === 'Menunggu Kasubbag' && 
        r.subBagianId === currentUser.subBagianId
      );
      
      pendingForMe.forEach(r => {
        notifications.push({
          id: `notif-sup-${r.id}`,
          title: 'Pengajuan Baru',
          message: `${r.fullName} mengajukan ${r.leaveType}.`,
          time: r.submissionDate ? formatDistanceToNow(new Date(r.submissionDate), { addSuffix: true, locale: idLocale }) : 'Baru saja',
          type: 'info',
          isRead: false
        });
      });
    }

    if (currentUser.role === 'SECRETARY') {
      const pendingForSec = requests.filter(r => r.status === 'Menunggu Sekretaris');
      pendingForSec.forEach(r => {
        notifications.push({
          id: `notif-sec-${r.id}`,
          title: 'Persetujuan Final',
          message: `${r.fullName} menunggu persetujuan final untuk ${r.leaveType}.`,
          time: r.submissionDate ? formatDistanceToNow(new Date(r.submissionDate), { addSuffix: true, locale: idLocale }) : 'Baru saja',
          type: 'warning',
          isRead: false
        });
      });
    }

    const myRequests = requests.filter(r => r.userId === currentUser.id);
    myRequests.forEach(r => {
      if (r.status === 'Disetujui Final') {
        notifications.push({
          id: `notif-user-success-${r.id}`,
          title: 'Cuti Disetujui',
          message: `Pengajuan ${r.leaveType} Anda telah disetujui secara final.`,
          time: 'Baru saja',
          type: 'success',
          isRead: false
        });
      } else if (r.status === 'Tidak Disetujui') {
        notifications.push({
          id: `notif-user-error-${r.id}`,
          title: 'Cuti Ditolak',
          message: `Mohon maaf, pengajuan ${r.leaveType} Anda tidak disetujui.`,
          time: 'Baru saja',
          type: 'error',
          isRead: false
        });
      }
    });

    return notifications.slice(0, 5);
  };

  const notifications = getNotifications();

  return (
    <div className="w-[320px] max-h-[480px] bg-white rounded-lg shadow-2xl border border-slate-200 overflow-hidden flex flex-col animate-in fade-in slide-in-from-top-2 duration-200">
      <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell size={14} className="text-primary" />
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Notifikasi</h3>
        </div>
        {notifications.filter(n => !n.isRead).length > 0 && (
          <Badge variant="primary" className="h-4 min-w-[16px] flex items-center justify-center p-0 text-[8px] font-black">
            {notifications.filter(n => !n.isRead).length}
          </Badge>
        )}
      </div>
      
      <div className="flex-1 overflow-y-auto custom-scrollbar divide-y divide-slate-50">
        {notifications.length === 0 ? (
          <div className="p-10 text-center">
             <div className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-3">
                <Bell size={18} className="text-slate-200" />
             </div>
             <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Tidak ada kabar baru</p>
          </div>
        ) : (
          notifications.map(n => (
            <div key={n.id} className="p-4 hover:bg-slate-50 transition-all cursor-pointer group border-l-2 border-transparent hover:border-primary">
              <div className="flex gap-3">
                <div className={cn(
                  "w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0",
                  n.type === 'success' ? "bg-emerald-50 text-emerald-500" :
                  n.type === 'warning' ? "bg-amber-50 text-amber-500" :
                  n.type === 'error' ? "bg-red-50 text-red-500" :
                  "bg-primary/5 text-primary"
                )}>
                  {n.type === 'success' ? <CheckCircle size={14} /> :
                   n.type === 'warning' ? <AlertCircle size={14} /> :
                   n.type === 'error' ? <AlertCircle size={14} /> :
                   <Info size={14} />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h4 className="text-[10px] font-bold text-slate-900 uppercase truncate">{n.title}</h4>
                    <span className="text-[8px] font-bold text-slate-400 whitespace-nowrap">{n.time}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium leading-snug line-clamp-2">{n.message}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="p-2 border-t border-slate-100 bg-slate-50/30">
        <Button variant="ghost" className="w-full text-[9px] font-black text-primary uppercase h-7 hover:bg-white" onClick={onClose}>
          Tandai Semua Dibaca
        </Button>
      </div>
    </div>
  );
};

export default NotificationCenter;
