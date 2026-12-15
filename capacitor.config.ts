import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.alemu.portfolio',
  appName: 'Alemu portfolio',
  webDir: 'public',
  server: {
    url: 'https://your-deployed-portfolio-url.com',
    cleartext: true
  }
};

export default config;