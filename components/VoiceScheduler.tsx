import React, { useState, useRef, useEffect } from 'react';
import { useStore } from '../store';
import { Shift } from '../types';
import { format } from 'date-fns';

export const VoiceScheduler: React.FC = () => {
  const { institutions, addShift } = useStore();
  const [isOpen, setIsOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [audioStream, setAudioStream] = useState<MediaStream | null>(null);
  
  // Media Recorder references
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Soundwave visualizer simulation
  const [waveHeights, setWaveHeights] = useState<number[]>([12, 8, 16, 12, 10, 14, 20, 14, 10, 12, 8, 16, 12]);

  // Parsed Shift proposal state for confirmation
  const [proposal, setProposal] = useState<{
    institutionId: string | null;
    date: string;
    startTime: string;
    durationHours: number;
    location: string;
    rawTranscript: string;
  } | null>(null);

  // Status message during process
  const [statusMessage, setStatusMessage] = useState('');

  // Simulating active sound wave heights while recording
  useEffect(() => {
    if (isRecording) {
      const interval = setInterval(() => {
        setWaveHeights(prev => prev.map(() => Math.floor(Math.random() * 30) + 6));
      }, 100);
      return () => clearInterval(interval);
    }
  }, [isRecording]);

  // Toast auto-hide effect
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const startRecording = async () => {
    try {
      setProposal(null);
      setErrorMessage(null);
      setIsProcessing(false);
      setIsRecording(true);
      setStatusMessage("Ouvindo...");

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setAudioStream(stream);

      // Detect supported mime type
      let mimeType = 'audio/webm';
      if (MediaRecorder.isTypeSupported && !MediaRecorder.isTypeSupported('audio/webm')) {
        if (MediaRecorder.isTypeSupported('audio/mp4')) mimeType = 'audio/mp4';
        else if (MediaRecorder.isTypeSupported('audio/ogg')) mimeType = 'audio/ogg';
        else mimeType = 'audio/wav';
      }

      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        setIsRecording(false);
        setIsProcessing(true);
        setStatusMessage("Inteligência Artificial processando seu áudio...");

        try {
          const audioBlob = new Blob(chunksRef.current, { type: mimeType });
          
          // Convert to base64
          const reader = new FileReader();
          reader.readAsDataURL(audioBlob);
          reader.onloadend = async () => {
            try {
              const base64Data = (reader.result as string).split(',')[1];
              const todayStr = format(new Date(), 'yyyy-MM-dd');

              // POST call to server API route
              const res = await fetch('/api/parse-audio', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  audioData: base64Data,
                  mimeType: mimeType,
                  currentDate: todayStr
                })
              });

              if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.error || "A API falhou ao obter dados do áudio.");
              }

              const data = await res.json();
              
              // Map output correctly
              setProposal({
                institutionId: data.institutionId || (institutions[0]?.id ?? null),
                date: data.date || todayStr,
                startTime: data.startTime || "07:00",
                durationHours: Number(data.durationHours) || 12,
                location: data.location || "Pronto Socorro",
                rawTranscript: data.rawTranscript || "Plantão agendado via voz"
              });

            } catch (err: any) {
              console.error("Pipeline failure:", err);
              setErrorMessage(err.message || "Não foi possível compreender o áudio gravado.");
            } finally {
              setIsProcessing(false);
            }
          };
        } catch (err: any) {
          console.error(err);
          setErrorMessage("Erro ao processar arquivo de áudio.");
          setIsProcessing(false);
        }
      };

      recorder.start();
    } catch (err: any) {
      console.error(err);
      setErrorMessage("Permissão de microfone negada. Verifique as permissões do navegador.");
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
    }
    if (audioStream) {
      audioStream.getTracks().forEach(track => track.stop());
      setAudioStream(null);
    }
  };

  const updateProposalField = (fieldName: string, value: any) => {
    if (proposal) {
      setProposal({
        ...proposal,
        [fieldName]: value
      });
    }
  };

  const activeInstitution = institutions.find(i => i.id === proposal?.institutionId);
  const originalRate = activeInstitution ? activeInstitution.defaultRate : 1200;
  const originalDuration = activeInstitution ? activeInstitution.defaultDuration : 12;

  // Calculate rate proportionally based on duration
  const grossValue = proposal ? Math.round((originalRate / originalDuration) * proposal.durationHours) : 0;
  const netValue = proposal && activeInstitution ? Math.round(grossValue * (1 - activeInstitution.taxRate)) : grossValue;

  const handleConfirmSave = () => {
    if (!proposal || !proposal.institutionId) {
      setErrorMessage("Escolha uma instituição médica para salvar o plantão.");
      return;
    }

    const inst = institutions.find(i => i.id === proposal.institutionId);
    if (!inst) return;

    // Calculate start/end time preserving minutes
    const [startH, startM] = (proposal.startTime || "07:00").split(':').map(Number);
    const totalMinutes = ((startH || 0) * 60) + (startM || 0) + (proposal.durationHours * 60);
    const endH = Math.floor(totalMinutes / 60) % 24;
    const endM = totalMinutes % 60;
    const endTimeString = `${endH.toString().padStart(2, '0')}:${endM.toString().padStart(2, '0')}`;

    const newShift: Shift = {
      id: Math.random().toString(36).substring(2, 9),
      institutionId: proposal.institutionId,
      title: inst.name,
      location: proposal.location || 'Setor Geral',
      date: proposal.date,
      startTime: proposal.startTime,
      endTime: endTimeString,
      durationHours: proposal.durationHours,
      valueGross: grossValue,
      valueNet: netValue,
      status: 'confirmed'
    };

    addShift(newShift);
    setProposal(null);
    setIsOpen(false);
    setToastMessage(`Plantão na ${inst.name} agendado para ${proposal.date}!`);
  };

  return (
    <>
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 bg-emerald-600 text-white px-5 py-3 rounded-2xl shadow-xl backdrop-blur-md animate-bounce">
          <span className="material-symbols-outlined text-xl">check_circle</span>
          <span className="text-sm font-bold">{toastMessage}</span>
        </div>
      )}

      {/* Floating Action Microphone Button */}
      <button
        id="voice-schedule-fab"
        onClick={() => {
          setIsOpen(true);
          startRecording();
        }}
        className="fixed bottom-28 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-tr from-primary to-indigo-600 text-white shadow-xl hover:scale-105 active:scale-95 transition-all duration-300 ring-4 ring-white dark:ring-slate-900 shadow-primary/40 focus:outline-none"
        title="Agendar por Áudio (Gemini AI)"
      >
        <div className="absolute inset-0 rounded-full bg-primary/20 animate-ping opacity-75 pointer-events-none"></div>
        <span className="material-symbols-outlined text-2xl relative z-10 font-bold">mic</span>
      </button>

      {/* Voice Assistant Overlay Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-md bg-white dark:bg-[#1a2233] rounded-3xl overflow-hidden shadow-2xl border border-slate-100 dark:border-slate-800 flex flex-col max-h-[90vh] transition-transform duration-300 transform translate-y-0">
            
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-purple-600 dark:text-purple-400 font-bold">neurology</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">OnCall Pro AI</span>
              </div>
              <button
                onClick={() => {
                  stopRecording();
                  setIsOpen(false);
                  setProposal(null);
                  setErrorMessage(null);
                }}
                className="p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto no-scrollbar p-6 space-y-6">
              
              {/* Error Message Display */}
              {errorMessage && (
                <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm space-y-3">
                  <div className="flex items-start gap-2">
                    <span className="material-symbols-outlined text-lg">error</span>
                    <p className="font-medium">{errorMessage}</p>
                  </div>
                  <button
                    onClick={startRecording}
                    className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span className="material-symbols-outlined text-sm">refresh</span>
                    <span>Tentar Novamente</span>
                  </button>
                </div>
              )}

              {/* State 1: Recording Mode */}
              {isRecording && !errorMessage && (
                <div className="flex flex-col items-center justify-center py-8 text-center space-y-6">
                  <div className="text-sm font-semibold text-primary uppercase tracking-widest animate-pulse">
                    Gravando Áudio
                  </div>

                  {/* Pulsing visual bars wave */}
                  <div className="flex items-end justify-center gap-1.5 h-16 px-4">
                    {waveHeights.map((h, i) => (
                      <div
                        key={i}
                        className="w-1.5 bg-gradient-to-t from-primary to-indigo-500 rounded-full transition-all duration-100"
                        style={{ height: `${h}px` }}
                      ></div>
                    ))}
                  </div>

                  <p className="text-slate-500 dark:text-slate-400 text-sm max-w-xs leading-relaxed">
                    "Diga algo como: <span className="italic font-medium text-slate-700 dark:text-slate-300">"Marcar plantão de 12h na Santa Casa amanhã às 7 da manhã"</span>"
                  </p>

                  <button
                    onClick={stopRecording}
                    className="flex items-center justify-center gap-2 px-6 py-3.5 bg-red-500 hover:bg-red-600 hover:scale-[1.02] active:scale-[0.98] text-white font-bold rounded-2xl shadow-lg transition-all"
                  >
                    <span className="material-symbols-outlined text-lg">stop</span>
                    <span>Finalizar e Processar</span>
                  </button>
                </div>
              )}

              {/* State 2: Processing Mode */}
              {isProcessing && !errorMessage && (
                <div className="flex flex-col items-center justify-center py-12 text-center space-y-4">
                  <div className="relative flex items-center justify-center">
                    <div className="absolute w-16 h-16 border-4 border-indigo-500/20 rounded-full animate-ping"></div>
                    <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                  <h3 className="font-bold text-slate-700 dark:text-slate-300">{statusMessage}</h3>
                  <p className="text-slate-400 text-xs">Processando áudio com Gemini AI...</p>
                </div>
              )}

              {/* State 3: Proposal Review Form */}
              {proposal && !isRecording && !isProcessing && !errorMessage && (
                <div className="space-y-5">
                  <div className="bg-primary/5 dark:bg-primary/10 border border-primary/20 rounded-2xl p-4">
                    <span className="text-[11px] font-bold text-primary uppercase tracking-wider block mb-1">Transcrição Reorganizada:</span>
                    <blockquote className="text-sm italic text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                      "{proposal.rawTranscript}"
                    </blockquote>
                  </div>

                  <div className="space-y-4">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Confirmar Detalhes</span>

                    {/* Institution Selector */}
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Instituição</label>
                      <div className="grid grid-cols-2 gap-2">
                        {institutions.map(inst => (
                          <button
                            key={inst.id}
                            type="button"
                            onClick={() => updateProposalField('institutionId', inst.id)}
                            className={`flex items-center gap-2 p-3 rounded-xl border text-left text-xs font-bold transition-all ${
                              proposal.institutionId === inst.id
                                ? 'border-primary bg-primary/5 dark:bg-primary/20 text-primary-dark dark:text-blue-300'
                                : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 bg-slate-50 dark:bg-[#1a2233] text-slate-700 dark:text-slate-400'
                            }`}
                          >
                            <span className="text-base">{inst.emoji}</span>
                            <span className="truncate">{inst.shortName}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Date picker */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Data do Plantão</label>
                      <input
                        type="date"
                        value={proposal.date}
                        onChange={(e) => updateProposalField('date', e.target.value)}
                        className="w-full bg-slate-50 dark:bg-[#1a2233] border border-slate-200 dark:border-slate-800 focus:border-primary rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 dark:text-white outline-none"
                      />
                    </div>

                    {/* Time & Hours Row */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Horário Inicial</label>
                        <input
                          type="time"
                          value={proposal.startTime}
                          onChange={(e) => updateProposalField('startTime', e.target.value)}
                          className="w-full bg-slate-50 dark:bg-[#1a2233] border border-slate-200 dark:border-slate-800 focus:border-primary rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 dark:text-white outline-none"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Duração</label>
                        <select
                          value={proposal.durationHours}
                          onChange={(e) => updateProposalField('durationHours', Number(e.target.value))}
                          className="w-full bg-slate-50 dark:bg-[#1a2233] border border-slate-200 dark:border-slate-800 focus:border-primary rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 dark:text-white outline-none"
                        >
                          <option value={4}>4h</option>
                          <option value={6}>6h</option>
                          <option value={8}>8h</option>
                          <option value={12}>12h</option>
                          <option value={24}>24h</option>
                        </select>
                      </div>
                    </div>

                    {/* Sector / Location input */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Ala ou Setor</label>
                      <input
                        type="text"
                        value={proposal.location}
                        onChange={(e) => updateProposalField('location', e.target.value)}
                        placeholder="Ex: Pronto Socorro, UTI, Centro Cirúrgico"
                        className="w-full bg-slate-50 dark:bg-[#1a2233] border border-slate-200 dark:border-slate-800 focus:border-primary rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 dark:text-white outline-none"
                      />
                    </div>

                    {/* Finance Estimate Preview */}
                    <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4 flex items-center justify-between">
                      <div>
                        <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold block">Estimativa Rendimento</span>
                        <span className="text-sm text-slate-400">Bruto: R$ {grossValue}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-xl font-black text-emerald-600 dark:text-emerald-400 block">R$ {netValue}</span>
                        <span className="text-[10px] text-slate-400 uppercase font-semibold">Valor Líquido</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions Confirmation */}
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setProposal(null);
                        setIsOpen(false);
                      }}
                      className="w-full py-3.5 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold rounded-xl transition-all text-sm text-center"
                    >
                      Descartar
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmSave}
                      className="w-full py-3.5 px-4 bg-gradient-to-tr from-emerald-500 to-teal-600 hover:scale-[1.01] active:scale-[0.99] text-white font-bold rounded-xl shadow-lg shadow-emerald-500/20 transition-all text-sm text-center"
                    >
                      Confirmar Plantão
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}
    </>
  );
};
