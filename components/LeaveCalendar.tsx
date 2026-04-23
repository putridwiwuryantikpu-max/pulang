import React, { useState, useMemo } from 'react';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  addMonths, 
  subMonths,
  parseISO,
  isWithinInterval,
  startOfDay
} from 'date-fns';
import { id } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, User as UserIcon, CalendarHeart, Palmtree } from 'lucide-react';
import { LeaveRequest } from '../types';
import { Card, CardHeader, CardContent, Button, Modal } from './ui/ShadcnComponents';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Data Hari Libur Nasional dan Cuti Bersama (Berbasis Template SKB 3 Menteri)
const HOLIDAYS: Record<string, { name: string, type: 'libur' | 'cuti_bersama' }> = {
  '2026-01-01': { name: 'Tahun Baru 2026 Masehi', type: 'libur' },
  '2026-02-18': { name: 'Isra Mikraj Nabi Muhammad SAW', type: 'libur' },
  '2026-02-19': { name: 'Tahun Baru Imlek 2577 Kongzili', type: 'libur' },
  '2026-03-20': { name: 'Hari Raya Idul Fitri 1447 Hijriah', type: 'libur' },
  '2026-03-21': { name: 'Hari Raya Idul Fitri 1447 Hijriah', type: 'libur' },
  '2026-03-18': { name: 'Cuti Bersama Idul Fitri', type: 'cuti_bersama' },
  '2026-03-19': { name: 'Cuti Bersama Idul Fitri', type: 'cuti_bersama' },
  '2026-03-23': { name: 'Cuti Bersama Idul Fitri', type: 'cuti_bersama' },
  '2026-03-24': { name: 'Cuti Bersama Idul Fitri', type: 'cuti_bersama' },
  '2026-04-03': { name: 'Wafat Yesus Kristus', type: 'libur' },
  '2026-05-01': { name: 'Hari Buruh Internasional', type: 'libur' },
  '2026-05-14': { name: 'Kenaikan Yesus Kristus', type: 'libur' },
  '2026-05-26': { name: 'Hari Raya Waisak 2570 BE', type: 'libur' },
  '2026-05-27': { name: 'Hari Raya Idul Adha 1447 Hijriah', type: 'libur' },
  '2026-06-01': { name: 'Hari Lahir Pancasila', type: 'libur' },
  '2026-06-17': { name: 'Tahun Baru Islam 1448 Hijriah', type: 'libur' },
  '2026-08-17': { name: 'Hari Kemerdekaan Republik Indonesia', type: 'libur' },
  '2026-08-25': { name: 'Maulid Nabi Muhammad SAW', type: 'libur' },
  '2026-12-25': { name: 'Hari Raya Natal', type: 'libur' },
  '2026-12-24': { name: 'Cuti Bersama Natal', type: 'cuti_bersama' },
};

interface LeaveCalendarProps {
  requests: LeaveRequest[];
}

