type Case = { code: string; file: string; ruleIds: string[]; situation: string }

const VITEST_IMPORT = 'import { expect, it } from "vitest"\n\n'

const FAIL = 'const fail = () => {\n\tthrow new Error("Invalid value")\n}\n\n'

export const CASES: Case[] = [
	{
		code: "export const double = (value: number) => value * 2\n",
		file: "src/double.ts",
		ruleIds: [],
		situation: "the code follows every rule",
	},
	{
		code: "const send = async () => {\n\tawait Promise.resolve()\n}\n\nexport const Form = () => <form onSubmit={send} />\n",
		file: "src/form.tsx",
		ruleIds: [],
		situation: "a JSX event handler is async",
	},
	{
		code: "const load = async () => {\n\tawait Promise.resolve()\n}\n\nexport const start = () => {\n\tload()\n}\n",
		file: "src/start.ts",
		ruleIds: ["@typescript-eslint/no-floating-promises"],
		situation: "a promise is neither awaited nor handled",
	},
	{
		code: 'type State = "done" | "open"\n\nexport const label = (state: State) => {\n\tswitch (state) {\n\t\tcase "open":\n\t\t\treturn "Open"\n\t}\n}\n',
		file: "src/label.ts",
		ruleIds: ["@typescript-eslint/switch-exhaustiveness-check"],
		situation: "a switch misses a member of the union",
	},
	{
		code: "export const load = async (read: () => Promise<number>) => {\n\ttry {\n\t\treturn read()\n\t} catch {\n\t\treturn 0\n\t}\n}\n",
		file: "src/load.ts",
		ruleIds: ["@typescript-eslint/return-await"],
		situation: "a promise returned inside try escapes its catch",
	},
	{
		code: "export const wait = async () => {\n\tawait 4\n}\n",
		file: "src/wait.ts",
		ruleIds: ["@typescript-eslint/await-thenable"],
		situation: "a value that is not a promise is awaited",
	},
	{
		code: 'export const reject = () => Promise.reject("Invalid value")\n',
		file: "src/reject.ts",
		ruleIds: ["@typescript-eslint/prefer-promise-reject-errors"],
		situation: "a promise is rejected with something other than an Error",
	},
	{
		code: 'export const fail = () => {\n\tthrow "Invalid value"\n}\n',
		file: "src/fail.ts",
		ruleIds: ["@typescript-eslint/only-throw-error"],
		situation: "something other than an Error is thrown",
	},
	{
		code: "export const total = (values: number[], start: number) => start + values\n",
		file: "src/sum.ts",
		ruleIds: ["@typescript-eslint/restrict-plus-operands"],
		situation: "a number is added to an array",
	},
	{
		code: "export const remove = (values: number[]) => {\n\tdelete values[0]\n}\n",
		file: "src/remove.ts",
		ruleIds: ["@typescript-eslint/no-array-delete"],
		situation: "an array item is deleted",
	},
	{
		code: 'export const later = () => setTimeout("alert(1)", 10)\n',
		file: "src/later.ts",
		ruleIds: ["@typescript-eslint/no-implied-eval"],
		situation: "a string is run as code",
	},
	{
		code: 'export type State = "open" | "open"\n',
		file: "src/duplicate.ts",
		ruleIds: ["@typescript-eslint/no-duplicate-type-constituents"],
		situation: "a union repeats a member",
	},
	{
		code: "/** @deprecated Use next. */\nconst previous = () => 1\n\nexport const value = previous()\n",
		file: "src/deprecated.ts",
		ruleIds: ["@typescript-eslint/no-deprecated"],
		situation: "a deprecated function is called",
	},
	{
		code: 'export type Value = "open" | string\n',
		file: "src/redundant.ts",
		ruleIds: ["@typescript-eslint/no-redundant-type-constituents"],
		situation: "a union member is absorbed by another",
	},
	{
		code: "enum State {\n\tOpen,\n}\n\nexport { State }\n",
		file: "src/state.ts",
		ruleIds: ["no-restricted-syntax"],
		situation: "an enum is declared",
	},
	{
		code: "export class Account {}\n",
		file: "src/account.ts",
		ruleIds: ["no-restricted-syntax"],
		situation: "a class is declared",
	},
	{
		code: "export const pick = (a: boolean, b: boolean, c: boolean) => {\n\tif (a) {\n\t\tif (b) {\n\t\t\tif (c) {\n\t\t\t\treturn 1\n\t\t\t}\n\t\t}\n\t}\n\treturn 0\n}\n",
		file: "src/pick.ts",
		ruleIds: ["max-depth"],
		situation: "blocks are nested three levels deep",
	},
	{
		code: "export const sign = (positive: boolean) => {\n\tif (positive) {\n\t\treturn 1\n\t} else {\n\t\treturn -1\n\t}\n}\n",
		file: "src/sign.ts",
		ruleIds: ["no-else-return"],
		situation: "an else follows a return",
	},
	{
		code: 'console.log("ready")\n',
		file: "src/log.ts",
		ruleIds: ["no-console"],
		situation: "console.log is called in src",
	},
	{
		code: 'console.error("failed")\n',
		file: "src/error.ts",
		ruleIds: [],
		situation: "console.error is called in src",
	},
	{
		code: 'console.log("ready")\n',
		file: "scripts/log.ts",
		ruleIds: [],
		situation: "console.log is called outside src",
	},
	{
		code: 'import { readFileSync } from "node:fs"\n\nexport const name = "quality"\n',
		file: "src/unused.ts",
		ruleIds: ["unused-imports/no-unused-imports"],
		situation: "an import is unused",
	},
	{
		code: "export const total = (amount: number) => {\n\tconst rate = 2\n\n\treturn amount\n}\n",
		file: "src/total.ts",
		ruleIds: ["unused-imports/no-unused-vars"],
		situation: "a variable is unused",
	},
	{
		code: "export const handle = (_event: string) => 1\n",
		file: "src/handle.ts",
		ruleIds: [],
		situation: "an unused argument starts with an underscore",
	},
	{
		code: 'export const Title = () => <h1 className={"title"} />\n',
		file: "src/title.tsx",
		ruleIds: ["react/jsx-curly-brace-presence"],
		situation: "a string prop is wrapped in braces",
	},
	{
		code: `${VITEST_IMPORT}it("should double the value when it is positive", () => {\n\texpect(2 * 2).toBe(4)\n})\n`,
		file: "src/double.test.ts",
		ruleIds: [],
		situation: "a test follows every rule",
	},
	{
		code: 'import { expect, it, vi } from "vitest"\n\nit("should keep the callback when it is stored", () => {\n\tconst callback = vi.fn()\n\n\texpect(callback).toBe(callback)\n})\n',
		file: "src/mock.test.ts",
		ruleIds: ["vitest/no-restricted-vi-methods"],
		situation: "a test uses vi.fn",
	},
	...[
		["toBeTruthy", "expect(2 * 2).toBeTruthy()"],
		["toBeFalsy", "expect(2 * 0).toBeFalsy()"],
		["toBeDefined", "expect(2 * 2).toBeDefined()"],
		["toHaveLength", "expect([2 * 2]).toHaveLength(1)"],
		["toContain", "expect([2 * 2]).toContain(4)"],
		[
			"toContainEqual",
			"expect([{ value: 4 }]).toContainEqual({ value: 4 })",
		],
		["toBeInstanceOf", "expect(new Date(0)).toBeInstanceOf(Date)"],
		["not.toThrow", "expect(() => 2 * 2).not.toThrow()"],
		["not.toContain", "expect([2 * 2]).not.toContain(5)"],
	].map(([matcher, assertion]) => ({
		code: `${VITEST_IMPORT}it("should double the value when it is positive", () => {\n\t${assertion}\n})\n`,
		file: `src/${matcher}.test.ts`,
		ruleIds: ["vitest/no-restricted-matchers"],
		situation: `a test asserts with ${matcher}`,
	})),
	{
		code: `${VITEST_IMPORT}it("should double the value when it is positive", () => {\n\texpect(() => 2 * 2).not.toThrowError()\n})\n`,
		file: "src/not.toThrowError.test.ts",
		ruleIds: [
			"@typescript-eslint/no-deprecated",
			"vitest/no-restricted-matchers",
		],
		situation: "a test asserts with the deprecated not.toThrowError",
	},
	...[
		["resolves.toBeDefined", "Promise.resolve(4)).resolves.toBeDefined()"],
		[
			"rejects.toBeInstanceOf",
			"Promise.reject(new Error())).rejects.toBeInstanceOf(Error)",
		],
		[
			"resolves.not.toBeFalsy",
			"Promise.resolve(4)).resolves.not.toBeFalsy()",
		],
		[
			"rejects.not.toBeTruthy",
			"Promise.reject(new Error())).rejects.not.toBeTruthy()",
		],
		["resolves.not.toThrow", "Promise.resolve(4)).resolves.not.toThrow()"],
	].map(([matcher, assertion]) => ({
		code: `${VITEST_IMPORT}it("should double the value when it is positive", async () => {\n\tawait expect(${assertion}\n})\n`,
		file: `src/${matcher}.test.ts`,
		ruleIds: ["vitest/no-restricted-matchers"],
		situation: `a test asserts with ${matcher}`,
	})),
	{
		code: `${VITEST_IMPORT}${FAIL}it("should throw when the value is invalid", () => {\n\texpect(fail).toThrow()\n})\n`,
		file: "src/throw.test.ts",
		ruleIds: ["vitest/require-to-throw-message"],
		situation: "a test expects an error without its message",
	},
	{
		code: `${VITEST_IMPORT}it("should reject when the value is invalid", async () => {\n\tawait expect(Promise.reject(new Error("Invalid value"))).rejects.toThrow()\n})\n`,
		file: "src/rejection.test.ts",
		ruleIds: ["vitest/require-to-throw-message"],
		situation: "a test expects a rejection without its message",
	},
	{
		code: `${VITEST_IMPORT}${FAIL}it("should throw when the value is invalid", () => {\n\texpect(fail).toThrow("Invalid value")\n})\n`,
		file: "src/message.test.ts",
		ruleIds: [],
		situation: "a test expects an error with its message",
	},
	{
		code: `${VITEST_IMPORT}it("should double the value when it is positive", () => {\n\texpect(2 * 2).toBe(4)\n\texpect(3 * 2).toBe(6)\n})\n`,
		file: "src/expects.test.ts",
		ruleIds: ["vitest/max-expects"],
		situation: "a test has two expects",
	},
	{
		code: `${VITEST_IMPORT}it("doubles the value", () => {\n\texpect(2 * 2).toBe(4)\n})\n`,
		file: "src/title.test.ts",
		ruleIds: ["vitest/valid-title"],
		situation: "a test title does not start with should",
	},
	{
		code: `${VITEST_IMPORT}it.only("should double the value when it is positive", () => {\n\texpect(2 * 2).toBe(4)\n})\n`,
		file: "src/only.test.ts",
		ruleIds: ["vitest/no-focused-tests"],
		situation: "a test is focused",
	},
	{
		code: `${VITEST_IMPORT}it("should reject when the input is empty", () => {\n\texpect(Promise.reject(new Error("empty"))).rejects.toThrow("empty")\n})\n`,
		file: "src/rejects.test.ts",
		ruleIds: [
			"@typescript-eslint/no-floating-promises",
			"vitest/valid-expect",
		],
		situation: "an async expect is not awaited",
	},
	{
		code: 'import { useState } from "react"\n\nexport const hook = useState\n',
		file: "src/modules/billing/domain/hook.ts",
		ruleIds: ["no-restricted-imports"],
		situation: "the domain imports react",
	},
	{
		code: 'import { invoices } from "@/modules/sales/infrastructure/invoices"\n\nexport const list = invoices\n',
		file: "src/modules/billing/application/list.ts",
		ruleIds: ["no-restricted-imports"],
		situation: "a module imports the infrastructure of another module",
	},
	{
		code: 'import { invoice } from "@/modules/sales/domain/invoice"\n\nexport const read = invoice\n',
		file: "src/modules/billing/application/read.ts",
		ruleIds: [],
		situation: "a module imports the domain of another module",
	},
	{
		code: 'import { double } from "../double"\n\nexport const twice = double\n',
		file: "src/modules/billing/domain/twice.ts",
		ruleIds: ["no-restricted-imports"],
		situation: "an import climbs up a folder",
	},
]
