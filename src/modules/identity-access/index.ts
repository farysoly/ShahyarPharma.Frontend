import type { ModuleDescriptor } from '../../shared/lib';

/**
 * Public entry point of the "identity-access" module. Other modules and routes may import ONLY from this file
 * (eslint boundaries). Internals live in ./api, ./components, ./forms, ./pages (from F3/F8).
 */
export const identityAccessModule: ModuleDescriptor = {
  key: 'identity-access',
  titleFa: 'هویت و دسترسی',
};
