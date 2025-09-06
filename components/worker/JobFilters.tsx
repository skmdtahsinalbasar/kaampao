import React from 'react';
import { Language } from '../../types';
import { TEXTS } from '../../constants';

// Define the shape of the filters state
export interface JobFiltersState {
  query: string;
  minPay: string;
  payFrequencies: ('hour' | 'day' | 'month')[];
  maxDistance: number;
}

export type SortByType = 'newest' | 'pay' | 'distance';

interface JobFiltersProps {
  language: Language;
  filters: JobFiltersState;
  setFilters: React.Dispatch<React.SetStateAction<JobFiltersState>>;
  sortBy: SortByType;
  setSortBy: (sort: SortByType) => void;
  onClear: () => void;
}

const JobFilters: React.FC<JobFiltersProps> = ({ language, filters, setFilters, sortBy, setSortBy, onClear }) => {
    const t = TEXTS[language];
    
    const inputClass = "w-full px-4 py-2 bg-space-light dark:bg-space-dark border border-dark-text/20 dark:border-muted-text/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-cyan/80 text-dark-text dark:text-light-text placeholder-muted-text-light dark:placeholder-muted-text";

    const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const handlePayFrequencyChange = (freq: 'hour' | 'day' | 'month') => {
        setFilters(prev => {
            const newFreqs = prev.payFrequencies.includes(freq)
                ? prev.payFrequencies.filter(f => f !== freq)
                : [...prev.payFrequencies, freq];
            return { ...prev, payFrequencies: newFreqs };
        });
    };

    const payFrequencies: ('hour' | 'day' | 'month')[] = ['hour', 'day', 'month'];

    return (
        <div className="bg-slate-light/50 dark:bg-slate-dark/50 p-4 rounded-lg shadow-md mb-6 border border-dark-text/10 dark:border-muted-text/20 animate-fade-in">
             <style>{`
                @keyframes fade-in {
                    from { opacity: 0; transform: translateY(-10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in { animation: fade-in 0.3s ease-out; }
            `}</style>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Search Input */}
                <div className="md:col-span-2 lg:col-span-3">
                    <label htmlFor="query" className="sr-only">{t.searchByKeyword}</label>
                    <input
                        type="text"
                        id="query"
                        name="query"
                        value={filters.query}
                        onChange={handleFilterChange}
                        placeholder={t.searchByKeyword}
                        className={inputClass}
                    />
                </div>

                {/* Sort By */}
                <div>
                    <label htmlFor="sort-by" className="block text-sm font-medium text-muted-text-light dark:text-muted-text mb-1">{t.sortBy}</label>
                    <select
                        id="sort-by"
                        value={sortBy}
                        onChange={e => setSortBy(e.target.value as SortByType)}
                        className={inputClass}
                    >
                        <option value="newest">{t.newestFirst}</option>
                        <option value="pay">{t.payHighToLow}</option>
                        <option value="distance">{t.distanceNearest}</option>
                    </select>
                </div>

                {/* Minimum Pay */}
                <div>
                    <label htmlFor="minPay" className="block text-sm font-medium text-muted-text-light dark:text-muted-text mb-1">{t.minimumPay}</label>
                    <input
                        type="number"
                        id="minPay"
                        name="minPay"
                        value={filters.minPay}
                        placeholder="e.g., 500"
                        className={inputClass}
                    />
                </div>
                
                {/* Max Distance */}
                <div>
                    <label htmlFor="maxDistance" className="block text-sm font-medium text-muted-text-light dark:text-muted-text mb-1">{t.maxDistance} ({filters.maxDistance} km)</label>
                     <input
                        type="range"
                        id="maxDistance"
                        name="maxDistance"
                        min="1"
                        max="50"
                        value={filters.maxDistance}
                        onChange={e => setFilters(prev => ({...prev, maxDistance: Number(e.target.value)}))}
                        className="w-full h-2 bg-muted-text-light/30 dark:bg-muted-text/30 rounded-lg appearance-none cursor-pointer accent-accent-cyan"
                    />
                </div>

                {/* Pay Frequency */}
                <div className="md:col-span-2 lg:col-span-3">
                    <label className="block text-sm font-medium text-muted-text-light dark:text-muted-text mb-2">{t.payType}</label>
                    <div className="flex flex-wrap gap-2">
                        {payFrequencies.map(freq => (
                            <button
                                key={freq}
                                type="button"
                                onClick={() => handlePayFrequencyChange(freq)}
                                className={`px-4 py-1.5 text-sm font-semibold rounded-full border-2 transition-colors ${
                                    filters.payFrequencies.includes(freq)
                                        ? 'bg-accent-cyan text-space-dark border-accent-cyan'
                                        : 'bg-slate-light dark:bg-slate-dark text-muted-text-light dark:text-muted-text border-dark-text/20 dark:border-muted-text/30 hover:border-accent-cyan/80'
                                }`}
                            >
                                {t[freq === 'hour' ? 'perHour' : freq === 'day' ? 'perDay' : 'perMonth']}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
             <div className="mt-4 pt-4 border-t border-dark-text/10 dark:border-muted-text/20 text-right">
                <button onClick={onClear} className="bg-muted-text-light/20 dark:bg-muted-text/20 text-muted-text-light dark:text-muted-text font-semibold py-2 px-4 rounded-lg hover:bg-muted-text-light/40 dark:hover:bg-muted-text/40 transition-colors">
                    {t.clearFilters}
                </button>
            </div>
        </div>
    );
};

export default JobFilters;