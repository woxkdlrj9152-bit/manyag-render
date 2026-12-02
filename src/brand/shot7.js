const {chromium}=require('playwright');const e=encodeURIComponent;
const J=[['ht.html?img=c2.jpg&b='+e('What If Lab · EP.02-2')+'&k1='+e('What if, at 3cm tall,')+'&big='+e('the bed')+'&bs=230&k2='+e('became a cliff?'),'ep02_2_thumb_en_v2.jpg']];
(async()=>{const br=await chromium.launch();for(const [u,o] of J){const p=await br.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+__dirname+'/'+u);await p.waitForTimeout(900);await p.screenshot({path:__dirname+'/'+o,type:'jpeg',quality:92});await p.close()}await br.close()})();
