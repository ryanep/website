import { readdir, readFile, stat, utimes, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { brotliCompressSync, constants, gzipSync } from "node:zlib";

const extensions = new Set([
  ".css",
  ".html",
  ".js",
  ".json",
  ".svg",
  ".txt",
  ".webmanifest",
  ".xml",
]);

const entries = await readdir("dist", { recursive: true, withFileTypes: true });

for (const entry of entries) {
  if (!entry.isFile() || !extensions.has(extname(entry.name))) {
    continue;
  }

  const path = join(entry.parentPath, entry.name);
  const content = await readFile(path);
  const { atime, mtime } = await stat(path);
  const variants = [
    [".gz", gzipSync(content, { level: 9 })],
    [
      ".br",
      brotliCompressSync(content, {
        params: {
          [constants.BROTLI_PARAM_QUALITY]: 11,
        },
      }),
    ],
  ];

  for (const [extension, compressed] of variants) {
    if (compressed.length < content.length) {
      const output = `${path}${extension}`;
      await writeFile(output, compressed);
      await utimes(output, atime, mtime);
    }
  }
}
