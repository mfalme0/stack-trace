const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

config.resolver.alias = {
  ...config.resolver.alias,
  '@': path.resolve(__dirname, 'src'),
  '@stack-trace/api-client': path.resolve(__dirname, '../../packages/api-client/src'),
  '@stack-trace/contracts': path.resolve(__dirname, '../../packages/contracts/src'),
  '@stack-trace/validation': path.resolve(__dirname, '../../packages/validation/src'),
  '@stack-trace/design-system': path.resolve(__dirname, '../../packages/design-system/src'),
};

config.resolver.sourceExts = [...config.resolver.sourceExts, 'mjs'];

return config;