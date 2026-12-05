
export interface User {
    name: string;
    email: string;
    avatar: string;
    role: string;
    crm: string;
    specialty: string;
}

export interface Institution {
    id: string;
    name: string;
    shortName: string;
    color: string; // Hex color for chips
    defaultRate: number; // Base rate for default duration
    defaultDuration: number; // Base duration in hours
    taxRate: number; // 0.0 to 1.0 (e.g., 0.2 for 20%)
    emoji: string;
}

export interface Shift {
    id: string;
    institutionId: string;
    title: string; // Institution Name or Custom Title
    location: string; // Ward / Sector / Room
    date: string; // YYYY-MM-DD
    startTime: string; // HH:mm
    endTime: string; // HH:mm
    durationHours: number;
    valueGross: number;
    valueNet: number;
    status: 'confirmed' | 'pending' | 'completed' | 'alert';
    team?: string;
    isHoliday?: boolean;
    notes?: string;
}

export interface NotificationItem {
    id: string;
    title: string;
    message: string;
    date: string;
    read: boolean;
    type: 'shift' | 'finance' | 'system';
}

export type ThemeMode = 'light' | 'dark' | 'system';
export type AppLanguage = 'pt' | 'en';
