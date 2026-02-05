
import React, { useState, useEffect } from 'react';
import { User, Appointment } from '../types';
import { ICONS, TRAINER_WORK_HOURS, GOAL_OPTIONS } from '../constants';
import { generateEmailDraft, getWorkoutAdvice } from '../services/geminiService';

interface BookingViewProps {
  user: User;
  onBookingComplete: (app: Appointment) => void;
  existingAppointments: Appointment[];
  editingAppointment?: Appointment | null;
}

const BookingView: React.FC<BookingViewProps> = ({ user, onBookingComplete, existingAppointments, editingAppointment }) => {
  // Utilizziamo i dati dell'utente loggato invece di richiederli di nuovo
  const clientFirstName = user.firstName;
  const clientLastName = user.lastName;
  const clientEmail = user.email;
  const clientPhone = user.phone || 'Non fornito';

  const [selectedDate, setSelectedDate] = useState<string>(
    editingAppointment ? editingAppointment.date : new Date().toISOString().split('T')[0]
  );
  const [selectedTime, setSelectedTime] = useState<string>(
    editingAppointment ? editingAppointment.time : ''
  );
  const [selectedGoal, setSelectedGoal] = useState<string>(
    editingAppointment ? editingAppointment.goal : GOAL_OPTIONS[0]
  );
  const [notes, setNotes] = useState<string>(
    editingAppointment ? (editingAppointment.notes || '') : ''
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittingStep, setSubmittingStep] = useState('');
  const [aiAdvice, setAiAdvice] = useState<string>(
    editingAppointment ? (editingAppointment.aiAdvice || '') : ''
  );
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  useEffect(() => {
    if (!editingAppointment) {
      handleGoalChange(GOAL_OPTIONS[0]);
    }
  }, [editingAppointment]);

  useEffect(() => {
    // Se cambiamo data e non stiamo modificando la stessa data originale, resettiamo l'orario
    if (editingAppointment && selectedDate === editingAppointment.date) {
      setSelectedTime(editingAppointment.time);
    } else if (!editingAppointment || selectedDate !== (editingAppointment?.date)) {
      setSelectedTime('');
    }
  }, [selectedDate, editingAppointment]);

  const bookedTimesOnDate = existingAppointments
    .filter(a => a.date === selectedDate && a.id !== editingAppointment?.id)
    .map(a => a.time);

  const isTimeInPast = (timeStr: string) => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    if (selectedDate > todayStr) return false;
    if (selectedDate < todayStr) return true;
    const [hours, minutes] = timeStr.split(':').map(Number);
    const slotTime = new Date();
    slotTime.setHours(hours, minutes, 0, 0);
    return slotTime < now;
  };

  const handleGoalChange = async (goal: string) => {
    setSelectedGoal(goal);
    const advice = await getWorkoutAdvice(goal);
    setAiAdvice(advice);
  };

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTime) {
      alert("Per favore, seleziona un orario.");
      return;
    }

    setIsSubmitting(true);
    setSubmittingStep(editingAppointment ? 'Aggiornamento sessione...' : 'Generazione analisi sessione AI...');
    
    const appData: Appointment = {
      id: editingAppointment ? editingAppointment.id : Math.random().toString(36).substr(2, 9),
      clientId: user.id,
      clientFirstName,
      clientLastName,
      clientEmail,
      clientPhone,
      trainerId: 'trainer-1',
      date: selectedDate,
      time: selectedTime,
      duration: 60,
      goal: selectedGoal,
      status: 'confirmed',
      notes: notes,
      aiAdvice: aiAdvice
    };

    try {
      if (!editingAppointment) {
        await generateEmailDraft(appData);
      }
      setSubmittingStep('Finalizzazione...');
      await new Promise(resolve => setTimeout(resolve, 1000));
      onBookingComplete(appData);
      setIsSubmitting(false);
      setBookingConfirmed(true);
    } catch (err) {
      console.error(err);
      setIsSubmitting(false);
    }
  };

  if (bookingConfirmed) {
    return (
      <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-slate-100 animate-in fade-in duration-500">
        <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
          {ICONS.Check}
        </div>
        <h2 className="text-3xl font-bold text-slate-800 mb-4">
          {editingAppointment ? 'Sessione Aggiornata!' : 'Prenotazione Confermata!'}
        </h2>
        <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl mb-8 max-w-md mx-auto">
          <p className="text-indigo-800 text-sm font-medium">Sessione per {clientFirstName} {clientLastName}</p>
          <p className="text-indigo-900 font-bold text-lg mt-1">{new Date(selectedDate).toLocaleDateString()} alle {selectedTime}</p>
        </div>
        <button 
          onClick={() => setBookingConfirmed(false)}
          className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors"
        >
          Torna alla Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="relative">
      {isSubmitting && (
        <div className="absolute inset-0 z-50 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center rounded-2xl">
          <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-indigo-900 font-bold text-lg animate-pulse">{submittingStep}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl p-8 border border-slate-100 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold">
                {editingAppointment ? 'Riprogramma Sessione' : 'Nuova Sessione di Allenamento'}
              </h2>
              <div className="bg-slate-50 px-4 py-2 rounded-xl border border-slate-100">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  {editingAppointment ? 'Modifica per' : 'Prenotazione per'}
                </p>
                <p className="text-sm font-bold text-slate-700">{clientFirstName} {clientLastName}</p>
              </div>
            </div>

            <form onSubmit={handleBooking} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-3">Scegli il Giorno</label>
                  <input 
                    type="date" 
                    min={new Date().toISOString().split('T')[0]}
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-3">Obiettivo Sessione</label>
                  <select 
                    value={selectedGoal}
                    onChange={(e) => handleGoalChange(e.target.value)}
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  >
                    {GOAL_OPTIONS.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-4">Seleziona l'Orario Disponibile</label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {TRAINER_WORK_HOURS.map(time => {
                    const isBooked = bookedTimesOnDate.includes(time);
                    const isPast = isTimeInPast(time);
                    const isDisabled = isBooked || isPast;

                    return (
                      <button
                        key={time}
                        type="button"
                        disabled={isDisabled}
                        onClick={() => setSelectedTime(time)}
                        className={`py-4 rounded-2xl text-sm font-black border transition-all duration-200 flex flex-col items-center justify-center ${
                          selectedTime === time
                          ? 'bg-indigo-600 border-indigo-600 text-white shadow-xl shadow-indigo-100'
                          : isDisabled 
                          ? 'bg-slate-50 border-slate-100 text-slate-200 cursor-not-allowed'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-400 hover:bg-indigo-50/50'
                        }`}
                      >
                        {time}
                        {isDisabled && <span className="text-[8px] uppercase mt-1 opacity-50">{isBooked ? 'Occupato' : 'Passato'}</span>}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-3">Note Aggiuntive (opzionale)</label>
                <textarea 
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Es: vorrei concentrarmi sulle gambe oggi..."
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all h-24 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={!selectedTime || isSubmitting}
                className={`w-full py-5 rounded-2xl font-black text-lg shadow-xl transition-all ${
                  !selectedTime || isSubmitting
                  ? 'bg-slate-100 text-slate-300 cursor-not-allowed'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:-translate-y-1 shadow-indigo-200'
                }`}
              >
                {editingAppointment ? 'Aggiorna Sessione' : 'Conferma Prenotazione Sessione'}
              </button>
            </form>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-indigo-900 rounded-3xl p-8 text-white shadow-2xl shadow-indigo-200 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -mr-12 -mt-12"></div>
            <div className="flex items-center gap-2 text-indigo-300 font-black text-xs uppercase tracking-widest mb-4">
              {ICONS.Sparkles} Analisi AI Ricky PT
            </div>
            <p className="text-white text-lg font-medium leading-relaxed">
              {aiAdvice || "Caricamento consigli..."}
            </p>
          </div>

          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
            <h3 className="font-bold text-slate-800 mb-6">Riepilogo Profilo</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-slate-50">
                <span className="text-slate-400 text-sm">Email</span>
                <span className="text-slate-800 font-bold text-sm truncate ml-4">{clientEmail}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-50">
                <span className="text-slate-400 text-sm">Telefono</span>
                <span className="text-slate-800 font-bold text-sm">{clientPhone}</span>
              </div>
              <p className="text-[10px] text-slate-400 italic mt-4 text-center">
                Questi dati sono stati pre-compilati dal tuo account.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingView;
