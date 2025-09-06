import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Language, UserProfile, VoiceCommand } from '../../types';
import { VOICE_ASSISTANT_SYSTEM_INSTRUCTION, processAssistantResponse } from '../../services/geminiService';
import { SpeakerIcon, TEXTS, LANGUAGE_NAMES } from '../../constants';
import Spinner from './Spinner';
import { GoogleGenAI, Chat } from '@google/genai';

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

interface VoiceAssistantProps {
  language: Language;
  user: UserProfile | null;
  context: string;
  availableViews: string[];
  onCommand: (command: VoiceCommand) => void;
}

const langToSpeechCode: Record<Language, string> = {
  [Language.ENGLISH]: 'en-IN',
  [Language.HINDI]: 'hi-IN',
  [Language.BENGALI]: 'bn-IN',
};

type ConversationEntry = { speaker: 'user' | 'ai', text: string };

const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ language, user, context, availableViews, onCommand }) => {
  const [isConversationActive, setIsConversationActive] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<ConversationEntry[]>([]);
  const [isSupported, setIsSupported] = useState(true);
  const [permissionStatus, setPermissionStatus] = useState<'prompt' | 'granted' | 'denied'>('prompt');
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const chatRef = useRef<Chat | null>(null);
  const isConversationActiveRef = useRef(isConversationActive);
  const isProcessingRef = useRef(isProcessing);
  const t = TEXTS[language];
  
  useEffect(() => {
    isConversationActiveRef.current = isConversationActive;
  }, [isConversationActive]);

  useEffect(() => {
    isProcessingRef.current = isProcessing;
  }, [isProcessing]);


  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.permissions) {
        const checkPermission = async () => {
            try {
                const permission = await navigator.permissions.query({ name: 'microphone' as PermissionName });
                setPermissionStatus(permission.state);
                permission.onchange = () => setPermissionStatus(permission.state);
            } catch (error) {
                console.error("Could not query microphone permission:", error);
            }
        };
        checkPermission();
    }
  }, []);

  useEffect(() => {
    const updateVoices = () => setVoices(window.speechSynthesis?.getVoices() || []);
    if (window.speechSynthesis) {
        window.speechSynthesis.addEventListener('voiceschanged', updateVoices);
        updateVoices();
    }
    return () => window.speechSynthesis?.removeEventListener('voiceschanged', updateVoices);
  }, []);

  const hasNativeVoiceSupport = useMemo(() => {
    if (typeof window.speechSynthesis === 'undefined' || voices.length === 0) return false;
    const targetLang = langToSpeechCode[language];
    return voices.some(v => v.lang === targetLang || v.lang.startsWith(targetLang.split('-')[0]));
  }, [language, voices]);
  
  const speakAndResumeListening = (text: string) => {
    if (!text || typeof window.speechSynthesis === 'undefined') return;

    // Explicitly stop recognition before speaking to avoid conflicts and errors.
    if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch(e) { /* ignore */ }
    }
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const targetLang = langToSpeechCode[language];
    utterance.lang = targetLang;
    
    const exactMatchVoice = voices.find(v => v.lang === targetLang);
    const baseMatchVoice = voices.find(v => v.lang.startsWith(targetLang.split('-')[0]));
    utterance.voice = exactMatchVoice || baseMatchVoice || null;
    
    const resume = () => {
        if (isConversationActiveRef.current && recognitionRef.current) {
            try { 
                recognitionRef.current.start(); 
            }
            catch (e) { 
                console.error("Could not restart recognition after speech:", e); 
            }
        }
    };

    utterance.onend = resume;
    utterance.onerror = (e: SpeechSynthesisErrorEvent) => {
        console.error(`Speech synthesis failed: ${e.error}`);
        resume();
    };

    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = langToSpeechCode[language];
    
    recognition.onstart = () => setIsListening(true);
    
    recognition.onend = () => {
      setIsListening(false);
      // Automatically restart listening if the conversation is active and we're not busy.
      if (isConversationActiveRef.current && !isProcessingRef.current && !window.speechSynthesis.speaking) {
          try {
              recognition.start();
          } catch (e) {
              if ((e as DOMException).name !== 'InvalidStateError') {
                  console.error("Could not restart recognition:", e);
              }
          }
      }
    };
    
    recognition.onerror = (event) => {
      // Ignore 'no-speech' as it's a common timeout, and 'aborted' as it's intentional.
      if (event.error === 'no-speech' || event.error === 'aborted') {
          return;
      }

      let errorText = '';
      switch (event.error) {
          case 'network':
              errorText = t.voiceAssistantNetworkError;
              break;
          case 'not-allowed':
          case 'service-not-allowed':
              errorText = t.microphonePermissionDenied;
              // Don't hide the UI, just stop listening so the user can see the message.
              isConversationActiveRef.current = false;
              break;
          default:
              errorText = t.voiceAssistantGenericError;
              console.error('Speech recognition error:', event.error);
              break;
      }

      if (errorText) {
          setConversationHistory(prev => [...prev, { speaker: 'ai', text: errorText }]);
          // This will speak the error but won't resume listening because isConversationActiveRef is false.
          speakAndResumeListening(errorText);
      }
    };
    
    recognition.onresult = async (event) => {
        const transcript = event.results[0][0].transcript.trim();
        if (transcript && chatRef.current) {
            setConversationHistory(prev => [...prev, { speaker: 'user', text: transcript }]);
            setIsProcessing(true);
            try {
                const fullPrompt = `Current App Context: ${context}\n\nUser command: "${transcript}"`;
                const response = await chatRef.current.sendMessage({ message: fullPrompt });
                
                const { command, speak: speakText } = processAssistantResponse(response.text);
                
                if (speakText && speakText.trim()) {
                    setConversationHistory(prev => [...prev, { speaker: 'ai', text: speakText }]);
                    speakAndResumeListening(speakText);

                    if (command && command.intent === 'navigate') {
                        onCommand(command);
                    }
                } else {
                    // Gracefully handle cases where the AI returns an empty response
                    throw new Error("Received an empty response from the AI.");
                }

            } catch (error) {
                console.error('Error with Gemini Chat:', error);
                const errorText = t.voiceAssistantError;
                setConversationHistory(prev => [...prev, { speaker: 'ai', text: errorText }]);
                speakAndResumeListening(errorText);
            } finally {
                setIsProcessing(false);
            }
        }
    };

    recognitionRef.current = recognition;
    return () => recognition.abort();
  }, [language, context, t, voices, availableViews, onCommand]);

  const startConversation = () => {
    if (permissionStatus === 'denied') {
        // Display the error in the conversation window instead of an alert.
        setIsConversationActive(true);
        setConversationHistory([{ speaker: 'ai', text: t.microphonePermissionDenied }]);
        // Don't proceed to start recognition.
        return;
    }
    
    // "Unlock" the speech synthesis API on user gesture, which is required on some browsers.
    if (typeof window.speechSynthesis !== 'undefined') {
        window.speechSynthesis.cancel(); // Clear any previous utterances
        const unlockUtterance = new SpeechSynthesisUtterance('');
        window.speechSynthesis.speak(unlockUtterance);
    }
    
    const API_KEY = process.env.API_KEY;
    if (!API_KEY) {
        alert("AI features are disabled: API key not found.");
        return;
    }
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    const langName = LANGUAGE_NAMES[language];
    chatRef.current = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: { systemInstruction: VOICE_ASSISTANT_SYSTEM_INSTRUCTION(langName, availableViews, hasNativeVoiceSupport), temperature: 0.5 }
    });
    
    setIsConversationActive(true);
    setConversationHistory([]);
    recognitionRef.current?.start();
  };

  const stopConversation = () => {
    if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch(e) { /* ignore */ }
    }
    window.speechSynthesis.cancel();
    chatRef.current = null;
    setIsConversationActive(false);
  };

  const handleMicClick = () => isConversationActive ? stopConversation() : startConversation();
  
  if (!isSupported) return null;

  const getButtonState = () => {
    let bgClass = 'bg-gradient-to-br from-accent-cyan to-accent-magenta';
    let content = <SpeakerIcon />;

    if (isConversationActive) {
      bgClass = 'bg-red-500 hover:bg-red-600';
      if (isProcessing) {
        content = <Spinner />;
      } else if (isListening) {
        bgClass += ' animate-pulse';
        content = <SpeakerIcon />;
      } else {
        // Active but idle, show stop icon
        content = <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
      }
    }
    
    if (permissionStatus === 'denied') {
        bgClass = 'bg-muted-text/50 cursor-not-allowed';
    }

    return { bgClass, content };
  };
  
  const { bgClass, content } = getButtonState();

  return (
    <>
      {isConversationActive && conversationHistory.length > 0 && (
          <div className="fixed bottom-24 right-4 z-20 w-[calc(100%-2rem)] max-w-sm max-h-96 overflow-y-auto bg-slate-light/80 dark:bg-slate-dark/80 backdrop-blur-md rounded-lg shadow-xl p-3 space-y-3 border border-dark-text/10 dark:border-muted-text/20 animate-fade-in-up">
              <style>{`
                  @keyframes fade-in-up {
                      from { opacity: 0; transform: translateY(10px); }
                      to { opacity: 1; transform: translateY(0); }
                  }
                  .animate-fade-in-up { animation: fade-in-up 0.3s ease-out; }
              `}</style>
              {conversationHistory.map((entry, index) => (
                  <div key={index} className={`flex ${entry.speaker === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <p className={`px-3 py-2 rounded-lg max-w-[85%] text-sm break-words ${entry.speaker === 'user' ? 'bg-accent-cyan text-space-dark font-medium' : 'bg-slate-light dark:bg-slate-dark text-dark-text dark:text-light-text'}`}>
                          {entry.text}
                      </p>
                  </div>
              ))}
              {isProcessing && (
                  <div className="flex justify-start">
                      <div className="px-3 py-2 rounded-lg bg-slate-light dark:bg-slate-dark">
                         <div className="flex items-center space-x-1.5">
                              <span className="h-1.5 w-1.5 bg-muted-text-light dark:bg-muted-text rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                              <span className="h-1.5 w-1.5 bg-muted-text-light dark:bg-muted-text rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                              <span className="h-1.5 w-1.5 bg-muted-text-light dark:bg-muted-text rounded-full animate-bounce"></span>
                         </div>
                      </div>
                  </div>
              )}
          </div>
      )}
      <div className="fixed bottom-4 right-4 z-20">
        <button
          onClick={handleMicClick}
          aria-label="Voice Assistant"
          className={`flex items-center justify-center w-16 h-16 rounded-full shadow-lg transition-all duration-300 hover:opacity-90 shadow-[0_0_20px_rgba(0,245,255,0.4)] ${bgClass}`}
        >
          {content}
        </button>
      </div>
    </>
  );
};

export default VoiceAssistant;