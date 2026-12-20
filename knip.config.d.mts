import type { KnipConfiguration } from "knip"

declare const knipConfig: KnipConfiguration & { ignoreBinaries: string[] }

export default knipConfig
