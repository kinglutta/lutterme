import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { WriterApplication, ApplicationStatus } from '../types';
import { makeId, readJSON, writeJSON } from '../utils/storage';

interface ApplicationContextType {
  applications: WriterApplication[];
  getUserApplication: (userId: string) => WriterApplication | undefined;
  submitApplication: (application: Omit<WriterApplication, 'id' | 'status' | 'submittedAt'>) => void;
  reviewApplication: (
    applicationId: string,
    status: ApplicationStatus,
    reviewedBy: string,
    notes?: string
  ) => WriterApplication | undefined;
  getPendingApplications: () => WriterApplication[];
}

const ApplicationContext = createContext<ApplicationContextType | undefined>(undefined);

const STORAGE_KEY = 'lutterme_applications';

const dateLabel = () =>
  new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

const readApplications = (): WriterApplication[] => {
  const stored = readJSON<unknown>(STORAGE_KEY, []);
  if (!Array.isArray(stored)) return [];
  return stored.filter(
    (item): item is WriterApplication =>
      !!item && typeof item === 'object' && typeof (item as WriterApplication).id === 'string'
  );
};

export const ApplicationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [applications, setApplications] = useState<WriterApplication[]>(readApplications);

  useEffect(() => {
    writeJSON(STORAGE_KEY, applications);
  }, [applications]);

  const getUserApplication = (userId: string) =>
    applications.find(application => application.userId === userId);

  const submitApplication = (
    applicationData: Omit<WriterApplication, 'id' | 'status' | 'submittedAt'>
  ) => {
    const newApplication: WriterApplication = {
      ...applicationData,
      id: makeId('app'),
      status: 'pending',
      submittedAt: dateLabel(),
    };
    setApplications(prev => [...prev, newApplication]);
  };

  const reviewApplication = (
    applicationId: string,
    status: ApplicationStatus,
    reviewedBy: string,
    notes?: string
  ): WriterApplication | undefined => {
    const existing = applications.find(application => application.id === applicationId);
    if (!existing) return undefined;

    const reviewedApp: WriterApplication = {
      ...existing,
      status,
      reviewedBy,
      reviewedAt: dateLabel(),
      reviewNotes: notes,
    };

    // Do not derive the return value from inside the state updater: React may
    // call updaters more than once (e.g. StrictMode), leaving it undefined.
    setApplications(prev =>
      prev.map(application => (application.id === applicationId ? reviewedApp : application))
    );
    return reviewedApp;
  };

  const getPendingApplications = () =>
    applications.filter(application => application.status === 'pending');

  return (
    <ApplicationContext.Provider
      value={{
        applications,
        getUserApplication,
        submitApplication,
        reviewApplication,
        getPendingApplications,
      }}
    >
      {children}
    </ApplicationContext.Provider>
  );
};

export const useApplications = () => {
  const context = useContext(ApplicationContext);
  if (context === undefined) {
    throw new Error('useApplications must be used within an ApplicationProvider');
  }
  return context;
};
