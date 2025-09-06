import React from 'react';
import { Job, Language } from '../../types';
import { TEXTS, LocationIcon, VerifiedIcon } from '../../constants';

interface JobCardProps {
  job: Job;
  language: Language;
  onApply: (job: Job) => void;
  isApplied: boolean;
}

const JobCard: React.FC<JobCardProps> = ({ job, language, onApply, isApplied }) => {
  const t = TEXTS[language];
  const { title, description, pay, payFrequency, location, distance, employerName, employerIsVerified, skills } = job;

  const getPayString = () => {
    const payText = {
        hour: t.perHour,
        day: t.perDay,
        month: t.perMonth,
    }[payFrequency];
    return `₹${pay.toLocaleString('en-IN')} ${payText}`;
  };

  return (
    <div className="bg-slate-light/50 dark:bg-slate-dark/50 rounded-lg shadow-lg flex flex-col p-px transition-all duration-300 hover:shadow-2xl hover:shadow-accent-cyan/10 group">
        <div className="bg-slate-light dark:bg-slate-dark rounded-lg h-full flex flex-col">
            <div className="p-5 flex-grow">
                <div className="flex justify-between items-start">
                    <h3 className="text-xl font-bold text-dark-text dark:text-light-text mb-1 pr-4">{title[language]}</h3>
                    <div className="text-right flex-shrink-0">
                        <p className="text-lg font-bold text-accent-cyan">{getPayString()}</p>
                    </div>
                </div>

                <div className="flex items-center text-sm text-muted-text-light dark:text-muted-text mb-3">
                    <span>{employerName}</span>
                    {employerIsVerified && <div className="ml-2" title={t.verified}><VerifiedIcon /></div>}
                </div>

                <p className="text-sm text-dark-text dark:text-light-text mb-4 whitespace-pre-wrap">{description[language]}</p>

                <div className="flex flex-wrap gap-2 mb-4">
                    {skills.map(skill => (
                        <span key={skill} className="bg-accent-magenta/10 text-accent-magenta text-xs font-semibold px-2.5 py-1 rounded-full">{skill}</span>
                    ))}
                </div>
            </div>

            <div className="bg-slate-light/50 dark:bg-slate-dark/50 p-3 flex justify-between items-center">
                <div className="flex items-center text-sm text-muted-text-light dark:text-muted-text">
                    <LocationIcon /> {distance} {t.distance} ({location})
                </div>
                <button
                    onClick={() => onApply(job)}
                    disabled={isApplied}
                    className="bg-gradient-to-r from-accent-cyan to-accent-magenta text-space-dark font-bold py-2 px-4 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed disabled:from-gray-400 disabled:to-gray-500"
                >
                    {isApplied ? t.applied : t.apply}
                </button>
            </div>
        </div>
    </div>
  );
};

export default JobCard;
