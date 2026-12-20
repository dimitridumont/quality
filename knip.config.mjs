const knipConfig = {
	commitlint: true,
	ignoreBinaries: ["husky", "knip"],
	ignoreExportsUsedInFile: true,
	ignoreIssues: {
		"src/components/ui/**": ["exports", "types"],
		"src/lib/supabase/database.types.ts": ["exports", "types"],
	},
	"lint-staged": true,
}

export default knipConfig
