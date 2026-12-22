/// <reference types="nativewind/types" />

declare module '*.png' {
  const value: any;
  export default value;
}

declare module '*.jpg' {
  const value: any;
  export default value;
}

declare module '*.svg' {
  import React from 'react';
  import { SvgProps } from 'react-native-svg';
  const content: React.FC<SvgProps>;
  export default content;
}

declare namespace NodeJS {
  interface ProcessEnv {
    EXPO_PUBLIC_API_URL: string;
    EXPO_PUBLIC_WS_URL: string;
    EXPO_PUBLIC_SENTRY_DSN: string;
    EXPO_PUBLIC_APP_ENV: 'development' | 'staging' | 'production';
  }
}

interface Window {
  __REACT_DEVTOOLS_GLOBAL_HOOK__: any;
}