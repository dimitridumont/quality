import { beforeAll, describe, expect, it } from "vitest"

import { filesOf, lintConsumerProject } from "./consumer-project"
import { CASES } from "./eslint-cases"

describe("eslint config", () => {
	let ruleIds: Awaited<ReturnType<typeof lintConsumerProject>>

	beforeAll(async () => {
		ruleIds = await lintConsumerProject(filesOf(CASES))
	}, 60_000)

	it.each(CASES)(
		"should report the expected rules when $situation",
		({ file, ruleIds: expected }) => {
			expect(ruleIds.get(file)).toEqual(expected)
		},
	)
})
