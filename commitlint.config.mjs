import conventional from "@commitlint/config-conventional"

const commitlintConfig = {
	...conventional,
	rules: {
		...conventional.rules,
		"body-max-line-length": [0],
		"header-max-length": [0],
		"subject-case": [0],
	},
}

export default commitlintConfig
