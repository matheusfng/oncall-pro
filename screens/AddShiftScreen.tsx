import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useStore } from '../store';
import { Shift } from '../types';
import { format } from 'date-fns';

export const AddShiftScreen: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { institutions, addShift } = useStore();
    
    // Read initial date from location state or default to today
    const initialDate = (location.state as { date?: string })?.date || format(new Date(), 'yyyy-MM-dd');
    const initialInstId = (location.state as { institutionId?: string })?.institutionId || (institutions[0]?.id || null);

    const [selectedInstId, setSelectedInstId] = useState<string | null>(initialInstId);
    const [date, setDate] = useState(initialDate);
    const [startTime, setStartTime] = useState('07:00');
    const [duration, setDuration] = useState<number>(12);
    const [shiftLocation, setShiftLocation] = useState('Pronto Socorro');
    const [status, setStatus] = useState<'confirmed' | 'pending'>('confirmed');
    const [notes, setNotes] = useState('');

    const selectedInst = institutions.find(i => i.id === selectedInstId);

    // Dynamic earnings based on base rate and chosen duration
    const grossRate = selectedInst 
        ? Math.round((selectedInst.defaultRate / selectedInst.defaultDuration) * duration) 
        : 0;
    const netRate = selectedInst 
        ? Math.round(grossRate * (1 - selectedInst.taxRate)) 
        : 0;

    const handleSave = () => {
        if (!selectedInst) return;

        // Calculate end time preserving minutes
        const [startH, startM] = startTime.split(':').map(Number);
        const totalMinutes = ((startH || 0) * 60) + (startM || 0) + (duration * 60);
        const endH = Math.floor(totalMinutes / 60) % 24;
        const endM = totalMinutes % 60;
        const endTimeString = `${endH.toString().padStart(2, '0')}:${endM.toString().padStart(2, '0')}`;

        const newShift: Shift = {
            id: Math.random().toString(36).substring(2, 9),
            institutionId: selectedInst.id,
            title: selectedInst.name,
            location: shiftLocation || 'Setor Geral',
            date: date,
            startTime: startTime,
            endTime: endTimeString,
            durationHours: duration,
            valueGross: grossRate,
            valueNet: netRate,
            status: status,
            notes: notes
        };

        addShift(newShift);
        navigate(-1);
    };

    return (
        <main className="flex-1 flex flex-col h-full bg-slate-50 dark:bg-[#101622] min-h-screen overflow-y-auto no-scrollbar pb-8 relative text-slate-900 dark:text-white">
            <header className="flex items-center justify-between px-6 py-4 sticky top-0 bg-white/90 dark:bg-[#101622]/90 backdrop-blur-md z-20 border-b border-slate-100 dark:border-slate-800">
                <button 
                    onClick={() => navigate(-1)} 
                    className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 font-semibold text-sm py-1 px-2 rounded-lg"
                >
                    Cancelar
                </button>
                <h1 className="text-base font-bold">Novo Plantão</h1>
                <button 
                    onClick={handleSave}
                    disabled={!selectedInst}
                    className="bg-primary hover:bg-primary-dark text-white font-bold text-sm px-4 py-2 rounded-xl disabled:opacity-40 transition-all shadow-sm"
                >
                    Salvar
                </button>
            </header>

            <div className="px-6 space-y-6 pt-4 max-w-md mx-auto w-full">
                {/* Institution Selection */}
                <section>
                    <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3 block">
                        Selecione a Hospital / Instituição
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                        {institutions.map(inst => (
                            <button 
                                key={inst.id}
                                type="button"
                                onClick={() => setSelectedInstId(inst.id)}
                                className={`flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all duration-200 ${
                                    selectedInstId === inst.id 
                                        ? "border-primary bg-primary/10 ring-2 ring-primary/40 shadow-sm" 
                                        : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-[#1a2233]"
                                }`}
                            >
                                <span className="text-3xl">{inst.emoji}</span>
                                <span className="text-sm font-semibold truncate w-full text-center">{inst.shortName}</span>
                            </button>
                        ))}
                    </div>
                </section>

                {/* Details Form */}
                <section className="space-y-4">
                     <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                        Detalhes do Plantão
                     </label>
                     
                     <div className="bg-white dark:bg-[#1a2233] rounded-2xl p-4 space-y-4 border border-slate-200 dark:border-slate-800 shadow-sm">
                        {/* Date */}
                        <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800/80 pb-3">
                            <label className="font-medium text-sm text-slate-600 dark:text-slate-300">Data</label>
                            <input 
                                type="date" 
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                className="bg-slate-100 dark:bg-slate-800/60 px-3 py-1.5 rounded-xl font-semibold text-sm outline-none focus:ring-2 focus:ring-primary/20"
                            />
                        </div>

                        {/* Start Time */}
                        <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800/80 pb-3">
                            <label className="font-medium text-sm text-slate-600 dark:text-slate-300">Início</label>
                            <input 
                                type="time" 
                                value={startTime}
                                onChange={(e) => setStartTime(e.target.value)}
                                className="bg-slate-100 dark:bg-slate-800/60 px-3 py-1.5 rounded-xl font-semibold text-sm outline-none focus:ring-2 focus:ring-primary/20"
                            />
                        </div>

                        {/* Duration Buttons */}
                        <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800/80 pb-3">
                            <label className="font-medium text-sm text-slate-600 dark:text-slate-300">Duração</label>
                            <div className="flex gap-1.5">
                                {[4, 6, 12, 24].map(h => (
                                    <button 
                                        key={h}
                                        type="button"
                                        onClick={() => setDuration(h)}
                                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                                            duration === h 
                                                ? "bg-primary text-white shadow-md shadow-primary/20" 
                                                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                                        }`}
                                    >
                                        {h}h
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Ward / Sector */}
                        <div className="flex flex-col gap-1.5 border-b border-slate-100 dark:border-slate-800/80 pb-3">
                            <label className="font-medium text-sm text-slate-600 dark:text-slate-300">Ala / Setor</label>
                            <input 
                                type="text" 
                                value={shiftLocation}
                                onChange={(e) => setShiftLocation(e.target.value)}
                                placeholder="Ex: UTI Adulto, Pronto Socorro"
                                className="w-full bg-slate-100 dark:bg-slate-800/60 px-3 py-2 rounded-xl font-medium text-sm outline-none focus:ring-2 focus:ring-primary/20"
                            />
                        </div>

                        {/* Status Selection */}
                        <div className="flex justify-between items-center">
                            <label className="font-medium text-sm text-slate-600 dark:text-slate-300">Status</label>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => setStatus('confirmed')}
                                    className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                                        status === 'confirmed'
                                            ? 'bg-emerald-500 text-white'
                                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                                    }`}
                                >
                                    Confirmado
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setStatus('pending')}
                                    className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                                        status === 'pending'
                                            ? 'bg-amber-500 text-white'
                                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                                    }`}
                                >
                                    Pendente
                                </button>
                            </div>
                        </div>
                     </div>
                </section>

                {/* Financial Summary Card */}
                {selectedInst && (
                    <section className="bg-emerald-500/10 rounded-2xl p-4 border border-emerald-500/20 space-y-2">
                         <div className="flex justify-between items-center">
                            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Valor Bruto Calculado ({duration}h)</span>
                            <span className="text-base font-bold text-slate-900 dark:text-white">R$ {grossRate}</span>
                         </div>
                         <div className="flex justify-between items-center pt-1 border-t border-emerald-500/10">
                            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Estimativa Líquida</span>
                            <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">R$ {netRate}</span>
                         </div>
                    </section>
                )}
            </div>
        </main>
    );
};
