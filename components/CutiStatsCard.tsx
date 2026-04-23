
import React from 'react';
import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from './ui/ShadcnComponents';

interface CutiStatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  colorClass?: string;
  iconColorClass?: string;
}

const CutiStatsCard: React.FC<CutiStatsCardProps> = ({ 
  title, 
  value, 
  icon: Icon, 
  description,
  colorClass = "bg-white",
  iconColorClass = "text-slate-400"
}) => {
  return (
    <Card className={`${colorClass} rounded-lg`}>
      <CardContent className="p-5">
        <div className="flex items-center gap-4">
          <div className={`w-11 h-11 rounded-lg flex items-center justify-center ${iconColorClass} bg-slate-50/50 border border-slate-100 shadow-sm`}>
            <Icon size={20} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{title}</p>
            <h3 className="text-2xl font-display font-bold text-primary tracking-tight leading-none">{value}</h3>
            {description && (
              <p className="text-[10px] text-secondary mt-1 font-bold uppercase tracking-wider">{description}</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default CutiStatsCard;