const LeaveCalendar: React.FC<LeaveCalendarProps> = ({ requests }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const approvedRequests = useMemo(() => {
    return requests.filter(req => req.status === 'Menunggu Sekretaris' || req.status === 'Disetujui Final');
  }, [requests]);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 }); // Start on Monday
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const calendarDays = eachDayOfInterval({
    start: startDate,
    end: endDate,
  });

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const getLeavesForDay = (day: Date) => {
    return approvedRequests.filter(req => {
      const start = startOfDay(parseISO(req.startDate));
      const end = startOfDay(parseISO(req.endDate));
      const target = startOfDay(day);
      return isWithinInterval(target, { start, end });
    });
  };

  return (
    <Card className="w-full border-none shadow-sm bg-white rounded-md overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between p-4 border-b border-slate-100 bg-slate-50/30">
        <div className="flex items-center gap-2">
          <CalendarIcon className="w-3.5 h-3.5 text-primary" />
          <h3 className="text-[10px] font-bold text-slate-900 uppercase tracking-wider">Kalender Cuti & Libur</h3>
        </div>
        <div className="flex items-center gap-1 bg-white p-0.5 rounded border border-slate-200 shadow-sm">
          <Button variant="ghost" size="icon" onClick={prevMonth} className="h-5 w-5">
            <ChevronLeft className="h-3 w-3 text-slate-600" />
          </Button>
          <div className="text-[8px] font-bold px-1 text-slate-900 min-w-[50px] text-center uppercase">
            {format(currentMonth, 'MMM yy', { locale: id })}
          </div>
          <Button variant="ghost" size="icon" onClick={nextMonth} className="h-5 w-5">
            <ChevronRight className="h-3 w-3 text-slate-600" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-3">
        <div className="grid grid-cols-7 mb-2">
          {/* Changed to Monday-Sunday to match weekStartsOn: 1 */}
          {['S', 'S', 'R', 'K', 'J', 'S', 'M'].map((day, i) => (
            <div key={i} className={cn("text-center text-[8px] font-bold", i === 6 ? "text-red-400" : "text-slate-400")}>
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {calendarDays.map((day, idx) => {
            const leaves = getLeavesForDay(day);
            const isCurrentMonth = isSameMonth(day, monthStart);
            const isToday = isSameDay(day, new Date());
            const dateStr = format(day, 'yyyy-MM-dd');
            const holiday = HOLIDAYS[dateStr];
            
            // Peraturan SKB: Minggu selalu libur
            const isSunday = day.getDay() === 0;
            const isLibur = holiday?.type === 'libur' || isSunday;
            const isCutiBersama = holiday?.type === 'cuti_bersama';

            return (
              <div
                key={idx}
                onClick={() => {
                  if (leaves.length > 0 || holiday) setSelectedDate(day);
                }}
                className={cn(
                  "aspect-square flex items-center justify-center text-[9px] font-bold rounded-sm transition-all relative",
                  !isCurrentMonth ? "opacity-30" : "",
                  (leaves.length > 0 || holiday) && "cursor-pointer",
                  !isToday && !isLibur && !isCutiBersama && "text-slate-600 hover:bg-slate-100",
                  !isToday && isLibur && "bg-red-50 text-red-600 hover:bg-red-100",
                  !isToday && isCutiBersama && "bg-orange-50 text-orange-600 hover:bg-orange-100",
                  isToday && "bg-primary text-white shadow-sm ring-1 ring-primary/20",
                  leaves.length > 0 && !isToday && !isLibur && !isCutiBersama && "bg-secondary/10 text-secondary hover:bg-secondary/20"
                )}
              >
                {format(day, 'd')}
                {leaves.length > 0 && (
                  <div className={cn(
                    "absolute top-0.5 right-0.5 w-1 h-1 rounded-full",
                    isToday ? "bg-white" : "bg-secondary"
                  )} />
                )}
              </div>
            );
          })}
        </div>
        <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap gap-2">
          <div className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-primary" />
            <span className="text-[7px] font-bold text-slate-500 uppercase">Hari Ini</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-secondary" />
            <span className="text-[7px] font-bold text-slate-500 uppercase">Ada Cuti</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-red-400" />
            <span className="text-[7px] font-bold text-slate-500 uppercase">Libur Nasional</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-orange-400" />
            <span className="text-[7px] font-bold text-slate-500 uppercase">Cuti Bersama</span>
          </div>
        </div>
      </CardContent>
      {selectedDate && (
        <Modal
          isOpen={!!selectedDate}
          onClose={() => setSelectedDate(null)}
          title={`Detail Tanggal ${format(selectedDate, 'd MMMM yyyy', { locale: id })}`}
        >
          <div className="flex flex-col space-y-4 max-h-[60vh] overflow-y-auto pr-1 mt-2">
            {HOLIDAYS[format(selectedDate, 'yyyy-MM-dd')] && (
               <div className="flex items-center gap-3 border-b border-slate-100 pb-4 last:border-0 last:pb-0">
                 <div className={cn(
                   "flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center",
                   HOLIDAYS[format(selectedDate, 'yyyy-MM-dd')].type === 'libur' ? "bg-red-50 text-red-500" : "bg-orange-50 text-orange-500"
                 )}>
                   {HOLIDAYS[format(selectedDate, 'yyyy-MM-dd')].type === 'libur' ? <CalendarHeart className="w-5 h-5" /> : <Palmtree className="w-5 h-5" />}
                 </div>
                 <div>
                   <h4 className="text-sm font-semibold text-slate-900 leading-tight mb-1">
                     {HOLIDAYS[format(selectedDate, 'yyyy-MM-dd')].type === 'libur' ? 'Libur Nasional' : 'Cuti Bersama SKB'}
                   </h4>
                   <p className="text-xs text-slate-500 leading-tight">
                     {HOLIDAYS[format(selectedDate, 'yyyy-MM-dd')].name}
                   </p>
                 </div>
               </div>
            )}

            {getLeavesForDay(selectedDate).length === 0 && !HOLIDAYS[format(selectedDate, 'yyyy-MM-dd')] && (
               <div className="text-center py-4 text-slate-400 text-xs italic">Tidak ada data cuti di hari ini.</div>
            )}

            {getLeavesForDay(selectedDate).map((leave, i) => (
              <div key={i} className="flex flex-col gap-2 border-b border-slate-100 pb-4 last:border-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-500 shadow-sm border border-blue-100/50">
                    <UserIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 leading-tight mb-1">
                      {leave.adminNote ? `Sekretaris - ${leave.leaveType}` : 'Sedang Cuti'}
                    </h4>
                    <p className="text-xs text-slate-500 leading-tight">
                      <span className="font-medium text-slate-700">{leave.fullName}</span> • NIP: {leave.nip}
                    </p>
                  </div>
                </div>
                {leave.adminNote && (
                  <div className="ml-[3.25rem]">
                    <div className="inline-flex text-[10px] text-[#7A1718] font-bold bg-red-50 py-1.5 px-3 rounded border border-red-100/50 shadow-sm">
                      <span className="mr-1.5 opacity-70">📍</span> {leave.adminNote}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Modal>
      )}
    </Card>
  );
};

export default LeaveCalendar;
