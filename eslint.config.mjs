import vitest from "@vitest/eslint-plugin"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"
import eslintConfigPrettier from "eslint-config-prettier"
import perfectionist from "eslint-plugin-perfectionist"
import eslintPluginPrettier from "eslint-plugin-prettier/recommended"
import unusedImports from "eslint-plugin-unused-imports"
import { defineConfig, globalIgnores } from "eslint/config"

const EXACT_VALUE = "Assert the exact value with toEqual or toBe."
const RETURNED_VALUE = "Assert the value the call returns."

const prefixed = (modifiers, messages) =>
	modifiers.flatMap((modifier) =>
		Object.entries(messages).map(([matcher, message]) => [
			`${modifier}${matcher}`,
			message,
		]),
	)

const weakMatchers = Object.fromEntries([
	...prefixed(
		["", "not.", "resolves.", "rejects.", "resolves.not.", "rejects.not."],
		{
			toBeDefined: EXACT_VALUE,
			toBeFalsy: EXACT_VALUE,
			toBeInstanceOf: EXACT_VALUE,
			toBeTruthy: EXACT_VALUE,
			toContain: EXACT_VALUE,
			toContainEqual: EXACT_VALUE,
			toHaveLength: EXACT_VALUE,
		},
	),
	...prefixed(["not.", "resolves.not."], {
		toThrow: RETURNED_VALUE,
		toThrowError: RETURNED_VALUE,
	}),
])

const eslintConfig = defineConfig([
	...nextVitals,
	...nextTs,
	eslintConfigPrettier,
	eslintPluginPrettier,
	{
		files: ["**/*.{js,jsx,mjs,ts,tsx,mts,cts}"],
		rules: {
			"react/jsx-curly-brace-presence": [
				"error",
				{ children: "ignore", props: "never" },
			],
		},
	},
	{
		files: ["**/*.{ts,tsx,mts,cts}"],
		languageOptions: { parserOptions: { projectService: true } },
		rules: {
			"@typescript-eslint/await-thenable": "error",
			"@typescript-eslint/no-array-delete": "error",
			"@typescript-eslint/no-deprecated": "error",
			"@typescript-eslint/no-duplicate-type-constituents": "error",
			"@typescript-eslint/no-floating-promises": "error",
			"@typescript-eslint/no-implied-eval": "error",
			"@typescript-eslint/no-misused-promises": [
				"error",
				{ checksVoidReturn: { attributes: false } },
			],
			"@typescript-eslint/no-non-null-assertion": "error",
			"@typescript-eslint/no-redundant-type-constituents": "error",
			"@typescript-eslint/only-throw-error": "error",
			"@typescript-eslint/prefer-promise-reject-errors": "error",
			"@typescript-eslint/restrict-plus-operands": "error",
			"@typescript-eslint/return-await": [
				"error",
				"error-handling-correctness-only",
			],
			"@typescript-eslint/switch-exhaustiveness-check": "error",
		},
	},
	{
		files: ["**/*.{js,jsx,mjs,ts,tsx,mts,cts}"],
		rules: {
			"max-depth": ["error", 2],
			"no-else-return": ["error", { allowElseIf: false }],
			"no-empty": "error",
			"no-restricted-syntax": [
				"error",
				{
					message:
						"Use a union of string literals or an `as const` object.",
					selector: "TSEnumDeclaration",
				},
				{
					message: "Use functions and plain objects.",
					selector: "ClassDeclaration",
				},
				{
					message:
						"Use a type. An interface only augments a declaration, inside declare global or declare module.",
					selector:
						"TSInterfaceDeclaration:not(TSModuleDeclaration TSInterfaceDeclaration)",
				},
			],
		},
	},
	{
		files: ["src/**/*.{ts,tsx}"],
		ignores: ["**/*.{test,spec}.{ts,tsx}"],
		rules: {
			"no-console": ["error", { allow: ["warn", "error"] }],
		},
	},
	{
		files: ["**/*.{test,spec}.{ts,tsx}"],
		plugins: { vitest },
		rules: {
			"vitest/expect-expect": "error",
			"vitest/max-expects": ["error", { max: 1 }],
			"vitest/no-commented-out-tests": "error",
			"vitest/no-conditional-expect": "error",
			"vitest/no-conditional-in-test": "error",
			"vitest/no-disabled-tests": "error",
			"vitest/no-focused-tests": "error",
			"vitest/no-identical-title": "error",
			"vitest/no-restricted-matchers": ["error", weakMatchers],
			"vitest/no-restricted-vi-methods": [
				"error",
				{
					doMock: "Use a fake typed by the port.",
					fn: "Use a fake typed by the port.",
					mock: "Use a fake typed by the port.",
					setSystemTime: "Inject the clock.",
					spyOn: "Use a fake typed by the port.",
					stubEnv: "Inject the dependency.",
					stubGlobal: "Inject the dependency.",
					useFakeTimers: "Inject the clock.",
				},
			],
			"vitest/no-standalone-expect": "error",
			"vitest/require-to-throw-message": "error",
			"vitest/valid-expect": ["error", { alwaysAwait: true }],
			"vitest/valid-title": [
				"error",
				{ mustMatch: { it: "^should ", test: "^should " } },
			],
		},
	},
	{
		plugins: {
			"unused-imports": unusedImports,
		},
		rules: {
			"@typescript-eslint/no-unused-vars": "off",
			"unused-imports/no-unused-imports": "error",
			"unused-imports/no-unused-vars": [
				"error",
				{
					args: "after-used",
					argsIgnorePattern: "^_",
					vars: "all",
					varsIgnorePattern: "^_",
				},
			],
		},
	},
	{
		plugins: {
			perfectionist,
		},
		rules: {
			"perfectionist/sort-imports": [
				"warn",
				{
					groups: [
						"builtin",
						"external",
						"internal",
						["parent", "sibling", "index"],
					],
					internalPattern: ["^@/.*"],
					newlinesBetween: 1,
					order: "asc",
					type: "natural",
				},
			],
			"perfectionist/sort-jsx-props": [
				"warn",
				{
					order: "asc",
					type: "natural",
				},
			],
			"perfectionist/sort-named-imports": [
				"warn",
				{
					order: "asc",
					type: "natural",
				},
			],
			"perfectionist/sort-objects": [
				"warn",
				{
					order: "asc",
					type: "natural",
				},
			],
		},
	},
	globalIgnores([
		".next/**",
		".vercel/**",
		"out/**",
		"build/**",
		"next-env.d.ts",
		"public/**",
		"src/lib/supabase/database.types.ts",
		"supabase/.temp/**",
	]),
])

export default eslintConfig
