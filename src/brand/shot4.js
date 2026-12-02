const {chromium}=require('playwright');const e=encodeURIComponent;
const J=[
 ['ht.html?img=bot.jpg&pos=center%2070%25&b='+e('만약연구소 · EP.01')+'&k1='+e('만약 눈 한 번 깜빡이자')+'&big='+e('인류가')+'&k2='+e('사라졌다면?'),'ep01_thumb_ko_v2.jpg'],
 ['ht.html?img=c1.jpg&pos=center%2060%25&b='+e('만약연구소 · EP.02-1')+'&k1='+e('만약 자고 일어났더니')+'&big='+e('몸이 3cm<small>가</small>')+'&bs=190&k2='+e('된다면?'),'ep02_1_thumb_ko_v2.jpg'],
 ['ht.html?img=c2.jpg&b='+e('만약연구소 · EP.02-2')+'&k1='+e('만약 3cm인 채로')+'&big='+e('침대 절벽<small>을</small>')+'&bs=170&k2='+e('내려가야 한다면?'),'ep02_2_thumb_ko_v2.jpg']];
(async()=>{const br=await chromium.launch();for(const [u,o] of J){const p=await br.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+__dirname+'/'+u);await p.waitForTimeout(900);await p.screenshot({path:__dirname+'/'+o,type:'jpeg',quality:92});await p.close()}await br.close()})();
