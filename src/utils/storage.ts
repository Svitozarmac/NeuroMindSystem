import type { Study, AppState } from '../types/study';

const STORAGE_KEYS = {
  STUDIES: 'clinicalDashboard.studies',
  LAST_UPDATED: 'clinicalDashboard.lastUpdated',
  ACTUAL_USAGE: 'clinicalDashboard.actualUsage',
  STUDY_COMMENTS: 'clinicalDashboard.studyComments'
};

export const saveStudies = (studies: Study[]): void => {
  localStorage.setItem(STORAGE_KEYS.STUDIES, JSON.stringify(studies));
};

export const loadStudies = (): Study[] => {
  const stored = localStorage.getItem(STORAGE_KEYS.STUDIES);
  return stored ? JSON.parse(stored) : [];
};

export const saveLastUpdated = (timestamp: string): void => {
  localStorage.setItem(STORAGE_KEYS.LAST_UPDATED, timestamp);
};

export const loadLastUpdated = (): string | null => {
  return localStorage.getItem(STORAGE_KEYS.LAST_UPDATED);
};

export const saveActualUsage = (actualUsage: Record<string, string[]>): void => {
  localStorage.setItem(STORAGE_KEYS.ACTUAL_USAGE, JSON.stringify(actualUsage));
};

export const loadActualUsage = (): Record<string, string[]> => {
  const stored = localStorage.getItem(STORAGE_KEYS.ACTUAL_USAGE);
  return stored ? JSON.parse(stored) : {};
};

export const saveStudyComments = (studyComments: Record<string, string>): void => {
  localStorage.setItem(STORAGE_KEYS.STUDY_COMMENTS, JSON.stringify(studyComments));
};

export const loadStudyComments = (): Record<string, string> => {
  const stored = localStorage.getItem(STORAGE_KEYS.STUDY_COMMENTS);
  return stored ? JSON.parse(stored) : {};
};

export const loadAppState = (): AppState => {
  return {
    studies: loadStudies(),
    lastUpdated: loadLastUpdated(),
    actualUsage: loadActualUsage(),
    studyComments: loadStudyComments(),
    dataSource: 'csv',
    isReadOnly: false
  };
};

export const saveAppState = (state: AppState): void => {
  saveStudies(state.studies);
  if (state.lastUpdated) {
    saveLastUpdated(state.lastUpdated);
  }
  saveActualUsage(state.actualUsage);
  saveStudyComments(state.studyComments);
};

export const mergeActualUsage = (newStudies: Study[], existingUsage: Record<string, string[]>): Record<string, string[]> => {
  const merged: Record<string, string[]> = {};
  const studyIds = new Set(newStudies.map(study => study.ID));
  
  // Keep existing usage for studies that still exist
  Object.entries(existingUsage).forEach(([studyId, modules]) => {
    if (studyIds.has(studyId)) {
      merged[studyId] = modules;
    }
  });
  
  return merged;
};
