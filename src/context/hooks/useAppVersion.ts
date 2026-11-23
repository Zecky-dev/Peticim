import { useEffect, useState, useCallback } from 'react';
import {
  getAppVersion,
  isUpdateRequired as checkUpdateRequired,
  isUpdateAvailable as checkUpdateAvailable,
} from '@utils/appVersion';
import { fetchRemoteVersions } from '@services/versionService';

interface VersionCheckState {
  currentVersion: string;
  latestVersion: string | null;
  minimumVersion: string | null;
  isUpdateRequired: boolean;
  isUpdateAvailable: boolean;
  isLoading: boolean;
  error: Error | null;
}

/**
 * Hook to manage app versioning with Firebase Remote Config support
 * 
 * Returns:
 * - currentVersion: Current app version from package.json
 * - latestVersion: Latest version from Remote Config
 * - minimumVersion: Minimum required version from Remote Config
 * - isUpdateRequired: Boolean indicating if update is mandatory
 * - isUpdateAvailable: Boolean indicating if optional update is available
 * - isLoading: Boolean indicating if Remote Config is being fetched
 * - error: Error object if fetching failed
 * 
 * Usage:
 * const { currentVersion, isUpdateRequired, isUpdateAvailable, isLoading } = useAppVersion();
 * 
 * Features:
 * - Fetches version info from Firebase Remote Config on mount
 * - Automatically compares versions and sets update flags
 * - Supports both optional and required updates
 */
export const useAppVersion = (): VersionCheckState => {
  const [state, setState] = useState<VersionCheckState>({
    currentVersion: getAppVersion(),
    latestVersion: null,
    minimumVersion: null,
    isUpdateRequired: false,
    isUpdateAvailable: false,
    isLoading: true,
    error: null,
  });

  /**
   * Fetch version info from Firebase Remote Config
   */
  const fetchVersionFromRemoteConfig = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true }));
    try {
      const { latestVersion, minimumVersion } = await fetchRemoteVersions();
      const currentVersion = getAppVersion();

      const updateRequired = checkUpdateRequired(currentVersion, minimumVersion ?? '');
      const updateAvailable =
        !updateRequired &&
        checkUpdateAvailable(currentVersion, latestVersion ?? '');

      setState(prev => ({
        ...prev,
        latestVersion,
        minimumVersion,
        isUpdateRequired: updateRequired,
        isUpdateAvailable: updateAvailable,
        isLoading: false,
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error as Error,
        isLoading: false,
      }));
    }
  }, []);

  /**
   * Initialize: fetch from Remote Config on mount
   */
  useEffect(() => {
    fetchVersionFromRemoteConfig();
  }, [fetchVersionFromRemoteConfig]);

  return {
    ...state,
  };
};
