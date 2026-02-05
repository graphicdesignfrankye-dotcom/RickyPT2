
import { GoogleGenAI, Type } from "@google/genai";

export const generateEmailDraft = async (appointmentData: any) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Genera una notifica email professionale e amichevole in italiano per il Personal Trainer Ricky PT.
      L'email deve essere idealmente inviata a francesco.argento97@gmail.com.
      
      Oggetto: Nuova sessione prenotata - ${appointmentData.clientFirstName} ${appointmentData.clientLastName}
      
      Dettagli della prenotazione per Ricky:
      Cliente: ${appointmentData.clientFirstName} ${appointmentData.clientLastName}
      Data: ${appointmentData.date}
      Orario: ${appointmentData.time}
      Email Cliente: ${appointmentData.clientEmail}
      Telefono Cliente: ${appointmentData.clientPhone}
      Obiettivo: ${appointmentData.goal}
      Note del cliente: ${appointmentData.notes || 'Nessuna nota aggiuntiva'}
      
      Includi una sezione "Preparazione Sessione AI" con 3 suggerimenti tecnici specifici per Ricky PT basandoti sull'obiettivo del cliente.`,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Errore nella generazione della notifica email. La prenotazione è comunque registrata nel sistema.";
  }
};

export const getWorkoutAdvice = async (goal: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Sei un esperto personal trainer (Ricky PT). Un cliente ha prenotato una sessione per "${goal}". 
      Fornisci 3 consigli rapidi e motivazionali (max 50 parole totali) in formato elenco puntato.`,
    });
    return response.text;
  } catch (error) {
    return "Prenditi cura del tuo corpo, è l'unico posto in cui devi vivere.";
  }
};
