import React, { useState, useEffect, useMemo } from 'react';
import { Language, UserProfile, Job } from '../../types';
import { TEXTS, BriefcaseIcon, BackIcon } from '../../constants';
import { fetchJobsByEmployer, fetchApplicantsForJob } from '../../services/api';
import Spinner from '../common/Spinner';
import WorkerCard from './WorkerCard';

interface MyJobsScreenProps {
  language: Language;
  user: UserProfile;
  onStartChat: (user: UserProfile) => void;
}

type ApplicantSortType = 'default' | 'rating_desc' | 'distance_asc' | 'distance_desc';

const MyJobsScreen: React.FC<MyJobsScreenProps> = ({ language, user, onStartChat }) => {
  const t = TEXTS[language];
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applicantCounts, setApplicantCounts] = useState<{[key: string]: number}>({});
  const [applicants, setApplicants] = useState<UserProfile[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [loadingApplicants, setLoadingApplicants] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [sortBy, setSortBy] = useState<ApplicantSortType>('default');

  useEffect(() => {
    const loadJobs = async () => {
      setLoadingJobs(true);
      const employerJobs = await fetchJobsByEmployer(user.id);
      setJobs(employerJobs);

      // Fetch applicant counts for all jobs
      const counts: {[key: string]: number} = {};
      for (const job of employerJobs) {
        const jobApplicants = await fetchApplicantsForJob(job.id);
        counts[job.id] = jobApplicants.length;
      }
      setApplicantCounts(counts);
      setLoadingJobs(false);
    };
    loadJobs();
  }, [user.id]);

  const handleViewApplicants = async (job: Job) => {
    setSelectedJob(job);
    setLoadingApplicants(true);
    const jobApplicants = await fetchApplicantsForJob(job.id);
    setApplicants(jobApplicants);
    setLoadingApplicants(false);
  };

  const sortedApplicants = useMemo(() => {
    let processedApplicants = [...applicants];
    switch (sortBy) {
        case 'rating_desc':
            processedApplicants.sort((a, b) => (b.rating || 0) - (a.rating || 0));
            break;
        case 'distance_asc':
            processedApplicants.sort((a, b) => (a.distance || 0) - (b.distance || 0));
            break;
        case 'distance_desc':
            processedApplicants.sort((a, b) => (b.distance || 0) - (a.distance || 0));
            break;
        default:
            break;
    }
    return processedApplicants;
  }, [applicants, sortBy]);

  const renderJobListItem = (job: Job) => (
    <div key={job.id} className="bg-slate-light dark:bg-slate-dark p-4 rounded-lg shadow-lg border border-dark-text/10 dark:border-muted-text/20 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <div>
        <h3 className="text-lg font-bold text-dark-text dark:text-light-text">{job.title[language]}</h3>
        <p className="text-sm text-muted-text-light dark:text-muted-text">
          {new Date(job.postedAt).toLocaleDateString()}
        </p>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-center">
            <p className="text-2xl font-bold text-accent-cyan">{applicantCounts[job.id] ?? 0}</p>
            <p className="text-xs text-muted-text-light dark:text-muted-text">{applicantCounts[job.id] === 1 ? t.applicant : t.applicants}</p>
        </div>
        <button
          onClick={() => handleViewApplicants(job)}
          className="bg-gradient-to-r from-accent-cyan to-accent-magenta text-space-dark font-bold py-2 px-4 rounded-lg hover:opacity-90 transition-opacity"
        >
          {t.viewApplicants}
        </button>
      </div>
    </div>
  );

  const renderApplicantList = () => {
    if (!selectedJob) return null;

    return (
      <div>
        <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-4 gap-2">
            <div>
                 <button onClick={() => setSelectedJob(null)} className="flex items-center gap-2 text-muted-text-light dark:text-muted-text hover:text-dark-text dark:hover:text-light-text font-semibold mb-2">
                    <BackIcon/>
                    <span>{t.backToJobs}</span>
                </button>
                <h2 className="text-xl font-bold text-dark-text dark:text-light-text">
                    {t.applicants} for: <span className="text-accent-cyan">{selectedJob.title[language]}</span>
                </h2>
            </div>
            <div>
              <label htmlFor="sort-by" className="sr-only">{t.sortBy}</label>
              <select
                id="sort-by"
                value={sortBy}
                onChange={e => setSortBy(e.target.value as ApplicantSortType)}
                className="w-full sm:w-auto px-3 py-2 bg-space-light dark:bg-space-dark border border-dark-text/20 dark:border-muted-text/30 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-accent-cyan text-dark-text dark:text-light-text"
              >
                  <option value="default">{t.defaultSort}</option>
                  <option value="rating_desc">{t.ratingHighToLow}</option>
                  <option value="distance_asc">{t.distanceNearest}</option>
                  <option value="distance_desc">{t.distanceFurthest}</option>
              </select>
          </div>
        </div>
        
        {loadingApplicants ? (
            <div className="mt-20"><Spinner/></div>
        ) : sortedApplicants.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {sortedApplicants.map(worker => <WorkerCard key={worker.id} worker={worker} language={language} onStartChat={onStartChat} />)}
            </div>
        ) : (
            <div className="bg-slate-light/50 dark:bg-slate-dark/50 border border-dark-text/10 dark:border-muted-text/20 p-10 rounded-lg shadow-lg text-center text-muted-text-light dark:text-muted-text mt-6">
                <p className="text-lg font-semibold">{t.noApplicantsYet}</p>
            </div>
        )}
      </div>
    );
  };
  
  const renderJobList = () => (
    <>
      <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-accent-cyan to-accent-magenta mb-4">{t.myPostedJobsTitle}</h2>
      {loadingJobs ? (
          <div className="mt-20"><Spinner/></div>
      ) : jobs.length > 0 ? (
        <div className="space-y-4">
          {jobs.map(renderJobListItem)}
        </div>
      ) : (
        <div className="bg-slate-light/50 dark:bg-slate-dark/50 border border-dark-text/10 dark:border-muted-text/20 p-10 rounded-lg shadow-lg text-center text-muted-text-light dark:text-muted-text mt-6">
          <BriefcaseIcon />
          <p className="text-lg font-semibold mt-4">{t.noJobsPosted}</p>
          <p className="mt-2 text-sm">{t.postOneNow}</p>
        </div>
      )}
    </>
  );

  return (
    <div className="container mx-auto p-4">
      {selectedJob ? renderApplicantList() : renderJobList()}
    </div>
  );
};

export default MyJobsScreen;