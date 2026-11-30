import { CapacitorConfig } from '@capacitor/cli';

/**
 * Phase 9 native shell configuration: wraps the responsive Vite web build
 * (output in `dist/`) in native iOS and Android shells via Capacitor.
 */
const config: CapacitorConfig = {
  appId: 'io.lutterme.gh',
  appName: 'LUTTERME',
  webDir: 'dist',
};

export default config;
