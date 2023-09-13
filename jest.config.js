/** @type {import('ts-jest').JestConfigWithTsJest} */
export default {
  preset: "ts-jest/presets/js-with-ts",
  testEnvironment: "node",
  testMatch: [
    // Only run .spec.ts files, not .test.ts files (which are test utilities)
    "**/?(*.)+(spec).[tj]s?(x)",
  ],
};
