import { chromium } from 'playwright';
const U="https://spiritual-retreats-branding-package-git-feat-boo-73b775-xforria.vercel.app";
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const pg=await b.newPage({viewport:{width:700,height:900}});
for (const [n,q] of [["e04","type=e04&code=1"],["e04-gold","type=e04&silvergold=1"],["e03","type=e03"]]) { await pg.goto(U+"/api/booking-preview/approval-email?"+q); await pg.screenshot({path:"/downloads/appr-"+n+".png",fullPage:true}); }
await b.close();
