
import React, { useState } from 'react';
import { User } from '../types';
import { ICONS } from '../constants';

interface ClientManagementProps {
  users: User[];
  onUpdateUsers: (users: User[]) => void;
}

const ClientManagement: React.FC<ClientManagementProps> = ({ users, onUpdateUsers }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [isDeleteMode, setIsDeleteMode] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [lastGeneratedPass, setLastGeneratedPass] = useState<string | null>(null);
  const [localSuccess, setLocalSuccess] = useState<string | null>(null);

  const clients = users.filter(u => u.role === 'client');

  const generateTempPassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let pass = '';
    for (let i = 0; i < 6; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return pass;
  };

  const handleAddClient = (e: React.FormEvent) => {
    e.preventDefault();
    const lowerEmail = email.toLowerCase().trim();
    
    if (users.find(u => u.email === lowerEmail)) {
      alert('Un utente con questa email esiste già.');
      return;
    }

    const tempPass = generateTempPassword();
    const stableId = `client-${btoa(lowerEmail).substring(0, 12).replace(/[/+=]/g, '')}`;
    
    const newUser: User = {
      id: stableId,
      firstName,
      lastName,
      name: `${firstName} ${lastName}`,
      email: lowerEmail,
      phone,
      role: 'client',
      tempPassword: tempPass,
      password: tempPass,
      isPasswordTemp: true
    };

    onUpdateUsers([...users, newUser]);
    setLastGeneratedPass(tempPass);
    
    setFirstName('');
    setLastName('');
    setEmail('');
    setPhone('');
    setShowAddForm(false);
  };

  const handleDeleteClient = (clientId: string) => {
    // Troviamo il cliente direttamente nella lista corrente passata come prop
    const clientToDelete = users.find(u => u.id === clientId);
    if (!clientToDelete) return;

    if (window.confirm(`Sei sicuro di voler eliminare definitivamente ${clientToDelete.name}?`)) {
      // Filtriamo la lista utenti complessiva
      const newList = users.filter(u => u.id !== clientId);
      
      // Chiamiamo la funzione di aggiornamento del padre
      onUpdateUsers(newList);
      
      setLocalSuccess(`Cliente ${clientToDelete.name} rimosso con successo.`);
      setTimeout(() => setLocalSuccess(null), 3000);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Anagrafica Clienti</h2>
          <p className="text-sm text-slate-400 mt-1">Gestisci i profili e gli accessi dei tuoi atleti.</p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <button 
            type="button"
            onClick={() => {
              setIsDeleteMode(!isDeleteMode);
              setShowAddForm(false);
              setLastGeneratedPass(null);
            }}
            className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold transition-all shadow-md active:scale-95 ${
              isDeleteMode 
              ? 'bg-red-600 text-white hover:bg-red-700' 
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-500 hover:border-red-200'
            }`}
          >
            <span className="pointer-events-none">{isDeleteMode ? ICONS.Check : ICONS.Trash}</span>
            {isDeleteMode ? 'Esci da Rimozione' : 'Cancella Cliente'}
          </button>
          <button 
            type="button"
            onClick={() => {
              setShowAddForm(!showAddForm);
              setIsDeleteMode(false);
              setLastGeneratedPass(null);
            }}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-md active:scale-95"
          >
            <span className="pointer-events-none">{showAddForm ? ICONS.X : ICONS.Plus}</span>
            {showAddForm ? 'Annulla' : 'Aggiungi Cliente'}
          </button>
        </div>
      </div>

      {localSuccess && (
        <div className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg animate-in fade-in slide-in-from-top-2 flex items-center gap-3">
          {ICONS.Check} {localSuccess}
        </div>
      )}

      {isDeleteMode && (
        <div className="bg-red-50 border border-red-200 p-4 rounded-2xl animate-in slide-in-from-top-2 flex items-center gap-3">
          <div className="p-2 bg-red-100 text-red-600 rounded-full animate-pulse">
            {ICONS.Trash}
          </div>
          <p className="text-red-700 text-sm font-bold">
            MODALITÀ CANCELLAZIONE ATTIVA: Clicca sul cestino rosso accanto al cliente per rimuoverlo.
          </p>
        </div>
      )}

      {lastGeneratedPass && (
        <div className="bg-emerald-50 border border-emerald-200 p-6 rounded-2xl animate-in zoom-in-95 duration-300">
          <div className="flex items-center gap-3 text-emerald-700 mb-2">
            <div className="bg-emerald-500 text-white p-1 rounded-full">{ICONS.Check}</div>
            <h3 className="font-bold">Cliente registrato!</h3>
          </div>
          <p className="text-emerald-600 text-sm mb-4">Comunica questa password al cliente per il primo accesso:</p>
          <div className="bg-white border-2 border-dashed border-emerald-200 p-4 rounded-xl text-center">
            <span className="text-3xl font-black tracking-[0.5em] text-emerald-700 uppercase">{lastGeneratedPass}</span>
          </div>
          <button onClick={() => setLastGeneratedPass(null)} className="mt-4 text-xs font-bold text-emerald-600 hover:underline">Chiudi avviso</button>
        </div>
      )}

      {showAddForm && (
        <div className="bg-white p-8 rounded-2xl border border-indigo-100 shadow-xl animate-in slide-in-from-top-4 duration-300">
          <form onSubmit={handleAddClient} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase">Nome</label>
                <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="Mario" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" required />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase">Cognome</label>
                <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Rossi" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" required />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase">Email</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="mario.rossi@email.com" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" required />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase">Telefono</label>
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="3331234567" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
            </div>
            <button type="submit" className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 shadow-lg transition-all active:scale-[0.98]">
              Registra e Genera Password
            </button>
          </form>
        </div>
      )}

      <div className={`bg-white rounded-2xl border transition-all duration-300 overflow-hidden shadow-sm ${isDeleteMode ? 'border-red-400 ring-4 ring-red-50' : 'border-slate-100'}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-[10px] font-bold uppercase tracking-widest">
                <th className="px-6 py-4">Nome Atleta</th>
                <th className="px-6 py-4">Status Accesso</th>
                <th className="px-6 py-4 text-right">Azione</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {clients.length > 0 ? clients.map(client => (
                <tr key={client.id} className={`transition-colors ${isDeleteMode ? 'bg-red-50/20 hover:bg-red-50/50' : 'hover:bg-slate-50/50'}`}>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold border transition-all ${
                        isDeleteMode ? 'bg-red-100 text-red-600 border-red-200' : 'bg-indigo-50 text-indigo-600 border-indigo-100'
                      }`}>
                        {client.firstName[0]}{client.lastName[0]}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-800">{client.firstName} {client.lastName}</span>
                        <span className="text-[10px] text-slate-400">{client.email}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {client.isPasswordTemp ? (
                      <span className="text-[10px] bg-amber-50 text-amber-600 px-2 py-1 rounded-md font-bold uppercase tracking-tight border border-amber-100">
                        In attesa di primo accesso
                      </span>
                    ) : (
                      <span className="text-[10px] bg-emerald-50 text-emerald-600 px-2 py-1 rounded-md font-bold uppercase tracking-tight border border-emerald-100">
                        Account Attivo
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      type="button"
                      onClick={() => handleDeleteClient(client.id)}
                      className={`p-3 rounded-xl transition-all cursor-pointer ${
                        isDeleteMode 
                        ? 'text-white bg-red-600 hover:bg-red-700 shadow-lg scale-110 active:scale-90' 
                        : 'text-slate-300 hover:text-red-500 hover:bg-red-50'
                      }`}
                      title="Elimina definitivamente questo cliente"
                    >
                      <span className="pointer-events-none">{ICONS.Trash}</span>
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={3} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-2 opacity-30">
                      {ICONS.Users}
                      <p className="text-sm font-medium">Nessun cliente in anagrafica.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ClientManagement;
