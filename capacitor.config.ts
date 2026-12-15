import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.alemu.portfolio',
  appName: 'Alemu portfolio',
  webDir: 'public',
  server: {
    url: 'https://portfolio-using-next-js-begi.vercel.app',
    cleartext: true
  }
};

export default config;