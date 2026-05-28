/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_MAGIC_LINK_DEV: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
