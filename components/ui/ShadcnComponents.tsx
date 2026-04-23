
import React from 'react';

// Card with standardized rounding and subtle shadow
export const Card = ({ children, className = "", ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={`bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden ${className}`} {...props}>
    {children}
  </div>
);

export const CardHeader = ({ title, description, className = "", children, action, ...props }: React.HTMLAttributes<HTMLDivElement> & { title?: string, description?: string, action?: React.ReactNode }) => (
  <div className={`px-6 py-5 flex items-start justify-between border-b border-slate-100 bg-white ${className}`} {...props}>
    <div className="flex flex-col space-y-1">
      {title && <h3 className="text-lg font-semibold leading-tight tracking-tight text-slate-900">{title}</h3>}
      {description && <p className="text-sm text-slate-500 font-medium leading-relaxed">{description}</p>}
      {children}
    </div>
    {action && <div className="flex-shrink-0 ml-4">{action}</div>}
  </div>
);

export const CardContent = ({ children, className = "", ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={`p-6 ${className}`} {...props}>{children}</div>
);

// Consistent Button using theme variables (Blue/Gold)
export const Button = ({ 
  children, 
  variant = 'default', 
  size = 'default',
  className = "", 
  ...props 
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { 
  variant?: 'default' | 'primary' | 'outline' | 'ghost' | 'destructive' | 'secondary' | 'gold',
  size?: 'default' | 'sm' | 'lg' | 'icon'
}) => {
  const variants = {
    default: "bg-primary text-white hover:bg-primary-dark shadow-sm border-none",
    primary: "bg-primary text-white hover:bg-primary-dark shadow-sm border-none",
    secondary: "bg-slate-100 text-slate-700 hover:bg-slate-200 border-none",
    gold: "bg-secondary text-white hover:opacity-90 shadow-sm border-none",
    outline: "border border-slate-200 bg-white hover:bg-slate-50 text-slate-700",
    ghost: "hover:bg-slate-100 text-slate-600 font-medium",
    destructive: "bg-red-600 text-white hover:bg-red-700 shadow-sm border-none"
  };

  const sizes = {
    default: "h-10 px-4 py-2",
    sm: "h-8 rounded-md px-3 text-xs font-semibold uppercase tracking-wider",
    lg: "h-12 rounded-lg px-8 text-base font-semibold",
    icon: "h-9 w-9 p-2"
  };
  
  return (
    <button 
      className={`inline-flex items-center justify-center rounded-md text-sm font-medium transition-all focus-visible:outline-none focus:ring-2 focus:ring-slate-400 disabled:pointer-events-none disabled:opacity-50 cursor-pointer active:scale-[0.98] ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export const Input = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input 
    {...props}
    className={`flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm transition-all placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary/50 disabled:cursor-not-allowed disabled:opacity-50 font-medium ${props.className}`}
  />
);

export const Label = ({ children, className = "", ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) => (
  <label className={`text-[11px] font-bold text-slate-500 mb-2 block ml-0.5 tracking-wide uppercase ${className}`} {...props}>
    {children}
  </label>
);

export const Textarea = (props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <textarea
    {...props}
    className={`flex min-h-[100px] w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm transition-all placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary/50 disabled:cursor-not-allowed disabled:opacity-50 font-medium leading-relaxed ${props.className}`}
  />
);

export const Select = (props: React.SelectHTMLAttributes<HTMLSelectElement>) => (
  <select
    {...props}
    className={`flex h-10 w-full items-center justify-between rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary/50 disabled:cursor-not-allowed disabled:opacity-50 appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%2364748b%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22/%3E%3C/svg%3E')] bg-[length:1rem_1rem] bg-[right_0.75rem_center] bg-no-repeat cursor-pointer ${props.className}`}
  >
    {props.children}
  </select>
);

export const Badge = ({ children, variant = 'default', className = "", ...props }: React.HTMLAttributes<HTMLSpanElement> & { variant?: 'default' | 'success' | 'warning' | 'destructive' | 'outline' | 'primary' | 'secondary' | 'gold' }) => {
  const variants = {
    default: "bg-slate-100 text-slate-800 border-transparent",
    secondary: "bg-slate-100 text-slate-800 border-transparent",
    primary: "bg-primary text-white border-transparent shadow-sm",
    gold: "bg-secondary text-white border-transparent shadow-sm",
    success: "bg-emerald-50 text-emerald-700 border-emerald-100",
    warning: "bg-amber-50 text-amber-700 border-amber-100",
    destructive: "bg-red-50 text-red-700 border-red-100",
    outline: "text-slate-600 border-slate-200 bg-white"
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${variants[variant]} ${className}`} {...props}>
      {children}
    </span>
  );
};

export const Table = ({ children, className = "", ...props }: React.HTMLAttributes<HTMLTableElement>) => (
  <div className="relative w-full overflow-auto">
    <table className={`w-full caption-bottom text-sm ${className}`} {...props}>
      {children}
    </table>
  </div>
);

export const TableHeader = ({ children, className = "", ...props }: React.HTMLAttributes<HTMLTableSectionElement>) => (
  <thead className={`bg-slate-50/50 border-b border-slate-200 ${className}`} {...props}>
    {children}
  </thead>
);

export const TableBody = ({ children, className = "", ...props }: React.HTMLAttributes<HTMLTableSectionElement>) => (
  <tbody className={`[&_tr:last-child]:border-0 ${className}`} {...props}>
    {children}
  </tbody>
);

export const TableRow = ({ children, className = "", ...props }: React.HTMLAttributes<HTMLTableRowElement>) => (
  <tr className={`border-b border-slate-100 transition-colors hover:bg-slate-50/50 ${className}`} {...props}>
    {children}
  </tr>
);

export const TableHead = ({ children, className = "", ...props }: React.ThHTMLAttributes<HTMLTableCellElement>) => (
  <th 
    className={`h-10 px-4 text-left align-middle font-semibold text-slate-500 text-xs uppercase tracking-wider ${className}`}
    {...props}
  >
    {children}
  </th>
);

export const TableCell = ({ children, className = "", ...props }: React.TdHTMLAttributes<HTMLTableCellElement>) => (
  <td 
    className={`p-4 align-middle text-slate-600 ${className}`}
    {...props}
  >
    {children}
  </td>
);

export const Modal = ({ isOpen, onClose, title, children, footer }: { isOpen: boolean, onClose: () => void, title: string, children?: React.ReactNode, footer?: React.ReactNode }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-[2px] animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-200 flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
          <h3 className="text-base font-semibold text-slate-900 leading-none">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-all p-1.5 hover:bg-slate-100 rounded-md shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
        </div>
        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
          {children}
        </div>
        {footer && (
          <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
