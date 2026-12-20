import fs from "node:fs";
import path from "node:path";

// Exported as out/demo-shim.js (see src/demo/shim.js), with the basePath filled in.
export const dynamic = "force-static";

export function GET() {
  const source = fs.readFileSync(path.join(process.cwd(), "src/demo/shim.js"), "utf8");
  return new Response(source.replace("__BASE__", process.env.NEXT_PUBLIC_BASE_PATH ?? ""), {
    headers: { "content-type": "application/javascript; charset=utf-8" },
  });
}
