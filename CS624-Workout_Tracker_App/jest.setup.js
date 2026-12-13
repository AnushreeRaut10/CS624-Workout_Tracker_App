// Jest setup: replace AsyncStorage with the in-memory mock
// that ships with the library, so tests never touch a device.
jest.mock(
  '@react-native-async-storage/async-storage',
  () =>
    require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);
