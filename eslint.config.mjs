import next from "eslint-config-next";

const config = [
  ...next,
  { ignores: [".next/**", "node_modules/**", "playwright-report/**", "test-results/**"] },
  {
    rules: {
      // react-three-fiber mutates three.js objects through props; this rule false-positives on it.
      "react-hooks/immutability": "off",
      // Mount-time sync from browser-only sources (localStorage, matchMedia, WebGL probe) is intentional here.
      "react-hooks/set-state-in-effect": "off",
    },
  },
];

export default config;
