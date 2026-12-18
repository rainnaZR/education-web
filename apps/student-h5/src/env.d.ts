/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_TITLE: string;
  readonly VITE_API_BASE_URL: string;
  readonly VITE_PROXY_TARGET: string;
  readonly VITE_STORAGE_PREFIX: string;
  readonly VITE_PUBLIC_PATH: string;
  readonly VITE_ROUTER_BASE: string;
  readonly VITE_BUILD_SOURCEMAP?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
