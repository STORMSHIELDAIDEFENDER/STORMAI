// ESLint flat config (ESLint 9+). Applied by `npm run lint`.
import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

export default tseslint.config(
  // Never lint build output.
  { ignores: ["dist"] },
  {
    // Base JS rules + TypeScript rules.
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser, // window, document, etc.
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      // Enforce the Rules of Hooks (deps arrays, call order...).
      ...reactHooks.configs.recommended.rules,
      // Warn when a module exports something that breaks Fast Refresh.
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],
    },
  },
);
