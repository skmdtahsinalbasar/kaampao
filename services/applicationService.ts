import { Application, ApplicationStatus } from '../types';

const APPLICATIONS_STORAGE_KEY = 'kaampao-applications';

/**
 * Retrieves all saved applications from localStorage, sorted by most recent first.
 * @returns An array of Application objects.
 */
export const getApplications = (): Application[] => {
  const seedInitialData = () => {
    const initialApps: Application[] = [
      {
        jobId: 'j2-completed',
        jobTitle: 'Full-time Cook',
        employerName: 'Mrs. Chatterjee',
        appliedAt: Date.now() - (5 * 24 * 60 * 60 * 1000), // 5 days ago
        status: ApplicationStatus.COMPLETED,
      },
    ];
    localStorage.setItem(APPLICATIONS_STORAGE_KEY, JSON.stringify(initialApps));
    return initialApps;
  };

  try {
    const storedApplications = localStorage.getItem(APPLICATIONS_STORAGE_KEY);
    if (storedApplications) {
      const applications: Application[] = JSON.parse(storedApplications);
      // Sort by most recent first
      return applications.sort((a, b) => b.appliedAt - a.appliedAt);
    } else {
      // If no applications, seed with one completed job for demonstration
      return seedInitialData();
    }
  } catch (error) {
    console.error("Failed to parse applications from localStorage", error);
  }
  return [];
};

/**
 * Saves a new application to localStorage, preventing duplicates for the same job.
 * @param newApplication The Application object to save.
 */
export const saveApplication = (newApplication: Application): void => {
  try {
    const existingApplications = getApplications();
    // Prevent duplicate applications for the same job
    if (existingApplications.some(app => app.jobId === newApplication.jobId)) {
      console.log("Application for this job already exists.");
      return;
    }
    const updatedApplications = [newApplication, ...existingApplications];
    localStorage.setItem(APPLICATIONS_STORAGE_KEY, JSON.stringify(updatedApplications));
  } catch (error) {
    console.error("Failed to save application to localStorage", error);
  }
};

/**
 * Updates an existing application in localStorage.
 * @param updatedApplication The Application object with updated data.
 */
export const updateApplication = (updatedApplication: Application): void => {
  try {
    const existingApplications = getApplications();
    const appIndex = existingApplications.findIndex(app => app.jobId === updatedApplication.jobId);

    if (appIndex !== -1) {
      existingApplications[appIndex] = updatedApplication;
      const updatedList = existingApplications.sort((a, b) => b.appliedAt - a.appliedAt);
      localStorage.setItem(APPLICATIONS_STORAGE_KEY, JSON.stringify(updatedList));
    } else {
      console.warn("Could not find application to update:", updatedApplication);
    }
  } catch (error) {
    console.error("Failed to update application in localStorage", error);
  }
};