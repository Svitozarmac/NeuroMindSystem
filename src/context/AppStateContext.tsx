import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import type { Study, AppState } from '../types/study';

interface AppStateContextType {
  appState: AppState;
  updateStudies: (studies: Study[]) => void;
  updateActualUsage: (studyId: string, modules: string[]) => void;
  updateStudyComments: (studyId: string, comments: string) => void;
  getStudyById: (id: string) => Study | undefined;
  getActualUsageForStudy: (studyId: string) => string[];
  getStudyComments: (studyId: string) => string;
}

const AppStateContext = createContext<AppStateContextType | undefined>(undefined);

export const useAppStateContext = () => {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error('useAppStateContext must be used within an AppStateProvider');
  }
  return context;
};

interface AppStateProviderProps {
  children: ReactNode;
  value: AppStateContextType;
}

export const AppStateProvider = ({ children, value }: AppStateProviderProps) => {
  return (
    <AppStateContext.Provider value={value}>
      {children}
    </AppStateContext.Provider>
  );
};
