import {createRequire} from 'module'; import fs from 'fs';
const {chromium}=createRequire('/opt/node-tools/package.json')('playwright');
const [,,w,out]=process.argv, k=w/1280, u=f=>'data:image/png;base64,'+fs.readFileSync(f).toString('base64');
const b=await chromium.launch(), p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:k});
await p.setContent(`<style>body{margin:0;width:1280px;height:720px;position:relative;overflow:hidden;background:#071222}
img{position:absolute}.bg{inset:0;width:1280px;height:720px}
.v{position:absolute;inset:0;background:radial-gradient(ellipse 460px 250px at 50% 31%,rgba(6,16,34,.62),rgba(6,16,34,0) 100%)}
.c{position:absolute;left:0;right:0;text-align:center;font-family:Montserrat;color:#F6F0E2}
</style><img class=bg src="${u('h.png')}"><div class=v></div>
<img src="${u('l.png')}" style="width:178px;left:551px;top:52px">
<div class=c style="top:226px;font-weight:700;font-size:64px;line-height:64px;letter-spacing:7px;text-indent:7px">CROSSDOCK</div>
<div class=c style="top:298px;font-weight:600;font-size:25px;line-height:25px;letter-spacing:19px;text-indent:19px;color:#EDBE66">GAMES</div>
<div class=c style="top:340px;font-weight:500;font-size:18.5px;line-height:22px;letter-spacing:.4px;color:#D5DEEC">Games with a supply chain heart</div>`);
await p.evaluate(()=>Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode())]));
await p.screenshot({path:out}); await b.close();
