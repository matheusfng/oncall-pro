import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export const LoginScreen: React.FC = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState('roberto.silva@oncall.com');
    const [password, setPassword] = useState('••••••••');

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        navigate('/calendar');
    };

    return (
        <main className="relative z-10 flex flex-col h-full min-h-screen w-full px-6 pt-12 pb-6 justify-between bg-[#f6f6f8] dark:bg-[#101622] text-slate-900 dark:text-white">
            <div className="absolute inset-0 z-0 opacity-50 pointer-events-none" style={{
                backgroundImage: `radial-gradient(at 80% 0%, hsla(220, 85%, 90%, 1) 0px, transparent 50%),
                radial-gradient(at 0% 50%, hsla(220, 85%, 92%, 1) 0px, transparent 50%)`
            }}></div>

            <div className="flex flex-col items-center justify-center pt-8 z-10">
                <div className="h-16 w-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-4 text-primary shadow-sm ring-1 ring-primary/20">
                    <span className="material-symbols-outlined text-4xl font-bold">medical_services</span>
                </div>
                <h1 className="text-3xl font-extrabold tracking-tight mb-2 text-center">
                    OnCall Pro
                </h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm font-medium text-center max-w-[260px] leading-relaxed">
                    Gestão inteligente de plantões médicos e finanças
                </p>
            </div>

            <div className="w-full flex-1 flex flex-col justify-center py-6 z-10 max-w-sm mx-auto">
                <div className="glass-panel rounded-3xl p-6 w-full shadow-lg border border-slate-200 dark:border-slate-800">
                    <button 
                        onClick={() => navigate('/calendar')}
                        className="w-full flex items-center justify-center gap-3 bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 font-bold py-3.5 px-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm transition-all group"
                    >
                        <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-5 h-5" alt="Google" />
                        <span className="text-sm">Entrar com Google</span>
                    </button>

                    <div className="relative flex py-5 items-center">
                        <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
                        <span className="flex-shrink-0 mx-4 text-slate-400 text-[10px] font-bold uppercase tracking-wider">ou e-mail</span>
                        <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
                    </div>

                    <form className="flex flex-col gap-4" onSubmit={handleLogin}>
                        <div className="space-y-1.5">
                            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 ml-1">E-mail Profissional</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                                    <span className="material-symbols-outlined text-[20px]">mail</span>
                                </div>
                                <input 
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="block w-full pl-10 pr-3 py-3.5 bg-slate-100 dark:bg-slate-900/60 border border-transparent focus:border-primary rounded-2xl text-slate-900 dark:text-white text-sm font-medium outline-none transition-all" 
                                    placeholder="dr.roberto@hospital.com" 
                                    type="email"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 ml-1">Senha</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                                    <span className="material-symbols-outlined text-[20px]">lock</span>
                                </div>
                                <input 
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="block w-full pl-10 pr-10 py-3.5 bg-slate-100 dark:bg-slate-900/60 border border-transparent focus:border-primary rounded-2xl text-slate-900 dark:text-white text-sm font-medium outline-none transition-all" 
                                    placeholder="••••••••" 
                                    type="password"
                                    required
                                />
                            </div>
                        </div>
                        
                        <button type="submit" className="w-full mt-2 bg-primary hover:bg-primary-dark active:scale-[0.98] text-white font-bold py-3.5 rounded-2xl shadow-lg shadow-primary/30 transition-all flex items-center justify-center gap-2 text-sm">
                            <span>Acessar Painel</span>
                            <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                        </button>
                    </form>
                </div>
            </div>

            <div className="flex flex-col items-center gap-2 pb-2 z-10 text-center">
                <p className="text-slate-500 text-xs font-medium">
                    Plataforma para Médicos & Residentes
                </p>
            </div>
        </main>
    );
};
