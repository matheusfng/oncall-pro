import React, { useState, useMemo } from 'react';
import { useStore } from '../store';
import { BarChart, Bar, ResponsiveContainer, XAxis, Tooltip } from 'recharts';
import { format, addMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export const ReportsScreen: React.FC = () => {
    const { shifts, getMonthlyStats, getInstitutionBreakdown, monthlyGoal } = useStore();
    const [chartMode, setChartMode] = useState<'earnings' | 'hours'>('earnings');
    const [selectedMonth, setSelectedMonth] = useState(new Date());

    // Generate last 6 months data for the bar chart
    const chartData = useMemo(() => {
        const last6Months = [5, 4, 3, 2, 1, 0].map(sub => addMonths(new Date(), -sub));
        return last6Months.map(date => {
            const monthStr = format(date, 'yyyy-MM');
            const monthShifts = shifts.filter(s => s.date.startsWith(monthStr));
            const totalNet = monthShifts.reduce((acc, s) => acc + s.valueNet, 0);
            const totalHours = monthShifts.reduce((acc, s) => acc + s.durationHours, 0);

            return {
                name: format(date, 'MMM', { locale: ptBR }),
                amount: totalNet,
                hours: totalHours
            };
        });
    }, [shifts]);

    const stats = getMonthlyStats(selectedMonth);
    const breakdown = getInstitutionBreakdown(selectedMonth);
    const averageHourlyRate = stats.hours > 0 ? Math.round(stats.net / stats.hours) : 0;

    return (
        <main className="flex-1 flex flex-col gap-6 px-6 pt-10 pb-28 bg-[#101622] text-white min-h-screen overflow-y-auto no-scrollbar">
            
            {/* Header */}
            <header className="flex items-center justify-between">
                <div>
                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Painel de Performance</p>
                     <h1 className="text-xl font-black text-white tracking-tight">Relatórios Financeiros</h1>
                </div>
                <div className="w-10 h-10 rounded-2xl bg-surface-dark border border-slate-800 flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined text-xl">analytics</span>
                </div>
            </header>

            {/* Current Month Banner */}
            <div className="flex items-center justify-between bg-surface-dark/80 p-4 rounded-2xl border border-slate-800">
                <div>
                    <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Mês de Referência</span>
                    <h2 className="text-lg font-bold text-white capitalize">{format(selectedMonth, 'MMMM yyyy', { locale: ptBR })}</h2>
                </div>
                <div className="text-right">
                    <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider block">Média Hora Líquida</span>
                    <span className="text-base font-extrabold text-white">R$ {averageHourlyRate}/h</span>
                </div>
            </div>

            {/* Overview Stats Cards */}
            <div className="grid grid-cols-2 gap-3">
                <div className="bg-surface-dark rounded-2xl p-4 border border-slate-800 relative overflow-hidden space-y-1">
                     <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Rendimento Bruto</span>
                     <p className="text-2xl font-black text-white">R$ {stats.gross.toLocaleString('pt-BR')}</p>
                     <div className="flex items-center gap-1 text-slate-400 text-[11px] font-medium pt-1">
                          <span className="material-symbols-outlined text-sm text-primary">receipt_long</span>
                          <span>{stats.shiftCount} plantões no mês</span>
                     </div>
                </div>

                <div className="bg-gradient-to-br from-primary/30 to-indigo-900/40 rounded-2xl p-4 border border-primary/30 space-y-1">
                     <span className="text-xs font-bold text-blue-300 uppercase tracking-wider block">Rendimento Líquido</span>
                     <p className="text-2xl font-black text-emerald-400">R$ {stats.net.toLocaleString('pt-BR')}</p>
                     <div className="flex items-center gap-1 text-blue-200 text-[11px] font-medium pt-1">
                          <span className="material-symbols-outlined text-sm text-emerald-400">check_circle</span>
                          <span>{stats.hours}h acumuladas</span>
                     </div>
                </div>
            </div>

            {/* Chart Container */}
            <div className="bg-surface-dark rounded-3xl p-5 border border-slate-800 space-y-4">
                <div className="flex p-1 bg-slate-900/80 rounded-2xl border border-slate-800">
                    <button 
                        onClick={() => setChartMode('earnings')}
                        className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                            chartMode === 'earnings' 
                                ? 'bg-primary text-white shadow-md' 
                                : 'text-slate-400 hover:text-white'
                        }`}
                    >
                        Rendimento (R$)
                    </button>
                    <button 
                        onClick={() => setChartMode('hours')}
                        className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                            chartMode === 'hours' 
                                ? 'bg-primary text-white shadow-md' 
                                : 'text-slate-400 hover:text-white'
                        }`}
                    >
                        Horas Trabalhadas (h)
                    </button>
                </div>

                <div className="h-52 w-full pt-2">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                            <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                            <Tooltip 
                                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                contentStyle={{ backgroundColor: '#1a2233', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                                formatter={(value: any) => [
                                    chartMode === 'earnings' ? `R$ ${Number(value).toLocaleString('pt-BR')}` : `${value} horas`,
                                    chartMode === 'earnings' ? 'Líquido' : 'Duração'
                                ]}
                            />
                            <Bar 
                                dataKey={chartMode === 'earnings' ? 'amount' : 'hours'} 
                                fill={chartMode === 'earnings' ? '#135bec' : '#10b981'} 
                                radius={[6, 6, 0, 0]} 
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
             </div>

             {/* Dynamic Breakdown by Hospital */}
             <div className="space-y-3">
                <div className="flex justify-between items-center px-1">
                    <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">Detalhamento por Hospital</h3>
                    <span className="text-xs text-slate-400 font-semibold">{breakdown.length} Instituições</span>
                </div>

                <div className="space-y-2.5">
                    {breakdown.map(({ institution, gross, net, hours, shiftCount }) => (
                        <div key={institution.id} className="bg-surface-dark rounded-2xl p-4 border border-slate-800 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-11 h-11 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-2xl">
                                    {institution.emoji}
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-white">{institution.name}</h4>
                                    <p className="text-xs text-slate-400">
                                        {shiftCount} {shiftCount === 1 ? 'plantão' : 'plantões'} • {hours}h
                                    </p>
                                </div>
                            </div>
                            <div className="text-right">
                                <span className="text-sm font-black text-emerald-400 block">R$ {net.toLocaleString('pt-BR')}</span>
                                <span className="text-[10px] text-slate-400 uppercase font-semibold">Bruto: R$ {gross}</span>
                            </div>
                        </div>
                    ))}
                </div>
             </div>
        </main>
    );
};
