

import React, { useState } from 'react';
import { Language, UserProfile } from '../../types';
import { TEXTS } from '../../constants';
import { generateJobDescription } from '../../services/geminiService';
import Spinner from '../common/Spinner';

interface PostJobFormProps {
  language: Language;
  onJobPost: (job: any, user: UserProfile) => void;
  user: UserProfile;
  onCancel: () => void;
}

const PostJobForm: React.FC<PostJobFormProps> = ({ language, onJobPost, user, onCancel }) => {
  const [title, setTitle] = useState('');
  const [skills, setSkills] = useState('');
  const [description, setDescription] = useState('');
  const [pay, setPay] = useState('');
  const [payFrequency, setPayFrequency] = useState<'hour' | 'day' | 'month'>('day');
  const [location, setLocation] = useState(user.location);
  const [isGenerating, setIsGenerating] = useState(false);

  const t = TEXTS[language];

  const handleGenerateDesc = async () => {
    if (!title && !skills) {
      alert("Please enter a job title or skills first.");
      return;
    }
    setIsGenerating(true);
    const generatedDesc = await generateJobDescription(title, skills, language);
    setDescription(generatedDesc);
    setIsGenerating(false);
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const jobData = {
        title,
        skills: skills.split(',').map(s => s.trim()).filter(Boolean),
        description,
        pay: Number(pay),
        payFrequency,
        location
    };
    onJobPost(jobData, user);
  };

  const inputClass = "mt-1 block w-full px-3 py-2 bg-space-light dark:bg-space-dark border border-dark-text/20 dark:border-muted-text/30 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-accent-cyan text-dark-text dark:text-light-text placeholder-muted-text-light dark:placeholder-muted-text";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-muted-text-light dark:text-muted-text">{t.jobTitle}</label>
        <input type="text" id="title" value={title} onChange={e => setTitle(e.target.value)} className={inputClass} required />
      </div>

      <div>
        <label htmlFor="skills" className="block text-sm font-medium text-muted-text-light dark:text-muted-text">{t.skillsRequired}</label>
        <input type="text" id="skills" value={skills} onChange={e => setSkills(e.target.value)} className={inputClass} required />
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-muted-text-light dark:text-muted-text">{t.jobDescription}</label>
        <textarea id="description" rows={4} value={description} onChange={e => setDescription(e.target.value)} className={inputClass} required></textarea>
        <button type="button" onClick={handleGenerateDesc} disabled={isGenerating} className="mt-2 text-sm text-accent-cyan font-semibold hover:text-accent-cyan/80 disabled:opacity-50">
          {isGenerating ? t.generating : t.generateWithAI}
        </button>
      </div>

      <div>
        <label htmlFor="pay" className="block text-sm font-medium text-muted-text-light dark:text-muted-text">{t.pay}</label>
        <div className="mt-1 flex rounded-md shadow-sm">
          <input type="number" id="pay" value={pay} onChange={e => setPay(e.target.value)} className="flex-1 block w-full px-3 py-2 bg-space-light dark:bg-space-dark border border-dark-text/20 dark:border-muted-text/30 rounded-l-md focus:outline-none focus:ring-2 focus:ring-accent-cyan text-dark-text dark:text-light-text placeholder-muted-text-light dark:placeholder-muted-text" required />
          <select value={payFrequency} onChange={e => setPayFrequency(e.target.value as any)} className="inline-flex items-center px-3 rounded-r-md border border-l-0 border-dark-text/20 dark:border-muted-text/30 bg-slate-light dark:bg-slate-dark text-muted-text-light dark:text-muted-text text-sm">
            <option value="hour">{t.perHour}</option>
            <option value="day">{t.perDay}</option>
            <option value="month">{t.perMonth}</option>
          </select>
        </div>
      </div>
      
      <div>
        <label htmlFor="location" className="block text-sm font-medium text-muted-text-light dark:text-muted-text">{t.locationPincode}</label>
        <input type="text" id="location" value={location} onChange={e => setLocation(e.target.value)} className={inputClass} required />
      </div>

      <div className="flex items-center space-x-4">
        <button 
            type="button" 
            onClick={onCancel} 
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-bold text-muted-text-light dark:text-muted-text bg-muted-text-light/20 dark:bg-muted-text/20 hover:bg-muted-text-light/40 dark:hover:bg-muted-text/40 transition-colors"
        >
          {t.cancel}
        </button>
        <button 
            type="submit" 
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-bold text-space-dark bg-gradient-to-r from-accent-cyan to-accent-magenta hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent-cyan/80"
        >
          {t.postJob}
        </button>
      </div>
    </form>
  );
};

export default PostJobForm;
