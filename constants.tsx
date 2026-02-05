
import React from 'react';
import { 
  Calendar, 
  Users, 
  Clock, 
  CheckCircle, 
  Dumbbell, 
  User as UserIcon, 
  Settings, 
  Plus, 
  ChevronRight, 
  Mail, 
  Sparkles,
  ArrowRight,
  LogOut,
  Bell,
  Menu,
  X,
  FileText,
  Download,
  Trash2
} from 'lucide-react';

export const ICONS = {
  Calendar: <Calendar className="w-5 h-5" />,
  Users: <Users className="w-5 h-5" />,
  Clock: <Clock className="w-5 h-5" />,
  Check: <CheckCircle className="w-5 h-5" />,
  Dumbbell: <Dumbbell className="w-5 h-5 text-emerald-500" />,
  User: <UserIcon className="w-5 h-5" />,
  Settings: <Settings className="w-5 h-5" />,
  Plus: <Plus className="w-5 h-5" />,
  ChevronRight: <ChevronRight className="w-4 h-4" />,
  Mail: <Mail className="w-4 h-4" />,
  Sparkles: <Sparkles className="w-4 h-4 text-indigo-500" />,
  ArrowRight: <ArrowRight className="w-4 h-4" />,
  LogOut: <LogOut className="w-5 h-5" />,
  Bell: <Bell className="w-5 h-5" />,
  Menu: <Menu className="w-6 h-6" />,
  X: <X className="w-6 h-6" />,
  FileText: <FileText className="w-5 h-5" />,
  Download: <Download className="w-4 h-4" />,
  Trash: <Trash2 className="w-4 h-4" />
};

export const TRAINER_WORK_HOURS = [
  "08:00", "09:00", "10:00", "11:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"
];

export const GOAL_OPTIONS = [
  "Perdita di Peso",
  "Aumento Massa Muscolare",
  "Tonificazione",
  "Preparazione Atletica",
  "Recupero Funzionale",
  "Powerlifting / Forza"
];
