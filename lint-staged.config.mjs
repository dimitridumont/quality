const lintStagedConfig = {
	"*.{json,md,css}": ["prettier --write"],
	"*.{ts,tsx}": ["eslint --fix", "prettier --write"],
}

export default lintStagedConfig
