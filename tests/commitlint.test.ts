import { fileURLToPath } from "node:url"

import lint from "@commitlint/lint"
import load from "@commitlint/load"
import { beforeAll, describe, expect, it } from "vitest"

const QUALITY = fileURLToPath(new URL("..", import.meta.url))

describe("commitlint config", () => {
	let rules: Awaited<ReturnType<typeof load>>["rules"]

	beforeAll(async () => {
		const config = await load(
			{},
			{ cwd: QUALITY, file: "commitlint.config.mjs" },
		)
		rules = config.rules
	})

	it.each([
		{ message: "content: update the opening hours", valid: true },
		{
			message: "feat(eslint): Forbid enums With A Subject In Title Case",
			valid: true,
		},
		{ message: "update the opening hours", valid: false },
		{ message: "texte: update the opening hours", valid: false },
	])(
		"should give $valid when the message is $message",
		async ({ message, valid }) => {
			expect((await lint(message, rules)).valid).toBe(valid)
		},
	)
})
