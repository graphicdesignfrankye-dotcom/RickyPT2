
import React, { useState, useRef } from 'react';
import { User, Appointment, Document as DocType } from '../types';
import { ICONS } from '../constants';

interface SettingsViewProps {
  user: User;
  onUpdateUser: (user: User) => void;
  onImportData: (data: any) => void;
  allData: { users: User[], appointments: Appointment[], documents: DocType[] };
}

const SettingsView: React.FC<SettingsViewProps> = ({ user, onUpdateUser, onImportData, allData }) => {
  const [mode, setMode] = useState<'view' | 'edit-profile' | 'change-password' | 'backup' | 'superuser'>('view');
  const [isSuperuser, setIsSuperuser] = useState(false);
  const [superuserPass, setSuperuserPass] = useState('');
  const [pasteData, setPasteData] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const masterFileInputRef = useRef<HTMLInputElement>(null);
  
  // Profile & Password states
  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setLastName] = useState(user.lastName);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone || '');
  
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const updatedUser: User = {
      ...user,
      firstName,
      lastName,
      name: `${firstName} ${lastName}`,
      email: email.toLowerCase().trim(),
      phone
    };
    onUpdateUser(updatedUser);
    setSuccess('Profilo aggiornato con successo!');
    setTimeout(() => { setMode('view'); setSuccess(''); }, 1500);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (oldPassword !== user.password) {
      setError('La vecchia password inserita non è corretta.');
      return;
    }

    if (newPassword.length < 6) {
      setError('La nuova password deve essere di almeno 6 caratteri.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Le nuove password non coincidono.');
      return;
    }

    const updatedUser: User = {
      ...user,
      password: newPassword,
      isPasswordTemp: false
    };

    onUpdateUser(updatedUser);
    setSuccess('Password aggiornata con successo!');
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setTimeout(() => { setMode('view'); setSuccess(''); }, 1500);
  };

  const activateSuperuser = (e: React.FormEvent) => {
    e.preventDefault();
    if (superuserPass === 'super-ricky') {
      setIsSuperuser(true);
      setSuccess('Modalità Superuser Attivata!');
      setMode('view');
      setSuperuserPass('');
    } else {
      setError('Accesso Superuser negato.');
    }
  };

  const handleExportData = () => {
    const dataStr = JSON.stringify(allData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rickypt_full_backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    setSuccess('Backup completo esportato!');
  };

  const handleMasterImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const jsonData = JSON.parse(event.target?.result as string);
        if (jsonData.users || jsonData.appointments) {
          onImportData(jsonData);
          setSuccess('Database Master importato con successo!');
        } else {
          setError('Il file non contiene dati validi (users o appointments).');
        }
      } catch (err) {
        setError('Errore durante la lettura del file JSON.');
      }
    };
    reader.readAsText(file);
    // Reset input
    e.target.value = '';
  };

  const exportCSV = (type: 'users' | 'appointments') => {
    let csvContent = "";
    if (type === 'users') {
      csvContent = "ID,Nome,Cognome,Email,Telefono,Ruolo,Password\n";
      allData.users.forEach(u => {
        csvContent += `${u.id},${u.firstName},${u.lastName},${u.email},${u.phone || ''},${u.role},${u.password || ''}\n`;
      });
    } else {
      csvContent = "ID,Cliente,Data,Ora,Obiettivo,Stato\n";
      allData.appointments.forEach(a => {
        csvContent += `${a.id},${a.clientFirstName} ${a.clientLastName},${a.date},${a.time},${a.goal},${a.status}\n`;
      });
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute("href", url);
    link.setAttribute("download", `rickypt_${type}_${new Date().toISOString().split('T')[0]}.csv`);
    link.click();
    setSuccess(`Esportazione CSV ${type} completata!`);
  };

  const handleCopyToClipboard = () => {
    const dataStr = JSON.stringify(allData);
    navigator.clipboard.writeText(dataStr).then(() => {
      setSuccess('Backup copiato negli appunti!');
      setTimeout(() => setSuccess(''), 2000);
    });
  };

  const handlePasteRestore = () => {
    try {
      const jsonData = JSON.parse(pasteData);
      if (jsonData.users && Array.isArray(jsonData.users)) {
        onImportData(jsonData);
        setSuccess('Dati ripristinati con successo!');
        setPasteData('');
        setTimeout(() => setSuccess(''), 2000);
      } else {
        setError('Stringa di backup non valida.');
      }
    } catch (e) {
      setError('Errore nel formato dei dati incollati.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500 pb-20">
      {/* Profilo Header */}
      <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
        {isSuperuser && (
          <div className="absolute top-0 right-0 bg-indigo-600 text-white px-4 py-1 text-[10px] font-black uppercase tracking-[0.2em] rounded-bl-xl shadow-lg z-20">
            SUPERUSER ACTIVE
          </div>
        )}
        <div className="w-24 h-24 rounded-3xl bg-indigo-600 flex items-center justify-center text-white text-3xl font-black shadow-xl shadow-indigo-100">
          {user.firstName[0]}{user.lastName[0]}
        </div>
        <div className="flex-1 text-center md:text-left">
          <h2 className="text-2xl font-bold text-slate-800">{user.name}</h2>
          <p className="text-slate-400 font-medium uppercase text-xs tracking-widest">
            {isSuperuser ? 'Super Administrator' : (user.role === 'trainer' ? 'Personal Trainer' : 'Atleta Hub')}
          </p>
        </div>
        <div className="flex gap-2">
           {user.role === 'trainer' && !isSuperuser && (
             <button onClick={() => setMode('superuser')} title="Attiva Superuser" className="p-3 bg-slate-50 text-slate-400 rounded-xl border border-slate-200 hover:bg-indigo-50 hover:text-indigo-600 transition-all">
               {ICONS.Sparkles}
             </button>
           )}
           {user.role === 'trainer' && (
             <button onClick={() => setMode('backup')} title="Backup Dati" className="p-3 bg-slate-50 text-slate-600 rounded-xl border border-slate-200 hover:bg-emerald-50 hover:text-emerald-600 transition-all">
               {ICONS.Download}
             </button>
           )}
        </div>
      </div>

      {mode === 'view' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-bottom-4 duration-500">
          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm flex flex-col justify-between hover:border-indigo-200 transition-all group">
            <div className="mb-6">
              <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mb-4 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                {ICONS.User}
              </div>
              <h3 className="text-xl font-bold text-slate-800">Modifica Profilo</h3>
              <p className="text-sm text-slate-400 mt-2">Aggiorna il tuo nome, cognome, email e numero di telefono.</p>
            </div>
            <button onClick={() => setMode('edit-profile')} className="w-full py-4 bg-slate-50 text-slate-700 font-bold rounded-2xl border border-slate-200 hover:bg-indigo-600 hover:text-white transition-all">
              Modifica Profilo
            </button>
          </div>

          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm flex flex-col justify-between hover:border-amber-200 transition-all group">
            <div className="mb-6">
              <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center mb-4 group-hover:bg-amber-500 group-hover:text-white transition-all">
                {ICONS.Settings}
              </div>
              <h3 className="text-xl font-bold text-slate-800">Sicurezza Account</h3>
              <p className="text-sm text-slate-400 mt-2">Cambia la tua password di accesso per mantenere l'account protetto.</p>
            </div>
            <button onClick={() => setMode('change-password')} className="w-full py-4 bg-slate-50 text-slate-700 font-bold rounded-2xl border border-slate-200 hover:bg-amber-500 hover:text-white transition-all">
              Modifica Password
            </button>
          </div>

          {isSuperuser && (
            <div className="col-span-full bg-indigo-900 rounded-3xl p-8 text-white shadow-2xl animate-in zoom-in-95">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-white/10 rounded-2xl">{ICONS.Sparkles}</div>
                  <div>
                    <h3 className="text-xl font-bold">Strumenti Superuser</h3>
                    <p className="text-indigo-300 text-sm">Accesso ai dati grezzi e gestione database avanzata.</p>
                  </div>
                </div>
                <button onClick={() => setIsSuperuser(false)} className="text-[10px] font-black uppercase tracking-widest border border-white/20 px-3 py-1 rounded-lg hover:bg-white/10 transition-all">Disattiva</button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white/5 p-5 rounded-2xl border border-white/10 flex flex-col justify-between">
                  <h4 className="font-bold text-sm mb-4">Esportazione CSV</h4>
                  <div className="space-y-2">
                    <button onClick={() => exportCSV('users')} className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-bold transition-all">Clienti (con PWD)</button>
                    <button onClick={() => exportCSV('appointments')} className="w-full py-2 bg-slate-700 hover:bg-slate-600 rounded-xl text-xs font-bold transition-all">Appuntamenti</button>
                  </div>
                </div>
                
                <div className="bg-white/5 p-5 rounded-2xl border border-white/10 flex flex-col justify-between">
                  <h4 className="font-bold text-sm mb-4">Gestione Master</h4>
                  <div className="space-y-2">
                    <button onClick={handleExportData} className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 rounded-xl text-xs font-bold transition-all">Esporta JSON</button>
                    <button onClick={() => masterFileInputRef.current?.click()} className="w-full py-2 bg-white/10 border border-white/20 hover:bg-white/20 rounded-xl text-xs font-bold transition-all">Importa JSON</button>
                    <input type="file" ref={masterFileInputRef} onChange={handleMasterImportFile} accept=".json" className="hidden" />
                  </div>
                </div>

                <div className="bg-white/5 p-5 rounded-2xl border border-white/10 flex flex-col justify-between">
                  <h4 className="font-bold text-sm mb-4">Database Stats</h4>
                  <div className="space-y-1">
                    <p className="text-[10px] text-indigo-300 uppercase">Utenti: {allData.users.length}</p>
                    <p className="text-[10px] text-indigo-300 uppercase">Appuntamenti: {allData.appointments.length}</p>
                    <p className="text-[10px] text-indigo-300 uppercase">Doc: {allData.documents.length}</p>
                  </div>
                </div>

                <div className="bg-indigo-800/50 p-5 rounded-2xl border border-indigo-400/20 flex flex-col justify-center items-center text-center">
                   <div className="p-2 bg-indigo-500/20 rounded-full mb-2">{ICONS.Check}</div>
                   <p className="text-[10px] font-bold text-indigo-300 uppercase tracking-widest">Sincronizzazione</p>
                   <p className="text-[9px] text-indigo-400/80 mt-1">Live: {new Date().toLocaleTimeString()}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {mode === 'superuser' && (
        <div className="bg-white rounded-3xl p-8 border border-indigo-200 shadow-xl animate-in zoom-in-95 max-w-md mx-auto">
          <h3 className="text-xl font-bold text-slate-800 mb-6 text-center">Richiesta Accesso Superuser</h3>
          <form onSubmit={activateSuperuser} className="space-y-4">
            <input 
              type="password" 
              value={superuserPass} 
              onChange={(e) => setSuperuserPass(e.target.value)} 
              placeholder="Inserisci Master Key..." 
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500"
              autoFocus
            />
            <p className="text-[10px] text-slate-400 text-center italic">Tip: super-ricky</p>
            <div className="flex gap-2">
              <button type="button" onClick={() => setMode('view')} className="flex-1 py-4 text-slate-500 font-bold">Annulla</button>
              <button type="submit" className="flex-2 py-4 bg-indigo-600 text-white font-bold rounded-2xl shadow-lg">Attiva Funzioni</button>
            </div>
          </form>
        </div>
      )}

      {mode === 'edit-profile' && (
        <div className="bg-white rounded-3xl p-8 border border-indigo-200 ring-4 ring-indigo-50 shadow-xl animate-in slide-in-from-top-4">
          <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
            {ICONS.User} Modifica Anagrafica
          </h3>
          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Nome</label>
                <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500" required />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Cognome</label>
                <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500" required />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500" required />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Telefono</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div className="flex gap-3 pt-6">
              <button type="button" onClick={() => setMode('view')} className="flex-1 py-4 text-slate-500 font-bold hover:bg-slate-50 rounded-2xl transition-all">Annulla</button>
              <button type="submit" className="flex-2 py-4 bg-indigo-600 text-white font-bold rounded-2xl shadow-lg hover:bg-indigo-700 transition-all">Salva Modifiche</button>
            </div>
          </form>
        </div>
      )}

      {mode === 'change-password' && (
        <div className="bg-white rounded-3xl p-8 border border-amber-200 ring-4 ring-amber-50 shadow-xl animate-in slide-in-from-top-4">
          <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
            {ICONS.Settings} Modifica Password
          </h3>
          <form onSubmit={handleChangePassword} className="space-y-4 max-w-md mx-auto">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Vecchia Password</label>
              <input type="password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} placeholder="Inserisci la password attuale" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-amber-500" required />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Nuova Password</label>
              <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Minimo 6 caratteri" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-amber-500" required />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Conferma Nuova Password</label>
              <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Ripeti la nuova password" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-amber-500" required />
            </div>
            
            <div className="flex gap-3 pt-6">
              <button type="button" onClick={() => setMode('view')} className="flex-1 py-4 text-slate-500 font-bold hover:bg-slate-50 rounded-2xl transition-all">Annulla</button>
              <button type="submit" className="flex-2 py-4 bg-amber-500 text-white font-bold rounded-2xl shadow-lg hover:bg-amber-600 transition-all">Aggiorna Password</button>
            </div>
          </form>
        </div>
      )}

      {mode === 'backup' && user.role === 'trainer' && (
        <div className="bg-white rounded-3xl p-8 border border-emerald-200 shadow-xl animate-in slide-in-from-top-4 space-y-8">
          <div className="flex items-center gap-3">
             <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">{ICONS.Download}</div>
             <div>
               <h3 className="font-bold text-lg text-slate-800">Centro Backup e Ripristino</h3>
               <p className="text-sm text-slate-500">Esporta i tuoi dati per evitare di perderli durante gli aggiornamenti del sistema.</p>
             </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200">
              <h4 className="font-bold text-xs mb-4 uppercase text-slate-400 tracking-widest">Esportazione</h4>
              <div className="space-y-3">
                <button onClick={handleCopyToClipboard} className="w-full py-3 bg-white border border-slate-300 rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-slate-100 transition-all">
                  Copia negli Appunti
                </button>
                <button onClick={handleExportData} className="w-full py-3 bg-emerald-600 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-emerald-700 transition-all">
                  Scarica Database JSON
                </button>
              </div>
            </div>

            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200">
              <h4 className="font-bold text-xs mb-4 uppercase text-slate-400 tracking-widest">Ripristino</h4>
              <div className="space-y-3">
                <textarea 
                  value={pasteData} 
                  onChange={(e) => setPasteData(e.target.value)} 
                  placeholder="Incolla qui la stringa di backup..." 
                  className="w-full h-24 p-3 text-xs border border-slate-300 rounded-xl outline-none resize-none focus:ring-2 focus:ring-indigo-500"
                />
                <button 
                  onClick={handlePasteRestore} 
                  disabled={!pasteData}
                  className="w-full py-3 bg-indigo-600 text-white rounded-xl text-sm font-bold disabled:opacity-50 hover:bg-indigo-700 transition-all"
                >
                  Ripristina da Testo
                </button>
              </div>
            </div>
          </div>
          
          <button onClick={() => setMode('view')} className="w-full py-3 text-slate-400 text-sm font-bold hover:text-slate-600 transition-colors">Torna alle Impostazioni</button>
        </div>
      )}

      {/* Messaggi di Stato */}
      {success && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-emerald-600 text-white px-8 py-4 rounded-2xl font-bold shadow-2xl animate-in fade-in slide-in-from-bottom-4 z-50 flex items-center gap-2">
          {ICONS.Check} {success}
        </div>
      )}
      {error && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-red-600 text-white px-8 py-4 rounded-2xl font-bold shadow-2xl animate-in shake-in z-50 flex items-center gap-2">
          {ICONS.X} {error}
        </div>
      )}

      {/* Footer Info */}
      <div className="bg-slate-900 rounded-3xl p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl shadow-slate-200">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-500 rounded-xl">{ICONS.Sparkles}</div>
          <div>
            <h3 className="font-bold">Sicurezza dei Dati</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Tutte le informazioni sono salvate localmente sul tuo browser. Riccardo non condividerà mai i tuoi dati con terze parti.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-center md:text-right">
           <div>
             <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Stato Database</p>
             <p className="text-sm font-bold text-emerald-400">SINCRONIZZATO</p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsView;
