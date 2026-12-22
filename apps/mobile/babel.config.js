module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ['babel-preset-expo', { jsxImportSource: 'nativewind' }],
      '@babel/preset-typescript',
    ],
    plugins: [
      'nativewind/babel',
      'react-native-reanimated/plugin',
      ['module-resolver', {
        root: ['.'],
        alias: {
          '@': './src',
          '@stack-trace/api-client': '../../packages/api-client/src',
          '@stack-trace/contracts': '../../packages/contracts/src',
          '@stack-trace/validation': '../../packages/validation/src',
          '@stack-trace/design-system': '../../packages/design-system/src',
        },
      }],
    ],
  };
};