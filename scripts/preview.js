// Mount the production build under the same path as GitHub Pages.
import {createReadStream} from 'node:fs'
import {stat} from 'node:fs/promises'
import {createServer} from 'node:http'
import {extname,resolve,sep} from 'node:path'

const root = resolve('dist')
const types = {
  '.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png',
  '.webp':'image/webp','.mp3':'audio/mpeg','.woff2':'font/woff2','.json':'application/json',
  '.webmanifest':'application/manifest+json',
}
createServer(async (request,response) => {
  try {
    const path = decodeURIComponent(new URL(request.url,'http://localhost').pathname)
    if (path === '/' || path === '/game' || path === '/game/kids') {
      response.writeHead(302,{Location:path === '/game/kids' ? '/game/kids/' : '/game/'}).end()
      return
    }
    if (!path.startsWith('/game/')) throw new Error('Unknown route')
    const file = resolve(root,path.slice(6) + (path.endsWith('/') ? 'index.html' : ''))
    if (!file.startsWith(root+sep) || !(await stat(file)).isFile()) throw new Error('Unknown file')
    response.writeHead(200,{'Content-Type':types[extname(file)] ?? 'application/octet-stream'})
    createReadStream(file).pipe(response)
  } catch {
    response.writeHead(404).end('Not found')
  }
}).listen(Number(process.env.PORT ?? 3000),'0.0.0.0')
