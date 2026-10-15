import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'br.cefetmg.grow',
  appName: 'Grow',
  webDir: 'www',
  server: {
    androidScheme: 'https'
  }
};

export default config;