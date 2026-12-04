// Runtime settings of the ShahyarPharma UI. Edit on the IIS frontend site after publish (no rebuild).
// apiBaseUrl: '' → same-origin '/api' (dev Vite proxy, D-165). Separate IIS sites: the backend site origin,
// e.g. 'https://erp.example.local:8443' (backend site at its root, Web:PathBase empty → routes /v1/...).
globalThis.SHAHYAR_CONFIG = {
  apiBaseUrl: '',
};
