import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Job, Language, UserProfile, ApplicationStatus } from '../../types';
import { fetchNearbyJobs } from '../../services/api';
import { getApplications, saveApplication } from '../../services/applicationService';
import JobCard from './JobCard';
import Spinner from '../common/Spinner';
import JobFilters, { JobFiltersState, SortByType } from './JobFilters';
import { TEXTS, BriefcaseIcon } from '../../constants';

interface WorkerDashboardProps {
  user: UserProfile;
  language: Language;
}

const WorkerDashboard: React.FC<WorkerDashboardProps> = ({ user, language }) => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [appliedJobIds, setAppliedJobIds] = useState<Set<string>>(new Set());
  
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<JobFiltersState>({
    query: '',
    minPay: '',
    payFrequencies: [],
    maxDistance: 50,
  });
  const [sortBy, setSortBy] = useState<SortByType>('newest');

  const t = TEXTS[language];
  
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const [nearbyJobs, appliedApps] = await Promise.all([
        fetchNearbyJobs(user.location),
        getApplications()
      ]);
      setJobs(nearbyJobs);
      setAppliedJobIds(new Set(appliedApps.map(app => app.jobId)));
      setLoading(false);
    };
    loadData();
  }, [user.location]);
  
  const handleApply = useCallback((job: Job) => {
    const newApplication = {
        jobId: job.id,
        jobTitle: job.title[language] || job.title['en'],
        employerName: job.employerName,
        appliedAt: Date.now(),
        status: ApplicationStatus.APPLIED,
    };
    saveApplication(newApplication);
    setAppliedJobIds(prev => new Set(prev).add(job.id));
    alert(`Applied for ${job.title[language]}!`);
  }, [language]);
  
  const resetFilters = () => {
    setFilters({ query: '', minPay: '', payFrequencies: [], maxDistance: 50 });
    setSortBy('newest');
  };

  const filteredAndSortedJobs = useMemo(() => {
    let processedJobs = [...jobs];

    // Filtering
    processedJobs = processedJobs.filter(job => {
      // Query filter (title, description, skills)
      const queryLower = filters.query.toLowerCase();
      const jobText = `${job.title[language]} ${job.description[language]} ${job.skills.join(' ')}`.toLowerCase();
      if (filters.query && !jobText.includes(queryLower)) return false;

      // Min pay filter
      if (filters.minPay && job.pay < Number(filters.minPay)) return false;

      // Pay frequency filter
      if (filters.payFrequencies.length > 0 && !filters.payFrequencies.includes(job.payFrequency)) return false;

      // Max distance filter
      if (job.distance > filters.maxDistance) return false;

      return true;
    });

    // Sorting
    switch (sortBy) {
      case 'pay':
        processedJobs.sort((a, b) => b.pay - a.pay);
        break;
      case 'distance':
        processedJobs.sort((a, b) => a.distance - b.distance);
        break;
      case 'newest':
      default:
        processedJobs.sort((a, b) => b.postedAt - a.postedAt);
        break;
    }

    return processedJobs;
  }, [jobs, filters, sortBy, language]);

  return (
    <div className="container mx-auto p-4">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6 gap-4">
        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-accent-cyan to-accent-magenta">{t.nearbyJobs}</h2>
        <button
          onClick={() => setShowFilters(prev => !prev)}
          className="bg-slate-light/50 dark:bg-slate-dark/50 text-dark-text dark:text-light-text font-bold py-2 px-6 rounded-lg hover:bg-slate-dark/10 dark:hover:bg-slate-dark transition-colors border border-dark-text/10 dark:border-muted-text/20"
        >
          {showFilters ? 'Hide Filters' : 'Show Filters'}
        </button>
      </div>

      {showFilters && <JobFilters language={language} filters={filters} setFilters={setFilters} sortBy={sortBy} setSortBy={setSortBy} onClear={resetFilters} />}
      
      {loading ? (
        <div className="mt-20">
          <Spinner />
        </div>
      ) : (
        <>
          {jobs.length === 0 ? (
            <div className="bg-slate-light/50 dark:bg-slate-dark/50 border border-dark-text/10 dark:border-muted-text/20 p-10 rounded-lg shadow-lg text-center text-muted-text-light dark:text-muted-text mt-6">
                <BriefcaseIcon />
                <p className="text-lg font-semibold mt-4">{t.noJobsFound}</p>
            </div>
          ) : filteredAndSortedJobs.length === 0 ? (
            <p className="text-center text-muted-text-light dark:text-muted-text py-10">{t.noJobsMatchFilter}</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredAndSortedJobs.map(job => (
                <JobCard 
                  key={job.id} 
                  job={job} 
                  language={language} 
                  onApply={handleApply}
                  isApplied={appliedJobIds.has(job.id)}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default WorkerDashboard;
