
export type UserRole = 'trainer' | 'client';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: UserRole;
  name: string;
  password?: string;
  tempPassword?: string;
  isPasswordTemp?: boolean;
}

export interface Appointment {
  id: string;
  clientId: string;
  clientFirstName: string;
  clientLastName: string;
  clientEmail: string;
  clientPhone: string;
  trainerId: string;
  date: string; // ISO string
  time: string; // HH:mm
  duration: number; // minutes
  goal: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  notes?: string;
  aiAdvice?: string;
}

export interface Document {
  id: string;
  clientId: string;
  clientName: string;
  title: string;
  type: string;
  uploadDate: string;
  fileName: string;
  fileData?: string; // Base64 string del file PDF
}

export interface TimeSlot {
  time: string;
  available: boolean;
}

export interface Notification {
  id: string;
  type: 'success' | 'info' | 'error';
  message: string;
  timestamp: string;
}
