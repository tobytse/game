import {defineConfig} from 'vite'
import {execFileSync} from 'node:child_process'

function buildVersion() {
  let date
  try {
    const time = execFileSync('git',['log','-1','--format=%cI'],{
      cwd:new URL('.',import.meta.url),encoding:'utf8',stdio:['ignore','pipe','ignore'],
    }).trim()
    date = new Date(time)
  } catch {
    date = new Date()
  }
  const dateParts = new Intl.DateTimeFormat('en-GB',{
    timeZone:'Asia/Hong_Kong',year:'numeric',month:'2-digit',day:'2-digit',
    hour:'2-digit',minute:'2-digit',hourCycle:'h23',
  }).formatToParts(date)
  const {year,month,day,hour,minute} = Object.fromEntries(dateParts.map(({type,value}) => [type,value]))
  return `${year}.${month}${day}${hour}${minute}`
}

export default defineConfig({
  base: './',
  define: {__APP_VERSION__:JSON.stringify(buildVersion())},
  build: {
    chunkSizeWarningLimit: 550,
    rollupOptions: {input:['index.html','kids/index.html']},
  },
})
