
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
  isWeekend,
  startOfDay
} from 'date-fns';
import { id } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, AlertCircle } from 'lucide-react';
import { Button } from './ShadcnComponents';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { HOLIDAYS_2026 } from '../../constants/holidays';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface DatePickerProps {
  value: string;
  onChange: (date: string) => void;
  label: string;
  min?: string;
  required?: boolean;
  blockedDates?: string[]; // Format: 'yyyy-MM-dd'
}

const DatePicker: React.FC<DatePickerProps> = ({ value, onChange, label, min, required, blockedDates = [] }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(value ? new Date(value) : new Date());

  const selectedDate = value ? startOfDay(new Date(value)) : null;
  const minDate = min ? startOfDay(new Date(min)) : null;

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const calendarDays = eachDayOfInterval({
    start: startDate,
    end: endDate,
  });

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const getHoliday = (day: Date) => {
    const dateStr = format(day, 'yyyy-MM-dd');
    return HOLIDAYS_2026.find(h => h.date === dateStr);
  };

  const handleDateSelect = (day: Date) => {
    const holiday = getHoliday(day);
    if (holiday && holiday.type === 'NATIONAL') return; // Disabled

    const dateStr = format(day, 'yyyy-MM-dd');
    onChange(dateStr);
    setIsOpen(false);
  };

  return (
    <div className="relative space-y-2">
      <label className="text-[11px] font-bold text-slate-500 mb-2 block ml-0.5 tracking-wide uppercase">{label}</label>
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "w-full h-10 pl-11 pr-4 bg-white border border-slate-200 rounded-md text-left text-sm font-medium focus:ring-1 focus:ring-primary/20 transition-all flex items-center",
            !value && "text-slate-400"
          )}
        >
          <CalendarIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B] w-4 h-4" />
          {value ? format(new Date(value), 'dd MMMM yyyy', { locale: id }) : 'Pilih Tanggal'}
        </button>

        {isOpen && (
          <div className="absolute z-50 top-full left-0 mt-2 w-[270px] bg-white border border-slate-200 rounded-md shadow-xl p-3 animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center justify-between mb-3">
              <Button variant="ghost" size="icon" onClick={prevMonth} className="h-7 w-7 rounded-sm">
                <ChevronLeft className="h-4 w-4 text-slate-500" />
              </Button>
              <div className="text-xs font-bold text-slate-800 capitalize">
                {format(currentMonth, 'MMMM yyyy', { locale: id })}
              </div>
              <Button variant="ghost" size="icon" onClick={nextMonth} className="h-7 w-7 rounded-sm">
                <ChevronRight className="h-4 w-4 text-slate-500" />
              </Button>
            </div>

            <div className="grid grid-cols-7 mb-2">
              {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((day, i) => (
                <div key={day} className={cn(
                  "text-center text-[10px] font-bold uppercase tracking-widest",
                  i === 0 || i === 6 ? "text-red-400" : "text-slate-400"
                )}>
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((day, idx) => {
                const holiday = getHoliday(day);
                const isCurrentMonth = isSameMonth(day, monthStart);
                const isSelected = selectedDate && isSameDay(day, selectedDate);
                const isPastMin = minDate && day < minDate;
                const isSatSun = isWeekend(day);
                
                const isNational = holiday?.type === 'NATIONAL';
                const isJoint = holiday?.type === 'JOINT';
                const dateStr = format(day, 'yyyy-MM-dd');
                const isBlocked = blockedDates.includes(dateStr);

                return (
                  <div key={idx} className="relative group">
                    <button
                      type="button"
                      disabled={!isCurrentMonth || isNational || isPastMin || isBlocked || isSatSun}
                      onClick={() => handleDateSelect(day)}
                      className={cn(
                        "w-full h-8 rounded-md text-[11px] font-semibold transition-all flex items-center justify-center relative",
                        !isCurrentMonth && "opacity-0 pointer-events-none",
                        isSatSun && "text-red-400 bg-red-50/30 cursor-not-allowed",
                        isNational && "bg-red-500 text-white cursor-not-allowed",
                        isBlocked && "bg-orange-400 text-white cursor-not-allowed opacity-80",
                        isJoint && !isBlocked && "bg-amber-100 text-amber-700",
                        isSelected && "bg-primary text-white shadow-md",
                        isPastMin && "opacity-30 cursor-not-allowed",
                        !isNational && !isBlocked && !isSelected && !isPastMin && !isSatSun && "text-slate-700 hover:bg-slate-100"
                      )}
                    >
                      {format(day, 'd')}
                    </button>
                    {holiday && (
                      <div className="hidden group-hover:block absolute z-[60] bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-[150px] p-2 bg-slate-900 text-white text-[9px] rounded-lg shadow-lg pointer-events-none">
                        <div className="font-bold mb-1">{holiday.type === 'NATIONAL' ? 'Libur Nasional' : 'Cuti Bersama'}</div>
                        {holiday.name}
                      </div>
                    )}
                    {isBlocked && (
                      <div className="hidden group-hover:block absolute z-[60] bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-[170px] p-2 bg-orange-800 text-white text-[9px] rounded-lg shadow-lg pointer-events-none">
                        <div className="font-bold mb-1">⚠️ Sedang Diajukan</div>
                        Tanggal ini sudah ada pengajuan yang sedang diproses.
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2">
              <div className="flex items-center gap-2 text-[9px] text-slate-500">
                <div className="w-2 h-2 rounded bg-red-600"></div>
                <span>Libur Nasional</span>
              </div>
              <div className="flex items-center gap-2 text-[9px] text-slate-500">
                <div className="w-2 h-2 rounded bg-amber-100"></div>
                <span>Cuti Bersama</span>
              </div>
              <div className="flex items-center gap-2 text-[9px] text-slate-500">
                <div className="w-2 h-2 rounded bg-red-50"></div>
                <span>Sabtu/Minggu</span>
              </div>
              <div className="flex items-center gap-2 text-[9px] text-slate-500">
                <div className="w-2 h-2 rounded bg-orange-400"></div>
                <span>Sudah Diajukan</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DatePicker;
