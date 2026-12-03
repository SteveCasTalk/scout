import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { readExecutionProfile } from "./execution-profile.mjs";

const [command, ...args] = process.argv.slice(2);
if (!["dev", "build"].includes(command)) throw new Error("Expected dev or build.");
const managedLinux = readExecutionProfile() === "managed-linux";

if (managedLinux && command === "build") {
  const result = spawnSync("bash", [
    fileURLToPath(new URL("./build-verified.sh", import.meta.url)), ...args,
  ], { stdio: "inherit" });
  if (result.error) throw result.error;
  process.exit(result.status ?? 1);
}

// Bring the local database up to date before serving it: an unmigrated database makes every workspace request fail
// with 503. Takes about 1.5 s when nothing is pending. A failure is reported but does not block the server.
if (!managedLinux && command === "dev" && process.env.SCOUT_SKIP_MIGRATE !== "1") {
  const migrate = spawnSync(process.execPath, [fileURLToPath(new URL("./migrate-local.mjs", import.meta.url))], {
    stdio: "inherit",
  });
  if (migrate.status !== 0) {
    console.warn("\n  Local database migration failed (see above). The dashboard will start, but workspace requests may fail.\n");
  }
}

// Import in this process so the preview owner retains its PID and signals.
const cli = new URL(managedLinux
  ? "../node_modules/vite/bin/vite.js"
  : "../node_modules/vinext/dist/cli.js", import.meta.url);
process.argv = [process.execPath, fileURLToPath(cli), command,
  ...(!managedLinux && command === "dev" ? ["--port", process.env.SCOUT_DASHBOARD_PORT ?? process.env.JEV_DASHBOARD_PORT ?? "5173", "--strictPort"] : []), ...args];
await import(cli.href);
