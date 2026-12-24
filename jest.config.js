module.exports = {
  preset: '@react-native/jest-preset',
  // ES Modules のまま配布されているライブラリも Babel で変換する
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|@react-native-async-storage|react-native-[^/]+)/)',
  ],
  setupFiles: ['react-native-gesture-handler/jestSetup.js'],
};
