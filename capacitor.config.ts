import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.noormsq.app',
  appName: 'Noormsq',
  webDir: 'dist',
  backgroundColor: '#163D2D',
  android: {
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      launchAutoHide: true,
      backgroundColor: '#163D2D',
      showSpinner: false,
      androidScaleType: 'CENTER_CROP',
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#163D2D',
    },
    LocalNotifications: {
      smallIcon: 'ic_stat_noormsq',
      iconColor: '#C89B3C',
    },
  },
};

export default config;
