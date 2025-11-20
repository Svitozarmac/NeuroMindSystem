import { useState, useCallback, useEffect } from 'react';
import type { Study, AppState } from '../types/study';
import { useDataSource } from '../context/DataSourceContext';
import { databaseService } from '../services/databaseService';

export const useAppState = () => {
  const { dataSource, isDatabaseMode, isCSVMode, isReadOnly } = useDataSource();
  
  const [appState, setAppState] = useState<AppState>(() => {
    return {
      studies: [],
      lastUpdated: new Date().toISOString(),
      actualUsage: {},
      studyComments: {},
      dataSource: 'database',
      isReadOnly: true
    };
  });

  // Load studies based on data source
  const loadStudies = useCallback(async () => {
    try {
      console.log('Loading studies:', { isDatabaseMode, isCSVMode });
      if (isDatabaseMode) {
        console.log('Loading from database...');
        const studies = await databaseService.loadStudies();
        console.log('Database studies loaded:', studies.length);
        setAppState(prev => ({
          ...prev,
          studies,
          lastUpdated: new Date().toISOString(),
          dataSource: 'database',
          isReadOnly: true
        }));
      } else if (isCSVMode) {
        console.log('Loading from CSV/localStorage...');
        const storedStudies = localStorage.getItem('studies');
        const studies = storedStudies ? JSON.parse(storedStudies) : [];
        console.log('CSV studies loaded:', studies.length);
        setAppState(prev => ({
          ...prev,
          studies,
          lastUpdated: new Date().toISOString(),
          dataSource: 'csv',
          isReadOnly: false
        }));
      }
    } catch (error) {
      console.error('Error loading studies:', error);
    }
  }, [isDatabaseMode, isCSVMode]);

  // Load studies when data source changes
  useEffect(() => {
    loadStudies();
  }, [loadStudies]);

  // Set up real-time subscriptions for database mode
  useEffect(() => {
    if (isDatabaseMode) {
      const unsubscribe = databaseService.subscribeToChanges((studies) => {
        setAppState(prev => ({
          ...prev,
          studies,
          lastUpdated: new Date().toISOString()
        }));
      });

      return unsubscribe;
    }
  }, [isDatabaseMode]);

  const updateStudies = useCallback((newStudies: Study[]) => {
    if (isReadOnly) {
      console.warn('Cannot update studies in read-only mode');
      return;
    }

    const newState = {
      ...appState,
      studies: newStudies,
      lastUpdated: new Date().toISOString(),
      actualUsage: {}
    };
    setAppState(newState);

    // Save to localStorage if in CSV mode
    if (isCSVMode) {
      localStorage.setItem('studies', JSON.stringify(newStudies));
    }
  }, [appState, isReadOnly, isCSVMode]);

  const updateActualUsage = useCallback((studyId: string, modules: string[]) => {
    if (isReadOnly) {
      console.warn('Cannot update actual usage in read-only mode');
      return;
    }

    const newState = {
      ...appState,
      actualUsage: {
        ...appState.actualUsage,
        [studyId]: modules
      }
    };
    setAppState(newState);

    // Save to localStorage if in CSV mode
    if (isCSVMode) {
      localStorage.setItem('actualUsage', JSON.stringify(newState.actualUsage));
    }
  }, [appState, isReadOnly, isCSVMode]);

  const updateStudyComments = useCallback((studyId: string, comments: string) => {
    if (isReadOnly) {
      console.warn('Cannot update study comments in read-only mode');
      return;
    }

    const newState = {
      ...appState,
      studyComments: {
        ...appState.studyComments,
        [studyId]: comments
      }
    };
    setAppState(newState);

    // Save to localStorage if in CSV mode
    if (isCSVMode) {
      localStorage.setItem('studyComments', JSON.stringify(newState.studyComments));
    }
  }, [appState, isReadOnly, isCSVMode]);

  const getStudyById = useCallback((id: string) => {
    return appState.studies.find(study => study.ID === id);
  }, [appState.studies]);

  const getActualUsageForStudy = useCallback((studyId: string) => {
    return appState.actualUsage[studyId] || [];
  }, [appState.actualUsage]);

  const getStudyComments = useCallback((studyId: string) => {
    return appState.studyComments[studyId] || '';
  }, [appState.studyComments]);

  return {
    appState,
    loadStudies,
    updateStudies,
    updateActualUsage,
    updateStudyComments,
    getStudyById,
    getActualUsageForStudy,
    getStudyComments
  };
};