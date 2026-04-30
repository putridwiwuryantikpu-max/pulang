import React, { useState, useRef } from 'react';
import { Button } from './ui/ShadcnComponents';
import { UploadCloud, Loader2 } from 'lucide-react';

interface Props {
  value: string | null;
  onChange: (val: string | null) => void;
  error?: boolean;
}

/**
 * Menghapus background foto tanda tangan menggunakan Canvas API.
 *
 * Algoritma:
 * 1. Gambar foto ke canvas tersembunyi
 * 2. Ambil warna background dari sudut-sudut gambar (flood-fill area) — diasumsikan
 *    latar belakang adalah warna dominan di pinggir gambar
 * 3. Untuk setiap piksel: hitung "jarak warna" dari warna background
 * 4. Piksel yang dekat dengan background → jadikan transparan
 * 5. Piksel yang jauh (tinta gelap) → pertahankan penuh
 * 6. Terapkan edge feathering untuk transisi yang halus
 */
const removeBackground = (dataUrl: string): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      const w = canvas.width;
      const h = canvas.height;

      // --- 1. Sampel warna background dari sudut-sudut gambar ---
      const samplePoints = [
        [0, 0], [1, 0], [0, 1],
        [w - 1, 0], [w - 2, 0], [w - 1, 1],
        [0, h - 1], [1, h - 1], [0, h - 2],
        [w - 1, h - 1], [w - 2, h - 1], [w - 1, h - 2],
        [Math.floor(w / 2), 0], [0, Math.floor(h / 2)],
      ];

      let sumR = 0, sumG = 0, sumB = 0;
      samplePoints.forEach(([x, y]) => {
        const idx = (y * w + x) * 4;
        sumR += data[idx];
        sumG += data[idx + 1];
        sumB += data[idx + 2];
      });
      const n = samplePoints.length;
      const bgR = sumR / n;
      const bgG = sumG / n;
      const bgB = sumB / n;

      // --- 2. Hitung luminance background untuk menentukan mode ---
      const bgLuminance = (bgR * 0.299 + bgG * 0.587 + bgB * 0.114);

      // --- 3. Proses setiap piksel ---
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        // Luminance piksel saat ini
        const pixelLuminance = r * 0.299 + g * 0.587 + b * 0.114;

        let alpha: number;

        if (bgLuminance > 180) {
          // === Background terang (putih/abu muda) ===
          // Strategi: piksel terang → transparan, piksel gelap → opaque
          // Jarak Euclidean dari warna background
          const dist = Math.sqrt(
            Math.pow(r - bgR, 2) +
            Math.pow(g - bgG, 2) +
            Math.pow(b - bgB, 2)
          );

          // Threshold: piksel yang "mirip background" dihapus
          const threshold = 80;   // toleransi warna (0–441)
          const feather    = 60;  // zona transisi halus

          if (dist < threshold) {
            alpha = 0; // hapus sepenuhnya
          } else if (dist < threshold + feather) {
            alpha = ((dist - threshold) / feather) * 255; // transisi halus
          } else {
            alpha = 255; // pertahankan sepenuhnya
          }

          // Bonus: piksel yang sangat terang (>240) → transparankan meskipun jauh
          const veryBright = Math.min(r, g, b);
          if (veryBright > 230) {
            alpha = Math.min(alpha, ((255 - veryBright) / 25) * 255);
          }

        } else {
          // === Background gelap ===
          // Piksel yang sangat mirip background → transparan
          const dist = Math.sqrt(
            Math.pow(r - bgR, 2) +
            Math.pow(g - bgG, 2) +
            Math.pow(b - bgB, 2)
          );
          const threshold = 60;
          const feather    = 40;
          if (dist < threshold) {
            alpha = 0;
          } else if (dist < threshold + feather) {
            alpha = ((dist - threshold) / feather) * 255;
          } else {
            alpha = 255;
          }
        }

        data[i + 3] = Math.round(Math.max(0, Math.min(255, alpha)));
      }

      ctx.putImageData(imageData, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    img.src = dataUrl;
  });
};

