const lintStagedConfig = {
	"*.{css,html,json,md,mdx,yaml,yml}": ["prettier --write"],
	"*.{js,jsx,mjs,ts,tsx,mts,cts}": ["eslint --fix", "prettier --write"],
}

export default lintStagedConfig
