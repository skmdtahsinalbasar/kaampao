import React, { useState, useRef } from 'react';
import { Language, UserProfile, UserRole } from '../../types';
import { TEXTS, SKILL_TRANSLATIONS, SmallMicrophoneIcon, StopIcon, TrashIcon, FileUploadIcon, SparklesIcon, DocumentIcon } from '../../constants';
import StarRating from './StarRating';
import AiResumeBuilderModal from '../worker/AiResumeBuilderModal';

interface ProfileScreenProps {
  user: UserProfile;
  language: Language;
  onUpdateProfile: (updatedProfile: UserProfile) => void;
}

const ProfileScreen: React.FC<ProfileScreenProps> = ({ user, language, onUpdateProfile }) => {
  const t = TEXTS[language];
  const [isEditing, setIsEditing] = useState(false);
  
  // State for editing form
  const [editedDescription, setEditedDescription] = useState(user.description || '');
  const [editedAudioURL, setEditedAudioURL] = useState<string | null>(user.descriptionAudioUrl || null);
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  // New state for resume handling
  const [editedResumeFile, setEditedResumeFile] = useState<File | null>(null);
  const [editedResumeFilename, setEditedResumeFilename] = useState<string | null>(user.resumeFilename || null);
  const [isResumeBuilderOpen, setIsResumeBuilderOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getTranslatedSkill = (skill: string) => SKILL_TRANSLATIONS[skill]?.[language] || skill;

  const handleEdit = () => {
    setEditedDescription(user.description || '');
    setEditedAudioURL(user.descriptionAudioUrl || null);
    setEditedResumeFilename(user.resumeFilename || null);
    setEditedResumeFile(null); // Reset file on edit start
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  const handleSave = () => {
    let resumeUrl = user.resumeUrl;
    let resumeFilename = editedResumeFilename;

    if (editedResumeFile) {
        // In a real app, you'd upload the file here. We'll use a blob URL for a mock implementation.
        if (user.resumeUrl && user.resumeUrl.startsWith('blob:')) {
            URL.revokeObjectURL(user.resumeUrl); // Clean up old blob URL
        }
        resumeUrl = URL.createObjectURL(editedResumeFile);
        resumeFilename = editedResumeFile.name;
    } else if (!editedResumeFilename) {
        // This means the user removed the file
        resumeUrl = undefined;
        resumeFilename = undefined;
    }

    const updatedProfile: UserProfile = {
      ...user,
      description: editedDescription,
      descriptionAudioUrl: editedAudioURL || undefined,
      resumeUrl,
      resumeFilename,
    };
    onUpdateProfile(updatedProfile);
    setIsEditing(false);
  };

  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      const audioChunks: Blob[] = [];
      mediaRecorder.ondataavailable = event => audioChunks.push(event.data);
      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => setEditedAudioURL(reader.result as string);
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

  const handleDeleteAudio = () => setEditedAudioURL(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
        setEditedResumeFile(file);
        setEditedResumeFilename(file.name);
    }
  };

  const handleRemoveResume = () => {
    setEditedResumeFile(null);
    setEditedResumeFilename(null);
    if(fileInputRef.current) {
        fileInputRef.current.value = ""; // Clear the input
    }
  };

  const renderViewMode = () => (
    <>
      <div className="mt-8 border-t border-dark-text/10 dark:border-muted-text/20 pt-6">
        <h3 className="text-lg font-semibold text-dark-text dark:text-light-text mb-4">Profile Details</h3>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6">
          <div className="sm:col-span-1">
            <dt className="text-sm font-medium text-muted-text-light dark:text-muted-text">Phone Number</dt>
            <dd className="mt-1 text-sm text-dark-text dark:text-light-text">{user.phone}</dd>
          </div>
          {user.email && (
            <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-muted-text-light dark:text-muted-text">Email</dt>
              <dd className="mt-1 text-sm text-dark-text dark:text-light-text">{user.email}</dd>
            </div>
          )}
          <div className="sm:col-span-1">
            <dt className="text-sm font-medium text-muted-text-light dark:text-muted-text">Location (Pincode)</dt>
            <dd className="mt-1 text-sm text-dark-text dark:text-light-text">{user.location}</dd>
          </div>
          <div className="sm:col-span-1">
            <dt className="text-sm font-medium text-muted-text-light dark:text-muted-text">Status</dt>
            <dd className="mt-1 text-sm text-dark-text dark:text-light-text">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${user.isVerified ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400'}`}>
                {user.isVerified ? 'Verified' : 'Not Verified'}
              </span>
            </dd>
          </div>
          {(user.description || user.descriptionAudioUrl) && (
            <div className="sm:col-span-2">
              <dt className="text-sm font-medium text-muted-text-light dark:text-muted-text">About Me</dt>
              {user.description && <dd className="mt-1 text-sm text-dark-text dark:text-light-text whitespace-pre-wrap">{user.description}</dd>}
              {user.descriptionAudioUrl && <dd className="mt-2"><audio controls src={user.descriptionAudioUrl} className="w-full h-12 rounded-lg"></audio></dd>}
            </div>
          )}
          {user.role === UserRole.WORKER && user.resumeFilename && (
            <div className="sm:col-span-2">
              <dt className="text-sm font-medium text-muted-text-light dark:text-muted-text">{t.resume}</dt>
              <dd className="mt-1">
                <a href={user.resumeUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center text-accent-cyan hover:underline font-semibold">
                    <DocumentIcon />
                    {t.viewResume} ({user.resumeFilename})
                </a>
              </dd>
            </div>
          )}
          {user.skills && user.skills.length > 0 && (
            <div className="sm:col-span-2">
              <dt className="text-sm font-medium text-muted-text-light dark:text-muted-text">{t.skills}</dt>
              <dd className="mt-2 flex flex-wrap gap-2">
                {user.skills.map(skill => (
                    <span key={skill} className="bg-accent-cyan/10 text-accent-cyan text-xs font-semibold px-2.5 py-1 rounded-full">{getTranslatedSkill(skill)}</span>
                ))}
              </dd>
            </div>
          )}
        </dl>
      </div>
      <div className="mt-6 border-t border-dark-text/10 dark:border-muted-text/20 pt-6 text-center">
        <button onClick={handleEdit} className="px-6 py-2 bg-accent-cyan/10 text-accent-cyan font-semibold rounded-lg hover:bg-accent-cyan/20">
          Edit Profile
        </button>
      </div>
    </>
  );

  const renderEditMode = () => (
    <div className="mt-8 border-t border-dark-text/10 dark:border-muted-text/20 pt-6">
      <h3 className="text-lg font-semibold text-dark-text dark:text-light-text mb-4">Edit Profile</h3>
       <div className="space-y-6">
          <div>
              <label htmlFor="description" className="block text-sm font-medium text-muted-text-light dark:text-muted-text mb-2">About Me</label>
              <textarea
                  id="description"
                  value={editedDescription}
                  onChange={e => setEditedDescription(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3 bg-space-light dark:bg-space-dark border border-dark-text/20 dark:border-muted-text/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-cyan text-dark-text dark:text-light-text placeholder-muted-text-light dark:placeholder-muted-text"
                  placeholder="Tell us about your skills and experience..."
              />
               <div className="mt-2 flex items-center gap-3">
                  {editedAudioURL && !isRecording ? (
                      <div className="flex-1 flex items-center gap-2">
                          <audio src={editedAudioURL} controls className="w-full h-10" />
                          <button type="button" onClick={handleDeleteAudio} className="text-red-500 hover:text-red-700" aria-label="Delete audio description">
                              <TrashIcon />
                          </button>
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
          
          {user.role === UserRole.WORKER && (
             <div>
                <label className="block text-sm font-medium text-muted-text-light dark:text-muted-text mb-2">{t.resume}</label>
                <div className="space-y-3">
                    {editedResumeFilename ? (
                         <div className="flex items-center justify-between p-3 bg-space-light dark:bg-space-dark border border-dark-text/20 dark:border-muted-text/30 rounded-lg">
                            <p className="text-sm font-medium text-dark-text dark:text-light-text truncate">{editedResumeFilename}</p>
                            <button type="button" onClick={handleRemoveResume} className="text-red-500 hover:text-red-700 ml-2" aria-label={t.remove}>
                                <TrashIcon />
                            </button>
                         </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <input type="file" ref={fileInputRef} onChange={handleFileSelect} accept=".pdf,.jpg,.jpeg,.png" className="hidden" />
                            <button type="button" onClick={() => fileInputRef.current?.click()} className="flex items-center justify-center w-full px-4 py-2 text-sm font-semibold border-2 border-dashed border-muted-text-light/50 dark:border-muted-text/50 rounded-lg hover:border-accent-cyan text-muted-text-light dark:text-muted-text hover:text-accent-cyan transition-colors">
                                <FileUploadIcon />
                                {t.uploadResume}
                            </button>
                             <button type="button" onClick={() => setIsResumeBuilderOpen(true)} className="flex items-center justify-center w-full px-4 py-2 text-sm font-semibold border-2 border-dashed border-muted-text-light/50 dark:border-muted-text/50 rounded-lg hover:border-accent-magenta text-muted-text-light dark:text-muted-text hover:text-accent-magenta transition-colors">
                                <SparklesIcon />
                                {t.buildWithAI}
                            </button>
                        </div>
                    )}
                </div>
             </div>
          )}
       </div>
       <div className="mt-6 flex justify-end space-x-4">
          <button onClick={handleCancel} className="px-4 py-2 text-sm font-semibold text-muted-text-light dark:text-muted-text bg-muted-text-light/20 dark:bg-muted-text/20 rounded-lg hover:bg-muted-text-light/40 dark:hover:bg-muted-text/40">
              {t.cancel}
          </button>
          <button onClick={handleSave} disabled={isRecording} className="px-4 py-2 text-sm font-semibold text-space-dark bg-gradient-to-r from-accent-cyan to-accent-magenta rounded-lg hover:opacity-90 disabled:opacity-50">
              Save Changes
          </button>
       </div>
    </div>
  );
  
  return (
    <>
    <div className="container mx-auto p-4">
      <div className="bg-slate-light dark:bg-slate-dark rounded-lg shadow-2xl p-6 max-w-2xl mx-auto border border-dark-text/10 dark:border-muted-text/20">
        <div className="flex flex-col items-center">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-accent-cyan/20 to-accent-magenta/20 flex items-center justify-center mb-4 ring-2 ring-accent-cyan/50">
            <span className="text-4xl text-dark-text dark:text-light-text font-bold">{user.name.charAt(0)}</span>
          </div>
          <h2 className="text-2xl font-bold text-dark-text dark:text-light-text">{user.name}</h2>
          <p className="text-muted-text-light dark:text-muted-text">{user.role === UserRole.WORKER ? 'Worker' : 'Employer'}</p>
          {user.rating && <div className="mt-2"><StarRating rating={user.rating} /></div>}
        </div>
        {isEditing ? renderEditMode() : renderViewMode()}
      </div>
    </div>
    {user.role === UserRole.WORKER && (
        <AiResumeBuilderModal 
            isOpen={isResumeBuilderOpen}
            onClose={() => setIsResumeBuilderOpen(false)}
            language={language}
            onAccept={(summary) => {
                setEditedDescription(summary);
                setIsResumeBuilderOpen(false);
            }}
        />
    )}
    </>
  );
};

export default ProfileScreen;