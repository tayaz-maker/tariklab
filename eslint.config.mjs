import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import globals from "globals";
import tseslint from "typescript-eslint";

/** Flat ESLint config for the TanStack Start app-builder template. */
export default tseslint.config(
  {
    ignores: [
      "dist/**",
      ".output/**",
      ".vercel/**",
      ".nitro/**",
      "node_modules/**",
      "src/routeTree.gen.ts",
      "public/vendor/**",
      // Vendored library, kept byte-for-byte (its SHA-256 is pinned in scripts/hanedanian-ui.test.mjs).
      "public/games/hanedanian/gifenc-1.0.3.esm.js",
      // SOCIAL ENGINE source is linted; generated bundles and captured evidence are not source.
      "public/games/social-engine/**",
      "artifacts/social-engine/**",
      // ADDICTED source is kept byte-for-byte so its build.py output matches the published file.
      "src/games/addicted/**",
      "docs/addicted/cevrimdisi/**",
      "public/atlas/3d/vendor/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx,js,jsx,mjs,cjs}"],
    languageOptions: {
      ecmaVersion: 2022,
      globals: { ...globals.browser, ...globals.node },
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/no-explicit-any": "off",
    },
  },
  {
    files: ["src/**/*.{ts,tsx,jsx}"],
    rules: reactHooks.configs.recommended.rules,
  },
  // Disable rules that conflict with Prettier formatting.
  prettier,
);
