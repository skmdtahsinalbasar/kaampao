import React, { useState, useEffect } from 'react';
import { Application, Language, ApplicationStatus } from '../../types';
import { getApplications, updateApplication } from '../../services/applicationService';
import { TEXTS } from '../../constants';
import StarRatingInput from '../common/StarRatingInput';
import StarRating from '../common/StarRating';

interface MyApplicationsScreenProps {
  language: Language;
}

const ApplicationCard: React.FC<{
  application: Application;
  t: Record<string, string>;
  onUpdate: (app: Application) => void;
}> = ({ application, t, onUpdate }) => {
  const [rating, setRating] = useState(0);

  const appliedDate = new Date(application.appliedAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const handleRateSubmit = () => {
    if (rating > 0) {
      const updatedApp: Application = {
        ...application,
        status: ApplicationStatus.RATED,
        employerRating: rating,
      };
      onUpdate(updatedApp);
    }
  };

  const getStatusChip = () => {
    switch (application.status) {
      case ApplicationStatus.COMPLETED:
        return <span className="bg-yellow-500/10 text-yellow-400 text-xs font-semibold px-2.5 py-0.5 rounded-full">{t.completedStatus}</span>;
      case ApplicationStatus.RATED:
        return <span className="bg-green-500/10 text-green-400 text-xs font-semibold px-2.5 py-0.5 rounded-full">{t.ratedStatus}</span>;
      case ApplicationStatus.APPLIED:
      default:
        return <span className="bg-accent-cyan/10 text-accent-cyan text-xs font-semibold px-2.5 py-0.5 rounded-full">{t.appliedStatus}</span>;
    }
  };

  return (
    <div className="bg-slate-light dark:bg-slate-dark p-4 rounded-lg shadow-lg border border-dark-text/10 dark:border-muted-text/20">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-lg font-bold text-dark-text dark:text-light-text">{application.jobTitle}</h3>
          <p className="text-sm text-muted-text-light dark:text-muted-text">{application.employerName}</p>
        </div>
        {getStatusChip()}
      </div>
      <div className="mt-4 border-t border-dark-text/10 dark:border-muted-text/20 pt-2 text-right">
        <p className="text-xs text-muted-text-light dark:text-muted-text">{t.appliedOn} {appliedDate}</p>
      </div>

      {application.status === ApplicationStatus.COMPLETED && (
        <div className="mt-4 border-t border-dark-text/10 dark:border-muted-text/20 pt-4">
          <h4 className="font-semibold text-dark-text dark:text-light-text mb-2">{t.rateEmployer}</h4>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <StarRatingInput rating={rating} setRating={setRating} size="sm" />
            <button
              onClick={handleRateSubmit}
              disabled={rating === 0}
              className="w-full sm:w-auto bg-gradient-to-r from-accent-cyan to-accent-magenta text-space-dark font-bold py-2 px-4 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {t.submitRating}
            </button>
          </div>
        </div>
      )}

      {application.status === ApplicationStatus.RATED && application.employerRating && (
        <div className="mt-4 border-t border-dark-text/10 dark:border-muted-text/20 pt-4">
          <div className="flex items-center gap-2">
            <h4 className="font-semibold text-dark-text dark:text-light-text">{t.youRated}:</h4>
            <StarRating rating={application.employerRating} />
          </div>
        </div>
      )}
    </div>
  );
};

const MyApplicationsScreen: React.FC<MyApplicationsScreenProps> = ({ language }) => {
  const t = TEXTS[language];
  const [applications, setApplications] = useState<Application[]>([]);

  useEffect(() => {
    setApplications(getApplications());
  }, []);

  const handleUpdateApplication = (updatedApp: Application) => {
    updateApplication(updatedApp);
    setApplications(prevApps =>
      prevApps.map(app => (app.jobId === updatedApp.jobId ? updatedApp : app))
    );
  };

  return (
    <div className="container mx-auto p-4">
      {applications.length > 0 ? (
        <div className="space-y-4">
          {applications.map((app) => (
            <ApplicationCard key={app.jobId} application={app} t={t} onUpdate={handleUpdateApplication} />
          ))}
        </div>
      ) : (
        <div className="bg-slate-light/50 dark:bg-slate-dark/50 border border-dark-text/10 dark:border-muted-text/20 p-10 rounded-lg shadow-lg text-center text-muted-text-light dark:text-muted-text mt-6">
          <p className="text-lg font-semibold">{t.noApplicationsFound}</p>
          <p className="mt-2 text-sm">When you apply for jobs, they will appear here.</p>
        </div>
      )}
    </div>
  );
};

export default MyApplicationsScreen;