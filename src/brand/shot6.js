const {chromium}=require('playwright');const e=encodeURIComponent;
const J=[['ht.html?img=c3.jpg&pos=center%2070%25&b='+e('만약연구소 · EP.02-3')+'&k1='+e('만약 3cm인 채로')+'&big='+e('벌레<small>와</small>')+'&bs=200&k2='+e('마주친다면?'),'ep02_3_thumb_ko_v2.jpg']];
(async()=>{const br=await chromium.launch();for(const [u,o] of J){const p=await br.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+__dirname+'/'+u);await p.waitForTimeout(900);await p.screenshot({path:__dirname+'/'+o,type:'jpeg',quality:92});await p.close()}await br.close()})();
