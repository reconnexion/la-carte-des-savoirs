import { readFileSync } from 'node:fs';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { appManifest } from '@activitypods/app-manifest/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '..', '');

  const manifest = JSON.parse(readFileSync(new URL('app-manifest.json', import.meta.url), 'utf8'));
  const lang = env.VITE_APP_LANG || 'fr';
  process.env.VITE_APP_NAME = env.VITE_APP_NAME || manifest.name;
  process.env.VITE_APP_DESCRIPTION = env.VITE_APP_DESCRIPTION || manifest.description[lang];

  return {
    envDir: '..',
    // The client ID is served by the agent, so it must use its URL
    plugins: [react(), appManifest({ origin: env.PUBLIC_URL || 'http://localhost:4000' })],
    server: {
      port: Number(env.VITE_PORT || 5173),
      strictPort: true
    }
  };
});
