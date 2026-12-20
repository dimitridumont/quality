import { spawnSync } from "node:child_process"
import {
	mkdirSync,
	mkdtempSync,
	readdirSync,
	rmSync,
	symlinkSync,
	writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

import { ESLint } from "eslint"
import type { JSONReport, JSONReportEntry } from "knip"
import ts from "typescript"

import modules from "../eslint.modules.mjs"

const QUALITY = fileURLToPath(new URL("..", import.meta.url))

type Files = Record<string, string>

export const filesOf = (cases: { code: string; file: string }[]) => {
	const files = Object.fromEntries(
		cases.map(({ code, file }) => [file, code]),
	)
	if (Object.keys(files).length !== cases.length) {
		throw new Error("Each case needs its own file name")
	}
	return files
}

const writeProject = (root: string, files: Files) => {
	const all: Files = {
		"package.json": JSON.stringify({
			prettier: join(QUALITY, "prettier.config.mjs"),
			type: "module",
		}),
		"tsconfig.json": JSON.stringify({
			extends: join(QUALITY, "tsconfig.json"),
			include: ["**/*.ts", "**/*.tsx"],
		}),
		...files,
	}
	Object.entries(all).forEach(([path, content]) => {
		mkdirSync(dirname(join(root, path)), { recursive: true })
		writeFileSync(join(root, path), content)
	})
	const modules = join(root, "node_modules")
	mkdirSync(join(modules, "@hexa-web"), { recursive: true })
	readdirSync(join(QUALITY, "node_modules")).forEach((name) =>
		symlinkSync(join(QUALITY, "node_modules", name), join(modules, name)),
	)
	symlinkSync(QUALITY, join(modules, "@hexa-web", "quality"), "dir")
}

const inConsumerProject = async <Result>(
	files: Files,
	check: (root: string) => Promise<Result> | Result,
) => {
	const root = mkdtempSync(join(tmpdir(), "quality-"))
	try {
		writeProject(root, files)
		return await check(root)
	} finally {
		rmSync(root, { force: true, recursive: true })
	}
}

const ruleIdsByFile = (root: string, results: ESLint.LintResult[]) =>
	new Map(
		results.map(({ filePath, messages }) => [
			filePath.slice(root.length + 1),
			messages.map(({ ruleId }) => ruleId).toSorted(),
		]),
	)

export const lintConsumerProject = (files: Files) =>
	inConsumerProject(files, async (root) => {
		const eslint = new ESLint({
			cwd: root,
			overrideConfig: modules(
				pathToFileURL(join(root, "eslint.config.mjs")),
			),
			overrideConfigFile: join(QUALITY, "eslint.config.mjs"),
		})
		return ruleIdsByFile(root, await eslint.lintFiles(Object.keys(files)))
	})

export const typecheckConsumerProject = (files: Files) =>
	inConsumerProject(files, (root) => {
		const { config: tsconfig } = ts.readConfigFile(
			join(root, "tsconfig.json"),
			ts.sys.readFile,
		)
		const { fileNames, options } = ts.parseJsonConfigFileContent(
			tsconfig,
			ts.sys,
			root,
		)
		const program = ts.createProgram({
			options: { ...options, incremental: false },
			rootNames: fileNames,
		})
		return new Map(
			Object.keys(files).map((file) => [
				file,
				ts
					.getPreEmitDiagnostics(
						program,
						program.getSourceFile(join(root, file)),
					)
					.map(({ code }) => code)
					.toSorted((left, right) => left - right),
			]),
		)
	})

const KNIP = join(QUALITY, "node_modules", "knip", "bin", "knip.js")

const ISSUE_TYPES = [
	"binaries",
	"dependencies",
	"devDependencies",
	"exports",
	"files",
	"types",
	"unlisted",
	"unresolved",
] as const

const issuesOf = (entry: JSONReportEntry) =>
	ISSUE_TYPES.flatMap((type) =>
		(entry[type] ?? []).map(({ name }) =>
			type === "files" ? type : `${type}:${name}`,
		),
	)

export const knipConsumerProject = (files: Files) =>
	inConsumerProject(files, (root) => {
		const { stdout } = spawnSync(
			process.execPath,
			[KNIP, "--reporter", "json"],
			{ cwd: root, encoding: "utf8" },
		)
		const { issues } = JSON.parse(stdout) as JSONReport
		return new Map(
			Object.keys(files).map((file) => [
				file,
				issues
					.filter((entry) => entry.file === file)
					.flatMap(issuesOf)
					.toSorted(),
			]),
		)
	})