const SignatureInput: React.FC<Props> = ({ value, onChange, error }) => {
  const [activeSigTab, setActiveSigTab] = useState<'draw' | 'upload'>('draw');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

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

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert('Ukuran file maksimal 5MB');
      return;
    }
    if (!['image/png', 'image/jpeg', 'image/jpg'].includes(file.type)) {
      alert('Format yang didukung hanya PNG atau JPG');
      return;
    }

    setIsProcessing(true);
    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const originalDataUrl = event.target?.result as string;
        try {
          const processedDataUrl = await removeBackground(originalDataUrl);
          onChange(processedDataUrl);
        } catch {
          // Fallback: gunakan gambar asli jika proses gagal
          onChange(originalDataUrl);
        } finally {
          setIsProcessing(false);
        }
      };
      reader.readAsDataURL(file);
    } catch {
      setIsProcessing(false);
    }

    // Reset input agar file yang sama bisa diunggah ulang
    e.target.value = '';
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
           {value && !isDrawing ? (
             <div className={`w-full relative rounded-lg border overflow-hidden flex flex-col justify-center items-center h-[140px] ${error ? 'border-red-300 bg-red-50' : 'border-emerald-200 bg-emerald-50/40'}`}>
               <img src={value} alt="Tanda Tangan Tersimpan" className="max-h-[120px] w-auto object-contain p-2" />
               <span className="absolute top-2 left-2 text-[9px] font-bold uppercase tracking-widest text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">Tersimpan</span>
             </div>
           ) : (
             <div className={`w-full relative rounded-lg border overflow-hidden flex flex-col justify-center items-center h-[140px] ${error ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-[#F9FAFB]'}`}>
               {!isDrawing && <div className="absolute inset-0 pointer-events-none flex items-center justify-center text-slate-300 text-xs font-medium">Goreskan Tanda Tangan Anda di Sini</div>}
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
           )}
           <div className="flex justify-end gap-2">
             {value && !isDrawing ? (
               <Button type="button" variant="outline" size="sm" onClick={clearCanvas} className="text-[10px] h-7 px-3 text-red-600 border-red-200 hover:bg-red-50">Hapus &amp; Gambar Ulang</Button>
             ) : (
               <Button type="button" variant="outline" size="sm" onClick={clearCanvas} className="text-[10px] h-7 px-3">Bersihkan Canvas</Button>
             )}
           </div>
         </div>
       )}

       {/* Tab 2: Upload dengan auto background removal */}
       {activeSigTab === 'upload' && (
         <div className="space-y-2">
           <div className={`w-full h-[140px] rounded-lg border border-dashed flex flex-col items-center justify-center p-4 relative ${error ? 'border-red-400 bg-red-50' : 'border-slate-300 bg-[#F9FAFB]'}`}>
             {isProcessing ? (
               <div className="flex flex-col items-center gap-2 text-slate-500 pointer-events-none">
                 <Loader2 size={28} className="animate-spin text-primary" />
                 <p className="text-xs font-semibold">Menghapus background...</p>
               </div>
             ) : value ? (
               /* Preview dengan background kotak-kotak (checker) untuk membuktikan transparansi */
               <div className="relative max-h-[120px] w-auto">
                 <img
                   src={value}
                   alt="Preview"
                   className="max-h-[120px] w-auto object-contain p-1"
                   style={{ background: 'repeating-conic-gradient(#e2e8f0 0% 25%, white 0% 50%) 0 0 / 12px 12px' }}
                 />
               </div>
             ) : (
               <div className="text-center text-slate-400 space-y-2 pointer-events-none">
                 <UploadCloud size={32} className={`mx-auto ${error ? 'text-red-300' : 'text-slate-300'}`} />
                 <p className={`text-xs font-medium ${error ? 'text-red-500' : 'text-slate-500'}`}>Seret &amp; Lepas foto tanda tangan, atau Klik untuk Memilih</p>
                 <p className="text-[10px] text-slate-400">Background akan dihapus otomatis • PNG / JPG, Maks: 5MB</p>
               </div>
             )}
             <input
               type="file"
               accept="image/png, image/jpeg, image/jpg"
               className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
               onChange={handleFileUpload}
             />
           </div>
           {value && !isProcessing && (
             <div className="flex items-center justify-between">
               <p className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                 <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
                 Background berhasil dihapus
               </p>
               <Button
                 type="button"
                 variant="outline"
                 size="sm"
                 onClick={() => onChange(null)}
                 className="text-[10px] h-7 px-3 text-red-600 border-red-200 hover:bg-red-50"
               >
                 Ganti Foto
               </Button>
             </div>
           )}
         </div>
       )}
    </div>
  );
};

export default SignatureInput;
