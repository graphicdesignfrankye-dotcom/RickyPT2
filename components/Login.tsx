
import React, { useState } from 'react';
import { User } from '../types';
import { ICONS } from '../constants';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [view, setView] = useState<'selection' | 'trainer-pass' | 'client-options' | 'client-login' | 'client-signup' | 'change-password'>('selection');
  
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [tempLoggedInUser, setTempLoggedInUser] = useState<User | null>(null);

  const handleTrainerLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'admin') {
      onLogin({ 
        id: 'trainer-1', 
        firstName: 'Ricky', 
        lastName: 'PT', 
        name: 'Ricky PT', 
        email: 'francesco.argento97@gmail.com', 
        role: 'trainer' 
      });
    } else {
      setError('Password non corretta. Riprova.');
      setPassword('');
    }
  };

  const handleClientAuth = (e: React.FormEvent, isSignup: boolean) => {
    e.preventDefault();
    const savedUsers = JSON.parse(localStorage.getItem('rickypt_users') || '[]');
    const lowerEmail = email.toLowerCase().trim();
    
    if (isSignup) {
      const stableId = `client-${btoa(lowerEmail).substring(0, 12).replace(/[/+=]/g, '')}`;
      const userData: User = {
        id: stableId,
        firstName,
        lastName,
        name: `${firstName} ${lastName}`,
        email: lowerEmail,
        phone: phone,
        role: 'client',
        password: password,
        isPasswordTemp: false
      };
      
      if (!savedUsers.find((u: any) => u.email === lowerEmail)) {
        savedUsers.push(userData);
        localStorage.setItem('rickypt_users', JSON.stringify(savedUsers));
      }
      onLogin(userData);
    } else {
      const existingUser = savedUsers.find((u: any) => u.email === lowerEmail);
      
      if (existingUser) {
        if (existingUser.password === password) {
          if (existingUser.isPasswordTemp) {
            setTempLoggedInUser(existingUser);
            setView('change-password');
            setError('');
          } else {
            onLogin(existingUser);
          }
        } else {
          setError('Credenziali non valide.');
        }
      } else {
        setError('Utente non trovato.');
      }
    }
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setError('La password deve essere di almeno 6 caratteri.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Le password non coincidono.');
      return;
    }

    if (tempLoggedInUser) {
      const savedUsers = JSON.parse(localStorage.getItem('rickypt_users') || '[]');
      const updatedUser = { 
        ...tempLoggedInUser, 
        password: newPassword, 
        isPasswordTemp: false,
        tempPassword: undefined 
      };
      
      const updatedList = savedUsers.map((u: any) => u.id === updatedUser.id ? updatedUser : u);
      localStorage.setItem('rickypt_users', JSON.stringify(updatedList));
      onLogin(updatedUser);
    }
  };

  const resetState = () => {
    setError('');
    setPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setEmail('');
    setFirstName('');
    setLastName('');
    setPhone('');
  };

  const renderBackButton = (target: any = 'selection') => (
    <button 
      type="button" 
      onClick={() => { setView(target); resetState(); }}
      className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors"
    >
      <span className="rotate-180 block">{ICONS.ChevronRight}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
      <div className="max-w-md w-full">
        <div className="text-center mb-12">
          <div className="bg-indigo-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-indigo-500/20 text-white">
            {ICONS.Dumbbell}
          </div>
          <h1 className="text-4xl font-black text-white tracking-tighter mb-1">ricky PT</h1>
          <p className="text-indigo-400 font-bold tracking-widest uppercase text-xs">Personal Trainer Hub</p>
        </div>

        <div className="bg-white rounded-3xl p-8 shadow-2xl">
          
          {view === 'selection' && (
            <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
              <h2 className="text-xl font-bold text-slate-800 text-center mb-4">Benvenuto nel portale</h2>
              
              <button
                onClick={() => setView('trainer-pass')}
                className="w-full flex items-center justify-between p-6 rounded-2xl border-2 border-slate-100 hover:border-indigo-500 hover:bg-indigo-50 transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="bg-indigo-100 text-indigo-600 p-3 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                    {ICONS.User}
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-slate-800">Area Ricky (Trainer)</p>
                    <p className="text-sm text-slate-500">Gestione appuntamenti</p>
                  </div>
                </div>
                {ICONS.ChevronRight}
              </button>

              <button
                onClick={() => setView('client-options')}
                className="w-full flex items-center justify-between p-6 rounded-2xl border-2 border-slate-100 hover:border-indigo-500 hover:bg-indigo-50 transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="bg-slate-100 text-slate-600 p-3 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                    {ICONS.Calendar}
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-slate-800">Area Cliente</p>
                    <p className="text-sm text-slate-500">Prenota i tuoi allenamenti</p>
                  </div>
                </div>
                {ICONS.ChevronRight}
              </button>
            </div>
          )}

          {view === 'client-options' && (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
              <div className="flex items-center gap-2 mb-2">
                {renderBackButton()}
                <h2 className="text-xl font-bold text-slate-800">Accesso Cliente</h2>
              </div>
              <div className="space-y-3">
                <button
                  onClick={() => setView('client-login')}
                  className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg hover:bg-indigo-700 transition-all"
                >
                  Ho già un account
                </button>
                <button
                  onClick={() => setView('client-signup')}
                  className="w-full py-4 bg-white border-2 border-slate-200 text-slate-700 rounded-2xl font-bold hover:bg-slate-50 transition-all"
                >
                  Iscriviti ora
                </button>
              </div>
            </div>
          )}

          {view === 'trainer-pass' && (
            <form onSubmit={handleTrainerLogin} className="space-y-6 animate-in slide-in-from-right-4 duration-300">
              <div className="flex items-center gap-2 mb-2">
                {renderBackButton()}
                <h2 className="text-xl font-bold text-slate-800">Accesso Riservato</h2>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-600 block">Password Trainer</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password..."
                  className={`w-full p-4 bg-slate-50 border rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all ${error ? 'border-red-500 bg-red-50' : 'border-slate-200'}`}
                  autoFocus
                />
                {error && <p className="text-xs text-red-500 font-medium px-1">{error}</p>}
                <p className="text-[10px] text-slate-400 px-1">Demo: password è "admin"</p>
              </div>
              <button type="submit" className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg hover:bg-indigo-700 transition-all">
                Verifica ed Entra
              </button>
            </form>
          )}

          {view === 'client-login' && (
            <form onSubmit={(e) => handleClientAuth(e, false)} className="space-y-6 animate-in slide-in-from-right-4 duration-300">
              <div className="flex items-center gap-2 mb-2">
                {renderBackButton('client-options')}
                <h2 className="text-xl font-bold text-slate-800">Bentornato</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-semibold text-slate-600 block mb-1">Email</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tua@email.com" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none" required />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-600 block mb-1">Password</label>
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none" required />
                </div>
                {error && <p className="text-xs text-red-500 font-bold px-1">{error}</p>}
              </div>
              <button type="submit" className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg hover:bg-indigo-700 transition-all">
                Accedi
              </button>
            </form>
          )}

          {view === 'client-signup' && (
            <form onSubmit={(e) => handleClientAuth(e, true)} className="space-y-4 animate-in slide-in-from-right-4 duration-300">
              <div className="flex items-center gap-2 mb-2">
                {renderBackButton('client-options')}
                <h2 className="text-xl font-bold text-slate-800">Nuovo Account</h2>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Nome</label>
                  <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="Mario" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" required />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Cognome</label>
                  <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Rossi" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" required />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Email</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="mario.rossi@email.com" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" required />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Telefono</label>
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="3331234567" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" required />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Crea Password</label>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Almeno 6 caratteri..." className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" required />
              </div>
              <button type="submit" className="w-full py-4 mt-2 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg hover:bg-indigo-700 transition-all">
                Crea Account
              </button>
            </form>
          )}

          {view === 'change-password' && (
            <form onSubmit={handleChangePassword} className="space-y-6 animate-in zoom-in-95 duration-300">
              <div className="text-center">
                <div className="bg-amber-100 text-amber-600 w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4">
                  {ICONS.Settings}
                </div>
                <h2 className="text-xl font-bold text-slate-800">Aggiornamento Sicurezza</h2>
                <p className="text-sm text-slate-500 mt-2">Per motivi di sicurezza, devi cambiare la password temporanea al primo accesso.</p>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Nuova Password</label>
                  <input 
                    type="password" 
                    value={newPassword} 
                    onChange={(e) => setNewPassword(e.target.value)} 
                    placeholder="Nuova password..." 
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none" 
                    required 
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Conferma Password</label>
                  <input 
                    type="password" 
                    value={confirmPassword} 
                    onChange={(e) => setConfirmPassword(e.target.value)} 
                    placeholder="Ripeti password..." 
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none" 
                    required 
                  />
                </div>
                {error && <p className="text-xs text-red-500 font-bold text-center">{error}</p>}
              </div>

              <button type="submit" className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg hover:bg-indigo-700 transition-all">
                Aggiorna e Accedi
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
