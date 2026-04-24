module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo', 'nativewind/babel'],
    plugins: [
      'react-native-worklets/plugin',
      [
        'module-resolver',
        {
          root: ['./'],
          alias: {
            '@': './src',
            '@components': './src/components',
            '@hooks': './src/hooks',
            '@store': './src/store',
            '@theme': './src/theme',
            '@engine': './src/engine',
            '@shaders': './src/shaders',
            '@utils': './src/utils',
          },
        },
      ],
    ],
  };
};
