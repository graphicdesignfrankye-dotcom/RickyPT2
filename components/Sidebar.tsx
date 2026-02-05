
import React from 'react';
import { ICONS } from '../constants';
import { UserRole } from '../types';

interface SidebarProps {
  role: UserRole;
  activeTab: string;
  onTabChange: (tab: any) => void;
  onLogout: () => void;
  userName: string;
  isOpen?: boolean;
  onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ role, activeTab, onTabChange, onLogout, userName, isOpen, onClose }) => {
  const NavItem = ({ id, label, icon }: { id: string, label: string, icon: React.ReactNode }) => (
    <button
      onClick={() => {
        onTabChange(id);
        if (onClose) onClose();
      }}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
        activeTab === id 
        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' 
        : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
      }`}
    >
      {icon}
      <span className="font-medium">{label}</span>
    </button>
  );

  const sidebarClasses = `
    fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-300 ease-in-out transform
    md:relative md:translate-x-0 
    ${isOpen ? 'translate-x-0' : '-translate-x-full'}
  `;

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 md:hidden"
          onClick={onClose}
        />
      )}

      <aside className={sidebarClasses}>
        <div className="p-8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg text-white">
              {ICONS.Dumbbell}
            </div>
            <div className="flex flex-col">
                <span className="text-xl font-black tracking-tighter text-slate-800 leading-none">ricky</span>
                <span className="text-sm font-bold text-indigo-600 tracking-widest uppercase">PT</span>
            </div>
          </div>
          <button onClick={onClose} className="md:hidden p-2 text-slate-400 hover:text-slate-600">
            {ICONS.X}
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-4 mb-2">Menu</div>
          <NavItem id="dashboard" label="Dashboard" icon={ICONS.Calendar} />
          {role === 'client' && <NavItem id="booking" label="Prenota Sessione" icon={ICONS.Plus} />}
          {role === 'trainer' && <NavItem id="clients" label="Anagrafica Clienti" icon={ICONS.Users} />}
          <NavItem id="calendar" label="Calendario" icon={ICONS.Calendar} />
          <NavItem 
            id="schedule" 
            label={role === 'trainer' ? "Gestione Appuntamenti" : "Le Mie Sessioni"} 
            icon={ICONS.Clock} 
          />
          <NavItem id="documents" label="Documenti e Schede" icon={ICONS.FileText} />
          <NavItem id="settings" label="Impostazioni" icon={ICONS.Settings} />
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="mb-4 px-4 flex items-center gap-3 md:hidden">
            <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold">
              {userName.charAt(0)}
            </div>
            <span className="font-medium text-sm text-slate-600">{userName}</span>
          </div>
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
          >
            {ICONS.LogOut}
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
