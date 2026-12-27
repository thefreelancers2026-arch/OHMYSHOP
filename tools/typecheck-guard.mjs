import { execFileSync } from "node:child_process"
import path from "node:path"

const tscBin = path.join(process.cwd(), "node_modules/typescript/bin/tsc")
execFileSync(process.execPath, [tscBin, "--noEmit"], { stdio: "inherit" })
