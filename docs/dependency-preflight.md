# Dependency preflight

Registry metadata inspected 2026-12-21; candidates only, no application dependency installation. Installed Node is 26.15.1. Engine/peer metadata alone does not prove runtime compatibility. Stage 3 must install exact compatible versions, verify npm dependency resolution and run lint/types/tests/build before finalizing the lockfile. Tailwind Vite plugin requires the matching Tailwind major; React DOM matches React.

| Package | Candidate version | Engines | Peer dependencies |
|---|---|---|---|
| react | 19.3.1 | {"node": ">=0.10.0"} | {} |
| react-dom | 19.3.1 | {} | {"react": "^19.3.1"} |
| vite | 8.4.5 | {"node": "^20.19.0 \|\| >=22.12.0"} | {"tsx": "^4.8.1", "jiti": ">=1.21.0", "less": "^4.0.0", "sass": "^1.70.0", "yaml": "^2.4.2", "stylus": ">=0.54.8", "terser": "^5.16.0", "esbuild": "^0.27.0 \|\| ^0.28.0", "sugarss": "^5.0.0", "@types/node": "^20.19.0 \|\| >=22.12.0", "sass-embedded": "^1.70.0", "@vitejs/devtools": "^0.7.1 \|\| ^0.8.0 \|\| ^0.9.0"} |
| typescript | 7.1.2 | {"node": ">=16.20.0"} | {} |
| tailwindcss | 4.3.5 | {} | {} |
| @tailwindcss/vite | 4.3.5 | {} | {"vite": "^5.2.0 \|\| ^6 \|\| ^7 \|\| ^8"} |
| lucide-react | 1.94.0 | {} | {"react": "^16.5.1 \|\| ^17.0.0 \|\| ^18.0.0 \|\| ^19.0.0", "@types/react": "*"} |
| express | 5.3.0 | {"node": ">= 18"} | {} |
| mongoose | 9.13.6 | {"node": ">=20.19.0"} | {} |
| zod | 4.6.7 | {} | {} |
| vitest | 5.1.2 | {"node": "^22.12.0 \|\| ^24.0.0 \|\| >=26.0.0"} | {"vite": "^6.4.0 \|\| ^7.0.0 \|\| ^8.0.0", "jsdom": "*", "happy-dom": "*", "@vitest/ui": "5.1.2", "@types/node": "^22.0.0 \|\| >=24.0.0", "@edge-runtime/vm": "*", "@opentelemetry/api": "^1.9.0", "@vitest/coverage-v8": "5.1.2", "@vitest/browser-preview": "5.1.2", "@vitest/coverage-istanbul": "5.1.2", "@vitest/browser-playwright": "5.1.2", "@vitest/browser-webdriverio": "^5.0.0-beta.5 \|\| >=5.0.0"} |
| supertest | 7.3.2 | {"node": ">=14.18.0"} | {} |
| @testing-library/react | 16.3.3 | {"node": ">=18"} | {"react": "^18.0.0 \|\| ^19.0.0", "react-dom": "^18.0.0 \|\| ^19.0.0", "@types/react": "^18.0.0 \|\| ^19.0.0", "@types/react-dom": "^18.0.0 \|\| ^19.0.0", "@testing-library/dom": "^10.0.0"} |
| @playwright/test | 1.66.1 | {"node": ">=20"} | {} |
| eslint | 10.17.0 | {"node": "^20.19.0 \|\| ^22.13.0 \|\| >=24"} | {"jiti": "*"} |
| prettier | 3.10.3 | {"node": ">=14"} | {} |
| react-router | 8.5.5 | {"node": ">=22.22.0"} | {"react": ">=19.2.7", "react-dom": ">=19.2.7", "@types/react": ">=19.2.0", "@types/react-dom": ">=19.2.0"} |
| @testing-library/dom | 10.4.2 | {"node": ">=18"} | {} |
| jsdom | 31.3.0 | {"node": "^22.22.2 \|\| ^24.15.0 \|\| >=26.0.0"} | {"@napi-rs/canvas": "^1.0.13"} |
| @vitejs/plugin-react | 6.3.1 | {"node": "^20.19.0 \|\| >=22.12.0"} | {"vite": "^8.0.0", "oxc-transform-react": ">=0.152.0 <0.157.0", "@rolldown/plugin-babel": "^0.1.7 \|\| ^0.2.0 \|\| ^0.3.0", "babel-plugin-react-compiler": "^1.0.0"} |
| typescript-eslint | 8.76.0 | {"node": "^18.18.0 \|\| ^20.9.0 \|\| >=21.1.0"} | {"eslint": "^8.57.0 \|\| ^9.0.0 \|\| ^10.0.0", "typescript": ">=4.8.4 <6.1.0"} |
| @types/react | 19.3.4 | {} | {} |
| @types/react-dom | 19.3.0 | {} | {"@types/react": "^19.3.0"} |
| @types/express | 5.0.6 | {} | {} |
| @types/node | 26.6.12 | {} | {} |
| @types/supertest | 7.2.1 | {} | {} |

These additional candidates cover routing, DOM/component-test runtime, Vite integration and TypeScript lint/type declarations. React Router package/import mode will be selected consistently at Stage 3. Strict TypeScript configuration, browser runtime integration and ESLint flat configuration still require real implementation checks. No versions are approved as an installed application graph yet.
