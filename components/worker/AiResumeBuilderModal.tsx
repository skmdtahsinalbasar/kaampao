import React, { useState, useEffect, useRef } from 'react';
import { Language } from '../../types';
import { TEXTS, SmallMicrophoneIcon, StopIcon } from '../../constants';
import Modal from '../common/Modal';
import Spinner from '../common/Spinner';
import { generateResumeDescription } from '../../services/geminiService';

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: () => void;
  onend: () => void;
  onerror: (event: any) => void;
  onresult: (event: any) => void;
  start: () => void;
  stop: () => void;
  abort: () => void;
}
type SpeechRecognitionStatic = new () => SpeechRecognition;
declare global {
  interface Window {
    SpeechRecognition: SpeechRecognitionStatic;
    webkitSpeechRecognition: SpeechRecognitionStatic;
  }
}

interface AiResumeBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAccept: (summary: string) => void;
  language: Language;
}

const langToSpeechCode: Record<Language, string> = {
  [Language.ENGLISH]: 'en-IN',
  [Language.HINDI]: 'hi-IN',
  [Language.BENGALI]: 'bn-IN',
};

const AiResumeBuilderModal: React.FC<AiResumeBuilderModalProps> = ({ isOpen, onClose, onAccept, language }) => {
  const t = TEXTS[language];
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedSummary, setGeneratedSummary] = useState('');
  const [error, setError] = useState('');

  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Speech recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = langToSpeechCode[language];

    recognition.onresult = (event) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }
      setTranscript(prev => prev + finalTranscript);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setError(`Speech recognition error: ${event.error}`);
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };
    
    recognitionRef.current = recognition;
    
    return () => recognition.abort();
  }, [language]);
  
  const resetState = () => {
      setIsRecording(false);
      setTranscript('');
      setIsGenerating(false);
      setGeneratedSummary('');
      setError('');
  };

  const handleMicClick = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
    } else {
      setTranscript(''); // Clear previous transcript
      recognitionRef.current?.start();
      setIsRecording(true);
    }
  };

  const handleGenerate = async () => {
    if (!transcript) return;
    setIsGenerating(true);
    setGeneratedSummary('');
    setError('');
    try {
      const summary = await generateResumeDescription(transcript, language);
      setGeneratedSummary(summary);
    } catch (err) {
      setError("Failed to generate summary. Please try again.");
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };
  
  const handleModalClose = () => {
      resetState();
      onClose();
  }

  const handleAcceptSummary = () => {
    onAccept(generatedSummary);
    handleModalClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleModalClose} title={t.aiResumeBuilder}>
        <div className="space-y-4">
            <p className="text-center text-muted-text-light dark:text-muted-text">{t.aiResumePrompt}</p>

            <div className="flex justify-center my-4">
                <button
                    onClick={handleMicClick}
                    className={`flex items-center justify-center w-20 h-20 rounded-full transition-colors duration-300 ${isRecording ? 'bg-red-500 text-white animate-pulse' : 'bg-accent-cyan text-space-dark'}`}
                    aria-label={isRecording ? t.stopRecording : t.startRecording}
                >
                    {isRecording ? <StopIcon /> : <SmallMicrophoneIcon />}
                </button>
            </div>
            
            {error && <p className="text-red-500 text-sm text-center">{error}</p>}

            <div className="space-y-4">
                <div>
                    <label className="text-sm font-semibold text-muted-text-light dark:text-muted-text">{t.yourSpokenText}</label>
                    <textarea
                        value={transcript}
                        onChange={e => setTranscript(e.target.value)}
                        rows={4}
                        className="mt-1 w-full p-2 bg-space-light dark:bg-space-dark border border-dark-text/20 dark:border-muted-text/30 rounded-md"
                        placeholder={t.speakHerePlaceholder}
                    />
                </div>
                 <button onClick={handleGenerate} disabled={!transcript || isGenerating} className="w-full bg-slate-light dark:bg-slate-dark text-dark-text dark:text-light-text font-bold py-2 px-4 rounded-lg hover:bg-black/5 dark:hover:bg-muted-text/10 disabled:opacity-50">
                    {isGenerating ? <Spinner/> : t.generateSummary}
                 </button>
            </div>

            {generatedSummary && (
                <div className="space-y-2 pt-4 border-t border-dark-text/10 dark:border-muted-text/20">
                    <label className="text-sm font-semibold text-muted-text-light dark:text-muted-text">{t.aiGeneratedSummary}</label>
                    <div className="p-3 bg-space-light dark:bg-space-dark rounded-md text-dark-text dark:text-light-text whitespace-pre-wrap">{generatedSummary}</div>
                    <button onClick={handleAcceptSummary} className="w-full bg-gradient-to-r from-accent-cyan to-accent-magenta text-space-dark font-bold py-2 px-4 rounded-lg hover:opacity-90">
                        {t.useThisSummary}
                    </button>
                </div>
            )}
        </div>
    </Modal>
  );
};

export default AiResumeBuilderModal;
