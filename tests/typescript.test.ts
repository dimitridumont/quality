import { beforeAll, describe, expect, it } from "vitest"

import { filesOf, typecheckConsumerProject } from "./consumer-project"

const CASES = [
	{
		code: "export const sign = (value: number) => (value > 0 ? 1 : -1)\n",
		codes: [],
		file: "src/sign.ts",
		situation: "the code follows every option",
	},
	{
		code: "export const positive = (value: number) => {\n\tif (value > 0) return value\n}\n",
		codes: [7030],
		file: "src/positive.ts",
		situation: "a branch returns nothing",
	},
	{
		code: 'export const label = (value: number) => {\n\tlet text = ""\n\tswitch (value) {\n\t\tcase 0:\n\t\t\ttext = "zero"\n\t\tcase 1:\n\t\t\ttext = "one"\n\t}\n\treturn text\n}\n',
		codes: [7029],
		file: "src/label.ts",
		situation: "a case falls through to the next one",
	},
	{
		code: 'export const one = () => {\n\treturn 1\n\tconsole.warn("never")\n}\n',
		codes: [7027],
		file: "src/one.ts",
		situation: "code follows a return",
	},
	{
		code: 'import quality from "@hexa-web/quality/knip"\n\nexport default {\n\t...quality,\n\tignoreBinaries: [...quality.ignoreBinaries, "prettier"],\n}\n',
		codes: [],
		file: "knip.config.ts",
		situation: "a project extends the knip config",
	},
	{
		code: "export const loop = () => {\n\tunused: for (const value of [1]) {\n\t\tconsole.warn(value)\n\t}\n}\n",
		codes: [7028],
		file: "src/loop.ts",
		situation: "a label is never used",
	},
]

describe("typescript config", () => {
	let codes: Awaited<ReturnType<typeof typecheckConsumerProject>>

	beforeAll(async () => {
		codes = await typecheckConsumerProject(filesOf(CASES))
	}, 60_000)

	it.each(CASES)(
		"should report the expected errors when $situation",
		({ codes: expected, file }) => {
			expect(codes.get(file)).toEqual(expected)
		},
	)
})
