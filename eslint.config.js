import js from "@eslint/js";
import tseslint from "typescript-eslint";

const restrictedSyntax = [
  {
    selector: "ForStatement, ForInStatement, ForOfStatement, WhileStatement, DoWhileStatement",
    message: "Use map, filter, reduce, flatMap, or a small recursive helper instead of loops.",
  },
  {
    selector: "VariableDeclaration[kind='let']",
    message: "Use const and return new values instead of reassigning local bindings.",
  },
  {
    selector: "TSAnyKeyword",
    message: "Use unknown or a precise type instead of any.",
  },
];

export default tseslint.config(
  {
    ignores: ["dist/**", "packages/**/dist/**", "node_modules/**", "tmp/**", ".refs/**"],
  },
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  {
    files: ["packages/**/*.ts", ".lab/**/*.ts"],
    languageOptions: {
      parserOptions: {
        project: ["./packages/*/tsconfig.json", "./tsconfig.lab.json"],
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@typescript-eslint/consistent-type-definitions": "off",
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-inferrable-types": "off",
      "@typescript-eslint/no-unnecessary-condition": "off",
      "no-restricted-syntax": ["error", ...restrictedSyntax],
      "prefer-const": "error",
    },
  },
);
