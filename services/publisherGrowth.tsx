/** Phase 10 publisher growth: onboarding, licensing and growth analytics.
 *
 * Publisher applications let external outlets request to become credited
 * sources in LUTTERME AutoWire. Publisher licences record the
 * attribution/syndication terms agreed with each outlet. Growth events track
 * reader-growth signals. All persistence is local-demo only (localStorage);
 * no backend or email service is configured.
 */

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';
import {
  PublisherApplication,
  PublisherApplicationStatus,
  PublisherLicense,
  LicenseType,
  GrowthEvent,
  GrowthEventType,
} from '../types';
import { makeId, readJSON, writeJSON } from '../utils/storage';

const dateLabel = () =>
  new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

const PUBLISHER_APPLICATIONS_KEY = 'lutterme_publisher_applications';
const PUBLISHER_LICENSES_KEY = 'lutterme_publisher_licenses';
const GROWTH_EVENTS_KEY = 'lutterme_growth_events';

interface PublisherGrowthContextType {
  /* Publisher onboarding */
  publisherApplications: PublisherApplication[];
  submitPublisherApplication: (
    application: Omit<PublisherApplication, 'id' | 'status' | 'submittedAt'>
  ) => void;
  reviewPublisherApplication: (
    applicationId: string,
    status: PublisherApplicationStatus,
    reviewedBy: string,
    notes?: string
  ) => PublisherApplication | undefined;
  getPendingPublisherApplications: () => PublisherApplication[];

  /* Publisher licensing */
  publisherLicenses: PublisherLicense[];
  grantPublisherLicense: (
    license: Omit<PublisherLicense, 'id' | 'grantedAt'>
  ) => void;
  revokePublisherLicense: (licenseId: string) => void;
  getActivePublisherLicenses: () => PublisherLicense[];

  /* Growth analytics */
  growthEvents: GrowthEvent[];
  recordGrowthEvent: (
    eventType: GrowthEventType,
    metadata?: Record<string, string | number>
  ) => void;
  getGrowthEvents: (eventType?: GrowthEventType) => GrowthEvent[];
  getGrowthEventCounts: () => Record<GrowthEventType, number>;
}

const readPublisherApplications = (): PublisherApplication[] => {
  const stored = readJSON<unknown>(PUBLISHER_APPLICATIONS_KEY, []);
  if (!Array.isArray(stored)) return [];
  return stored.filter(
    (item): item is PublisherApplication => !!item && typeof item === 'object' && typeof item.id === 'string'
  );
};

const readPublisherLicenses = (): PublisherLicense[] => {
  const stored = readJSON<unknown>(PUBLISHER_LICENSES_KEY, []);
  if (!Array.isArray(stored)) return [];
  return stored.filter(
    (item): item is PublisherLicense => !!item && typeof item === 'object' && typeof item.id === 'string'
  );
};

const readGrowthEvents = (): GrowthEvent[] => {
  const stored = readJSON<unknown>(GROWTH_EVENTS_KEY, []);
  if (!Array.isArray(stored)) return [];
  return stored.filter(
    (item): item is GrowthEvent => !!item && typeof item === 'object' && typeof item.id === 'string'
  );
};

const PublisherGrowthContext = createContext<PublisherGrowthContextType | undefined>(undefined);

export const PublisherGrowthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [publisherApplications, setPublisherApplications] =
    useState<PublisherApplication[]>(readPublisherApplications);
  const [publisherLicenses, setPublisherLicenses] = useState<PublisherLicense[]>(
    readPublisherLicenses
  );
  const [growthEvents, setGrowthEvents] = useState<GrowthEvent[]>(readGrowthEvents);

  useEffect(() => {
    writeJSON(PUBLISHER_APPLICATIONS_KEY, publisherApplications);
  }, [publisherApplications]);

  useEffect(() => {
    writeJSON(PUBLISHER_LICENSES_KEY, publisherLicenses);
  }, [publisherLicenses]);

  useEffect(() => {
    writeJSON(GROWTH_EVENTS_KEY, growthEvents);
  }, [growthEvents]);

  /* ---------- Publisher onboarding ---------- */

  const submitPublisherApplication = (
    applicationData: Omit<PublisherApplication, 'id' | 'status' | 'submittedAt'>
  ) => {
    const newApplication: PublisherApplication = {
      ...applicationData,
      id: makeId('pubapp'),
      status: 'pending',
      submittedAt: dateLabel(),
    };
    setPublisherApplications(prev => [...prev, newApplication]);
  };

  const reviewPublisherApplication = (
    applicationId: string,
    status: PublisherApplicationStatus,
    reviewedBy: string,
    notes?: string
  ): PublisherApplication | undefined => {
    const existing = publisherApplications.find(application => application.id === applicationId);
    if (!existing) return undefined;

    const reviewedApp: PublisherApplication = {
      ...existing,
      status,
      reviewedBy,
      reviewedAt: dateLabel(),
      reviewNotes: notes,
    };

    setPublisherApplications(prev =>
      prev.map(application => (application.id === applicationId ? reviewedApp : application))
    );
    return reviewedApp;
  };

  const getPendingPublisherApplications = () =>
    publisherApplications.filter(application => application.status === 'pending');

  /* ---------- Publisher licensing ---------- */

  const grantPublisherLicense = (
    licenseData: Omit<PublisherLicense, 'id' | 'grantedAt'>
  ) => {
    const newLicense: PublisherLicense = {
      ...licenseData,
      id: makeId('public'),
      grantedAt: dateLabel(),
    };
    setPublisherLicenses(prev => [...prev, newLicense]);
  };

  const revokePublisherLicense = (licenseId: string) => {
    setPublisherLicenses(prev =>
      prev.map(license =>
        license.id === licenseId ? { ...license, active: false } : license
      )
    );
  };

  const getActivePublisherLicenses = () =>
    publisherLicenses.filter(license => license.active);

  /* ---------- Growth analytics ---------- */

  const recordGrowthEvent = (
    eventType: GrowthEventType,
    metadata?: Record<string, string | number>
  ) => {
    const newEvent: GrowthEvent = {
      id: makeId('grw'),
      eventType,
      occurredAt: new Date().toISOString(),
      metadata,
    };
    setGrowthEvents(prev => [newEvent, ...prev].slice(0, 500));
  };

  const getGrowthEvents = (eventType?: GrowthEventType) =>
    eventType
      ? growthEvents.filter(event => event.eventType === eventType)
      : growthEvents;

  const getGrowthEventCounts = (): Record<GrowthEventType, number> => {
    const counts: Record<GrowthEventType, number> = {
      'reader-signup': 0,
      'article-view': 0,
      'story-share': 0,
      'app-install': 0,
      'newsletter-signup': 0,
    };
    for (const event of growthEvents) {
      counts[event.eventType] = (counts[event.eventType] || 0) + 1;
    }
    return counts;
  };

  return (
    <PublisherGrowthContext.Provider
      value={{
        publisherApplications,
        submitPublisherApplication,
        reviewPublisherApplication,
        getPendingPublisherApplications,
        publisherLicenses,
        grantPublisherLicense,
        revokePublisherLicense,
        getActivePublisherLicenses,
        growthEvents,
        recordGrowthEvent,
        getGrowthEvents,
        getGrowthEventCounts,
      }}
    >
      {children}
    </PublisherGrowthContext.Provider>
  );
};

export const usePublisherGrowth = (): PublisherGrowthContextType => {
  const context = useContext(PublisherGrowthContext);
  if (context === undefined) {
    throw new Error('usePublisherGrowth must be used within a PublisherGrowthProvider');
  }
  return context;
};
