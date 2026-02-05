
import React, { useState } from 'react';
import { User, Appointment } from '../types';
import { ICONS } from '../constants';

interface TrainerScheduleProps {
  user: User;
  appointments: Appointment[];
  onUpdateAppointments: (apps: Appointment[]) => void;
}

const TrainerSchedule: React.FC<TrainerScheduleProps> = ({ user, appointments, onUpdateAppointments }) => {
  // Cambiato il filtro predefinito in 'all' per mostrare tutto lo storico in memoria
  const [filter, setFilter] = useState<'all' | 'today' | 'upcoming'>('all');

  // Filtriamo prima per utente (se cliente) e poi per periodo
  const filteredApps = appointments
    .filter(a => {
      // Se è un cliente, deve vedere solo le PROPRIE sessioni
      if (user.role === 'client' && a.clientId !== user.id) {
        return false;
      }
      
      const today = new Date().toISOString().split('T')[0];
      if (filter === 'today') return a.date === today;
      if (filter === 'upcoming') return new Date(a.date) >= new Date();
      return true;
    })
    .sort((a, b) => {
      // Ordiniamo per data decrescente (le più recenti/future in alto)
      return new Date(`${b.date}T${b.time}`).getTime() - new Date(`${a.date}T${a.time}`).getTime();
    });

  const deleteAppointment = (id: string) => {
    if (window.confirm('Sei sicuro di voler cancellare questa prenotazione?')) {
      const updated = appointments.filter(a => a.id !== id);
      onUpdateAppointments(updated);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            {user.role === 'trainer' ? 'Gestione Sessioni Globali' : 'Il Tuo Storico Sessioni'}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Visualizzazione di tutte le sessioni salvate nel sistema.
          </p>
        </div>
        <div className="flex bg-slate-50 p-1 rounded-lg">
          {(['all', 'today', 'upcoming'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${
                filter === f ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              {f === 'all' ? 'Tutte' : f === 'today' ? 'Oggi' : 'Prossime'}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50 text-slate-500 text-[10px] font-bold uppercase tracking-widest">
              <th className="px-6 py-4">Data & Ora</th>
              <th className="px-6 py-4">{user.role === 'trainer' ? 'Cliente' : 'Dettagli'}</th>
              <th className="px-6 py-4">Obiettivo</th>
              <th className="px-6 py-4 text-right">Azioni</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredApps.length > 0 ? filteredApps.map(app => (
              <tr key={app.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-800">{new Date(app.date).toLocaleDateString('it-IT')}</span>
                    <span className="text-xs text-slate-500">{app.time} (60 min)</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  {user.role === 'trainer' ? (
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-[10px] font-bold text-indigo-600 border border-indigo-100">
                        {app.clientFirstName[0]}{app.clientLastName[0]}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-700 text-sm">{app.clientFirstName} {app.clientLastName}</span>
                        <span className="text-[10px] text-slate-400 truncate max-w-[120px]">
                          {app.clientEmail}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-indigo-600">
                      {ICONS.Dumbbell}
                      <span className="text-sm font-semibold">Sessione PT</span>
                    </div>
                  )}
                </td>
                <td className="px-6 py-4">
                  <span className={`text-[10px] px-2 py-1 rounded-full font-bold uppercase tracking-tighter ${
                    app.goal.includes('Peso') ? 'bg-amber-50 text-amber-600' : 'bg-indigo-50 text-indigo-600'
                  }`}>
                    {app.goal}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button 
                    onClick={() => deleteAppointment(app.id)}
                    className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                    title="Cancella sessione"
                  >
                    {ICONS.X}
                  </button>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={4} className="px-6 py-20 text-center">
                  <div className="flex flex-col items-center gap-2 opacity-30">
                    {ICONS.Calendar}
                    <p className="text-sm font-medium">Nessuna sessione trovata in questo filtro.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      
      <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
        <p className="text-[10px] text-slate-400 font-medium">
          Mostrate {filteredApps.length} sessioni su {user.role === 'trainer' ? appointments.length : appointments.filter(a => a.clientId === user.id).length} totali.
        </p>
        <div className="flex gap-1">
          <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
          <div className="w-2 h-2 rounded-full bg-slate-200"></div>
        </div>
      </div>
    </div>
  );
};

export default TrainerSchedule;
