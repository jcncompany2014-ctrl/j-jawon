import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';

/**
 * `next lint` 는 Next 16 에서 없어졌다 — ESLint 를 직접 돌린다(npm run lint).
 * 규칙은 Next 가 권하는 묶음(core-web-vitals) 그대로.
 */
export default defineConfig([
  ...nextVitals,
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts', 'extracted/**', 'public/**']),
]);
