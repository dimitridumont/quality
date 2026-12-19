import { readdirSync } from "node:fs"

import { defineConfig } from "eslint/config"

const REMONTER_UN_DOSSIER = {
	message:
		"Importer par @/…, jamais en remontant d'un dossier : les frontières ne se vérifient que sur @/. Voir docs/architecture.md.",
	regex: "(^|/)\\.\\.(/|$)",
}

const interdire = (...motifs) => [
	"error",
	{ patterns: [REMONTER_UN_DOSSIER, ...motifs] },
]

const sansRemonter = {
	files: ["src/**"],
	rules: { "no-restricted-imports": interdire() },
}

const domaineIsole = {
	files: ["src/modules/*/domain/**"],
	rules: {
		"no-restricted-imports": interdire(
			{
				group: [
					"react",
					"react-dom",
					"next",
					"next/*",
					"@supabase/*",
					"@/lib/*",
					"@/app/*",
					"@/actions/*",
					"@/components/*",
					"@/config/*",
					"@/schemas/*",
				],
				message:
					"Le domaine n'importe que @/modules/shared. Voir docs/architecture.md.",
			},
			{
				group: [
					"@/modules/*/application/*",
					"@/modules/*/infrastructure/*",
					"@/modules/*/presentation/*",
				],
				message: "Le domaine ne dépend pas des couches extérieures.",
			},
		),
	},
}

const infrastructurePrivee = {
	files: [
		"src/app/**",
		"src/actions/**",
		"src/components/**",
		"src/outils/**",
		"src/schemas/**",
	],
	rules: {
		"no-restricted-imports": interdire({
			group: [
				"@/modules/*/infrastructure/*",
				"@/modules/*/application/*",
				"!@/modules/*/application/*.composition",
			],
			message:
				"Passer par <module>.composition.ts. Voir docs/architecture.md.",
		}),
	},
}

const frontieresDuModule = (id) => ({
	files: [`src/modules/${id}/**`],
	ignores: [`src/modules/${id}/domain/**`, "**/*.test.ts"],
	rules: {
		"no-restricted-imports": interdire({
			group: [
				"@/modules/*/application/*",
				"@/modules/*/infrastructure/*",
				"@/modules/*/presentation/*",
				"@/modules/*/module",
				`!@/modules/${id}/**`,
				"!@/modules/shared/**",
				"!@/modules/*/application/*.composition",
			],
			message:
				"D'un module à l'autre : domain/** et <module>.composition.ts seulement. Voir docs/architecture.md.",
		}),
	},
})

const modules = (urlDeLaConfig) => {
	const ids = readdirSync(new URL("./src/modules/", urlDeLaConfig), {
		withFileTypes: true,
	})
		.filter((entree) => entree.isDirectory() && entree.name !== "shared")
		.map(({ name }) => name)

	return defineConfig([
		sansRemonter,
		domaineIsole,
		infrastructurePrivee,
		...ids.map(frontieresDuModule),
	])
}

export default modules
