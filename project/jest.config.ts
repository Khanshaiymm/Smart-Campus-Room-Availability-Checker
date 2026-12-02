import type { Config } from "jest";

const config: Config = {
  testEnvironment: "jsdom",
  roots: ["<rootDir>/tests"],
  transform: {
    "^.+\\.tsx?$": [
      "ts-jest",
      {
        tsconfig: {
          jsx: "react-jsx",
          module: "commonjs",
          esModuleInterop: true,
          noEmit: false,
        },
      },
    ],
  },
  setupFilesAfterEnv: ["<rootDir>/tests/setupTests.ts"],
};

export default config;
