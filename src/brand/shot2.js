const {chromium}=require('playwright');
(async()=>{const br=await chromium.launch();
for(const [u,o,w,h] of [['tv.html','tv.png',1080,1920],['tw.html','tw.png',1280,720]]){const p=await br.newPage({viewport:{width:w,height:h}});await p.goto('file://'+__dirname+'/'+u);await p.waitForTimeout(800);await p.screenshot({path:__dirname+'/'+o});await p.close()}
await br.close()})();
