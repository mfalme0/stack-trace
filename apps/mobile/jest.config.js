module.exports = {
  preset: 'jest-expo',
  transformIgnorePatterns: [
    'node_modules/(?!(.*\\.mjs$|@expo|@react-native|expo|react-native|@react-navigation|@expo/vector-icons|lucide-react-native|nativewind))',
  ],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@stack-trace/api-client$': '<rootDir>/../../packages/api-client/src',
    '^@stack-trace/contracts$': '<rootDir>/../../packages/contracts/src',
    '^@stack-trace/validation$': '<rootDir>/../../packages/validation/src',
    '^@stack-trace/design-system$': '<rootDir>/../../packages/design-system/src',
  },
  setupFilesAfterSetup: ['<rootDir>/jest.setup.js'],
  testMatch: ['<rootDir>/src/**/*.test.{ts,tsx}', '<rootDir>/app/**/*.test.{ts,tsx}'],
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    'app/**/*.{ts,tsx}',
    '!**/*.d.ts',
    '!**/*.test.{ts,tsx}',
  ],
  coverageThreshold: {
    global: {
      branches: 50,
      functions: 50,
      lines: 50,
      statements: 50,
    },
  },
  testEnvironment: 'jsdom',
};