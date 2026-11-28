import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // O React Compiler não está ligado neste projeto (next.config sem reactCompiler): este aviso só diz que o
    // compilador “pularia” um componente. Não é erro do nosso código; quando ligarmos o compilador, revisamos.
    rules: { "react-hooks/preserve-manual-memoization": "off" },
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
