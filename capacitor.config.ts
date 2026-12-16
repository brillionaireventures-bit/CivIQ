import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.civiqforus.app',
  appName: 'CivIQ',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
