import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import type { Study } from '../types/study';

interface SnapshotState {
  isViewingSnapshot: boolean;
  snapshotDate: string | null;
  snapshotStudies: Study[];
}

interface SnapshotContextType extends SnapshotState {
  setSnapshot: (date: string, studies: Study[]) => void;
  clearSnapshot: () => void;
}

const SnapshotContext = createContext<SnapshotContextType | undefined>(undefined);

export const SnapshotProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<SnapshotState>({
    isViewingSnapshot: false,
    snapshotDate: null,
    snapshotStudies: []
  });

  const setSnapshot = (date: string, studies: Study[]) => {
    setState({
      isViewingSnapshot: true,
      snapshotDate: date,
      snapshotStudies: studies
    });
  };

  const clearSnapshot = () => {
    setState({
      isViewingSnapshot: false,
      snapshotDate: null,
      snapshotStudies: []
    });
  };

  return (
    <SnapshotContext.Provider value={{ ...state, setSnapshot, clearSnapshot }}>
      {children}
    </SnapshotContext.Provider>
  );
};

export const useSnapshot = () => {
  const context = useContext(SnapshotContext);
  if (!context) {
    throw new Error('useSnapshot must be used within SnapshotProvider');
  }
  return context;
};


