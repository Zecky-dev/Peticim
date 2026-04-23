import { version } from '../../package.json';

/**
 * Semantic Versioning: MAJOR.MINOR.PATCH
 * - MAJOR: Breaking changes
 * - MINOR: New features (backwards compatible)
 * - PATCH: Bug fixes
 */

export const APP_VERSION = version;

/**
 * Get current app version
 * @returns {string} Current version string (e.g., "1.0.0")
 */
export const getAppVersion = (): string => {
  return APP_VERSION;
};

/**
 * Parse version string into components
 * @param versionString - Version string (e.g., "1.2.3")
 * @returns Object with major, minor, patch
 */
export const parseVersion = (
  versionString: string,
): { major: number; minor: number; patch: number } => {
  const parts = versionString.split('.');
  return {
    major: parseInt(parts[0], 10) || 0,
    minor: parseInt(parts[1], 10) || 0,
    patch: parseInt(parts[2], 10) || 0,
  };
};

/**
 * Compare two version strings
 * @param version1 - First version (e.g., "1.2.0")
 * @param version2 - Second version (e.g., "1.2.1")
 * @returns -1 if version1 < version2, 0 if equal, 1 if version1 > version2
 */
export const compareVersions = (
  version1: string,
  version2: string,
): number => {
  const v1 = parseVersion(version1);
  const v2 = parseVersion(version2);

  if (v1.major !== v2.major) {
    return v1.major > v2.major ? 1 : -1;
  }
  if (v1.minor !== v2.minor) {
    return v1.minor > v2.minor ? 1 : -1;
  }
  if (v1.patch !== v2.patch) {
    return v1.patch > v2.patch ? 1 : -1;
  }
  return 0;
};

/**
 * Check if update is available
 * @param currentVersion - Current app version
 * @param latestVersion - Latest available version from Remote Config
 * @returns {boolean} True if update is available
 */
export const isUpdateAvailable = (
  currentVersion: string,
  latestVersion: string,
): boolean => {
  return compareVersions(latestVersion, currentVersion) > 0;
};

/**
 * Check if update is required (breaking change)
 * @param currentVersion - Current app version
 * @param minimumRequiredVersion - Minimum version from Remote Config
 * @returns {boolean} True if update is required
 */
export const isUpdateRequired = (
  currentVersion: string,
  minimumRequiredVersion: string,
): boolean => {
  return compareVersions(currentVersion, minimumRequiredVersion) < 0;
};

/**
 * Format version for display
 * @param versionString - Version string
 * @returns {string} Formatted version (e.g., "v1.2.3")
 */
export const formatVersionForDisplay = (versionString: string): string => {
  return `v${versionString}`;
};

