import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import globals from "globals";
import tseslint from "typescript-eslint";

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
      // SOCIAL ENGINE's source is linted; its built bundle is not source.
      "public/games/social-engine/**",
      "artifacts/**",
      // ADDICTED source is kept byte-for-byte so its build.py output matches the published file.
      "src/games/addicted/**",
      "docs/addicted/cevrimdisi/**",
      // Irrevocable is written as tightly as it ships; scripts/irrevocable-oyun.test.mjs rebuilds and checks it.
      "src/games/irrevocable/**",
      "public/games/irrevocable/**",
      "scripts/irrevocable/{cesit,denetle,denge,dil}.mjs",
      "scripts/irrevocable-browser.mjs",
      // CLOCKED is plain scripts that share one page; scripts/clocked-oyun.test.mjs and scripts/clocked/ check it.
      "public/games/clocked/**",
      "scripts/clocked/**",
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
