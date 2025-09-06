import React, { useState, useRef } from 'react';
import { Language, UserProfile, UserRole } from '../../types';
import { TEXTS, SmallMicrophoneIcon, StopIcon, TrashIcon } from '../../constants';
import { registerUser } from '../../services/api';

interface SignupProps {
  onSignupSuccess: (user: UserProfile) => void;
  onSwitchToLogin: () => void;
  language: Language;
}

const Signup: React.FC<SignupProps> = ({ onSignupSuccess, onSwitchToLogin, language }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.WORKER);
  const [description, setDescription] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [audioURL, setAudioURL] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const t = TEXTS[language];
  const inputClass = "w-full px-4 py-3 bg-space-light dark:bg-space-dark border border-dark-text/20 dark:border-muted-text/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-cyan/80 text-dark-text dark:text-light-text placeholder-muted-text-light dark:placeholder-muted-text";


  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      const audioChunks: Blob[] = [];

      mediaRecorder.ondataavailable = event => {
        audioChunks.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          setAudioURL(reader.result as string);
        };
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Microphone access denied:", err);
      alert("Microphone access is required to record audio. Please allow permission and try again.");
    }
  };

  const handleStopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  };

  const handleDeleteAudio = () => {
    setAudioURL(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError('Please enter a valid name.');
      return;
    }
    if (phone.length !== 10) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const newUser = await registerUser({ name, phone, role, description, descriptionAudioUrl: audioURL });
      onSignupSuccess(newUser);
    } catch (err) {
      setError('Registration failed. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-sm bg-slate-light dark:bg-slate-dark p-8 rounded-lg shadow-2xl border border-dark-text/10 dark:border-muted-text/20">
      <h2 className="text-3xl font-bold text-center text-dark-text dark:text-light-text mb-6">{t.register}</h2>
      {error && <p className="text-red-500 text-center text-sm mb-4">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className="sr-only">Full Name</label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
            placeholder="Full Name"
            required
          />
        </div>
        <div>
          <label htmlFor="phone" className="sr-only">{t.phonePlaceholder}</label>
          <input
            id="phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
            className={inputClass}
            placeholder={t.phonePlaceholder}
            pattern="\d{10}"
            required
          />
        </div>
        
        <div>
            <label htmlFor="description" className="block text-sm font-medium text-muted-text-light dark:text-muted-text mb-2">About Me (Optional)</label>
            <textarea
                id="description"
                value={description}
                onChange={e => setDescription(e.target.value)}
                rows={3}
                className={inputClass}
                placeholder="Tell us about your skills and experience..."
            />
             <div className="mt-2">
                {audioURL && !isRecording ? (
                    <div className="flex-1 p-3 bg-space-light dark:bg-space-dark border border-dark-text/20 dark:border-muted-text/30 rounded-lg">
                        <label className="block text-xs font-medium text-muted-text-light dark:text-muted-text mb-2">Audio Preview</label>
                        <div className="flex items-center gap-2">
                            <audio src={audioURL} controls className="w-full h-10 rounded-md" />
                            <button 
                                type="button" 
                                onClick={handleDeleteAudio} 
                                className="p-2 text-red-500 hover:bg-red-500/10 rounded-full transition-colors" 
                                aria-label="Delete audio description"
                            >
                                <TrashIcon />
                            </button>
                        </div>
                    </div>
                ) : (
                    <button
                        type="button"
                        onClick={isRecording ? handleStopRecording : handleStartRecording}
                        className={`flex items-center justify-center gap-2 px-3 py-2 text-sm font-semibold rounded-lg transition-colors ${isRecording ? 'bg-red-500 text-white w-full animate-pulse' : 'bg-accent-cyan/10 text-accent-cyan hover:bg-accent-cyan/20'}`}
                        aria-label={isRecording ? "Stop recording" : "Record audio description"}
                    >
                        {isRecording ? <StopIcon /> : <SmallMicrophoneIcon />}
                        {isRecording ? "Recording..." : "Record Audio"}
                    </button>
                )}
            </div>
        </div>

        <div>
            <label className="block text-sm font-medium text-muted-text-light dark:text-muted-text mb-2">I am a...</label>
            <div className="flex rounded-lg overflow-hidden border border-dark-text/20 dark:border-muted-text/30">
                <button
                    type="button"
                    onClick={() => setRole(UserRole.WORKER)}
                    className={`flex-1 px-4 py-3 text-sm font-semibold focus:z-10 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-accent-cyan transition-colors ${role === UserRole.WORKER ? 'bg-accent-cyan text-space-dark' : 'bg-slate-light dark:bg-slate-dark text-muted-text-light dark:text-muted-text hover:bg-black/5 dark:hover:bg-muted-text/10'}`}
                >
                    Worker
                </button>
                <button
                    type="button"
                    onClick={() => setRole(UserRole.EMPLOYER)}
                    className={`flex-1 px-4 py-3 text-sm font-semibold focus:z-10 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-accent-cyan transition-colors ${role === UserRole.EMPLOYER ? 'bg-accent-cyan text-space-dark' : 'bg-slate-light dark:bg-slate-dark text-muted-text-light dark:text-muted-text hover:bg-black/5 dark:hover:bg-muted-text/10'}`}
                >
                    Employer
                </button>
            </div>
        </div>
        <button
          type="submit"
          className="w-full bg-gradient-to-r from-accent-cyan to-accent-magenta text-space-dark py-3 rounded-lg font-bold text-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(0,245,255,0.3)] !mt-6"
          disabled={loading || isRecording}
        >
          {loading ? 'Registering...' : t.register}
        </button>
      </form>
      <div className="text-center mt-6">
        <p className="text-sm text-muted-text-light dark:text-muted-text">
          Already have an account?{' '}
          <button onClick={onSwitchToLogin} className="font-semibold text-accent-cyan hover:underline">
            {t.login}
          </button>
        </p>
      </div>
    </div>
  );
};

export default Signup;