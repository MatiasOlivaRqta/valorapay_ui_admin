import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import boundaries from "eslint-plugin-boundaries";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.{js,jsx,ts,tsx,mjs,mts,cjs,cts}"],
    plugins: { boundaries },
    settings: {
      "boundaries/elements": [
        { type: "app", pattern: "src/app/**", partialMatch: false },
        { type: "components", pattern: "src/components/**", partialMatch: false },
        { type: "services", pattern: "src/services/**", partialMatch: false },
        { type: "session", pattern: "src/session/**", partialMatch: false },
        { type: "types", pattern: "src/types/**", partialMatch: false },
      ],
    },
    rules: {
      "boundaries/dependencies": [
        "error",
        {
          default: "disallow",
          policies: [
            {
              from: { element: { type: "app" } },
              allow: {
                to: {
                  element: {
                    types: { anyOf: ["components", "services", "session", "types"] },
                  },
                },
              },
            },
            {
              from: { element: { types: { anyOf: ["components", "services"] } } },
              allow: { to: { element: { type: "types" } } },
            },
          ],
        },
      ],
    },
  },
  {
    files: ["**/*.{js,jsx,ts,tsx,mjs,mts,cjs,cts}"],
    ignores: ["src/services/**"],
    rules: {
      "no-restricted-globals": [
        "error",
        { name: "fetch", message: "API requests must go through src/services/." },
      ],
      "no-restricted-properties": [
        "error",
        {
          object: "globalThis",
          property: "fetch",
          message: "API requests must go through src/services/.",
        },
        {
          object: "window",
          property: "fetch",
          message: "API requests must go through src/services/.",
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
