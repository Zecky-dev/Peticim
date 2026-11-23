import React, { createContext, useContext } from 'react';
import { useAppVersion } from './hooks/useAppVersion';

interface VersionCheckContextType {
  currentVersion: string;
  latestVersion: string | null;
  minimumVersion: string | null;
  isUpdateRequired: boolean;
  isUpdateAvailable: boolean;
  isLoading: boolean;
  error: Error | null;
}

const VersionCheckContext = createContext<VersionCheckContextType | undefined>(
  undefined,
);

/**
 * Provider component for version checking
 * Wraps the entire app to manage version state
 */
export const VersionCheckProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const versionState = useAppVersion();

  return (
    <VersionCheckContext.Provider value={versionState}>
      {children}
    </VersionCheckContext.Provider>
  );
};

/**
 * Hook to use version check context
 */
export const useVersionCheckContext = (): VersionCheckContextType => {
  const context = useContext(VersionCheckContext);
  if (!context) {
    throw new Error(
      'useVersionCheckContext must be used within VersionCheckProvider',
    );
  }
  return context;
};
