
import React, { useState } from 'react';
import { Search, Plus, Edit2, Trash2, Layers } from 'lucide-react';
import { SubBagian } from '../types';
import { Card, CardHeader, CardContent, Button, Input, Badge, Modal, Label, Select } from './ui/ShadcnComponents';

interface Props {
  subBagian: SubBagian[];
  onAdd: (data: Omit<SubBagian, 'id'>) => void;
  onUpdate: (id: string, data: Partial<SubBagian>) => void;
  onDelete: (id: string) => void;
}

const SubBagianManagement: React.FC<Props> = ({ subBagian, onAdd, onUpdate, onDelete }) => {
  const [search, setSearch] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SubBagian | null>(null);
  const [form, setForm] = useState({ name: '', isActive: true, order: 0 });

  const filtered = subBagian.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase())
  ).sort((a, b) => a.order - b.order);

  const handleSave = () => {
    if (editingItem) {
      onUpdate(editingItem.id, form);
      setEditingItem(null);
    } else {
      onAdd(form);
      setIsAddModalOpen(false);
    }
  };

  const openAdd = () => {
    setForm({ name: '', isActive: true, order: subBagian.length });
    setIsAddModalOpen(true);
  };

  const openEdit = (s: SubBagian) => {
    setForm({ name: s.name, isActive: s.isActive, order: s.order });
    setEditingItem(s);
  };

  return (
    <div className="space-y-10">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-2">
        <div className="space-y-2">
          <Badge variant="gold">STRUKTUR ORGANISASI</Badge>
          <div className="flex items-center gap-4 mt-2">
             <div className="h-10 w-1.5 bg-secondary rounded-full"></div>
             <h1 className="text-3xl font-display font-black text-primary tracking-tight uppercase">Manajemen Unit Kerja</h1>
          </div>
          <p className="text-slate-500 font-medium max-w-md text-sm leading-relaxed pl-[1.75rem]">Kelola sub bagian dan unit kerja untuk mapping kewenangan persetujuan digital.</p>
        </div>
        <Button onClick={openAdd} variant="primary" className="px-10 py-7 uppercase tracking-[0.2em] text-[10px] font-black shadow-lg shadow-primary/20">
          <Plus className="mr-2 h-4 w-4" /> Tambah Unit
        </Button>
      </header>

      <Card className="border-none shadow-md bg-white overflow-hidden rounded-app">
        <header className="p-6 bg-slate-50/50 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center text-white shadow-md shadow-primary/10">
                <Layers size={18} />
             </div>
             <h2 className="text-sm font-bold text-primary uppercase tracking-tight">Daftar Sub Bagian ({subBagian.length})</h2>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white" />
            <Input 
              placeholder="Cari Unit Kerja..." 
              className="pl-10 h-10 border-primary-dark bg-primary text-white placeholder:text-white/70" 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
            />
          </div>
        </header>

        <div className="w-full overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-[10px] text-slate-400 uppercase tracking-widest bg-slate-50/50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 font-bold">Nama Unit Kerja</th>
                <th className="px-6 py-4 font-bold">Status</th>
                <th className="px-6 py-4 font-bold">Urutan</th>
                <th className="px-6 py-4 font-bold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-400 italic">Data unit kerja tidak ditemukan.</td>
                </tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/30 transition-colors">
                    <td className="px-6 py-4 font-bold text-primary uppercase tracking-tight">{s.name}</td>
                    <td className="px-6 py-4">
                      {s.isActive ? (
                        <Badge variant="success">Aktif</Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-slate-100 text-slate-400 border-slate-200">Non-Aktif</Badge>
                      )}
                    </td>
                    <td className="px-6 py-4 text-slate-500 font-mono text-xs">{s.order}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => openEdit(s)}
                          className="text-slate-400 hover:text-primary transition-colors"
                        >
                          <Edit2 size={16} />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => onDelete(s.id)}
                          className="text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal isOpen={isAddModalOpen || !!editingItem} onClose={() => { setIsAddModalOpen(false); setEditingItem(null); }} title={editingItem ? "Sunting Unit Kerja" : "Tambah Unit Kerja"}>
        <div className="space-y-6">
          <div className="space-y-2">
            <Label>Nama Sub Bagian</Label>
            <Input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Contoh: Keuangan, Umum & Logistik" />
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>Urutan</Label>
              <Input type="number" value={form.order} onChange={e => setForm({...form, order: Number(e.target.value)})} />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={form.isActive ? 'true' : 'false'} onChange={e => setForm({...form, isActive: e.target.value === 'true'})}>
                <option value="true">Aktif</option>
                <option value="false">Non-Aktif</option>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
             <Button variant="outline" onClick={() => { setIsAddModalOpen(false); setEditingItem(null); }}>Batal</Button>
             <Button onClick={handleSave}>Simpan Perubahan</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default SubBagianManagement;
