import js from "@eslint/js";
import globals from "globals";

// Correctness rules only (eslint:recommended). Formatting belongs to Prettier.
export default [
    // .agents/.claude/.windsurf: local, git-ignored assistant tooling.
    { ignores: ["node_modules/", "uploads/", "logs/", ".agents/", ".claude/", ".windsurf/"] },
    js.configs.recommended,
    {
        languageOptions: {
            ecmaVersion: "latest",
            sourceType: "module",
            globals: globals.node,
        },
        rules: {
            // `const { omitted, ...rest } = obj` is used on purpose to drop fields.
            "no-unused-vars": ["error", { ignoreRestSiblings: true, argsIgnorePattern: "^_" }],
        },
    },
];
