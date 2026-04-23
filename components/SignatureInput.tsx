import React, { useState, useRef } from 'react';
import { Button } from './ui/ShadcnComponents';
import { UploadCloud } from 'lucide-react';

interface Props {
  value: string | null;
  onChange: (val: string | null) => void;
  error?: boolean;
}

const SignatureInput: React.FC<Props> = ({ value, onChange, error }) => {
  const [activeSigTab, setActiveSigTab] = useState<'draw' | 'upload'>('draw');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    ctx.beginPath();
    ctx.moveTo((clientX - rect.left) * scaleX, (clientY - rect.top) * scaleY);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
      e.preventDefault();
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#000';
    ctx.lineTo((clientX - rect.left) * scaleX, (clientY - rect.top) * scaleY);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    if (canvasRef.current) {
      onChange(canvasRef.current.toDataURL('image/png'));
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    onChange(null);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert("Ukuran file maksimal 2MB");
      return;
    }
    if (!['image/png', 'image/jpeg', 'image/jpg'].includes(file.type)) {
      alert("Format yang didukung hanya PNG atau JPG");
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      onChange(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className={`space-y-3 rounded-xl border p-3 transition-colors ${error ? 'border-red-500 bg-red-50/30' : 'border-slate-200 bg-white'}`}>
       {/* Controls tab */}
       <div className="flex bg-slate-100 rounded-lg p-1 w-full relative">
         <button 
          type="button"
          onClick={() => setActiveSigTab('draw')}
          className={`flex-1 py-1.5 text-[11px] font-bold rounded-md transition-all ${activeSigTab === 'draw' ? 'bg-white shadow-sm text-primary' : 'text-slate-500 hover:text-slate-700'}`}
         >
           Gambar Langsung
         </button>
         <button 
          type="button"
          onClick={() => setActiveSigTab('upload')}
          className={`flex-1 py-1.5 text-[11px] font-bold rounded-md transition-all ${activeSigTab === 'upload' ? 'bg-white shadow-sm text-primary' : 'text-slate-500 hover:text-slate-700'}`}
         >
           Unggah Foto
         </button>
       </div>

       {/* Tab 1: Draw */}
       {activeSigTab === 'draw' && (
         <div className="space-y-2">
           <div className={`w-full relative rounded-lg border overflow-hidden flex flex-col justify-center items-center h-[140px] ${error ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-[#F9FAFB]'}`}>
              {(!value || isDrawing) && <div className="absolute inset-0 pointer-events-none flex items-center justify-center text-slate-300 text-xs font-medium">Goreskan Tanda Tangan Anda di Sini</div>}
              <canvas
                ref={canvasRef}
                width={400}
                height={140}
                className="w-full h-full cursor-crosshair relative z-10"
                style={{ touchAction: 'none' }}
                onPointerDown={startDrawing}
                onPointerMove={draw}
                onPointerUp={stopDrawing}
                onPointerLeave={stopDrawing}
              />
           </div>
           <div className="flex justify-end">
             <Button type="button" variant="outline" size="sm" onClick={clearCanvas} className="text-[10px] h-7 px-3">Bersihkan Canvas</Button>
           </div>
         </div>
       )}

       {/* Tab 2: Upload */}
       {activeSigTab === 'upload' && (
         <div className={`w-full h-[140px] rounded-lg border border-dashed flex flex-col items-center justify-center p-4 relative ${error ? 'border-red-400 bg-red-50' : 'border-slate-300 bg-[#F9FAFB]'}`}>
           {value && value.length > 200 ? (
             <img src={value} alt="Preview" className="max-h-[120px] w-auto object-contain p-2" />
           ) : value ? (
             <div className="text-center text-xs text-slate-500">Terdapat URL Tanda Tangan Lama. Unggah baru untuk menimpa.</div>
           ) : (
             <div className="text-center text-slate-400 space-y-2 pointer-events-none">
               <UploadCloud size={32} className={`mx-auto ${error ? 'text-red-300' : 'text-slate-300'}`} />
               <p className={`text-xs font-medium ${error ? 'text-red-500' : 'text-slate-500'}`}>Seret & Lepas foto tanda tangan di sini, atau Klik untuk Memilih File</p>
               <p className="text-[10px] text-slate-400">Format: PNG transparan atau JPG, Maks: 2MB</p>
             </div>
           )}
           <input 
             type="file" 
             accept="image/png, image/jpeg, image/jpg" 
             className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
             onChange={handleFileUpload} 
           />
         </div>
       )}
    </div>
  );
};

export default SignatureInput;
