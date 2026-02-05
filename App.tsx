
import React, { useState, useEffect, useCallback } from 'react';
import { User, Appointment, Document as DocType } from './types';
import { ICONS } from './constants';
import Dashboard from './components/Dashboard';
import BookingView from './components/BookingView';
import TrainerSchedule from './components/TrainerSchedule';
import CalendarView from './components/CalendarView';
import Login from './components/Login';
import Sidebar from './components/Sidebar';
import NotificationCenter from './components/NotificationCenter';
import DocumentsView from './components/DocumentsView';
import ClientManagement from './components/ClientManagement';
import SettingsView from './components/SettingsView';

const App: React.FC = () => {
  // Inizializzazione sincrona per evitare sovrascritture di stati vuoti
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('rickypt_users');
    return saved ? JSON.parse(saved) : [];
  });

  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const saved = localStorage.getItem('rickypt_appointments');
    return saved ? JSON.parse(saved) : [];
  });

  const [documents, setDocuments] = useState<DocType[]>(() => {
    const saved = localStorage.getItem('rickypt_documents');
    return saved ? JSON.parse(saved) : [];
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('rickypt_session_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [activeTab, setActiveTab] = useState<'dashboard' | 'booking' | 'schedule' | 'calendar' | 'settings' | 'documents' | 'clients'>('dashboard');
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);

  // Sync effect: salva ogni volta che uno stato cambia (backup di sicurezza)
  useEffect(() => {
    localStorage.setItem('rickypt_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('rickypt_appointments', JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    localStorage.setItem('rickypt_documents', JSON.stringify(documents));
  }, [documents]);

  const handleBookingComplete = useCallback((app: Appointment) => {
    setAppointments(prev => {
      const exists = prev.find(a => a.id === app.id);
      const updated = exists ? prev.map(a => a.id === app.id ? app : a) : [...prev, app];
      return updated;
    });
    
    const notification = {
      id: Date.now().toString(),
      type: 'success',
      message: editingAppointment ? `Sessione aggiornata.` : `Nuova prenotazione da ${app.clientFirstName}.`,
      timestamp: new Date().toLocaleTimeString()
    };
    setNotifications(prev => [notification, ...prev]);
    setEditingAppointment(null);
    setActiveTab('dashboard');
  }, [editingAppointment]);

  const updateAppointments = (updatedList: Appointment[]) => {
    setAppointments(updatedList);
  };

  const addDocument = (newDoc: DocType) => {
    setDocuments(prev => [...prev, newDoc]);
  };

  const deleteDocument = (id: string) => {
    setDocuments(prev => prev.filter(d => d.id !== id));
  };

  const handleUpdateUsers = (updatedUsers: User[]) => {
    // Usiamo la funzione di aggiornamento funzionale per evitare problemi di stato asincrono
    setUsers(updatedUsers);
  };

  const handleUpdateCurrentUser = (updatedUser: User) => {
    setCurrentUser(updatedUser);
    localStorage.setItem('rickypt_session_user', JSON.stringify(updatedUser));
    setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
  };

  const importFullData = (data: { users: User[], appointments: Appointment[], documents: DocType[] }) => {
    if (data.users) setUsers(data.users);
    if (data.appointments) setAppointments(data.appointments);
    if (data.documents) setDocuments(data.documents);
    
    const notification = {
      id: Date.now().toString(),
      type: 'success',
      message: `Database ripristinato con successo!`,
      timestamp: new Date().toLocaleTimeString()
    };
    setNotifications(prev => [notification, ...prev]);
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('rickypt_session_user', JSON.stringify(user));
    if (user.role === 'client') {
      setUsers(prev => {
        if (!prev.find(u => u.email === user.email)) {
          return [...prev, user];
        }
        return prev;
      });
    }
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('rickypt_session_user');
    setCurrentUser(null);
    setActiveTab('dashboard');
    setIsMobileMenuOpen(false);
  };

  const startEditing = (app: Appointment) => {
    setEditingAppointment(app);
    setActiveTab('booking');
  };

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar 
        role={currentUser.role} 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
        onLogout={handleLogout} 
        userName={currentUser.name}
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />

      <main className="flex-1 flex flex-col p-4 md:p-8 lg:p-12 overflow-y-auto custom-scrollbar relative">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div className="flex items-center justify-between w-full md:w-auto">
            <div className="flex items-center gap-3">
              <button onClick={() => setIsMobileMenuOpen(true)} className="md:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-200 rounded-lg transition-colors">{ICONS.Menu}</button>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-800 uppercase">
                  {activeTab === 'dashboard' && 'Dashboard'}
                  {activeTab === 'booking' && 'Prenotazione'}
                  {activeTab === 'schedule' && 'Sessioni'}
                  {activeTab === 'calendar' && 'Calendario'}
                  {activeTab === 'settings' && 'Impostazioni'}
                  {activeTab === 'documents' && 'Documenti'}
                  {activeTab === 'clients' && 'Clienti'}
                </h1>
              </div>
            </div>
            <div className="md:hidden flex items-center gap-2">
              <NotificationCenter notifications={notifications} />
              <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold">{currentUser.firstName.charAt(0)}</div>
            </div>
          </div>
          <div className="flex gap-3 items-center">
            <div className="hidden md:flex gap-2 items-center">
              <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all shadow-sm">
                <span className="rotate-180">{ICONS.LogOut}</span> Esci
              </button>
              <NotificationCenter notifications={notifications} />
            </div>
          </div>
        </header>

        <section className="flex-1">
          {activeTab === 'dashboard' && <Dashboard user={currentUser} appointments={appointments} onEditAppointment={startEditing} />}
          {activeTab === 'booking' && <BookingView user={currentUser} onBookingComplete={handleBookingComplete} existingAppointments={appointments} editingAppointment={editingAppointment} />}
          {activeTab === 'schedule' && <TrainerSchedule user={currentUser} appointments={appointments} onUpdateAppointments={updateAppointments} />}
          {activeTab === 'calendar' && <CalendarView user={currentUser} appointments={appointments} />}
          {activeTab === 'documents' && <DocumentsView user={currentUser} documents={documents} appointments={appointments} onAddDocument={addDocument} onDeleteDocument={deleteDocument} />}
          {activeTab === 'clients' && <ClientManagement users={users} onUpdateUsers={handleUpdateUsers} />}
          {activeTab === 'settings' && (
            <SettingsView 
              user={currentUser} 
              onUpdateUser={handleUpdateCurrentUser} 
              onImportData={importFullData}
              allData={{ users, appointments, documents }}
            />
          )}
        </section>
      </main>
    </div>
  );
};

export default App;
