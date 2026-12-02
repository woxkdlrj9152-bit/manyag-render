const {chromium}=require('playwright');
const e=encodeURIComponent;
const J=[
 ['ep2v.html?t1='+e('자고 일어났더니<br><span class=r>몸이 3cm</span>')+'&s1=120&t2='+e('거미보다 무서운 건')+'&s2=92&t3='+e('바로 <span class=r>추위</span>였다')+'&s3=130','ep02_thumb_ko_vertical.jpg',1080,1920],
 ['ep2w.html?t1='+e('자고 일어났더니 몸이 3cm')+'&s1=100&t2='+e('거미보다 무서운 건 추위')+'&s2=100','ep02_thumb_ko_wide.jpg',1280,720],
 ['ep2v.html?en=1&t1='+e('I WOKE UP<br><span class=r>3CM TALL</span>')+'&s1=118&t2='+e('NOT THE SPIDER')+'&s2=96&t3='+e("IT'S THE <span class=r>COLD</span>")+'&s3=118','ep02_thumb_en_vertical.jpg',1080,1920],
 ['ep2w.html?en=1&t1='+e('I WOKE UP 3CM TALL')+'&s1=92&t2='+e('THE SPIDER IS NOT THE THREAT')+'&s2=74','ep02_thumb_en_wide.jpg',1280,720]];
(async()=>{const br=await chromium.launch();for(const [u,o,w,h] of J){const p=await br.newPage({viewport:{width:w,height:h}});await p.goto('file://'+__dirname+'/'+u);await p.waitForTimeout(900);await p.screenshot({path:__dirname+'/'+o,type:'jpeg',quality:92});await p.close()}await br.close()})();
