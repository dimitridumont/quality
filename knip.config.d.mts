import type { KnipConfiguration } from "knip"

declare const knipConfig: KnipConfiguration & {
	ignoreBinaries: string[]
	ignoreIssues: NonNullable<KnipConfiguration["ignoreIssues"]>
}

export default knipConfig
