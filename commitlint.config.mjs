import conventional from "@commitlint/config-conventional"

const commitlintConfig = {
	...conventional,
	rules: {
		...conventional.rules,
		"body-max-line-length": [0],
		"header-max-length": [0],
		"subject-case": [0],
		"type-enum": [
			2,
			"always",
			[...conventional.rules["type-enum"][2], "content"],
		],
	},
}

export default commitlintConfig
