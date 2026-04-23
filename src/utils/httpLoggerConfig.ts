/**
 * HTTP Logger Konfigurasyonu
**/
export interface HttpLoggerConfig {
  enabled?: boolean;
}

class HttpLoggerConfigManager {
  private config: Required<HttpLoggerConfig> = {
    enabled: true,
  };

  configure(newConfig: HttpLoggerConfig) {
    this.config = { ...this.config, ...newConfig };
  }

  getConfig() {
    return this.config;
  }

  isEnabled(): boolean {
    return this.config.enabled;
  }
}

const loggerConfigManager = new HttpLoggerConfigManager();

export const configureHttpLogger = (config: HttpLoggerConfig) => {
  loggerConfigManager.configure(config);
};

export const isHttpLoggerEnabled = () => {
  return loggerConfigManager.isEnabled();
};

export default loggerConfigManager;
