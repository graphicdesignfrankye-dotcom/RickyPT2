
import React from 'react';
import { User, Appointment } from '../types';
import { ICONS } from '../constants';

interface DashboardProps {
  user: User;
  appointments: Appointment[];
  onEditAppointment?: (app: Appointment) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, appointments, onEditAppointment }) => {
  const today = new Date().toISOString().split('T')[0];
  
  const userAppointments = user.role === 'trainer' 
    ? appointments 
    : appointments.filter(a => a.clientId === user.id);

  // Calcolo lezioni completate (passate) e future
  const completedSessions = userAppointments.filter(a => a.date < today);
  const upcomingSessions = userAppointments.filter(a => a.date >= today);
  
  const upcoming = upcomingSessions.sort((a, b) => 
    new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime()
  );

  const StatsCard = ({ title, value, icon, color }: { title: string, value: string | number, icon: React.ReactNode, color: string }) => (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
      <div>
        <p className="text-slate-500 text-sm font-medium">{title}</p>
        <h3 className="text-2xl font-bold mt-1 text-slate-800">{value}</h3>
      </div>
      <div className={`${color} p-3 rounded-xl`}>
        {icon}
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Stats Section */}
      <div className={`grid grid-cols-1 ${user.role === 'trainer' ? 'md:grid-cols-3' : 'md:grid-cols-3'} gap-6`}>
        {user.role === 'trainer' ? (
          <>
            <StatsCard 
              title="Sessioni Totali" 
              value={appointments.length} 
              icon={ICONS.Calendar} 
              color="bg-indigo-50 text-indigo-600" 
            />
            <StatsCard 
              title="Ore Erogate" 
              value={completedSessions.length * 1} 
              icon={ICONS.Clock} 
              color="bg-emerald-50 text-emerald-600" 
            />
            <StatsCard 
              title="Clienti Attivi" 
              value={[...new Set(appointments.map(a => a.clientId))].length} 
              icon={ICONS.Users} 
              color="bg-amber-50 text-amber-600" 
            />
          </>
        ) : (
          <>
            <StatsCard 
              title="Lezioni Fatte" 
              value={completedSessions.length} 
              icon={ICONS.Check} 
              color="bg-emerald-50 text-emerald-600" 
            />
            <StatsCard 
              title="Ore Allenamento" 
              value={completedSessions.length * 1} 
              icon={ICONS.Clock} 
              color="bg-indigo-50 text-indigo-600" 
            />
            <StatsCard 
              title="Sessioni Prenotate" 
              value={userAppointments.length} 
              icon={ICONS.Calendar} 
              color="bg-slate-50 text-slate-600" 
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Next Session */}
        <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-full -mr-16 -mt-16 z-0"></div>
          <div className="relative z-10">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              Prossimo Appuntamento
              <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full">Prossimamente</span>
            </h2>
            {upcoming.length > 0 ? (
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between p-6 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex gap-4 items-center">
                  <div className="bg-white p-3 rounded-lg shadow-sm border border-slate-200 text-center min-w-[70px]">
                    <span className="block text-xs text-slate-400 font-bold uppercase">{new Date(upcoming[0].date).toLocaleDateString('it-IT', { month: 'short' })}</span>
                    <span className="block text-2xl font-black text-slate-800">{new Date(upcoming[0].date).getDate()}</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-lg text-slate-800">{upcoming[0].goal}</h4>
                    <p className="text-slate-500 flex items-center gap-1 text-sm">
                      {ICONS.Clock} {upcoming[0].time} • {user.role === 'trainer' ? `${upcoming[0].clientFirstName} ${upcoming[0].clientLastName}` : 'Con Ricky PT'}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => onEditAppointment && onEditAppointment(upcoming[0])}
                  className="mt-4 md:mt-0 px-6 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold shadow-md hover:bg-indigo-700 transition-colors"
                >
                  Modifica
                </button>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-slate-400">Nessun appuntamento imminente.</p>
                {user.role === 'client' && (
                  <button className="mt-4 text-indigo-600 font-bold flex items-center gap-2 mx-auto hover:gap-3 transition-all">
                    Prenota ora {ICONS.ArrowRight}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Motivational / AI Tip */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-8 rounded-2xl text-white shadow-xl shadow-slate-200">
          <div className="flex justify-between items-start mb-6">
            <h2 className="text-xl font-bold flex items-center gap-2 text-indigo-300">
              {ICONS.Sparkles} Ricky AI Insight
            </h2>
          </div>
          <div className="space-y-4">
            <p className="text-slate-300 italic leading-relaxed">
              "Il successo non è definitivo, il fallimento non è fatale: è il coraggio di continuare che conta."
            </p>
            <div className="bg-white/10 p-4 rounded-xl border border-white/10">
              <h4 className="text-sm font-bold uppercase tracking-wider text-indigo-400 mb-2">Progressi Recenti</h4>
              <p className="text-sm text-slate-100">
                {user.role === 'client' 
                  ? `Hai completato ${completedSessions.length} sessioni. Continua così per raggiungere il tuo obiettivo di ${userAppointments[0]?.goal || 'tonificazione'}!`
                  : `Oggi hai ${upcomingSessions.filter(a => a.date === today).length} sessioni in programma. Ottima gestione del tempo!`}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
