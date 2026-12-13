import { createClient, type SdkworkAppClient } from '@sdkwork/music-app-sdk';
import { resolveBaseUrlWithAlignProtocol } from '@sdkwork/sdk-common';

// Single-call §6.3 resolution: the explicit Vite override wins as a candidate
// and the returned origin always follows the page scheme. Tenant / organization
// are resolved by the server from the verified credential, so the client
// deliberately never supplies tenantId/organizationId.
const API_BASE_URL = resolveBaseUrlWithAlignProtocol({
  baseUrls: import.meta.env.VITE_API_BASE_URL || undefined,
}).url;

let musicClient: SdkworkAppClient | null = null;

/**
 * The SDK client is constructed only here, at the runtime/bootstrap layer.
 * Services and pages consume this accessor; they never build URLs, call
 * fetch, construct clients, or supply tenant/organization selectors.
 */
export function getMusicClient(): SdkworkAppClient {
  if (!musicClient) {
    musicClient = createClient({
      baseUrl: API_BASE_URL,
      accessToken: '',
    });
  }
  return musicClient;
}

/** Convenience accessor for the `client.music.*` namespace. */
export function musicApi() {
  return getMusicClient().music;
}
