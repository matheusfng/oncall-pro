import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { ThemeMode, AppLanguage } from '../types';

export const SettingsScreen: React.FC = () => {
    const navigate = useNavigate();
    const { user, theme, language, monthlyGoal, updateUser, setTheme, setLanguage, setMonthlyGoal } = useStore();
    
    const [isEditingProfile, setIsEditingProfile] = useState(false);
    const [name, setName] = useState(user.name);
    const [crm, setCrm] = useState(user.crm);
    const [specialty, setSpecialty] = useState(user.specialty);
    const [email, setEmail] = useState(user.email);
    const [goalInput, setGoalInput] = useState(monthlyGoal.toString());

    const handleSaveProfile = (e: React.FormEvent) => {
        e.preventDefault();
        updateUser({
            name,
            crm,
            specialty,
            email
        });
        setIsEditingProfile(false);
    };

    const handleSaveGoal = () => {
        const val = Number(goalInput);
        if (val && val > 0) {
            setMonthlyGoal(val);
        }
    };

    return (
        <main className="flex-1 overflow-y-auto no-scrollbar pb-28 pt-10 px-6 bg-slate-50 dark:bg-background-dark text-slate-900 dark:text-white min-h-screen">
            
            {/* Header */}
            <header className="flex items-center justify-between pb-6">
                <div>
                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Configurações e Perfil</p>
                     <h1 className="text-xl font-black tracking-tight">Preferências Médicas</h1>
                </div>
                <button 
                    onClick={() => navigate('/dashboard')} 
                    className="w-10 h-10 rounded-2xl bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300"
                >
                    <span className="material-symbols-outlined text-xl">close</span>
                </button>
            </header>

            {/* User Profile Card */}
            <div className="bg-white dark:bg-surface-dark p-5 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 mb-6 space-y-4">
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <img src={user.avatar} className="w-16 h-16 rounded-full object-cover ring-2 ring-primary/30" alt="profile" />
                        <div className="absolute bottom-0 right-0 h-4 w-4 bg-emerald-500 border-2 border-white rounded-full"></div>
                    </div>
                    <div className="flex flex-col justify-center flex-1 min-w-0">
                        <h2 className="text-base font-extrabold truncate text-slate-900 dark:text-white">{user.name}</h2>
                        <p className="text-slate-500 text-xs truncate">{user.email}</p>
                        <div className="flex items-center gap-2 mt-1">
                            <span className="inline-flex items-center rounded-md bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                                {user.crm}
                            </span>
                            <span className="text-[11px] text-slate-400 font-medium truncate">{user.specialty}</span>
                        </div>
                    </div>
                    <button 
                        onClick={() => setIsEditingProfile(!isEditingProfile)}
                        className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 transition-colors"
                        title="Editar Perfil"
                    >
                        <span className="material-symbols-outlined text-lg">edit</span>
                    </button>
                </div>

                {/* Profile Edit Drawer */}
                {isEditingProfile && (
                    <form onSubmit={handleSaveProfile} className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500">Nome do Médico(a)</label>
                            <input 
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full bg-slate-100 dark:bg-slate-900 px-3 py-2 rounded-xl text-xs font-semibold outline-none focus:ring-2 focus:ring-primary/20"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-500">CRM</label>
                                <input 
                                    type="text"
                                    value={crm}
                                    onChange={(e) => setCrm(e.target.value)}
                                    className="w-full bg-slate-100 dark:bg-slate-900 px-3 py-2 rounded-xl text-xs font-semibold outline-none focus:ring-2 focus:ring-primary/20"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-500">Especialidade</label>
                                <input 
                                    type="text"
                                    value={specialty}
                                    onChange={(e) => setSpecialty(e.target.value)}
                                    className="w-full bg-slate-100 dark:bg-slate-900 px-3 py-2 rounded-xl text-xs font-semibold outline-none focus:ring-2 focus:ring-primary/20"
                                />
                            </div>
                        </div>
                        <button 
                            type="submit"
                            className="w-full py-2 bg-primary text-white font-bold rounded-xl text-xs shadow-md shadow-primary/20"
                        >
                            Salvar Alterações
                        </button>
                    </form>
                )}
            </div>

            {/* Financial Goal Setting */}
            <div className="mb-6 space-y-2">
                <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider px-1">Meta Financeira Mensal</h3>
                <div className="bg-white dark:bg-surface-dark p-4 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold">
                            <span className="material-symbols-outlined">flag</span>
                        </div>
                        <div>
                            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold block">Meta de Rendimento Líquido</span>
                            <span className="text-sm font-extrabold text-slate-900 dark:text-white">R$ {monthlyGoal.toLocaleString('pt-BR')}</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <input 
                            type="number"
                            value={goalInput}
                            onChange={(e) => setGoalInput(e.target.value)}
                            className="w-24 bg-slate-100 dark:bg-slate-900 px-3 py-2 rounded-xl text-xs font-extrabold text-right outline-none"
                        />
                        <button 
                            onClick={handleSaveGoal}
                            className="px-3 py-2 bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-sm hover:bg-emerald-700"
                        >
                            Ok
                        </button>
                    </div>
                </div>
            </div>

            {/* Appearance Preferences */}
            <div className="mb-6 space-y-2">
                <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider px-1">Aparência e Tema</h3>
                <div className="bg-white dark:bg-surface-dark rounded-3xl shadow-sm overflow-hidden border border-slate-200 dark:border-slate-800 p-2 space-y-1">
                     <div className="grid grid-cols-3 gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-2xl">
                        {(['light', 'dark', 'system'] as ThemeMode[]).map(t => (
                            <button
                                key={t}
                                onClick={() => setTheme(t)}
                                className={`py-2 px-3 rounded-xl text-xs font-bold capitalize transition-all ${
                                    theme === t 
                                        ? 'bg-primary text-white shadow-sm' 
                                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                                }`}
                            >
                                {t === 'light' ? 'Claro' : t === 'dark' ? 'Escuro' : 'Sistema'}
                            </button>
                        ))}
                     </div>
                </div>
            </div>

            {/* Language Preferences */}
            <div className="mb-6 space-y-2">
                <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider px-1">Idioma da Interface</h3>
                <div className="bg-white dark:bg-surface-dark rounded-3xl shadow-sm overflow-hidden border border-slate-200 dark:border-slate-800 p-2">
                     <div className="grid grid-cols-2 gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-2xl">
                        {(['pt', 'en'] as AppLanguage[]).map(l => (
                            <button
                                key={l}
                                onClick={() => setLanguage(l)}
                                className={`py-2 px-3 rounded-xl text-xs font-bold uppercase transition-all ${
                                    language === l 
                                        ? 'bg-primary text-white shadow-sm' 
                                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                                }`}
                            >
                                {l === 'pt' ? 'Português (BR)' : 'English (US)'}
                            </button>
                        ))}
                     </div>
                </div>
            </div>

            {/* Logout Button */}
            <button 
                onClick={() => navigate('/')}
                className="w-full py-4 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 font-extrabold text-sm rounded-2xl border border-red-200 dark:border-red-900/50 hover:bg-red-100 transition-colors"
            >
                Sair da Conta
            </button>
        </main>
    );
};
