// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

import { EnvironmentInterface } from '@clematis-shared/shared-components';

export const environment: EnvironmentInterface = {
  apiUrl: '/api',
  infoUrl: '/info',
  authUrl: 'https://192.168.1.157/',
  production: true,
  authClientId: 'clematis-money-tracker-ui',
  storageUrl: '/api/storage/mt',
  weatherUrl: '/weather-api',
  immichUrl: '/immich',
  immichApiKey: '',
  useImmich: 'true',
  wordpressUrl: '/wordpress',
  wordpressAuthToken: '',
  useWordpress: 'true',
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
