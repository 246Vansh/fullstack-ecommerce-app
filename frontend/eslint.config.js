import js from "@eslint/js";
import pluginVue from "eslint-plugin-vue";
import globals from "globals";

// Correctness rules only (eslint:recommended + Vue "essential"). Formatting
// belongs to Prettier, so no stylistic presets are enabled here.
export default [
    { ignores: ["dist/", "node_modules/"] },
    js.configs.recommended,
    ...pluginVue.configs["flat/essential"],
    {
        languageOptions: {
            ecmaVersion: "latest",
            sourceType: "module",
            globals: globals.browser,
        },
        rules: {
            // `const { omitted, ...rest } = obj` is used on purpose to drop fields.
            "no-unused-vars": ["error", { ignoreRestSiblings: true }],
            // Existing single-word component names (Header, Footer, ...) are kept.
            "vue/multi-word-component-names": "off",
        },
    },
    {
        // Run in Node: build config, Vercel function, node:test suites.
        files: ["vite.config.js", "eslint.config.js", "api/**/*.js", "tests/**/*.{js,mjs}"],
        languageOptions: { globals: globals.node },
    },
];
