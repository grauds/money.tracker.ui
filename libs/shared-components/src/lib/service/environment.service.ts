import { Inject, Injectable, InjectionToken, Optional } from '@angular/core';
import { EnvironmentInterface } from './environment-interface';

export const ENVIRONMENT = new InjectionToken<{ [key: string]: string }>(
  'environment'
);

const STORAGE_PREFIX = 'mt_config_';

@Injectable({
  providedIn: 'root',
})
export class EnvironmentService {
  private readonly environment: EnvironmentInterface;
  private readonly storageOverrides: Record<string, string> = {};

  constructor(
    @Optional() @Inject(ENVIRONMENT) environment: EnvironmentInterface,
  ) {
    this.environment =
      environment !== null ? environment : ({} as EnvironmentInterface);

    // Load all stored config values from localStorage on init
    this.loadStorageOverrides();
  }

  /**
   * Get a value from environment, with localStorage override
   */
  getValue<T extends keyof EnvironmentInterface>(
    key: T,
    defaultValue?: EnvironmentInterface[T],
  ): EnvironmentInterface[T] {
    // 1. Check localStorage first (user overrides)
    const stored = this.storageOverrides[key];
    if (stored !== undefined && stored !== '') {
      return stored as unknown as EnvironmentInterface[T];
    }

    // 2. Fall back to environment file
    const envValue = this.environment[key];
    if (envValue !== undefined && envValue !== '') {
      return envValue;
    }

    // 3. Fall back to default value
    return defaultValue as EnvironmentInterface[T];
  }

  /**
   * Save a configuration value to localStorage
   */
  saveConfig(key: keyof EnvironmentInterface, value: string): void {
    this.storageOverrides[key] = value;
    localStorage.setItem(STORAGE_PREFIX + key, value);
  }

  /**
   * Save multiple configuration values at once
   */
  saveConfigBatch(config: Partial<Record<keyof EnvironmentInterface, string>>): void {
    Object.entries(config).forEach(([key, value]) => {
      this.storageOverrides[key as keyof EnvironmentInterface] = value ?? '';
      localStorage.setItem(STORAGE_PREFIX + key, value ?? '');
    });
  }

  /**
   * Clear a specific configuration value
   */
  clearConfig(key: keyof EnvironmentInterface): void {
    delete this.storageOverrides[key];
    localStorage.removeItem(STORAGE_PREFIX + key);
  }

  /**
   * Clear all user configuration
   */
  clearAllConfig(): void {
    const keys = Object.keys(this.storageOverrides);
    keys.forEach(key => {
      localStorage.removeItem(STORAGE_PREFIX + key);
    });
    Object.keys(this.storageOverrides).forEach(key => {
      delete this.storageOverrides[key];
    });
  }

  /**
   * Get all stored configuration values
   */
  getAllConfig(): Record<string, string> {
    return { ...this.storageOverrides };
  }

  /**
   * Check if a specific config key has been overridden by user
   */
  hasConfig(key: keyof EnvironmentInterface): boolean {
    return this.storageOverrides[key] !== undefined && this.storageOverrides[key] !== '';
  }

  /**
   * Get a boolean config value (defaults to true if not set)
   */
  getBooleanConfig(key: 'useImmich' | 'useWordpress', defaultValue: boolean = true): boolean {
    const stored = this.storageOverrides[key];
    if (stored !== undefined && stored !== '') {
      return stored === 'true';
    }
    return defaultValue;
  }

  /**
   * Save a boolean configuration value to localStorage
   */
  saveBooleanConfig(key: 'useImmich' | 'useWordpress', value: boolean): void {
    const stringValue = value ? 'true' : 'false';
    this.storageOverrides[key] = stringValue;
    localStorage.setItem(STORAGE_PREFIX + key, stringValue);
  }

  /**
   * Check if all integration configs are stored in localStorage
   */
  hasAllIntegrationConfigs(): boolean {
    return (
      this.hasConfig('wordpressUrl') &&
      this.hasConfig('wordpressAuthToken') &&
      this.hasConfig('immichUrl') &&
      this.hasConfig('immichApiKey')
    );
  }

  private loadStorageOverrides(): void {
    const integrationKeys: (keyof EnvironmentInterface)[] = [
      'wordpressUrl',
      'wordpressAuthToken',
      'immichUrl',
      'immichApiKey',
      'useImmich',
      'useWordpress',
    ];

    integrationKeys.forEach(key => {
      const stored = localStorage.getItem(STORAGE_PREFIX + key);
      if (stored !== null) {
        this.storageOverrides[key] = stored;
      }
    });
  }
}
