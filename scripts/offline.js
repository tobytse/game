import {createHash} from 'node:crypto'
import {readdir,readFile,writeFile} from 'node:fs/promises'

const files = (await readdir('dist',{recursive:true,withFileTypes:true}))
  .filter(entry => entry.isFile() && !['service-worker.js','.nojekyll'].includes(entry.name))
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
self.addEventListener('install',event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll([...assetURLs].map(url => new Request(url,{cache:'reload'})))
  ))
})
self.addEventListener('activate',event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key)
    }
    await self.clients.claim()
  })())
})
self.addEventListener('fetch',event => {
  const {request} = event
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return
  if (request.mode === 'navigate') {
    event.respondWith(caches.open(cacheName).then(cache => cache.match(new URL('index.html',scope))))
  } else if (assetURLs.has(request.url)) {
    event.respondWith(caches.open(cacheName).then(async cache => await cache.match(request) || fetch(request)))
  }
})
`)
