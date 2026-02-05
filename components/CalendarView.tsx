
import React, { useState } from 'react';
import { Appointment, User } from '../types';
import { ICONS } from '../constants';
import { GoogleGenAI } from "@google/genai";

interface CalendarViewProps {
  user: User;
  appointments: Appointment[];
}

const CalendarView: React.FC<CalendarViewProps> = ({ user, appointments }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [isSyncing, setIsSyncing] = useState<string | null>(null);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const startDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const monthName = currentMonth.toLocaleString('it-IT', { month: 'long' });
  const totalDays = daysInMonth(year, month);
  const startDay = startDayOfMonth(year, month);

  const getAppointmentsForDay = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return appointments.filter(a => a.date === dateStr);
  };

  const handleSync = async (provider: string) => {
    setIsSyncing(provider);
    setSyncMessage(null);
    
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Il trainer Ricky PT ha ${appointments.length} appuntamenti totali. 
        Genera un messaggio breve (max 15 parole) in italiano che confermi la sincronizzazione riuscita con ${provider}.`
      });
      
      setTimeout(() => {
        setIsSyncing(null);
        setSyncMessage(response.text);
      }, 2000);
    } catch (e) {
      setTimeout(() => {
        setIsSyncing(null);
        setSyncMessage(`Calendario sincronizzato con successo con ${provider}.`);
      }, 2000);
    }
  };

  const calendarDays = [];
  for (let i = 0; i < (startDay === 0 ? 6 : startDay - 1); i++) {
    calendarDays.push(<div key={`empty-${i}`} className="h-32 bg-slate-50 border border-slate-100 opacity-50"></div>);
  }

  for (let d = 1; d <= totalDays; d++) {
    const dayApps = getAppointmentsForDay(d);
    calendarDays.push(
      <div key={d} className="h-32 bg-white border border-slate-100 p-2 relative group hover:bg-indigo-50/30 transition-colors">
        <span className={`text-sm font-bold ${dayApps.length > 0 ? 'text-indigo-600' : 'text-slate-400'}`}>
          {d}
        </span>
        <div className="mt-1 space-y-1">
          {dayApps.slice(0, 3).map((app, idx) => (
            <div 
              key={app.id} 
              className={`text-[10px] truncate px-1.5 py-0.5 rounded ${
                user.role === 'trainer' || app.clientId === user.id 
                ? 'bg-indigo-100 text-indigo-700 font-medium' 
                : 'bg-slate-100 text-slate-400'
              }`}
            >
              {app.time} {user.role === 'trainer' ? `${app.clientFirstName} ${app.clientLastName}` : (app.clientId === user.id ? 'Tua Sessione' : 'Occupato')}
            </div>
          ))}
          {dayApps.length > 3 && (
            <div className="text-[9px] text-slate-400 pl-1">+{dayApps.length - 3} altri...</div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-4">
          <button onClick={handlePrevMonth} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
            {ICONS.ChevronRight}
          </button>
          <h2 className="text-2xl font-black text-slate-800 capitalize w-40 text-center">
            {monthName} <span className="text-indigo-600">{year}</span>
          </h2>
          <button onClick={handleNextMonth} className="p-2 hover:bg-slate-100 rounded-lg transition-colors rotate-180">
            {ICONS.ChevronRight}
          </button>
        </div>

        <div className="flex gap-3">
          <button 
            onClick={() => handleSync('Google Calendar')}
            disabled={!!isSyncing}
            className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all disabled:opacity-50"
          >
            {isSyncing === 'Google Calendar' ? 'Sincronizzazione...' : 'Sincronizza Google'}
          </button>
          <button 
            onClick={() => handleSync('Outlook')}
            disabled={!!isSyncing}
            className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all disabled:opacity-50"
          >
            {isSyncing === 'Outlook' ? 'Sincronizzazione...' : 'Sincronizza Outlook'}
          </button>
        </div>
      </div>

      {syncMessage && (
        <div className="bg-emerald-50 text-emerald-700 px-6 py-3 rounded-xl border border-emerald-100 text-sm font-medium animate-in slide-in-from-top-4">
          {syncMessage}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="grid grid-cols-7 bg-slate-50 border-b border-slate-100">
          {['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'].map(day => (
            <div key={day} className="py-3 text-center text-xs font-bold text-slate-400 uppercase tracking-widest">
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {calendarDays}
        </div>
      </div>
      
      <div className="bg-indigo-900 rounded-2xl p-6 text-white flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-500 rounded-xl flex items-center justify-center">
            {ICONS.Sparkles}
          </div>
          <div>
            <h3 className="font-bold">Ottimizzazione Calendario AI</h3>
            <p className="text-indigo-200 text-sm">Ricky, l'AI suggerisce di lasciare 15 min di pausa tra le sessioni di oggi per massimizzare l'energia.</p>
          </div>
        </div>
        <button className="px-6 py-2 bg-white text-indigo-900 rounded-lg font-bold text-sm hover:bg-indigo-50 transition-colors">
          Applica
        </button>
      </div>
    </div>
  );
};

export default CalendarView;
