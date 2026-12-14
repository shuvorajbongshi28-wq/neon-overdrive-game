import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.shuvo.neonoverdrive',
  appName: 'Neon Overdrive',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
