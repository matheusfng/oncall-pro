import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export const DashboardScreen: React.FC = () => {
    const navigate = useNavigate();
    const { user, institutions, monthlyGoal, notifications, markNotificationRead, clearNotifications, getMonthlyStats, getShiftsByDate } = useStore();
    
    const [showNotifications, setShowNotifications] = useState(false);

    // Dynamic Date
    const today = new Date();
    const todayStr = format(today, 'yyyy-MM-dd');
    const formattedDate = format(today, "EEEE, d 'de' MMMM", { locale: ptBR });
    const todayShifts = getShiftsByDate(todayStr);

    // Stats
    const stats = getMonthlyStats(today);
    const goalPercentage = Math.min(100, Math.round((stats.net / (monthlyGoal || 20000)) * 100));
    const unreadCount = notifications.filter(n => !n.read).length;

    return (
        <main className="flex-1 px-6 space-y-7 overflow-y-auto no-scrollbar pb-28 text-slate-900 dark:text-white">
            
            {/* Notifications Drawer Overlay */}
            {showNotifications && (
                <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
                    <div className="w-full max-w-md bg-white dark:bg-[#1a2233] rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 my-auto">
                        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
                            <div className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-primary font-bold">notifications</span>
                                <span className="font-bold text-slate-800 dark:text-slate-200 text-sm">Notificações e Avisos</span>
                            </div>
                            <button
                                onClick={() => setShowNotifications(false)}
                                className="p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400"
                            >
                                <span className="material-symbols-outlined">close</span>
                            </button>
                        </div>
                        <div className="p-4 space-y-3 max-h-[60vh] overflow-y-auto no-scrollbar">
                            {notifications.length > 0 ? (
                                notifications.map(n => (
                                    <div 
                                        key={n.id}
                                        onClick={() => markNotificationRead(n.id)}
                                        className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                                            n.read 
                                                ? 'bg-slate-50 dark:bg-slate-900/30 border-slate-100 dark:border-slate-800/50 text-slate-500' 
                                                : 'bg-primary/5 border-primary/20 text-slate-900 dark:text-white font-semibold'
                                        }`}
                                    >
                                        <div className="flex justify-between items-start mb-1">
                                            <span className="text-xs font-bold text-primary">{n.title}</span>
                                            <span className="text-[10px] text-slate-400">{n.date}</span>
                                        </div>
                                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{n.message}</p>
                                    </div>
                                ))
                            ) : (
                                <p className="text-xs text-center text-slate-400 py-6">Nenhuma notificação recente.</p>
                            )}
                        </div>
                        {notifications.length > 0 && (
                            <div className="p-3 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                                <button
                                    onClick={clearNotifications}
                                    className="text-xs font-bold text-red-500 hover:text-red-600 px-3 py-1.5 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                                >
                                    Limpar Todas
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Header */}
            <header className="pt-8 pb-3 flex items-center justify-between sticky top-0 z-20 bg-background-light/90 dark:bg-background-dark/90 backdrop-blur-md">
                <div 
                    onClick={() => navigate('/settings')}
                    className="flex items-center gap-3 cursor-pointer group"
                >
                    <div className="relative">
                        <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white dark:border-slate-800 shadow-sm group-hover:ring-2 ring-primary/50 transition-all">
                            <img alt="Doctor Avatar" className="w-full h-full object-cover" src={user.avatar} />
                        </div>
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></div>
                    </div>
                    <div>
                        <p className="text-[10px] text-slate-400 font-bold tracking-wider uppercase">OnCall Pro Dashboard</p>
                        <h1 className="text-base font-extrabold text-slate-900 dark:text-white leading-tight">{user.name}</h1>
                        <p className="text-[11px] text-slate-500 font-medium">{user.crm}</p>
                    </div>
                </div>
                
                <button 
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="w-10 h-10 rounded-2xl bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 shadow-sm relative hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                    title="Notificações"
                >
                    <span className="material-symbols-outlined text-[22px]">notifications</span>
                    {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900 animate-pulse">
                            {unreadCount}
                        </span>
                    )}
                </button>
            </header>

            {/* Financial Goal Card */}
            <section className="relative mt-2">
                <div className="glass-card rounded-3xl p-6 text-white shadow-glass relative overflow-hidden">
                     <div className="relative z-10 space-y-4">
                        <div className="flex justify-between items-start">
                            <div>
                                <h2 className="text-white/80 text-xs font-bold uppercase tracking-wider mb-1">Rendimento Líquido Estimado</h2>
                                <div className="flex items-baseline gap-1">
                                    <span className="text-3xl font-black tracking-tight">
                                        R$ {stats.net.toLocaleString('pt-BR')}
                                    </span>
                                </div>
                            </div>
                            <button 
                                onClick={() => navigate('/reports')}
                                className="bg-white/20 hover:bg-white/30 p-2.5 rounded-2xl backdrop-blur-md transition-all active:scale-95"
                                title="Ver Detalhes Financeiros"
                            >
                                <span className="material-symbols-outlined text-white text-xl">show_chart</span>
                            </button>
                        </div>

                        {/* Goal Progress Bar */}
                        <div className="space-y-1.5 pt-1">
                            <div className="flex justify-between text-xs font-semibold text-white/90">
                                <span>Meta Mensal (R$ {monthlyGoal.toLocaleString('pt-BR')})</span>
                                <span>{goalPercentage}%</span>
                            </div>
                            <div className="w-full h-2.5 bg-black/20 rounded-full overflow-hidden backdrop-blur-sm p-0.5">
                                <div 
                                    className="h-full bg-emerald-400 rounded-full transition-all duration-500 shadow-sm"
                                    style={{ width: `${goalPercentage}%` }}
                                ></div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 border-t border-white/20 pt-4 text-xs">
                            <div>
                                <p className="text-white/70 font-semibold uppercase tracking-wider mb-0.5">Bruto Total</p>
                                <p className="text-base font-bold">R$ {stats.gross.toLocaleString('pt-BR')}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-white/70 font-semibold uppercase tracking-wider mb-0.5">Horas Trabalhadas</p>
                                <p className="text-base font-bold">{stats.hours}h <span className="text-white/70 text-xs font-normal">({stats.shiftCount} plantões)</span></p>
                            </div>
                        </div>
                     </div>
                </div>
            </section>

            {/* Quick Actions Bar */}
            <section>
                <div className="flex justify-between items-center mb-3">
                    <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Ações Rápidas</h3>
                </div>
                <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 -mx-6 px-6">
                    {/* Add Shift */}
                    <button 
                        onClick={() => navigate('/add-shift')}
                        className="shrink-0 flex flex-col items-center gap-1.5 group"
                    >
                        <div className="w-14 h-14 rounded-2xl bg-primary text-white flex items-center justify-center shadow-lg shadow-primary/25 active:scale-95 transition-transform">
                            <span className="material-symbols-outlined text-2xl font-bold">add</span>
                        </div>
                        <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Novo Plantão</span>
                    </button>

                    {/* Quick Institution Selectors */}
                    {institutions.map(inst => (
                        <button 
                            key={inst.id} 
                            onClick={() => navigate('/add-shift', { state: { institutionId: inst.id } })}
                            className="shrink-0 flex flex-col items-center gap-1.5 group"
                        >
                            <div className="w-14 h-14 rounded-2xl bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-800 flex items-center justify-center shadow-sm active:scale-95 transition-transform">
                                <span className="text-2xl">{inst.emoji}</span>
                            </div>
                            <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 truncate max-w-[70px]">{inst.shortName}</span>
                        </button>
                    ))}

                    {/* Reports link */}
                    <button 
                        onClick={() => navigate('/reports')}
                        className="shrink-0 flex flex-col items-center gap-1.5 group"
                    >
                        <div className="w-14 h-14 rounded-2xl bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-800 flex items-center justify-center shadow-sm active:scale-95 transition-transform">
                            <span className="material-symbols-outlined text-2xl text-purple-500">bar_chart</span>
                        </div>
                        <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Relatórios</span>
                    </button>
                </div>
            </section>

            {/* Today's Agenda */}
            <section className="space-y-3">
                <div className="flex justify-between items-center px-1">
                    <div>
                        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Agenda do Dia</h3>
                        <p className="text-xs text-slate-500 font-semibold capitalize">{formattedDate}</p>
                    </div>
                    <button 
                        onClick={() => navigate('/calendar')}
                        className="text-primary text-xs font-bold hover:underline flex items-center gap-0.5"
                    >
                        <span>Ver Escala</span>
                        <span className="material-symbols-outlined text-sm">arrow_forward</span>
                    </button>
                </div>

                <div className="space-y-3">
                    {todayShifts.length > 0 ? todayShifts.map(shift => (
                        <div 
                            key={shift.id} 
                            onClick={() => navigate('/calendar')}
                            className="glass-panel p-4 rounded-2xl shadow-sm flex items-center gap-4 hover:border-primary/40 transition-all cursor-pointer border border-slate-200/80 dark:border-slate-800"
                        >
                            <div className="flex flex-col items-center justify-center w-12 h-12 bg-primary/10 text-primary rounded-2xl shrink-0 font-bold">
                                <span className="text-[10px] uppercase">{format(today, 'MMM')}</span>
                                <span className="text-base leading-none font-black">{format(today, 'dd')}</span>
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2 mb-0.5">
                                    <h4 className="text-slate-900 dark:text-white font-bold text-sm truncate">{shift.title}</h4>
                                    <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                                        {shift.status === 'confirmed' ? 'Confirmado' : 'Pendente'}
                                    </span>
                                </div>
                                <p className="text-slate-500 dark:text-slate-400 text-xs truncate mb-1">{shift.location}</p>
                                <div className="flex items-center text-slate-600 dark:text-slate-400 text-xs font-medium">
                                    <span className="material-symbols-outlined text-[15px] mr-1 text-primary">schedule</span>
                                    {shift.startTime} - {shift.endTime} ({shift.durationHours}h)
                                </div>
                            </div>
                            <div className="text-right shrink-0">
                                <div className="text-emerald-600 dark:text-emerald-400 font-extrabold text-base">R$ {shift.valueNet}</div>
                                <span className="text-[9px] text-slate-400 font-semibold uppercase">Líquido</span>
                            </div>
                        </div>
                    )) : (
                        <div className="flex flex-col items-center justify-center py-10 px-4 text-slate-400 bg-white dark:bg-surface-dark rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 text-center space-y-2">
                             <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                                <span className="material-symbols-outlined text-2xl">event_available</span>
                             </div>
                             <div>
                                <p className="text-sm font-bold text-slate-700 dark:text-slate-300">Sem plantões agendados para hoje</p>
                                <p className="text-xs text-slate-400 mt-0.5">Use o botão de microfone ou clique abaixo para agendar</p>
                             </div>
                             <button
                                onClick={() => navigate('/add-shift')}
                                className="mt-2 px-4 py-2 bg-primary/10 text-primary hover:bg-primary/20 text-xs font-bold rounded-xl transition-colors"
                             >
                                Agendar Plantão Manualmente
                             </button>
                        </div>
                    )}
                </div>
            </section>
        </main>
    );
};
