import { beforeAll, describe, expect, it } from "vitest"

import { filesOf, knipConsumerProject } from "./consumer-project"

const CASES = [
	{
		code: JSON.stringify({
			devDependencies: { "@hexa-web/quality": "*", eslint: "*" },
			scripts: { knip: "knip", prepare: "husky" },
			type: "module",
		}),
		file: "package.json",
		issues: [],
		situation: "the scripts call husky and knip from quality",
	},
	{
		code: 'export { default } from "@hexa-web/quality/commitlint"\n',
		file: "commitlint.config.mjs",
		issues: [],
		situation: "the commitlint config comes from quality",
	},
	{
		code: 'export { default } from "@hexa-web/quality/lint-staged"\n',
		file: "lint-staged.config.mjs",
		issues: [],
		situation: "the lint-staged config comes from quality",
	},
	{
		code: 'export { default } from "@hexa-web/quality/knip"\n',
		file: "knip.config.ts",
		issues: [],
		situation: "the knip config comes from quality",
	},
	{
		code: 'import { kept } from "./forgotten"\nimport { quarter } from "./local"\n\nexport const value = quarter(kept)\n',
		file: "src/index.ts",
		issues: [],
		situation: "the file is the entry point",
	},
	{
		code: "export const half = (value: number) => value / 2\n\nexport const quarter = (value: number) => half(half(value))\n",
		file: "src/local.ts",
		issues: [],
		situation: "an export is only used in its own file",
	},
	{
		code: "export const kept = 8\n\nexport const never = 1\n",
		file: "src/forgotten.ts",
		issues: ["exports:never"],
		situation: "an export is used nowhere",
	},
	{
		code: "export const dead = 1\n",
		file: "src/dead.ts",
		issues: ["files"],
		situation: "no file imports it",
	},
]

describe("knip config", () => {
	let issues: Awaited<ReturnType<typeof knipConsumerProject>>

	beforeAll(async () => {
		issues = await knipConsumerProject(filesOf(CASES))
	}, 60_000)

	it.each(CASES)(
		"should report the expected issues when $situation",
		({ file, issues: expected }) => {
			expect(issues.get(file)).toEqual(expected)
		},
	)
})
