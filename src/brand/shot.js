const {chromium}=require('playwright');
(async()=>{const br=await chromium.launch();
const jobs=[['pfp.html?t=IF%3Cspan%20class%3Dred%3E%3F%3C/span%3E&s=380','pfp_if.png',1080,1080],
['pfp.html?t=%EB%A7%8C%EC%95%BD%3Cspan%20class%3Dred%3E%3F%3C/span%3E&s=300','pfp_ko.png',1080,1080],
['banner.html','banner.png',2560,1440]];
for(const [u,o,w,h] of jobs){const p=await br.newPage({viewport:{width:w,height:h}});await p.goto('file://'+__dirname+'/'+u);await p.waitForTimeout(800);await p.screenshot({path:__dirname+'/'+o});await p.close()}
await br.close()})();
