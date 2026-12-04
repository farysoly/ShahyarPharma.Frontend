import { setApiBaseUrl } from '@shahyar/api';

declare global {
  var SHAHYAR_CONFIG: { readonly apiBaseUrl?: string } | undefined;
}

export function applyRuntimeConfig(): void {
  setApiBaseUrl(globalThis.SHAHYAR_CONFIG?.apiBaseUrl ?? '');
}
