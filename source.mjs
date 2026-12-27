import { existsSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'

const client = 'apps/server/dist/client'
export function discover(explicit, home = homedir(), platform = process.platform, system = '/Applications') {
  if (explicit) return resolve(explicit)
  if (platform === 'darwin') {
    for (const name of ['T3 Code.app', 'T3 Code (Nightly).app']) {
      for (const dir of [system, join(home, 'Applications')]) {
        const resources = join(dir, name, 'Contents/Resources')
        for (const base of ['app', 'app.asar.unpacked', '']) {
          const path = join(resources, base, client)
          if (existsSync(join(path, 'index.html'))) return path
        }
        const archive = join(resources, 'app.asar')
        if (existsSync(archive)) return archive
      }
    }
  }
  const runtime = join(home, '.t3/runtime')
  const state = join(runtime, 'service-state.json')
  if (!existsSync(state)) throw Error('No T3 installation found. Pass a client directory or app.asar to node build.mjs.')
  return join(runtime, 'versions', JSON.parse(readFileSync(state)).activeVersion, 'client')
}

export async function archiveClient(path) {
  const { extractFile, listPackage, statFile } = await import('@electron/asar')
  const prefix = client + '/'
  return {
    html: extractFile(path, prefix + 'index.html').toString(),
    unpack(dir) {
      for (const entry of listPackage(path)) {
        if (!entry.startsWith('/' + prefix)) continue
        const name = entry.slice(1)
        const relative = name.slice(prefix.length)
        if (relative.split('/').includes('..')) throw Error('Invalid archive path')
        const info = statFile(path, name, false)
        if (info.files) mkdirSync(join(dir, relative), {recursive:true})
        else if (info.link) throw Error('Unexpected client symlink')
        else if (relative !== 'index.html') writeFileSync(join(dir, relative), extractFile(path, name))
      }
    }
  }
}
