const {chromium}=require('playwright');const e=encodeURIComponent;
const J=[['ht.html?img=c1.jpg&pos=center%2060%25&b='+e('What If Lab · EP.02-1')+'&k1='+e('What if you woke up')+'&big='+e('3cm<small> tall?</small>')+'&bs=250&k2='+e('Blanket or water first?'),'ep02_1_thumb_en_v2.jpg']];
(async()=>{const br=await chromium.launch();for(const [u,o] of J){const p=await br.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+__dirname+'/'+u);await p.waitForTimeout(900);await p.screenshot({path:__dirname+'/'+o,type:'jpeg',quality:92});await p.close()}await br.close()})();
