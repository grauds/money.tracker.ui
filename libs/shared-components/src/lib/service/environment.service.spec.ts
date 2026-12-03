import { TestBed } from '@angular/core/testing';

import { EnvironmentService, ENVIRONMENT } from './environment.service';

describe('EnvironmentService', () => {
  let service: EnvironmentService;

  const testEnvironment = {
    production: false,
    apiUrl: 'http://test/api',
    infoUrl: 'http://test/info',
    authUrl: 'http://test/auth',
    authClientId: 'test-client',
    storageUrl: 'http://test/storage',
    weatherUrl: 'http://test/weather',
    immichUrl: 'http://test/immich',
    immichApiKey: '',
    wordpressUrl: 'http://test/wordpress',
    wordpressAuthToken: '',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        EnvironmentService,
        { provide: ENVIRONMENT, useValue: testEnvironment },
      ],
    });
    service = TestBed.inject(EnvironmentService);
  });

  afterEach(() => {
    // Clear localStorage after each test
    service.clearAllConfig();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return value from environment', () => {
    expect(service.getValue('apiUrl')).toBe('http://test/api');
    expect(service.getValue('infoUrl')).toBe('http://test/info');
  });

  it('should return default value when key is not in environment', () => {
    expect(service.getValue('immichApiKey', 'default-key')).toBe('default-key');
  });

  it('should return localStorage override when set', () => {
    service.saveConfig('wordpressUrl', 'http://custom/wordpress');
    expect(service.getValue('wordpressUrl')).toBe('http://custom/wordpress');
  });

  it('should prioritize localStorage over environment', () => {
    service.saveConfig('wordpressUrl', 'http://override/wordpress');
    expect(service.getValue('wordpressUrl')).toBe('http://override/wordpress');
    expect(service.getValue('wordpressUrl')).not.toBe('http://test/wordpress');
  });

  it('should save and retrieve config batch', () => {
    service.saveConfigBatch({
      wordpressUrl: 'http://wp/test',
      wordpressAuthToken: 'token123',
    });
    expect(service.getValue('wordpressUrl')).toBe('http://wp/test');
    expect(service.getValue('wordpressAuthToken')).toBe('token123');
  });

  it('should clear specific config', () => {
    service.saveConfig('wordpressUrl', 'http://custom/wordpress');
    expect(service.getValue('wordpressUrl')).toBe('http://custom/wordpress');

    service.clearConfig('wordpressUrl');
    expect(service.getValue('wordpressUrl')).toBe('http://test/wordpress');
  });

  it('should check if config has been overridden', () => {
    expect(service.hasConfig('wordpressUrl')).toBe(false);
    service.saveConfig('wordpressUrl', 'http://custom/wordpress');
    expect(service.hasConfig('wordpressUrl')).toBe(true);
  });

  it('should return all stored config', () => {
    service.saveConfig('wordpressUrl', 'http://wp/test');
    const allConfig = service.getAllConfig();
    expect(allConfig['wordpressUrl']).toBe('http://wp/test');
  });

  it('should check if all integration configs are present', () => {
    expect(service.hasAllIntegrationConfigs()).toBe(false);
    service.saveConfigBatch({
      wordpressUrl: 'http://wp',
      wordpressAuthToken: 'token',
      immichUrl: 'http://immich',
      immichApiKey: 'key',
    });
    expect(service.hasAllIntegrationConfigs()).toBe(true);
  });
});
