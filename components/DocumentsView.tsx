
import React, { useState, useRef } from 'react';
import { User, Appointment, Document as DocType } from '../types';
import { ICONS } from '../constants';

interface DocumentsViewProps {
  user: User;
  documents: DocType[];
  appointments: Appointment[];
  onAddDocument: (doc: DocType) => void;
  onDeleteDocument: (id: string) => void;
}

const DocumentsView: React.FC<DocumentsViewProps> = ({ user, documents, appointments, onAddDocument, onDeleteDocument }) => {
  const [showUpload, setShowUpload] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [selectedClientId, setSelectedClientId] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Otteniamo la lista dei clienti unici dagli appuntamenti
  const uniqueClients = appointments.reduce((acc, curr) => {
    if (!acc.find(c => c.id === curr.clientId)) {
      acc.push({ id: curr.clientId, name: `${curr.clientFirstName} ${curr.clientLastName}` });
    }
    return acc;
  }, [] as { id: string, name: string }[]);

  const filteredDocs = user.role === 'trainer' 
    ? documents 
    : documents.filter(d => d.clientId === user.id);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type !== 'application/pdf') {
        alert('Per favore carica solo file PDF.');
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !selectedClientId || !selectedFile) {
      alert('Compila tutti i campi e allega un PDF.');
      return;
    }

    setIsUploading(true);

    const client = uniqueClients.find(c => c.id === selectedClientId);
    
    // Converte il file in Base64
    const reader = new FileReader();
    reader.onload = () => {
      const base64String = reader.result as string;
      
      const newDoc: DocType = {
        id: Math.random().toString(36).substr(2, 9),
        clientId: selectedClientId,
        clientName: client?.name || 'Utente',
        title: newTitle,
        type: 'Scheda Allenamento',
        uploadDate: new Date().toISOString().split('T')[0],
        fileName: selectedFile.name,
        fileData: base64String
      };

      onAddDocument(newDoc);
      setNewTitle('');
      setSelectedClientId('');
      setSelectedFile(null);
      setIsUploading(false);
      setShowUpload(false);
    };
    reader.onerror = () => {
      alert('Errore nella lettura del file.');
      setIsUploading(false);
    };
    reader.readAsDataURL(selectedFile);
  };

  const downloadFile = (doc: DocType) => {
    if (!doc.fileData) {
      alert('Contenuto del file non disponibile.');
      return;
    }
    const link = document.createElement('a');
    link.href = doc.fileData;
    link.download = doc.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const openPreview = (doc: DocType) => {
    if (!doc.fileData) return;
    const win = window.open();
    if (win) {
      win.document.write(
        `<iframe src="${doc.fileData}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            {user.role === 'trainer' ? 'Gestione Schede Clienti' : 'Le Mie Schede'}
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            {user.role === 'trainer' 
              ? 'Carica e gestisci i piani di allenamento per i tuoi atleti.' 
              : 'Qui trovi tutti i documenti caricati per te da Ricky PT.'}
          </p>
        </div>
        {user.role === 'trainer' && (
          <button 
            onClick={() => {
              setShowUpload(!showUpload);
              setSelectedFile(null);
            }}
            className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-md"
          >
            {showUpload ? ICONS.X : ICONS.Plus}
            {showUpload ? 'Annulla' : 'Nuova Scheda'}
          </button>
        )}
      </div>

      {showUpload && user.role === 'trainer' && (
        <div className="bg-white p-8 rounded-2xl border border-indigo-100 shadow-xl shadow-indigo-50/50 animate-in slide-in-from-top-4 duration-300">
          <form onSubmit={handleUpload} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase">Titolo Scheda</label>
                <input 
                  type="text" 
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Es: Scheda Forza Settembre"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase">Seleziona Cliente</label>
                <select 
                  value={selectedClientId}
                  onChange={(e) => setSelectedClientId(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  required
                >
                  <option value="">Scegli un cliente...</option>
                  {uniqueClients.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase">Allegato PDF</label>
              <div 
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
                  selectedFile ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200 hover:border-indigo-300 hover:bg-indigo-50'
                }`}
              >
                <input 
                  type="file" 
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".pdf"
                  className="hidden"
                />
                <div className="flex flex-col items-center gap-2">
                  <div className={`p-3 rounded-full ${selectedFile ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                    {selectedFile ? ICONS.Check : ICONS.FileText}
                  </div>
                  {selectedFile ? (
                    <div>
                      <p className="font-bold text-emerald-800">{selectedFile.name}</p>
                      <p className="text-xs text-emerald-600">File pronto per il caricamento</p>
                    </div>
                  ) : (
                    <div>
                      <p className="font-bold text-slate-600">Clicca per allegare il PDF</p>
                      <p className="text-xs text-slate-400">Dimensione massima suggerita 2MB</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <button 
              type="submit"
              disabled={isUploading || !selectedFile}
              className={`w-full py-4 rounded-xl font-bold transition-all ${
                isUploading || !selectedFile 
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-100'
              }`}
            >
              {isUploading ? 'Caricamento in corso...' : 'Invia Scheda al Cliente'}
            </button>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDocs.length > 0 ? filteredDocs.map(doc => (
          <div key={doc.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group relative">
            <div className="flex items-start justify-between mb-4">
              <div className="bg-indigo-50 p-4 rounded-2xl text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors cursor-pointer" onClick={() => openPreview(doc)}>
                {ICONS.FileText}
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => downloadFile(doc)}
                  className="p-2 text-slate-300 hover:text-indigo-600 bg-slate-50 rounded-lg"
                  title="Scarica PDF"
                >
                  {ICONS.Download}
                </button>
                {user.role === 'trainer' && (
                  <button 
                    onClick={() => onDeleteDocument(doc.id)}
                    className="p-2 text-slate-300 hover:text-red-500 bg-slate-50 rounded-lg"
                    title="Elimina"
                  >
                    {ICONS.X}
                  </button>
                )}
              </div>
            </div>
            <h3 className="font-bold text-slate-800 text-lg mb-1 truncate" title={doc.title}>{doc.title}</h3>
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-medium text-slate-400 truncate">{doc.fileName}</span>
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-50">
                <div className="flex flex-col">
                  <span className="text-[10px] uppercase font-bold text-slate-300 tracking-wider">
                    {user.role === 'trainer' ? 'Inviato a' : 'Ricevuto il'}
                  </span>
                  <span className="text-xs font-bold text-slate-600">
                    {user.role === 'trainer' ? doc.clientName : doc.uploadDate}
                  </span>
                </div>
                <button 
                  onClick={() => openPreview(doc)}
                  className="text-[10px] font-black text-indigo-500 bg-indigo-50 px-3 py-1.5 rounded hover:bg-indigo-100 transition-colors"
                >
                  VISUALIZZA
                </button>
              </div>
            </div>
          </div>
        )) : (
          <div className="col-span-full bg-white p-20 text-center rounded-3xl border border-dashed border-slate-200">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
              {ICONS.FileText}
            </div>
            <h3 className="text-slate-500 font-bold text-lg">Nessuna scheda disponibile</h3>
            <p className="text-slate-400 text-sm max-w-xs mx-auto mt-2">
              {user.role === 'trainer' 
                ? 'Non hai ancora caricato schede per i tuoi clienti.' 
                : 'Ricky PT non ha ancora caricato schede per il tuo account.'}
            </p>
          </div>
        )}
      </div>

      <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 p-8 rounded-3xl text-white shadow-xl shadow-indigo-100 mt-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20">
              {ICONS.Sparkles}
            </div>
            <div>
              <h3 className="text-xl font-bold">Consiglio Tecnico del Giorno</h3>
              <p className="text-indigo-100/80 text-sm mt-1 italic">"La costanza nel seguire la scheda è più importante dell'intensità di un singolo giorno."</p>
            </div>
          </div>
          <button className="px-8 py-3 bg-white text-indigo-600 rounded-xl font-black text-sm hover:shadow-lg transition-all whitespace-nowrap">
            Scarica Guida Alimentare
          </button>
        </div>
      </div>
    </div>
  );
};

export default DocumentsView;
