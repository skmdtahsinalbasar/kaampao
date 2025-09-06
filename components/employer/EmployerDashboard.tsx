import React, { useState, useEffect, useMemo } from 'react';
import { UserProfile, Language } from '../../types';
import { fetchNearbyWorkers, postNewJob } from '../../services/api';
import WorkerCard from './WorkerCard';
import Spinner from '../common/Spinner';
import Modal from '../common/Modal';
import PostJobForm from './PostJobForm';
import { TEXTS } from '../../constants';

type SortByType = 'default' | 'rating_desc' | 'distance_asc' | 'distance_desc';

interface EmployerDashboardProps {
  user: UserProfile;
  language: Language;
}

const EmployerDashboard: React.FC<EmployerDashboardProps> = ({ user, language }) => {
  const [workers, setWorkers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [skillQuery, setSkillQuery] = useState('');
  const [minRating, setMinRating] = useState(0);
  const [showAvailableOnly, setShowAvailableOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortByType>('default');

  const t = TEXTS[language];

  useEffect(() => {
    const loadWorkers = async () => {
      setLoading(true);
      const nearbyWorkers = await fetchNearbyWorkers(user.location);
      setWorkers(nearbyWorkers);
      setLoading(false);
    };
    loadWorkers();
  }, [user.location]);

  const handleJobPost = async (jobData: any, postingUser: UserProfile) => {
    await postNewJob(jobData, postingUser);
    setIsModalOpen(false);
  };

  const filteredAndSortedWorkers = useMemo(() => {
    let processedWorkers = workers.filter(worker => {
      // Rating filter
      if (minRating > 0 && (worker.rating || 0) < minRating) {
        return false;
      }
      // Availability filter
      if (showAvailableOnly && !worker.isAvailableNow) {
        return false;
      }
      // Skill filter
      if (skillQuery.trim() !== '') {
        const searchSkills = skillQuery.toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
        if (searchSkills.length === 0) return true;
        const workerSkills = worker.skills?.map(s => s.toLowerCase()) || [];
        return searchSkills.some(s => workerSkills.some(ws => ws.includes(s)));
      }
      return true;
    });

    // Sorting logic
    switch (sortBy) {
        case 'rating_desc':
            processedWorkers.sort((a, b) => (b.rating || 0) - (a.rating || 0));
            break;
        case 'distance_asc':
            processedWorkers.sort((a, b) => (a.distance || 0) - (b.distance || 0));
            break;
        case 'distance_desc':
            processedWorkers.sort((a, b) => (b.distance || 0) - (a.distance || 0));
            break;
        default:
            // Default order remains as fetched
            break;
    }

    return processedWorkers;
  }, [workers, skillQuery, minRating, showAvailableOnly, sortBy]);
  
  const resetFilters = () => {
    setSkillQuery('');
    setMinRating(0);
    setShowAvailableOnly(false);
    setSortBy('default');
  };

  const inputClass = "w-full px-3 py-2 bg-space-light dark:bg-space-dark border border-dark-text/20 dark:border-muted-text/30 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-accent-cyan text-dark-text dark:text-light-text placeholder-muted-text-light dark:placeholder-muted-text";

  return (
    <div className="container mx-auto p-4">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6 gap-4">
        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-accent-cyan to-accent-magenta">{t.findWorkers}</h2>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-gradient-to-r from-accent-cyan to-accent-magenta text-space-dark font-bold py-2 px-6 rounded-lg hover:opacity-90 transition-opacity shadow-[0_0_15px_rgba(0,245,255,0.3)]"
        >
          {t.postNewJob}
        </button>
      </div>

      <div className="bg-slate-light/50 dark:bg-slate-dark/50 p-4 rounded-lg shadow-md mb-6 border border-dark-text/10 dark:border-muted-text/20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div className="lg:col-span-2">
            <label htmlFor="skill-search" className="block text-sm font-medium text-muted-text-light dark:text-muted-text">{t.searchBySkill}</label>
            <input
              type="text"
              id="skill-search"
              value={skillQuery}
              onChange={e => setSkillQuery(e.target.value)}
              placeholder={t.searchBySkill}
              className={`mt-1 ${inputClass}`}
            />
          </div>
          <div>
            <label htmlFor="min-rating" className="block text-sm font-medium text-muted-text-light dark:text-muted-text">{t.minimumRating}</label>
            <select
              id="min-rating"
              value={minRating}
              onChange={e => setMinRating(Number(e.target.value))}
              className={`mt-1 ${inputClass}`}
            >
              <option value="0">{t.anyRating}</option>
              <option value="3">{t.rating3Plus}</option>
              <option value="4">{t.rating4Plus}</option>
            </select>
          </div>
           <div>
              <label htmlFor="sort-by" className="block text-sm font-medium text-muted-text-light dark:text-muted-text">{t.sortBy}</label>
              <select
                id="sort-by"
                value={sortBy}
                onChange={e => setSortBy(e.target.value as SortByType)}
                className={`mt-1 ${inputClass}`}
              >
                  <option value="default">{t.defaultSort}</option>
                  <option value="rating_desc">{t.ratingHighToLow}</option>
                  <option value="distance_asc">{t.distanceNearest}</option>
                  <option value="distance_desc">{t.distanceFurthest}</option>
              </select>
          </div>
          <div className="flex items-center justify-center h-full pt-6">
            <label className="flex items-center cursor-pointer p-2 rounded-md hover:bg-slate-dark/50">
              <input
                type="checkbox"
                checked={showAvailableOnly}
                onChange={e => setShowAvailableOnly(e.target.checked)}
                className="h-4 w-4 rounded border-dark-text/20 dark:border-muted-text/30 text-accent-cyan bg-slate-dark focus:ring-accent-cyan"
              />
              <span className="ml-2 text-sm font-medium text-dark-text dark:text-light-text">{t.availableNow}</span>
            </label>
          </div>
           <div className="lg:col-start-4">
            <button onClick={resetFilters} className="w-full bg-muted-text-light/20 dark:bg-muted-text/20 text-muted-text-light dark:text-muted-text font-semibold py-2 px-4 rounded-lg hover:bg-muted-text-light/40 dark:hover:bg-muted-text/40 transition-colors">
              {t.clearFilters}
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="mt-20">
            <Spinner />
        </div>
      ) : (
        <>
          {workers.length === 0 ? (
             <p className="text-center text-muted-text-light dark:text-muted-text py-10 col-span-full">{t.noWorkersFound}</p>
          ) : filteredAndSortedWorkers.length === 0 ? (
            <p className="text-center text-muted-text-light dark:text-muted-text py-10 col-span-full">{t.noWorkersMatchFilter}</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredAndSortedWorkers.map(worker => <WorkerCard key={worker.id} worker={worker} language={language} />)}
            </div>
          )}
        </>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={t.postNewJob}>
        <PostJobForm language={language} onJobPost={handleJobPost} user={user} onCancel={() => setIsModalOpen(false)} />
      </Modal>
    </div>
  );
};

export default EmployerDashboard;
