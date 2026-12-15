import {createHash} from 'node:crypto'
import {readdir,readFile,writeFile} from 'node:fs/promises'

const files = (await readdir('dist',{recursive:true,withFileTypes:true}))
  .filter(entry => entry.isFile() && !['service-worker.js','.nojekyll','cantonese-source.zip'].includes(entry.name))
  .map(entry => entry.parentPath.replace(/^dist\/?/,'') + (entry.parentPath === 'dist' ? '' : '/') + entry.name)
  .sort()
const hash = createHash('sha256')
for (const file of files) hash.update(file).update(await readFile('dist/'+file))
const version = hash.digest('hex').slice(0,16)
await writeFile('dist/.nojekyll','')
await writeFile('dist/service-worker.js',`
const scope = self.registration.scope
const prefix = 'memory-knight:' + new URL(scope).pathname + ':'
const cacheName = prefix + '${version}'
const files = ${JSON.stringify(files)}
const assetURLs = new Set(files.map(file => new URL(file,scope).href))
const readingPage = new URL('kids/index.html',scope)
let staleReaders = []
self.addEventListener('install',event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName)
    await cache.addAll([...assetURLs].map(url => new Request(url,{cache:'reload'})))
    if (!self.registration.active) return
    // Before the reading game, the worker returned the main HTML for every
    // navigation. Its relative scripts cannot load under kids/. Recover just
    // those stranded tabs on the first upgrade, leaving active battles alone.
    for (const key of await caches.keys()) {
      if (!key.startsWith(prefix) || key === cacheName) continue
      if (await caches.match(readingPage,{cacheName:key})) continue
      const tabs = await self.clients.matchAll({type:'window',includeUncontrolled:true})
      staleReaders = tabs.filter(tab => tab.url.startsWith(scope+'kids/'))
      if (staleReaders.length) await self.skipWaiting()
      break
    }
  })())
})
self.addEventListener('activate',event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key)
    }
    await self.clients.claim()
    for (const tab of staleReaders) {
      const current = await self.clients.get(tab.id)
      // The navigation's fetch must wait until activation completes.
      if (current?.url === tab.url) current.navigate(tab.url).catch(() => {})
    }
    staleReaders = []
  })())
})
self.addEventListener('fetch',event => {
  const {request} = event
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return
  if (assetURLs.has(request.url)) {
    event.respondWith(caches.open(cacheName).then(async cache => await cache.match(request) || fetch(request)))
  } else if (request.mode === 'navigate') {
    const path = request.url.slice(scope.length).split('?')[0]
    if (path === 'kids') {
      event.respondWith(Response.redirect(new URL('kids/',scope)))
      return
    }
    if (!['','index.html','kids/','kids/index.html'].includes(path)) return
    const page = path.startsWith('kids/') ? 'kids/index.html' : 'index.html'
    event.respondWith(caches.open(cacheName).then(cache => cache.match(new URL(page,scope))))
  }
})
`)
