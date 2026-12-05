import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Shift, Institution, User, NotificationItem, ThemeMode, AppLanguage } from './types';
import { format, addDays } from 'date-fns';
import { IMAGES } from './constants';

interface AppState {
    user: User;
    theme: ThemeMode;
    language: AppLanguage;
    shifts: Shift[];
    institutions: Institution[];
    monthlyGoal: number;
    notifications: NotificationItem[];
    
    // Actions
    addShift: (shift: Shift) => void;
    updateShift: (id: string, shift: Partial<Shift>) => void;
    removeShift: (id: string) => void;
    updateUser: (user: Partial<User>) => void;
    setTheme: (theme: ThemeMode) => void;
    setLanguage: (lang: AppLanguage) => void;
    setMonthlyGoal: (goal: number) => void;
    markNotificationRead: (id: string) => void;
    clearNotifications: () => void;
    addInstitution: (inst: Institution) => void;
    
    // Selectors
    getShiftsByDate: (date: string) => Shift[];
    getMonthlyStats: (month: Date) => { gross: number; net: number; hours: number; shiftCount: number };
    getInstitutionBreakdown: (month: Date) => Array<{ institution: Institution; gross: number; net: number; hours: number; shiftCount: number }>;
}

const DEFAULT_USER: User = {
    name: 'Dr. Roberto Silva',
    email: 'roberto.silva@oncall.com',
    avatar: IMAGES.ROBERTO_AVATAR,
    role: 'Medical Specialist',
    crm: 'CRM 12345-SP',
    specialty: 'Emergency Medicine & ICU'
};

const MOCK_INSTITUTIONS: Institution[] = [
    { id: '1', name: 'General Hospital', shortName: 'Gen. Hosp', color: '#3b82f6', defaultRate: 1200, defaultDuration: 12, taxRate: 0.20, emoji: '🏥' },
    { id: '2', name: 'Santa Casa', shortName: 'Sta. Casa', color: '#10b981', defaultRate: 1400, defaultDuration: 12, taxRate: 0.275, emoji: '🏩' },
    { id: '3', name: 'Downtown Clinic', shortName: 'Clinic', color: '#f59e0b', defaultRate: 800, defaultDuration: 6, taxRate: 0.15, emoji: '🩺' },
    { id: '4', name: 'Telehealth', shortName: 'Tele', color: '#8b5cf6', defaultRate: 600, defaultDuration: 4, taxRate: 0.10, emoji: '💻' },
];

const TODAY = new Date();
const MOCK_SHIFTS: Shift[] = [
    { 
        id: '101', 
        institutionId: '1', 
        title: 'General Hospital', 
        location: 'ER - Wing A', 
        date: format(TODAY, 'yyyy-MM-dd'), 
        startTime: '07:00', 
        endTime: '19:00', 
        durationHours: 12, 
        valueGross: 1200, 
        valueNet: 960, 
        status: 'confirmed' 
    },
    { 
        id: '102', 
        institutionId: '2', 
        title: 'Santa Casa', 
        location: 'ICU', 
        date: format(addDays(TODAY, 2), 'yyyy-MM-dd'), 
        startTime: '19:00', 
        endTime: '07:00', 
        durationHours: 12, 
        valueGross: 1400, 
        valueNet: 1015, 
        status: 'confirmed' 
    },
    { 
        id: '103', 
        institutionId: '3', 
        title: 'Downtown Clinic', 
        location: 'Consulting Room 4', 
        date: format(addDays(TODAY, 5), 'yyyy-MM-dd'), 
        startTime: '08:00', 
        endTime: '14:00', 
        durationHours: 6, 
        valueGross: 800, 
        valueNet: 680, 
        status: 'confirmed' 
    }
];

const MOCK_NOTIFICATIONS: NotificationItem[] = [
    {
        id: 'n1',
        title: 'Shift Reminder',
        message: 'Upcoming shift today at General Hospital (ER - Wing A) from 07:00 to 19:00.',
        date: format(TODAY, 'yyyy-MM-dd'),
        read: false,
        type: 'shift'
    },
    {
        id: 'n2',
        title: 'Financial Milestone',
        message: 'You reached 75% of your R$ 20.000 monthly income goal!',
        date: format(TODAY, 'yyyy-MM-dd'),
        read: false,
        type: 'finance'
    }
];

export const useStore = create<AppState>()(
    persist(
        (set, get) => ({
            user: DEFAULT_USER,
            theme: 'system',
            language: 'pt',
            shifts: MOCK_SHIFTS,
            institutions: MOCK_INSTITUTIONS,
            monthlyGoal: 20000,
            notifications: MOCK_NOTIFICATIONS,

            addShift: (shift) => set((state) => ({ 
                shifts: [shift, ...state.shifts] 
            })),

            updateShift: (id, updatedFields) => set((state) => ({
                shifts: state.shifts.map(s => s.id === id ? { ...s, ...updatedFields } : s)
            })),

            removeShift: (id) => set((state) => ({
                shifts: state.shifts.filter(s => s.id !== id)
            })),

            updateUser: (updatedFields) => set((state) => ({
                user: { ...state.user, ...updatedFields }
            })),

            setTheme: (theme) => {
                set({ theme });
                if (theme === 'dark') {
                    document.documentElement.classList.add('dark');
                } else if (theme === 'light') {
                    document.documentElement.classList.remove('dark');
                } else {
                    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
                        document.documentElement.classList.add('dark');
                    } else {
                        document.documentElement.classList.remove('dark');
                    }
                }
            },

            setLanguage: (language) => set({ language }),

            setMonthlyGoal: (monthlyGoal) => set({ monthlyGoal }),

            markNotificationRead: (id) => set((state) => ({
                notifications: state.notifications.map(n => n.id === id ? { ...n, read: true } : n)
            })),

            clearNotifications: () => set({ notifications: [] }),

            addInstitution: (inst) => set((state) => ({
                institutions: [...state.institutions, inst]
            })),

            getShiftsByDate: (date) => {
                return get().shifts.filter(s => s.date === date);
            },

            getMonthlyStats: (date) => {
                const currentMonth = format(date, 'yyyy-MM');
                const monthlyShifts = get().shifts.filter(s => s.date.startsWith(currentMonth));
                
                return monthlyShifts.reduce((acc, shift) => ({
                    gross: acc.gross + shift.valueGross,
                    net: acc.net + shift.valueNet,
                    hours: acc.hours + shift.durationHours,
                    shiftCount: acc.shiftCount + 1
                }), { gross: 0, net: 0, hours: 0, shiftCount: 0 });
            },

            getInstitutionBreakdown: (date) => {
                const currentMonth = format(date, 'yyyy-MM');
                const monthlyShifts = get().shifts.filter(s => s.date.startsWith(currentMonth));
                const { institutions } = get();

                return institutions.map(inst => {
                    const instShifts = monthlyShifts.filter(s => s.institutionId === inst.id);
                    const totals = instShifts.reduce((acc, s) => ({
                        gross: acc.gross + s.valueGross,
                        net: acc.net + s.valueNet,
                        hours: acc.hours + s.durationHours,
                        shiftCount: acc.shiftCount + 1
                    }), { gross: 0, net: 0, hours: 0, shiftCount: 0 });

                    return {
                        institution: inst,
                        ...totals
                    };
                });
            }
        }),
        {
            name: 'oncall-pro-storage-v2'
        }
    )
);
