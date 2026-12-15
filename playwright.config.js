import {defineConfig} from '@playwright/test'

export default defineConfig({
  testDir:'./tests',
  testMatch:'*.spec.js',
  // SwiftShader renders both games on the runner's CPU alongside audio decoding.
  workers:process.env.CI ? 1 : 2,
  use:{
    baseURL:'http://localhost:3000',
    viewport:{width:375,height:812},
    isMobile:true,
    hasTouch:true,
    launchOptions:{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},
  },
  webServer:{
    command:'node scripts/preview.js',
    url:'http://localhost:3000/game/',
    reuseExistingServer:!process.env.CI,
  },
})
