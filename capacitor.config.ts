import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.civiqforus.app',
  appName: 'CivIQ',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    // Hot-reload from the Lovable sandbox while developing on a device.
    // Remove the `url` line before building a store release.
    url: 'https://9ea572ba-ced5-4745-9f0d-8849abe54c18.lovableproject.com?forceHideBadge=true',
    cleartext: true,
  },
};

export default config;
