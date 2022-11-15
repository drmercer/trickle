/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: 'ts-jest/presets/js-with-ts',
  testEnvironment: 'node',
  testMatch: [
    // Only run .spec.ts files, not .test.ts files
    '**/?(*.)+(spec).[tj]s?(x)'
  ],
};
