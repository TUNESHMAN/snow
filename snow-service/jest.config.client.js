// module.exports = {
//     preset: "ts-jest", 
//   testEnvironment: 'jsdom', 
//   setupFilesAfterEnv: ['@testing-library/jest-dom'],
//   testMatch: ['**/*.clienttest.ts'], 
//   transform: {
//     '^.+\\.[t|j]sx?$': 'babel-jest',
//   },
//   moduleFileExtensions: ['ts', 'js', 'json', 'node'],
//   transformIgnorePatterns: [
//     '/node_modules/(?!your-esm-library)/',
//   ],
//   moduleNameMapper: {
//     '\\.(css|less|scss|sass)$': 'identity-obj-proxy', 
//   },
// };

module.exports = {
  preset: "ts-jest", // Keep ts-jest preset to handle TypeScript files
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['@testing-library/jest-dom'],
  testMatch: ['**/*.clienttest.{js,ts}'], // Match both .js and .ts test files
  transform: {
    '^.+\\.[t|j]sx?$': 'babel-jest', // Use babel-jest for both .js and .ts files
  },
  moduleFileExtensions: ['ts', 'js', 'json', 'node'], // Ensure both .ts and .js are handled
  transformIgnorePatterns: [
    '/node_modules/(?!your-esm-library)/',
  ],
  moduleNameMapper: {
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
  },
};


