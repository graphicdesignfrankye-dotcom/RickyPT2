
import React, { useState } from 'react';
import { ICONS } from '../constants';

interface NotificationCenterProps {
  notifications: any[];
}

const NotificationCenter: React.FC<NotificationCenterProps> = ({ notifications }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-full bg-white border border-slate-100 shadow-sm hover:bg-slate-50 transition-colors"
      >
        {ICONS.Bell}
        {notifications.length > 0 && (
          <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 border-2 border-white rounded-full flex items-center justify-center text-[10px] text-white font-bold">
            {notifications.length}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)}></div>
          <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-2xl border border-slate-100 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h3 className="font-bold text-slate-800">Notifiche</h3>
              <span className="text-xs text-indigo-600 font-bold">Segna come lette</span>
            </div>
            <div className="max-h-96 overflow-y-auto custom-scrollbar">
              {notifications.length > 0 ? (
                notifications.map(n => (
                  <div key={n.id} className="p-4 border-b border-slate-50 hover:bg-slate-50 transition-colors">
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0">
                        {ICONS.Check}
                      </div>
                      <div>
                        <p className="text-sm text-slate-700 leading-tight">{n.message}</p>
                        <span className="text-[10px] text-slate-400 mt-1 block">{n.timestamp}</span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-12 text-center">
                  <p className="text-sm text-slate-400">Nessuna nuova notifica.</p>
                </div>
              )}
            </div>
            <div className="p-3 bg-slate-50 text-center">
              <button className="text-xs font-bold text-slate-500 hover:text-indigo-600">Vedi tutte le notifiche</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationCenter;
