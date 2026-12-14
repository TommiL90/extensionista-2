import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Código de terceiros: componente do registro mapcn (mantido igual ao upstream) e skills de agente.
    "src/components/ui/map.tsx",
    ".agents/**",
    ".claude/**",
  ]),
]);

export default eslintConfig;
