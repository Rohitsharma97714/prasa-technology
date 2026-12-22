import type { Config } from "jest";

const config: Config = {
  moduleFileExtensions: ["js", "json", "ts"],
  rootDir: ".",
  testRegex: ".*\\.spec\\.ts$",
  transform: {
    "^.+\\.(t|j)s$": [
      "ts-jest",
      { tsconfig: { allowJs: true, module: "CommonJS" } },
    ],
  },
  transformIgnorePatterns: [
    "node_modules/(?!htmlparser2|domhandler|domutils|dom-serializer|domelementtype|entities/)",
  ],
  collectCoverageFrom: ["src/**/*.ts"],
  coverageDirectory: "./coverage",
  testEnvironment: "node",
  clearMocks: true,
};

export default config;
