import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { format, endOfMonth, eachDayOfInterval, isSameDay, addMonths, getDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Shift } from '../types';

export const CalendarScreen: React.FC = () => {
    const navigate = useNavigate();
    const { shifts, removeShift, institutions, addShift } = useStore();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [shiftToDelete, setShiftToDelete] = useState<string | null>(null);

    // Quick Schedule Modal state for direct calendar cell click
    const [isQuickBookOpen, setIsQuickBookOpen] = useState(false);
    const [quickInstId, setQuickInstId] = useState(institutions[0]?.id || '1');
    const [quickShiftType, setQuickShiftType] = useState<'day' | 'night' | '24h'>('day');
    const [quickLocation, setQuickLocation] = useState('UTI Adulto');

    const monthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const monthEnd = endOfMonth(currentDate);
    const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
    
    // Fill empty slots for days before start of month
    const startDay = getDay(monthStart);
    const emptyDays = Array(startDay).fill(null);

    const selectedDateStr = format(selectedDate, 'yyyy-MM-dd');
    const selectedDateShifts = shifts.filter(s => s.date === selectedDateStr);
    
    // Proper minute-aware time sorting
    selectedDateShifts.sort((a, b) => {
        const [aH, aM] = (a.startTime || "00:00").split(':').map(Number);
        const [bH, bM] = (b.startTime || "00:00").split(':').map(Number);
        return ((aH || 0) * 60 + (aM || 0)) - ((bH || 0) * 60 + (bM || 0));
    });

    const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
    const prevMonth = () => setCurrentDate(addMonths(currentDate, -1));

    const getInstitution = (id: string) => institutions.find(i => i.id === id);

    const handleDayClick = (day: Date) => {
        if (isSameDay(day, selectedDate)) {
            // Second click on active day directly opens quick scheduling modal
            setIsQuickBookOpen(true);
        } else {
            setSelectedDate(day);
        }
    };

    const handleQuickBookSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const inst = getInstitution(quickInstId) || institutions[0];
        if (!inst) return;

        let startTime = "07:00";
        let endTime = "19:00";
        let durationHours = inst.defaultDuration || 12;

        if (quickShiftType === 'night') {
            startTime = "19:00";
            endTime = "07:00";
            durationHours = 12;
        } else if (quickShiftType === '24h') {
            startTime = "07:00";
            endTime = "07:00";
            durationHours = 24;
        }

        const valueGross = Math.round((inst.defaultRate / 12) * durationHours);
        const valueNet = Math.round(valueGross * (1 - inst.taxRate));

        const newShift: Shift = {
            id: Math.random().toString(36).substring(2, 9),
            institutionId: inst.id,
            title: inst.name,
            location: quickLocation || 'Pronto Socorro',
            date: selectedDateStr,
            startTime,
            endTime,
            durationHours,
            valueGross,
            valueNet,
            status: 'confirmed',
            notes: 'Agendado diretamente pelo calendário'
        };

        addShift(newShift);
        setIsQuickBookOpen(false);
    };

    const handleDeleteConfirm = () => {
        if (shiftToDelete) {
            removeShift(shiftToDelete);
            setShiftToDelete(null);
        }
    };

    return (
        <main className="flex-1 overflow-y-auto no-scrollbar relative pb-28 bg-background-light dark:bg-background-dark text-slate-900 dark:text-white">
             
             {/* Quick Schedule iOS Bottom Sheet Drawer */}
             {isQuickBookOpen && (
                <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
                    <div className="w-full max-w-md bg-white dark:bg-[#1a2233] rounded-t-3xl p-6 shadow-2xl border-t border-slate-200 dark:border-slate-800 space-y-4 max-h-[85vh] overflow-y-auto no-scrollbar">
                        <div className="w-12 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto -mt-2 mb-1"></div>
                        
                        <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
                            <div>
                                <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Agendar Plantão</h3>
                                <p className="text-xs text-primary font-bold capitalize">
                                    {format(selectedDate, "EEEE, d 'de' MMMM", { locale: ptBR })}
                                </p>
                            </div>
                            <button 
                                onClick={() => setIsQuickBookOpen(false)}
                                className="p-1.5 rounded-full text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                                <span className="material-symbols-outlined">close</span>
                            </button>
                        </div>

                        <form onSubmit={handleQuickBookSubmit} className="space-y-4">
                            {/* Hospital Selection */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Hospital / Instituição</label>
                                <select 
                                    value={quickInstId}
                                    onChange={(e) => setQuickInstId(e.target.value)}
                                    className="w-full bg-slate-100 dark:bg-slate-900 px-3.5 py-3 rounded-2xl text-sm font-bold text-slate-900 dark:text-white outline-none border border-transparent focus:border-primary"
                                >
                                    {institutions.map(inst => (
                                        <option key={inst.id} value={inst.id}>
                                            {inst.emoji} {inst.name} (R$ {inst.defaultRate})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Shift Type / Turno */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Turno</label>
                                <div className="grid grid-cols-3 gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setQuickShiftType('day')}
                                        className={`py-2.5 px-3 rounded-2xl text-xs font-bold transition-all border ${
                                            quickShiftType === 'day'
                                                ? 'bg-primary text-white border-primary shadow-md'
                                                : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-transparent'
                                        }`}
                                    >
                                        ☀️ Dia (12h)
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setQuickShiftType('night')}
                                        className={`py-2.5 px-3 rounded-2xl text-xs font-bold transition-all border ${
                                            quickShiftType === 'night'
                                                ? 'bg-primary text-white border-primary shadow-md'
                                                : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-transparent'
                                        }`}
                                    >
                                        🌙 Noite (12h)
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setQuickShiftType('24h')}
                                        className={`py-2.5 px-3 rounded-2xl text-xs font-bold transition-all border ${
                                            quickShiftType === '24h'
                                                ? 'bg-primary text-white border-primary shadow-md'
                                                : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-transparent'
                                        }`}
                                    >
                                        ⚡ 24 Horas
                                    </button>
                                </div>
                            </div>

                            {/* Sector / Ward */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Setor / Setor Médico</label>
                                <input 
                                    type="text"
                                    value={quickLocation}
                                    onChange={(e) => setQuickLocation(e.target.value)}
                                    placeholder="Ex: UTI Adulto, PS, Emergência"
                                    className="w-full bg-slate-100 dark:bg-slate-900 px-3.5 py-3 rounded-2xl text-sm font-medium text-slate-900 dark:text-white outline-none border border-transparent focus:border-primary"
                                />
                            </div>

                            <button
                                type="submit"
                                className="w-full py-3.5 bg-primary hover:bg-primary-dark text-white font-bold rounded-2xl text-sm shadow-lg shadow-primary/30 active:scale-98 transition-all"
                            >
                                Confirmar Plantão no Calendário
                            </button>
                        </form>
                    </div>
                </div>
             )}

             {/* Delete Shift Confirmation Modal */}
             {shiftToDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
                    <div className="w-full max-w-xs bg-white dark:bg-[#1a2233] rounded-3xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 text-center space-y-4">
                        <div className="w-12 h-12 bg-red-100 dark:bg-red-950/50 text-red-500 rounded-full flex items-center justify-center mx-auto">
                            <span className="material-symbols-outlined text-2xl">delete_forever</span>
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-900 dark:text-white text-base">Excluir Plantão?</h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                Esta ação não pode ser desfeita. Deseja remover o registro?
                            </p>
                        </div>
                        <div className="grid grid-cols-2 gap-2 pt-2">
                            <button
                                onClick={() => setShiftToDelete(null)}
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

             {/* Header */}
             <header className="flex items-center justify-between px-6 pt-10 pb-4 bg-white/80 dark:bg-background-dark/80 backdrop-blur-md sticky top-0 z-20 border-b border-slate-100 dark:border-slate-800">
                <h1 className="text-xl font-extrabold tracking-tight">Escala de Plantões</h1>
                <button 
                    onClick={() => {
                        const now = new Date();
                        setCurrentDate(now);
                        setSelectedDate(now);
                    }}
                    className="text-primary font-bold text-xs bg-primary/10 hover:bg-primary/20 transition-colors px-3.5 py-1.5 rounded-full"
                >
                    Hoje
                </button>
            </header>

            {/* Calendar Controls & Grid */}
            <div className="bg-white dark:bg-surface-dark pb-6 rounded-b-3xl shadow-sm z-10 relative border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between px-6 py-4">
                    <button onClick={prevMonth} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500">
                        <span className="material-symbols-outlined text-xl">chevron_left</span>
                    </button>
                    <h2 className="text-base font-extrabold capitalize">
                        {format(currentDate, 'MMMM yyyy', { locale: ptBR })}
                    </h2>
                    <button onClick={nextMonth} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500">
                        <span className="material-symbols-outlined text-xl">chevron_right</span>
                    </button>
                </div>

                <div className="grid grid-cols-7 gap-1 px-4 mb-2 text-center text-xs font-bold text-slate-400 uppercase">
                     {['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].map(d => <div key={d}>{d}</div>)}
                </div>

                <div className="grid grid-cols-7 gap-y-2 gap-x-1 px-4">
                    {emptyDays.map((_, i) => <div key={`empty-${i}`} className="h-10"></div>)}
                    {daysInMonth.map(day => {
                        const isSelected = isSameDay(day, selectedDate);
                        const dayString = format(day, 'yyyy-MM-dd');
                        const dayShifts = shifts.filter(s => s.date === dayString);
                        const hasShift = dayShifts.length > 0;
                        
                        return (
                            <button 
                                key={day.toString()} 
                                onClick={() => handleDayClick(day)}
                                title={`Clique para selecionar ou toque novamente para agendar no dia ${format(day, 'dd/MM')}`}
                                className={`h-11 w-full flex flex-col items-center justify-center text-xs font-bold rounded-2xl relative transition-all ${
                                    isSelected 
                                        ? "bg-primary text-white shadow-lg shadow-primary/30 font-black scale-105" 
                                        : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                                }`}
                            >
                                <div className="flex items-center gap-0.5">
                                    <span>{format(day, 'd')}</span>
                                    {isSelected && (
                                        <span className="material-symbols-outlined text-[10px] opacity-90">add_circle</span>
                                    )}
                                </div>
                                {hasShift && (
                                    <div className="absolute bottom-1 flex gap-0.5">
                                        {dayShifts.slice(0, 3).map(s => {
                                            const inst = getInstitution(s.institutionId);
                                            return (
                                                <span 
                                                    key={s.id} 
                                                    className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : ''}`}
                                                    style={{ backgroundColor: isSelected ? '#ffffff' : (inst?.color || '#3b82f6') }}
                                                ></span>
                                            );
                                        })}
                                    </div>
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Selected Date Shifts List */}
            <div className="px-6 pt-6 space-y-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-base font-extrabold capitalize">
                            {format(selectedDate, "EEEE, d 'de' MMMM", { locale: ptBR })}
                        </h3>
                        <p className="text-xs text-slate-500 font-medium">
                            {selectedDateShifts.length} {selectedDateShifts.length === 1 ? 'plantão' : 'plantões'} • {selectedDateShifts.reduce((acc, s) => acc + s.durationHours, 0)}h total
                        </p>
                    </div>
                    
                    {/* Add shift button pre-filled with selected date */}
                    <button 
                        onClick={() => navigate('/add-shift', { state: { date: selectedDateStr } })}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-primary text-white text-xs font-bold shadow-md shadow-primary/20 hover:scale-105 transition-all"
                    >
                        <span className="material-symbols-outlined text-base">add</span>
                        <span>Agendar</span>
                    </button>
                </div>

                <div className="space-y-3">
                     {selectedDateShifts.length > 0 ? selectedDateShifts.map(shift => {
                         const inst = getInstitution(shift.institutionId);
                         return (
                            <div 
                                key={shift.id} 
                                className="glass-panel p-4 rounded-2xl shadow-sm flex gap-3 items-center relative overflow-hidden border border-slate-200/80 dark:border-slate-800"
                            >
                                <div className="absolute top-0 left-0 w-1.5 h-full" style={{ backgroundColor: inst?.color || '#3b82f6' }}></div>
                                
                                <div className="flex flex-col items-center justify-center min-w-[3.5rem] py-1 border-r border-slate-100 dark:border-slate-800 pr-3">
                                    <span className="text-xs font-black text-slate-900 dark:text-white">{shift.startTime}</span>
                                    <span className="text-[10px] font-bold text-slate-400">{shift.endTime}</span>
                                    <span className="text-[9px] font-semibold text-primary mt-1">{shift.durationHours}h</span>
                                </div>

                                <div className="flex-1 min-w-0 space-y-1">
                                    <div className="flex justify-between items-start gap-2">
                                        <div className="flex items-center gap-2 truncate">
                                            <span className="text-xl">{inst?.emoji || '🏥'}</span>
                                            <h4 className="font-extrabold text-slate-900 dark:text-white text-sm truncate">{shift.title}</h4>
                                        </div>
                                        <button 
                                            onClick={() => setShiftToDelete(shift.id)} 
                                            className="text-slate-400 hover:text-red-500 p-1 transition-colors"
                                            title="Excluir Plantão"
                                        >
                                            <span className="material-symbols-outlined text-lg">delete</span>
                                        </button>
                                    </div>
                                    
                                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium truncate">{shift.location}</p>
                                    
                                    <div className="flex items-center justify-between pt-1">
                                        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                                            Líquido: R$ {shift.valueNet}
                                        </span>
                                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 uppercase">
                                            {shift.status === 'confirmed' ? 'Confirmado' : 'Pendente'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                         );
                      }) : (
                        <div className="text-center py-10 px-4 text-slate-400 bg-white dark:bg-surface-dark rounded-3xl border border-dashed border-slate-200 dark:border-slate-800">
                            <span className="material-symbols-outlined text-3xl mb-1 text-slate-300">event_busy</span>
                            <p className="text-xs font-semibold">Nenhum plantão agendado para este dia.</p>
                        </div>
                      )}
                </div>
            </div>
        </main>
    );
};
