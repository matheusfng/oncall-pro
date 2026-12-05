import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { Institution } from '../types';

const COLOR_OPTIONS = [
    { label: 'Azul', value: '#3b82f6' },
    { label: 'Verde', value: '#10b981' },
    { label: 'Âmbar', value: '#f59e0b' },
    { label: 'Roxo', value: '#8b5cf6' },
    { label: 'Rosa', value: '#ec4899' },
    { label: 'Ciano', value: '#06b6d4' },
    { label: 'Índigo', value: '#6366f1' },
    { label: 'Vermelho', value: '#ef4444' },
];

const EMOJI_OPTIONS = ['🏥', '🩺', '🚑', '🏢', '🔬', '🚨', '🩹', '💉'];

export const HospitalsScreen: React.FC = () => {
    const navigate = useNavigate();
    const { institutions, shifts, addInstitution, updateInstitution, removeInstitution } = useStore();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingInst, setEditingInst] = useState<Institution | null>(null);
    const [instToDelete, setInstToDelete] = useState<string | null>(null);

    // Form states
    const [name, setName] = useState('');
    const [shortName, setShortName] = useState('');
    const [emoji, setEmoji] = useState('🏥');
    const [color, setColor] = useState('#3b82f6');
    const [defaultDuration, setDefaultDuration] = useState<number>(12);
    const [defaultRate, setDefaultRate] = useState<number>(1400);
    const [taxPercent, setTaxPercent] = useState<number>(15);

    const openCreateModal = () => {
        setEditingInst(null);
        setName('');
        setShortName('');
        setEmoji('🏥');
        setColor('#3b82f6');
        setDefaultDuration(12);
        setDefaultRate(1400);
        setTaxPercent(15);
        setIsModalOpen(true);
    };

    const openEditModal = (inst: Institution) => {
        setEditingInst(inst);
        setName(inst.name);
        setShortName(inst.shortName);
        setEmoji(inst.emoji);
        setColor(inst.color);
        setDefaultDuration(inst.defaultDuration);
        setDefaultRate(inst.defaultRate);
        setTaxPercent(Math.round(inst.taxRate * 100));
        setIsModalOpen(true);
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;

        const taxRate = (taxPercent || 0) / 100;
        const formattedShortName = shortName.trim() || name.split(' ')[0] || 'Hosp';

        if (editingInst) {
            updateInstitution(editingInst.id, {
                name: name.trim(),
                shortName: formattedShortName,
                emoji,
                color,
                defaultDuration,
                defaultRate,
                taxRate
            });
        } else {
            const newInst: Institution = {
                id: Math.random().toString(36).substring(2, 9),
                name: name.trim(),
                shortName: formattedShortName,
                emoji,
                color,
                defaultDuration,
                defaultRate,
                taxRate
            };
            addInstitution(newInst);
        }

        setIsModalOpen(false);
    };

    const handleDeleteConfirm = () => {
        if (instToDelete) {
            removeInstitution(instToDelete);
            setInstToDelete(null);
        }
    };

    return (
        <main className="flex-1 flex flex-col gap-6 px-5 pt-4 pb-28 text-slate-900 dark:text-white overflow-y-auto no-scrollbar relative">
            
            {/* Delete Confirmation Modal */}
            {instToDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
                    <div className="w-full max-w-xs bg-white dark:bg-[#1a2233] rounded-3xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 text-center space-y-4">
                        <div className="w-12 h-12 bg-red-100 dark:bg-red-950/50 text-red-500 rounded-full flex items-center justify-center mx-auto">
                            <span className="material-symbols-outlined text-2xl">delete_forever</span>
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-900 dark:text-white text-base">Excluir Hospital?</h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                Os plantões vinculados a este hospital também serão removidos.
                            </p>
                        </div>
                        <div className="grid grid-cols-2 gap-2 pt-2">
                            <button
                                onClick={() => setInstToDelete(null)}
                                className="py-2.5 px-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-xs rounded-xl hover:bg-slate-200 transition-colors"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleDeleteConfirm}
                                className="py-2.5 px-3 bg-red-600 text-white font-bold text-xs rounded-xl hover:bg-red-700 transition-colors shadow-sm"
                            >
                                Excluir
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* iOS Style Bottom Sheet Drawer for Hospital Create/Edit */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
                    <div className="w-full max-w-md bg-white dark:bg-[#1a2233] rounded-t-3xl p-6 shadow-2xl border-t border-slate-200 dark:border-slate-800 space-y-5 max-h-[85vh] overflow-y-auto no-scrollbar">
                        <div className="w-12 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto -mt-2 mb-2"></div>
                        <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
                            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                                {editingInst ? 'Editar Hospital' : 'Cadastrar Novo Hospital'}
                            </h3>
                            <button 
                                onClick={() => setIsModalOpen(false)}
                                className="p-1 rounded-full text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                                <span className="material-symbols-outlined">close</span>
                            </button>
                        </div>

                        <form onSubmit={handleSave} className="space-y-4">
                            {/* Emoji & Name */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Ícone & Nome Oficial</label>
                                <div className="flex gap-2">
                                    <div className="relative shrink-0">
                                        <select 
                                            value={emoji}
                                            onChange={(e) => setEmoji(e.target.value)}
                                            className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-900 text-2xl flex items-center justify-center border border-slate-200 dark:border-slate-800 text-center appearance-none cursor-pointer"
                                        >
                                            {EMOJI_OPTIONS.map(e => <option key={e} value={e}>{e}</option>)}
                                        </select>
                                    </div>
                                    <input 
                                        type="text"
                                        required
                                        placeholder="Ex: Hospital Santa Clara"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="flex-1 bg-slate-100 dark:bg-slate-900 px-3.5 py-3 rounded-2xl text-sm font-semibold text-slate-900 dark:text-white outline-none border border-transparent focus:border-primary"
                                    />
                                </div>
                            </div>

                            {/* Short Name / Sigla */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Nome Curto / Sigla</label>
                                <input 
                                    type="text"
                                    placeholder="Ex: Santa Clara"
                                    value={shortName}
                                    onChange={(e) => setShortName(e.target.value)}
                                    className="w-full bg-slate-100 dark:bg-slate-900 px-3.5 py-3 rounded-2xl text-sm font-semibold text-slate-900 dark:text-white outline-none border border-transparent focus:border-primary"
                                />
                            </div>

                            {/* Color Selection */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Cor do Hospital</label>
                                <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                                    {COLOR_OPTIONS.map(c => (
                                        <button
                                            type="button"
                                            key={c.value}
                                            onClick={() => setColor(c.value)}
                                            className={`w-9 h-9 rounded-xl shrink-0 flex items-center justify-center transition-all ${
                                                color === c.value ? 'ring-2 ring-offset-2 ring-primary scale-110' : 'opacity-80 hover:opacity-100'
                                            }`}
                                            style={{ backgroundColor: c.value }}
                                        >
                                            {color === c.value && <span className="material-symbols-outlined text-white text-sm font-bold">check</span>}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Shift Defaults */}
                            <div className="grid grid-cols-2 gap-3 pt-2">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Duração Padrão</label>
                                    <select 
                                        value={defaultDuration}
                                        onChange={(e) => setDefaultDuration(Number(e.target.value))}
                                        className="w-full bg-slate-100 dark:bg-slate-900 px-3 py-3 rounded-2xl text-xs font-bold text-slate-900 dark:text-white outline-none"
                                    >
                                        {[4, 6, 12, 24].map(h => (
                                            <option key={h} value={h}>{h} Horas</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Valor Bruto (R$)</label>
                                    <input 
                                        type="number"
                                        min="0"
                                        value={defaultRate}
                                        onChange={(e) => setDefaultRate(Number(e.target.value))}
                                        className="w-full bg-slate-100 dark:bg-slate-900 px-3 py-3 rounded-2xl text-xs font-extrabold text-slate-900 dark:text-white outline-none"
                                    />
                                </div>
                            </div>

                            {/* Tax Rate */}
                            <div className="space-y-1.5">
                                <div className="flex justify-between items-center">
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Imposto / Desconto (%)</label>
                                    <span className="text-xs font-extrabold text-primary">{taxPercent}%</span>
                                </div>
                                <input 
                                    type="range"
                                    min="0"
                                    max="35"
                                    value={taxPercent}
                                    onChange={(e) => setTaxPercent(Number(e.target.value))}
                                    className="w-full accent-primary cursor-pointer"
                                />
                                <p className="text-[10px] text-slate-400">
                                    Estimativa líquida por plantão de {defaultDuration}h: <strong className="text-emerald-500 font-bold">R$ {Math.round(defaultRate * (1 - taxPercent / 100))}</strong>
                                </p>
                            </div>

                            <button 
                                type="submit"
                                className="w-full py-3.5 bg-primary hover:bg-primary-dark text-white font-bold rounded-2xl text-sm shadow-lg shadow-primary/30 active:scale-98 transition-all mt-3"
                            >
                                {editingInst ? 'Salvar Alterações' : 'Cadastrar Hospital'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Header */}
            <header className="flex items-center justify-between pt-2">
                <div>
                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Instituições Médicas</p>
                     <h1 className="text-xl font-black tracking-tight">Hospitais Cadastrados</h1>
                </div>
                <button 
                    onClick={openCreateModal}
                    className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-primary text-white text-xs font-bold shadow-lg shadow-primary/30 hover:scale-105 active:scale-95 transition-all"
                >
                    <span className="material-symbols-outlined text-base font-bold">add</span>
                    <span>Novo Hospital</span>
                </button>
            </header>

            {/* Info Banner */}
            <div className="bg-primary/10 border border-primary/20 rounded-3xl p-4 flex items-center gap-3">
                 <div className="w-10 h-10 rounded-2xl bg-primary text-white flex items-center justify-center shrink-0">
                     <span className="material-symbols-outlined">domain</span>
                 </div>
                 <div className="text-xs leading-relaxed">
                     <p className="font-bold text-slate-900 dark:text-white">Gerenciador de Hospitais</p>
                     <p className="text-slate-500 dark:text-slate-400">Cadastre suas instituições para pré-preencher valores de plantão e descontos de impostos.</p>
                 </div>
            </div>

            {/* List of Hospitals */}
            <div className="space-y-3">
                {institutions.map(inst => {
                    const instShifts = shifts.filter(s => s.institutionId === inst.id);
                    const netEstimate = Math.round(inst.defaultRate * (1 - inst.taxRate));

                    return (
                        <div 
                            key={inst.id}
                            className="bg-white dark:bg-surface-dark rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden flex flex-col gap-4"
                        >
                            <div className="absolute top-0 left-0 w-2 h-full" style={{ backgroundColor: inst.color }}></div>

                            <div className="flex items-start justify-between gap-3 pl-2">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-3xl shadow-inner">
                                        {inst.emoji}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">{inst.name}</h3>
                                        </div>
                                        <span className="inline-block text-[11px] font-bold text-slate-400">
                                            Sigla: <span className="text-slate-700 dark:text-slate-200">{inst.shortName}</span>
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-1">
                                    <button 
                                        onClick={() => openEditModal(inst)}
                                        className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
                                        title="Editar Hospital"
                                    >
                                        <span className="material-symbols-outlined text-lg">edit</span>
                                    </button>
                                    <button 
                                        onClick={() => setInstToDelete(inst.id)}
                                        className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-red-500 transition-colors"
                                        title="Excluir Hospital"
                                    >
                                        <span className="material-symbols-outlined text-lg">delete</span>
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-2 bg-slate-50 dark:bg-slate-900/50 p-3 rounded-2xl border border-slate-100 dark:border-slate-800/80 text-center pl-2">
                                <div>
                                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Plantão ({inst.defaultDuration}h)</span>
                                    <span className="text-xs font-black text-slate-900 dark:text-white">R$ {inst.defaultRate}</span>
                                </div>
                                <div>
                                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Imposto</span>
                                    <span className="text-xs font-black text-slate-500">{Math.round(inst.taxRate * 100)}%</span>
                                </div>
                                <div>
                                    <span className="text-[10px] font-bold text-emerald-500 uppercase block">Líquido Est.</span>
                                    <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">R$ {netEstimate}</span>
                                </div>
                            </div>

                            <div className="flex justify-between items-center pl-2 text-xs font-semibold text-slate-500">
                                <span className="flex items-center gap-1">
                                    <span className="material-symbols-outlined text-sm text-primary">event_available</span>
                                    {instShifts.length} {instShifts.length === 1 ? 'plantão registrado' : 'plantões registrados'}
                                </span>
                                <button 
                                    onClick={() => navigate('/add-shift', { state: { institutionId: inst.id } })}
                                    className="text-primary font-bold hover:underline flex items-center gap-0.5"
                                >
                                    <span>Agendar Plantão</span>
                                    <span className="material-symbols-outlined text-sm">arrow_forward</span>
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </main>
    );
};

export default HospitalsScreen;
