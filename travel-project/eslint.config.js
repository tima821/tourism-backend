import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";

export default [
  {
    ignores: [
      "dist/**",
      "node_modules/**",
      // The new router no longer imports these legacy implementations.
      "src/components/**",
      "src/pages/**",
      "src/services/**",
      "src/hooks/**",
      "src/contexts/AppContext.jsx",
      "src/contexts/NotificationContext.jsx",
    ],
  },
  js.configs.recommended,
  {
    files: ["**/*.{js,jsx}"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: globals.browser,
    },
    plugins: { "react-hooks": reactHooks, "react-refresh": reactRefresh },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // These effects intentionally initiate API loading and route-driven form setup.
      "react-hooks/set-state-in-effect": "off",
      // AuthContext intentionally co-locates its provider and hook.
      "react-refresh/only-export-components": "off",
      "no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^[A-Z_]+$" }],
    },
  },
];
