import React from 'react';
import { UserProfile, Language } from '../../types';
import { TEXTS, PhoneIcon, WhatsAppIcon, VerifiedIcon, SKILL_TRANSLATIONS, LocationIcon } from '../../constants';
import StarRating from '../common/StarRating';

interface WorkerCardProps {
  worker: UserProfile;
  language: Language;
  onStartChat?: (worker: UserProfile) => void;
}

const WorkerCard: React.FC<WorkerCardProps> = ({ worker, language, onStartChat }) => {
  const t = TEXTS[language];

  const getTranslatedSkill = (skill: string) => {
    return SKILL_TRANSLATIONS[skill]?.[language] || skill;
  };

  return (
    <div className="bg-slate-light/50 dark:bg-slate-dark/50 rounded-lg shadow-lg flex flex-col p-px transition-all duration-300 hover:shadow-2xl hover:shadow-accent-cyan/10 group">
        <div className="bg-slate-light dark:bg-slate-dark rounded-lg h-full flex flex-col">
            <div className="p-5 flex-grow">
                <div className="flex justify-between items-start">
                    <div>
                        <div className="flex items-center mb-1">
                            <h3 className="text-xl font-bold text-dark-text dark:text-light-text">{worker.name}</h3>
                            {worker.isVerified && <div className="ml-2" title={t.verified}><VerifiedIcon /></div>}
                        </div>
                        {worker.rating && (
                            <div className="flex items-center">
                                <StarRating rating={worker.rating} />
                                <span className="text-muted-text-light dark:text-muted-text ml-2 text-sm">({worker.rating.toFixed(1)})</span>
                            </div>
                        )}
                         {worker.distance && (
                            <div className="flex items-center text-sm text-muted-text-light dark:text-muted-text mt-1">
                                <LocationIcon /> {worker.distance} {t.distance}
                            </div>
                        )}
                    </div>
                    <div className="text-right flex-shrink-0">
                        {worker.isAvailableNow && (
                            <span className="bg-accent-cyan/10 text-accent-cyan text-xs font-bold px-2.5 py-1 rounded-full">{t.availableNow}</span>
                        )}
                    </div>
                </div>
                
                <div className="my-4">
                    <h4 className="font-semibold text-muted-text-light dark:text-muted-text mb-2">{t.skills}</h4>
                    <div className="flex flex-wrap gap-2">
                        {worker.skills?.map(skill => (
                            <span key={skill} className="bg-accent-magenta/10 text-accent-magenta text-xs font-semibold px-2.5 py-1 rounded-full">{getTranslatedSkill(skill)}</span>
                        ))}
                    </div>
                </div>
            </div>
            <div className="bg-slate-light/50 dark:bg-slate-dark/50 p-3 flex space-x-2">
                {onStartChat && (
                     <button onClick={() => onStartChat(worker)} className="flex-1 flex items-center justify-center bg-sky-500/10 text-sky-400 font-bold py-2 px-4 rounded-lg hover:bg-sky-500/20 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                        <span className="ml-2">{t.message}</span>
                    </button>
                )}
                <a href="tel:8617443938" className="flex-1 flex items-center justify-center bg-accent-cyan/10 text-accent-cyan font-bold py-2 px-4 rounded-lg hover:bg-accent-cyan/20 transition-colors">
                    <PhoneIcon />
                    <span className="ml-2">{t.call}</span>
                </a>
                <a href="https://wa.me/8617443938" target="_blank" rel="noopener noreferrer" className="flex-1 flex items-center justify-center bg-accent-magenta/10 text-accent-magenta font-bold py-2 px-4 rounded-lg hover:bg-accent-magenta/20 transition-colors">
                    <WhatsAppIcon />
                    <span className="ml-2">{t.whatsApp}</span>
                </a>
            </div>
        </div>
    </div>
  );
};

export default WorkerCard;