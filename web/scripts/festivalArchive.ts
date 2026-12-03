import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { zipSync } from 'fflate'
import type { Plugin } from 'vite'

const source = fileURLToPath(new URL('../../examples/festival/', import.meta.url))
const filename = 'downloads/festival-lab.zip'

async function archive() {
  const files: Record<string, Uint8Array> = {}
  async function collect(folder: string, prefix: string) {
    for (const entry of await readdir(folder, { withFileTypes: true })) {
      if (['bin', 'obj', 'node_modules', 'TestResults', 'artifacts'].includes(entry.name)) continue
      if (entry.name.startsWith('.') && entry.name !== '.dockerignore') continue
      const path = join(folder, entry.name)
      const name = prefix + entry.name
      if (entry.isDirectory()) await collect(path, name + '/')
      else if (entry.isFile() && /(?:\.(?:md|yaml|yml|cs|csproj|bru|json|sh|sql|mjs)$|^(?:\.dockerignore|Dockerfile)$)/i.test(entry.name)) {
        files[name] = await readFile(path)
      }
    }
  }
  await collect(source, '')
  return zipSync(files, { level: 6, mtime: new Date(2020, 0, 1) })
}

export function festivalArchive(): Plugin {
  return {
    name: 'festival-lab-download',
    configureServer(server) {
      server.middlewares.use('/' + filename, async (_request, response, next) => {
        try {
          response.setHeader('Content-Type', 'application/zip')
          response.setHeader('Content-Disposition', 'attachment; filename="festival-lab.zip"')
          response.end(Buffer.from(await archive()))
        } catch (error) { next(error) }
      })
    },
    async generateBundle() {
      this.emitFile({ type: 'asset', fileName: filename, source: await archive() })
    },
  }
}
