import { EnvironmentInterface } from '@clematis-shared/shared-components';
// remote mt-demo
export const environment: EnvironmentInterface = {
  production: true,
  apiUrl: '/api',
  infoUrl: '/info',
  authUrl: 'https://192.168.1.157:443/',
  authClientId: 'clematis-money-tracker-ui-demo',
  storageUrl: '/api/storage/mt-demo',
  weatherUrl: '/weather-api',
  immichUrl: '/immich',
  immichApiKey: '',
  useImmich: 'true',
  wordpressUrl: '/wordpress',
  wordpressAuthToken: '',
  useWordpress: 'true',
};
