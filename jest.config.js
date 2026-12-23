module.exports = {
  preset: '@react-native/jest-preset',
  // Remplace MMKV et quick-crypto (modules natifs) dans tous les tests.
  setupFiles: ['<rootDir>/jest.setup.ts'],
};
