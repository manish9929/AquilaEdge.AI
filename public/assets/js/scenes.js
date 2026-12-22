/* tab scenes: blueprint-style monitors, one canvas per use case */
(function(){
var cvs=document.querySelectorAll('.scene canvas,.feed canvas[data-k]');
if(!cvs.length)return;
var W=640,H=480,G='#F4F4F4',R='#F4F4F4',A='#A3A3A3',T='#E5E5E5',g,FS=1,MONO,BIG,
rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function setFs(c){FS=Math.max(1,Math.min(1.5,500/(c.clientWidth||520)));var f='px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';MONO='600 '+Math.round(11*FS)+f;BIG='700 '+Math.round(18*FS)+f}
setFs({});
function rr(x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function el(x,y,rx,ry){g.beginPath();g.ellipse(x,y,rx,ry,0,0,6.3)}
function ln(a,b,c,d){g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()}
function brk(x,y,w,h,l){g.beginPath();g.moveTo(x,y+l);g.lineTo(x,y);g.lineTo(x+l,y);g.moveTo(x+w-l,y);g.lineTo(x+w,y);g.lineTo(x+w,y+l);g.moveTo(x+w,y+h-l);g.lineTo(x+w,y+h);g.lineTo(x+w-l,y+h);g.moveTo(x+l,y+h);g.lineTo(x,y+h);g.lineTo(x,y+h-l);g.stroke()}
function tag(x,y,txt,bg,fg){g.font=MONO;var w=g.measureText(txt).width+14,h=Math.round(19*FS);g.fillStyle=bg;rr(x,y,w,h,0);g.fill();g.fillStyle=fg;g.fillText(txt,x+7,y+h*.68);return w}
function tagUp(x,top,txt,bg,fg){return tag(x,top-Math.round(19*FS)-5,txt,bg,fg)}
function p2(n){return(n<10?'0':'')+n}
function pad(n,l){var s=''+n;while(s.length<l)s='0'+s;return s}
function chips(list){var x=22,y=44+Math.round(14*FS),h=Math.round(38*FS);list.forEach(function(c){g.font=MONO;var w1=g.measureText(c[0]).width;g.font=BIG;var w=Math.max(w1,g.measureText(c[1]).width)+20;
g.fillStyle='rgba(15,26,32,.88)';rr(x,y,w,h,0);g.fill();g.strokeStyle='rgba(221,231,225,.25)';g.lineWidth=1;rr(x+.5,y+.5,w-1,h-1,0);g.stroke();
g.font=MONO;g.fillStyle='rgba(221,231,225,.6)';g.fillText(c[0],x+10,y+h*.37);g.font=BIG;g.fillStyle=c[2];g.fillText(c[1],x+10,y+h*.82);x+=w+8})}
function alertTag(t,text){g.font=MONO;var w=g.measureText(text).width+18,h=Math.round(22*FS),y=40+Math.round(12*FS);g.fillStyle='rgba(17,17,17,'+(.72+.28*Math.sin(t/110))+')';rr(W-22-w,y,w,h,0);g.fill();g.fillStyle='#fff';g.fillText(text,W-22-w+9,y+h*.68)}
function back(col,gc){
g.lineCap='butt';g.lineJoin='miter';g.setLineDash([]);g.globalAlpha=1;g.shadowBlur=0;
g.fillStyle=col;g.fillRect(0,0,W,H);
g.lineWidth=1;g.strokeStyle='rgba('+gc+',.07)';g.beginPath();var x,y;
for(x=0;x<=W;x+=20){g.moveTo(x+.5,0);g.lineTo(x+.5,H)}for(y=0;y<=H;y+=20){g.moveTo(0,y+.5);g.lineTo(W,y+.5)}g.stroke();
g.strokeStyle='rgba('+gc+',.16)';g.beginPath();
for(x=0;x<=W;x+=100){g.moveTo(x+.5,0);g.lineTo(x+.5,H)}for(y=0;y<=H;y+=100){g.moveTo(0,y+.5);g.lineTo(W,y+.5)}g.stroke()}
function hud(t,name,sub){
g.strokeStyle='rgba(221,231,225,.4)';g.lineWidth=1.5;brk(8,8,W-16,H-16,16);
g.fillStyle=Math.sin(t/350)>0?R:'#525252';el(24,26,3.6,3.6);g.fill();
g.font=MONO;g.textAlign='left';g.fillStyle='rgba(221,231,225,.85)';g.fillText(name,34,30);g.fillStyle='rgba(221,231,225,.5)';g.fillText(sub,22,30+Math.round(15*FS));
var s=Math.floor(t/1000);g.textAlign='right';g.fillText(p2(Math.floor(s/3600))+':'+p2(Math.floor(s/60)%60)+':'+p2(s%60),W-22,30);g.textAlign='left'}
function rail(){g.fillStyle='#131C30';g.fillRect(0,0,W,11);g.fillStyle='#33454C';g.fillRect(0,11,W,2)}
function beam(x,y0,y1,hw,mood,glow){
var b=g.createLinearGradient(0,y0,0,y1);b.addColorStop(0,'rgba(255,255,255,'+(.28+glow*.3)+')');b.addColorStop(1,'rgba(255,255,255,.03)');
g.fillStyle=b;g.beginPath();g.moveTo(x-10,y0);g.lineTo(x+10,y0);g.lineTo(x+hw,y1);g.lineTo(x-hw,y1);g.closePath();g.fill();
if(glow>0){g.globalAlpha=glow*.4;g.fillStyle=mood;g.fill();g.globalAlpha=1}
g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=1;g.setLineDash([4,4]);ln(x-10,y0,x-hw,y1);ln(x+10,y0,x+hw,y1);g.setLineDash([])}
/* industrial machine-vision camera, mount point at (x,y) */
function cam(x,y,sc,mood,glow,t){
g.save();g.translate(x,y);g.scale(sc,sc);g.translate(0,-9);
g.fillStyle='#33454C';g.fillRect(24,9,7,32);
g.lineCap='round';g.strokeStyle='#070B0D';g.lineWidth=4;g.beginPath();g.moveTo(-10,19);g.bezierCurveTo(-10,8,-30,14,-48,10);g.moveTo(-2,19);g.bezierCurveTo(-2,4,-26,8,-48,5);g.stroke();
g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=1;g.beginPath();g.moveTo(-11,19);g.bezierCurveTo(-11,9,-30,15,-48,11);g.moveTo(-3,19);g.bezierCurveTo(-3,5,-26,9,-48,6);g.stroke();g.lineCap='butt';
g.fillStyle='#2B3A41';rr(-14,13,18,8,2);g.fill();
var bd=g.createLinearGradient(-22,0,22,0);bd.addColorStop(0,'#1A2328');bd.addColorStop(.5,'#2E3C43');bd.addColorStop(1,'#141B1F');
g.fillStyle=bd;rr(-22,19,44,44,6);g.fill();g.strokeStyle='#4B636C';g.lineWidth=1.2;rr(-22,19,44,44,6);g.stroke();
g.fillStyle='#CDD6D9';rr(-14,45,28,12,2);g.fill();g.fillStyle='#131C30';for(var i=0;i<8;i++)g.fillRect(-11+i*3.2,47,1.4,8);
g.fillStyle=Math.sin(t/300)>0?G:'#737373';el(15,26,2.4,2.4);g.fill();
g.fillStyle='#5A6B72';el(-17,24,1.3,1.3);g.fill();el(17,58,1.3,1.3);g.fill();
g.fillStyle='#33454C';g.fillRect(-26,35,52,6);
g.fillStyle='#8A979C';rr(-16,63,32,5,1.5);g.fill();
g.fillStyle='#161F24';rr(-14,68,28,10,2);g.fill();g.fillStyle='#A3A3A3';g.fillRect(-14,70,28,2);
g.fillStyle='#232F35';rr(-16,78,32,14,3);g.fill();g.strokeStyle='#3A4C54';g.lineWidth=1;g.beginPath();for(i=-14;i<=14;i+=3){g.moveTo(i+.5,80);g.lineTo(i+.5,90)}g.stroke();
g.fillStyle='#161F24';rr(-13,92,26,9,2);g.fill();
g.fillStyle='#8A979C';el(0,102,14,4.6);g.fill();
g.fillStyle='#0B1D23';el(0,102,11.5,3.6);g.fill();
if(glow>0){g.globalAlpha=Math.min(1,glow*.9);g.fillStyle=mood;el(0,102,11.5,3.6);g.fill();g.globalAlpha=1}
g.strokeStyle=mood;g.globalAlpha=.7;g.lineWidth=1;el(0,102,7.5,2.2);g.stroke();g.globalAlpha=1;
g.fillStyle='rgba(255,255,255,.6)';el(-4,101,3.5,.9);g.fill();
g.restore()}
var LENS=12+93*1.3;
function isLight(){return document.documentElement.getAttribute('data-theme')==='light'}
function pal(){var L=isLight();G=L?'#111111':'#F4F4F4';R=G;A='#525252'}
function tagFg(){return isLight()?'#FFFFFF':'#111111'}
function zoneFill(a){return (isLight()?'rgba(17,17,17,':'rgba(255,255,255,')+a+')'}
function isoFloor(){var L=isLight();g.fillStyle=L?'#F3F4F6':'#121212';g.fillRect(0,0,W,H);g.strokeStyle=L?'#FFFFFF':'rgba(255,255,255,.09)';g.lineWidth=1}
function isoBar(){g.fillStyle=isLight()?'#F3F4F6':'#121212';g.fillRect(0,0,W,34)}
function isoCap(txt,top){g.font=MONO;g.fillStyle=isLight()?'#3D4650':'#C5CDD6';g.fillText(txt,22,top?22:H-14)}
function isoShadow(){return isLight()?'rgba(20,24,28,.16)':'rgba(0,0,0,.4)'}
var SCR={x:32,y:304,w:234,h:100};
function monitorShell(){
var x=20,y=292,w=258,h=124;
g.fillStyle='#2A2E33';g.fillRect(x+w/2-20,y+h,40,16);g.fillRect(x+w/2-46,y+h+14,92,10);
g.fillStyle='#111111';g.fillRect(x,y,w,h);
g.fillStyle='#1A1A1A';g.fillRect(x+6,y+6,w-12,h-12);
g.fillStyle='#F5F5F5';g.fillRect(SCR.x,SCR.y,SCR.w,SCR.h);
g.strokeStyle='rgba(28,34,40,.12)';g.lineWidth=1;ln(162.5,SCR.y+10,162.5,SCR.y+SCR.h-10)}
function monitorScore(x,y,label,val,col){
g.font='600 11px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';g.fillStyle='#5B6570';g.fillText(label,x,y);
g.font='700 20px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';g.fillStyle=col;g.fillText(val,x,y+22)}

/* 1. quality inspection */
function plate(cx,cy,k,col,bad,rot){
g.save();g.translate(cx,cy);g.rotate(rot||0);g.scale(k,k);
var pg=g.createLinearGradient(0,-25,0,25);pg.addColorStop(0,col);pg.addColorStop(1,'#6F838B');
g.fillStyle=pg;rr(-25,-25,50,50,7);g.fill();
g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=1.5;rr(-23.5,-23.5,47,47,6);g.stroke();
g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=1;g.beginPath();g.arc(0,0,16,0,6.3);g.stroke();
g.fillStyle='#0A1222';g.beginPath();g.arc(0,0,11,0,6.3);g.fill();g.strokeStyle=T;g.lineWidth=1.5;g.beginPath();g.arc(0,0,11,0,6.3);g.stroke();
[[-17,-17],[17,-17],[-17,17],[17,17]].forEach(function(q){g.fillStyle='#2B3A41';g.beginPath();g.arc(q[0],q[1],2.4,0,6.3);g.fill();g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=1;g.beginPath();g.arc(q[0],q[1],2.4,0,6.3);g.stroke()});
if(bad){g.strokeStyle='#111111';g.lineWidth=2.4;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(9,-24);g.lineTo(14,-9);g.lineTo(8,2);g.lineTo(17,16);g.stroke()}
g.restore()}
var inspect={parts:[],sp:1,ok:0,bad:0,off:0,pid:409,flash:0,mood:G,
step:function(dt){var m=this;m.sp+=dt;if(m.sp>1.6){m.sp=0;m.parts.push({x:-70,id:++m.pid,bad:Math.random()<.3,done:false,t:0,ft:0,c:['#A9BBC2','#BCC9CE','#97ABB3'][Math.random()*3|0]})}
m.off=(m.off+dt*100)%22;m.flash=Math.max(0,m.flash-dt*1.8);
m.parts.forEach(function(p){p.x+=dt*100;if(p.x>240)p.t+=dt;if(!p.done&&p.x>290){p.done=true;m.flash=1;m.mood=p.bad?R:G;if(p.bad)m.bad++;else m.ok++}if(p.bad&&p.done&&p.x>430)p.ft+=dt});
m.parts=m.parts.filter(function(p){return p.x<720&&p.ft<.9})},
draw:function(t){var m=this;pal();
function iso(x,y,z){return [250+(x-y)*27,86+(x+y)*15.5-(z||0)*24]}
function quad(pts,fill){g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(var i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.closePath();g.fillStyle=fill;g.fill()}
function block(wx,wy,bad,lift){
var p=iso(wx,wy,0.12+(lift||0)),s=16;
var top=[p[0],p[1]-10],rt=[p[0]+s,p[1]-4],bt=[p[0],p[1]+2],lf=[p[0]-s,p[1]-4];
quad([top,rt,bt,lf],bad?'#C5CED3':'#D5DEE3');
quad([lf,bt,[bt[0],bt[1]+12],[lf[0],lf[1]+12]],'#8E9AA1');
quad([bt,rt,[rt[0],rt[1]+12],[bt[0],bt[1]+12]],'#748188');
if(bad){g.strokeStyle='#111111';g.lineWidth=1.6;g.beginPath();g.moveTo(p[0]-2,p[1]-8);g.lineTo(p[0]+3,p[1]-3);g.lineTo(p[0]-1,p[1]+1);g.stroke()}
return p}
isoFloor();
for(var i=-2;i<16;i++){var a=iso(i,-4),b=iso(i,8);ln(a[0],a[1],b[0],b[1]);var c=iso(-2,i-2),d=iso(14,i-2);ln(c[0],c[1],d[0],d[1])}
var w0=iso(0.2,-1.2),w1=iso(10.8,-1.2),w2=iso(10.8,1.2),w3=iso(0.2,1.2);
quad([w0,w1,[w1[0],w1[1]+18],[w0[0],w0[1]+18]],'#6C7178');
quad([w1,w2,[w2[0],w2[1]+18],[w1[0],w1[1]+18]],'#5C6168');
quad([w0,w1,w2,w3],'#8B9097');
g.strokeStyle='rgba(255,255,255,.2)';g.lineWidth=1;
for(var s=0;s<20;s++){var u=(s*0.52+(t/1000)*1.5)%10.4;var e=iso(0.3+u,-1.2),f=iso(0.3+u,1.2);ln(e[0],e[1],f[0],f[1])}
var postL=iso(5.0,-1.75),postR=iso(5.0,1.75),topL=[postL[0],postL[1]-92],topR=[postR[0],postR[1]-92];
g.fillStyle='#C5C9CE';g.fillRect(postL[0]-5,topL[1],10,postL[1]-topL[1]);g.fillRect(postR[0]-5,topR[1],10,postR[1]-topR[1]);
g.fillStyle='#AEB3B8';g.fillRect(topL[0]-5,topL[1]-8,topR[0]-topL[0]+10,10);
var camx=(topL[0]+topR[0])/2,camy=topL[1]+6;
g.fillStyle='#1C1C1C';g.fillRect(camx-11,camy,22,16);g.fillStyle='#F5F5F5';g.fillRect(camx-11,camy,22,7);
g.fillStyle=m.flash>0?m.mood:G;g.fillRect(camx-3,camy+10,6,4);
var aim=iso(5.0,0,0);
g.fillStyle=zoneFill(.12);g.beginPath();g.moveTo(camx-6,camy+16);g.lineTo(camx+6,camy+16);g.lineTo(aim[0]+32,aim[1]);g.lineTo(aim[0]-32,aim[1]);g.closePath();g.fill();
var focus=null,best=1e9;
m.parts.forEach(function(p){
var wx=0.3+p.x/68,wy=p.ft>0?p.ft*2.2:0,lift=p.ft>0?p.ft*1.4:0;
if(wx<-0.2||wx>11)return;
var pt=block(wx,wy,p.bad,lift);
if(!p.ft&&p.x>160&&p.x<480){var d=Math.abs(p.x-320);if(d<best){best=d;focus=p}}
if(p.x>220&&p.x<420&&!p.ft){var col=!p.done?A:(p.bad?R:G);g.strokeStyle=col;g.lineWidth=2;brk(pt[0]-24,pt[1]-28,48,42,8);
tagUp(pt[0]-24,pt[1]-28,!p.done?'ANALYSING':(p.bad?'DEFECT':'OK'),col,!p.done?'#FFFFFF':tagFg())}});
monitorShell();
if(focus){var fb=focus.done&&focus.bad;
g.fillStyle='#E7EEF2';g.fillRect(46,320,104,54);
if(focus.bad){g.strokeStyle='#111111';g.lineWidth=2.2;g.beginPath();g.moveTo(86,328);g.lineTo(104,346);g.lineTo(82,364);g.stroke()}
g.strokeStyle='#111111';g.lineWidth=2;
g.beginPath();g.moveTo(44,318);g.lineTo(60,318);g.lineTo(60,334);g.moveTo(152,360);g.lineTo(152,376);g.lineTo(136,376);g.stroke();
g.font='600 12px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';g.fillStyle=!focus.done?'#525252':'#111111';g.fillText(!focus.done?'ANALYSING':(focus.bad?'DEFECT':'OK'),46,394)}
else{g.font='600 12px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';g.fillStyle='#5B6570';g.fillText('WAITING',46,356)}
monitorScore(176,334,'PASSED',pad(m.ok,4),'#111111');
monitorScore(176,372,'REJECTED',pad(m.bad,4),'#525252');
isoCap('CAM-01  ·  QUALITY',1)}};

/* 2. worker safety */
function person(x,base,s,helmet,ph){
g.save();g.translate(x,base);g.scale(s,s);
var sw=Math.sin(ph)*15,sw2=-sw;
g.fillStyle='rgba(0,0,0,.35)';el(0,2,22,5);g.fill();
g.lineCap='round';
g.strokeStyle='#737373';g.lineWidth=8;ln(2,-98,2+sw2*.8,-62);
g.strokeStyle='#27343E';g.lineWidth=10;ln(-3,-52,-3+sw,-4);ln(3,-52,3+sw2,-4);
g.strokeStyle='#10181C';g.lineWidth=7;ln(-3+sw,-3,3+sw,-3);ln(3+sw2,-3,9+sw2,-3);
g.fillStyle='#D4D4D4';rr(-15,-102,30,52,9);g.fill();
g.fillStyle='rgba(255,255,255,.88)';g.fillRect(-15,-84,30,5);g.fillRect(-15,-68,30,5);
g.strokeStyle='#D4D4D4';g.lineWidth=8;ln(-2,-98,-2+sw*.8,-62);
g.fillStyle='#C8C8C8';g.beginPath();g.arc(0,-116,13,0,6.3);g.fill();
if(helmet){g.fillStyle='#F5F5F5';g.beginPath();g.arc(0,-118,15,Math.PI,0);g.fill();g.fillRect(-17,-119,34,5)}
else{g.fillStyle='#2A2A2A';g.beginPath();g.arc(0,-119,13.5,Math.PI*1.05,Math.PI*1.95);g.fill()}
g.fillStyle='#2A2A2A';el(5,-114,1.8,1.8);g.fill();
g.restore()}
var safety={ps:[],sp:1.6,seq:0,seen:0,viol:0,alert:0,id:100,
list:[{b:0,h:1},{b:0,h:0},{b:1,h:1},{b:0,h:1},{b:1,h:0}],
step:function(dt){var m=this;m.sp+=dt;if(m.sp>2.3){m.sp=0;var d=m.list[m.seq++%m.list.length];m.ps.push({x:-40,b:d.b,h:d.h,id:++m.id,ph:Math.random()*6,seen:false,fh:0,fz:0,z:false})}
m.alert=Math.max(0,m.alert-dt);
m.ps.forEach(function(p){p.x+=dt*(p.b?52:64);p.ph+=dt*(p.b?5:6);if(!p.seen&&p.x>320){p.seen=true;m.seen++}
p.z=!!p.b&&p.x>380&&p.x<520;
if(p.x>70&&p.x<600){if(!p.h&&!p.fh){p.fh=1;m.viol++;m.alert=1.6}if(p.z&&!p.fz){p.fz=1;m.viol++;m.alert=1.6}}});
m.ps=m.ps.filter(function(p){return p.x<700})},
draw:function(t){var m=this,gl=Math.min(1,m.alert);pal();
function iso(x,y,z){return [250+(x-y)*27,86+(x+y)*15.5-(z||0)*24]}
function quad(pts,fill){g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(var i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.closePath();g.fillStyle=fill;g.fill()}
function worker(wx,wy,helmet,ph,sc){
var p=iso(wx,wy,0),s=sc||1,sw=Math.sin(ph)*4.5*s;
g.fillStyle=isoShadow();g.beginPath();g.ellipse(p[0],p[1]+1,15*s,4.5*s,0,0,6.3);g.fill();
g.strokeStyle='#2A3138';g.lineWidth=4.2*s;g.lineCap='butt';
ln(p[0]-3.5*s,p[1]-16*s,p[0]-3.5*s+sw,p[1]);ln(p[0]+3.5*s,p[1]-16*s,p[0]+3.5*s-sw,p[1]);
g.fillStyle='#D4D4D4';g.fillRect(p[0]-10*s,p[1]-42*s,20*s,26*s);
g.fillStyle='#F7FBFF';g.fillRect(p[0]-10*s,p[1]-33*s,20*s,3*s);
g.fillStyle='#C8C8C8';g.beginPath();g.arc(p[0],p[1]-49*s,7.2*s,0,6.3);g.fill();
if(helmet){g.fillStyle='#F5F5F5';g.beginPath();g.arc(p[0],p[1]-51*s,8.2*s,Math.PI,0);g.fill();g.fillRect(p[0]-10*s,p[1]-52*s,20*s,3*s)}
else{g.fillStyle='#2A2A2A';g.beginPath();g.arc(p[0],p[1]-51*s,7.4*s,Math.PI*1.05,Math.PI*1.95);g.fill()}
return p}
isoFloor();
for(var i=-2;i<16;i++){var a=iso(i,-4),b=iso(i,8);ln(a[0],a[1],b[0],b[1]);var c=iso(-2,i-2),d=iso(14,i-2);ln(c[0],c[1],d[0],d[1])}
var z0=iso(7.1,-1.05),z1=iso(9.3,-1.05),z2=iso(9.3,1.05),z3=iso(7.1,1.05);
quad([z0,z1,z2,z3],zoneFill(.28));
g.strokeStyle=isLight()?'#525252':'#D4D4D4';g.lineWidth=1.4;g.setLineDash([5,4]);g.beginPath();g.moveTo(z0[0],z0[1]);g.lineTo(z1[0],z1[1]);g.lineTo(z2[0],z2[1]);g.lineTo(z3[0],z3[1]);g.closePath();g.stroke();g.setLineDash([]);
var postL=iso(5.4,-1.7),postR=iso(5.4,1.7),topL=[postL[0],postL[1]-92],topR=[postR[0],postR[1]-92];
g.fillStyle='#C5C9CE';g.fillRect(postL[0]-5,topL[1],10,postL[1]-topL[1]);g.fillRect(postR[0]-5,topR[1],10,postR[1]-topR[1]);
g.fillStyle='#AEB3B8';g.fillRect(topL[0]-5,topL[1]-8,topR[0]-topL[0]+10,10);
var camx=(topL[0]+topR[0])/2,camy=topL[1]+6;
g.fillStyle='#1C1C1C';g.fillRect(camx-11,camy,22,16);g.fillStyle='#F5F5F5';g.fillRect(camx-11,camy,22,7);
g.fillStyle=gl>0?R:G;g.fillRect(camx-3,camy+10,6,4);
var aim=iso(5.4,0,0);
g.fillStyle=zoneFill(0.08+gl*0.1);g.beginPath();g.moveTo(camx-6,camy+16);g.lineTo(camx+6,camy+16);g.lineTo(aim[0]+34,aim[1]);g.lineTo(aim[0]-34,aim[1]);g.closePath();g.fill();
var order=m.ps.slice().sort(function(a,b){return (a.b?1:0)-(b.b?1:0)});
var focus=null;
order.forEach(function(p){var wx=0.4+p.x/68,wy=p.b?0.45:-0.35;if(wx<0.2||wx>10.4)return;var pt=worker(wx,wy,p.h,p.ph,p.b?0.92:1);
if(wx>4.6&&wx<6.3)focus=p;
if(wx>4.4&&wx<6.6){var bad=!p.h||p.z,col=bad?R:G;g.strokeStyle=col;g.lineWidth=2;brk(pt[0]-22,pt[1]-66,44,70,9);tagUp(pt[0]-22,pt[1]-66,!p.h?'NO HELMET':(p.z?'ZONE BREACH':'PPE OK'),col,tagFg())}});
monitorShell();
if(focus){var fb=!focus.h||focus.z,mx=98,my=358;
g.fillStyle='#D4D4D4';g.fillRect(mx-16,my-32,32,32);g.fillStyle='#F7FBFF';g.fillRect(mx-16,my-20,32,5);
g.fillStyle='#C8C8C8';g.beginPath();g.arc(mx,my-42,11,0,6.3);g.fill();
if(focus.h){g.fillStyle='#F5F5F5';g.beginPath();g.arc(mx,my-44,12,Math.PI,0);g.fill()}
g.font='600 12px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';g.fillStyle='#111111';g.fillText(!focus.h?'NO HELMET':(focus.z?'ZONE BREACH':'PPE OK'),46,394)}
else{g.font='600 12px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';g.fillStyle='#5B6570';g.fillText('WAITING',46,356)}
monitorScore(176,334,'WORKERS',pad(m.seen,4),'#111111');
monitorScore(176,372,'VIOLATIONS',pad(m.viol,4),'#525252');
if(m.alert>0)alertTag(t,'! ALERT SENT');
isoCap('CAM-02  ·  PPE + ZONE',1)}};

/* 3. counting, vehicles and gates */
function wheel(cx,cy,r){g.fillStyle='#0B1114';g.beginPath();g.arc(cx,cy,r,0,6.3);g.fill();g.fillStyle='#8A979C';g.beginPath();g.arc(cx,cy,r*.4,0,6.3);g.fill()}
function veh(x,base,k,truck,dir,col){
g.save();g.translate(x,base);g.scale(dir*k,k);
g.fillStyle='rgba(0,0,0,.35)';el(0,2,truck?84:56,5);g.fill();
if(truck){g.fillStyle='#27343E';g.fillRect(-76,-26,152,10);
g.fillStyle=col;rr(-76,-88,104,64,4);g.fill();g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1.2;rr(-76,-88,104,64,4);g.stroke();
g.strokeStyle='rgba(0,0,0,.18)';[-50,-24,2].forEach(function(lx){ln(lx,-86,lx,-26)});
g.fillStyle='#737373';rr(32,-64,44,40,6);g.fill();g.fillStyle='#0A0A0A';rr(54,-58,17,17,3);g.fill();
wheel(-52,-13,13);wheel(8,-13,13);wheel(54,-13,13);
g.fillStyle='#F5F5F5';rr(-74,-36,20,8,1.5);g.fill()}
else{g.fillStyle=col;rr(-46,-34,92,22,6);g.fill();rr(-26,-56,50,26,9);g.fill();
g.fillStyle='rgba(15,26,32,.85)';rr(-20,-52,38,17,5);g.fill();
wheel(-28,-11,11);wheel(28,-11,11);
g.fillStyle='#F5F5F5';rr(-44,-26,16,7,1.5);g.fill()}
g.restore()}
var count={ap:[],sp:0,n:0,total:0,flash:0,
step:function(dt){var m=this;m.sp+=dt;if(m.sp>0.55){m.sp=0;var lane=m.n++%2;m.ap.push({x:-0.4,y:lane?-0.42:0.42,col:['#D4D4D4','#A3A3A3','#737373','#E5E5E5','#525252'][m.n%5],counted:false})}
m.flash=Math.max(0,m.flash-dt*2.2);
m.ap.forEach(function(a){a.x+=dt*1.15;if(!a.counted&&a.x>5.15){a.counted=true;m.total++;m.flash=1}});
m.ap=m.ap.filter(function(a){return a.x<11.2})},
draw:function(t){var m=this;pal();
function iso(x,y,z){return [250+(x-y)*27,86+(x+y)*15.5-(z||0)*24]}
function quad(pts,fill){g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(var i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.closePath();g.fillStyle=fill;g.fill()}
function apple(wx,wy,col){
var p=iso(wx,wy,0.28);
g.fillStyle=isoShadow();g.beginPath();g.ellipse(p[0],p[1]+8,11,4,0,0,6.3);g.fill();
g.fillStyle=col;g.beginPath();g.arc(p[0],p[1],10,0,6.3);g.fill();
g.fillStyle='rgba(255,255,255,.4)';g.beginPath();g.arc(p[0]-3,p[1]-3,3,0,6.3);g.fill();
g.fillStyle='#404040';g.fillRect(p[0]-1,p[1]-13,2,4);
return p}
isoFloor();
for(var i=-2;i<16;i++){var a=iso(i,-4),b=iso(i,8);ln(a[0],a[1],b[0],b[1]);var c=iso(-2,i-2),d=iso(14,i-2);ln(c[0],c[1],d[0],d[1])}
var w0=iso(0.2,-1.25),w1=iso(10.8,-1.25),w2=iso(10.8,1.25),w3=iso(0.2,1.25);
quad([w0,w1,[w1[0],w1[1]+18],[w0[0],w0[1]+18]],'#6C7178');
quad([w1,w2,[w2[0],w2[1]+18],[w1[0],w1[1]+18]],'#5C6168');
quad([w0,w1,w2,w3],'#D4D4D4');
g.strokeStyle='rgba(80,80,80,.35)';g.lineWidth=2;
for(var s=0;s<16;s++){var u=(s*0.68+(t/1000)*1.3)%10.4;var e=iso(0.3+u,-1.15),f=iso(0.3+u,1.15);ln(e[0],e[1],f[0],f[1])}
var z0=iso(4.15,-1.15),z1=iso(6.15,-1.15),z2=iso(6.15,1.15),z3=iso(4.15,1.15);
quad([z0,z1,z2,z3],zoneFill(0.22+m.flash*0.16));
var postL=iso(5.15,-1.8),postR=iso(5.15,1.8),topL=[postL[0],postL[1]-92],topR=[postR[0],postR[1]-92];
g.fillStyle='#C5C9CE';g.fillRect(postL[0]-5,topL[1],10,postL[1]-topL[1]);g.fillRect(postR[0]-5,topR[1],10,postR[1]-topR[1]);
g.fillStyle='#AEB3B8';g.fillRect(topL[0]-5,topL[1]-8,topR[0]-topL[0]+10,10);
var camx=(topL[0]+topR[0])/2,camy=topL[1]+6;
g.fillStyle='#1C1C1C';g.fillRect(camx-11,camy,22,16);g.fillStyle='#F5F5F5';g.fillRect(camx-11,camy,22,7);
g.fillStyle=m.flash>0?G:A;g.fillRect(camx-3,camy+10,6,4);
var inView=0;
m.ap.slice().sort(function(a,b){return a.x-b.x}).forEach(function(a){
if(a.x<0.15||a.x>10.7)return;
var pt=apple(a.x,a.y,a.col);
if(a.x>4.15&&a.x<6.15){inView++;g.strokeStyle=a.counted?G:A;g.lineWidth=1.8;brk(pt[0]-14,pt[1]-16,28,30,7)}});
monitorShell();
g.fillStyle='rgba(17,17,17,.12)';g.fillRect(46,320,104,54);
[[66,348,'#D4D4D4'],[98,336,'#737373'],[128,352,'#A3A3A3']].forEach(function(q){g.fillStyle=q[2];g.beginPath();g.arc(q[0],q[1],9,0,6.3);g.fill()});
g.font='600 12px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';g.fillStyle='#3D4650';g.fillText('LIVE',46,394);
monitorScore(176,334,'COUNTED',pad(m.total,4),'#111111');
monitorScore(176,372,'IN VIEW',pad(inView,2),'#525252');
isoCap('CAM-03  ·  FRUIT COUNT',1)}};

/* 4. farms and security: night vision */
function plant(x,y,k,t,seed){
g.save();g.translate(x,y);g.rotate(Math.sin(t/900+seed)*.06);g.scale(k,k);
g.strokeStyle='#737373';g.lineWidth=3;g.lineCap='round';ln(0,0,0,-48);
g.fillStyle='#A3A3A3';
[[-1,-18,-.5],[1,-26,.5],[-1,-36,-.4],[1,-42,.4]].forEach(function(l){g.save();g.translate(l[0]*10,l[1]);g.rotate(l[2]);el(l[0]*8,0,15,5);g.fill();g.restore()});
g.fillStyle='#D4D4D4';el(0,-52,5,8);g.fill();
g.restore();g.lineCap='butt'}
function deer(x,gy,ph){
g.save();g.translate(x,gy);g.shadowColor=G;g.shadowBlur=14;
g.fillStyle='#D4D4D4';g.strokeStyle='#D4D4D4';g.lineCap='round';
var s1=Math.sin(ph)*12,s2=-s1;g.lineWidth=6;
ln(-28,-50,-28+s1,-2);ln(-16,-50,-16+s2,-2);ln(22,-50,22+s2,-2);ln(32,-50,32+s1,-2);
el(2,-64,46,19);g.fill();
g.lineWidth=12;ln(-36,-70,-60,-102);
g.save();g.translate(-68,-106);g.rotate(-.3);el(0,0,16,8);g.fill();g.restore();
g.lineWidth=3;ln(-62,-112,-56,-124);ln(-70,-112,-72,-126);
g.lineWidth=2.5;ln(-64,-114,-58,-138);ln(-58,-138,-50,-146);ln(-60,-128,-68,-142);ln(-66,-114,-76,-136);ln(-76,-136,-84,-142);
g.lineWidth=5;ln(46,-70,52,-78);
g.shadowBlur=0;g.fillStyle='#fff';el(-72,-108,1.8,1.8);g.fill();
g.restore();g.lineCap='butt'}
var STARS=[[60,70],[130,112],[210,62],[300,96],[430,74],[500,122],[240,140],[590,60],[90,150]];
var farm={alerts:0,cyc:-1,step:function(){},
draw:function(t){var m=this,tt=(t/1000)%16,cyc=Math.floor(t/16000),ax=700-tt*85,i;pal();
back('#0A0A0A','180,180,180');
STARS.forEach(function(s,j){g.fillStyle='rgba(229,229,229,'+(.35+.3*Math.sin(t/600+j*2))+')';g.fillRect(s[0],s[1],2,2)});
g.fillStyle='rgba(212,212,212,.85)';g.shadowColor=G;g.shadowBlur=18;g.beginPath();g.arc(566,134,14,0,6.3);g.fill();g.shadowBlur=0;
g.fillStyle='#171717';g.beginPath();g.moveTo(0,300);g.quadraticCurveTo(160,250,320,290);g.quadraticCurveTo(480,330,640,270);g.lineTo(640,380);g.lineTo(0,380);g.fill();
g.fillStyle='#1A1A1A';g.fillRect(0,372,W,108);g.fillStyle='#404040';g.fillRect(0,372,W,2);
for(i=0;i<14;i++)plant(10+i*46,404,.55,t,i);
var sx=((t/1000)*95)%(W+100)-30,marked=0;
for(i=0;i<9;i++){var px=40+70*i;plant(px,436,.8,t,i+3);if(px<sx){marked++;g.strokeStyle=G;g.lineWidth=1.4;brk(px-17,436-66,34,70,7)}}
g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=1.5;ln(sx,300,sx,H-12);
var vis=ax>-120,det=ax<590&&ax>30,glow=det?1:0;
if(det&&cyc!==m.cyc){m.cyc=cyc;m.alerts++}
beam(320,LENS,430,240,det?R:G,glow*.45);
rail();g.fillStyle='#16213A';g.fillRect(26,11,8,H-11);cam(320,12,1.3,det?R:G,glow,t);
if(vis){deer(ax,452,t/110);
if(det){g.strokeStyle=R;g.lineWidth=2.4;g.lineCap='square';brk(ax-94,452-156,150,162,14);g.lineCap='butt';tagUp(ax-94,452-156,'ANIMAL '+(88+Math.floor(ax)%6)+'%',R,'#fff')}}
if(det)alertTag(t,'! ALERT TO PHONE');
chips([['CROP COUNT',pad(marked,2)+'/09',G],['ALERTS',pad(m.alerts,4),R]]);
hud(t,'REC  CAM-04','NIGHT VISION · IR')}};

var gate={vs:[],sp:0,inn:0,out:0,flash:0,open:0,id:20,plate:'',
step:function(dt){var m=this;m.sp+=dt;if(m.sp>2.4){m.sp=0;var dir=m.vs.length%2;m.vs.push({x:dir?11.4:-0.6,dir:dir,truck:m.id%3===0,id:++m.id,done:false,col:['#E5E5E5','#A3A3A3','#737373','#D4D4D4'][m.id%4]})}
m.flash=Math.max(0,m.flash-dt*1.6);m.open=Math.max(0,m.open-dt*0.7);
m.vs.forEach(function(v){v.x+=dt*(v.dir?-1.35:1.35);var near=v.dir?v.x<6.4&&v.x>4.2:v.x>4.0&&v.x<6.2;if(near)m.open=1;if(!v.done&&(v.dir?v.x<5.2:v.x>5.2)){v.done=true;if(v.dir)m.out++;else m.inn++;m.flash=1;m.plate=['GJ 05 AB 2140','MH 12 XY 9081','RJ 14 MK 3320','DL 08 RT 4412'][v.id%4]}});
m.vs=m.vs.filter(function(v){return v.x>-1.2&&v.x<12})},
draw:function(t){var m=this;pal();
function iso(x,y,z){return [250+(x-y)*27,86+(x+y)*15.5-(z||0)*24]}
function quad(pts,fill){g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(var i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.closePath();g.fillStyle=fill;g.fill()}
function car(wx,wy,truck,col,dir){
var p=iso(wx,wy,0),w=truck?28:20,h=truck?16:12;
g.fillStyle=isoShadow();g.beginPath();g.ellipse(p[0],p[1]+6,w*0.7,4,0,0,6.3);g.fill();
g.fillStyle=col;g.fillRect(p[0]-w/2,p[1]-h,w,h);
g.fillStyle='#1C2830';g.fillRect(p[0]+(dir?-w/2+3:2),p[1]-h+3,8,6);
g.fillStyle='#2A3138';g.beginPath();g.arc(p[0]-w*0.28,p[1]+1,3.2,0,6.3);g.arc(p[0]+w*0.28,p[1]+1,3.2,0,6.3);g.fill();
return p}
isoFloor();
for(var i=-2;i<16;i++){var a=iso(i,-4),b=iso(i,8);ln(a[0],a[1],b[0],b[1]);var c=iso(-2,i-2),d=iso(14,i-2);ln(c[0],c[1],d[0],d[1])}
var r0=iso(0.1,-1.35),r1=iso(10.9,-1.35),r2=iso(10.9,1.35),r3=iso(0.1,1.35);
quad([r0,r1,[r1[0],r1[1]+14],[r0[0],r0[1]+14]],'#6C7178');
quad([r1,r2,[r2[0],r2[1]+14],[r1[0],r1[1]+14]],'#5C6168');
quad([r0,r1,r2,r3],'#8B9097');
g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=2;g.setLineDash([10,8]);
var m0=iso(0.3,0),m1=iso(10.7,0);ln(m0[0],m0[1],m1[0],m1[1]);g.setLineDash([]);
var post=iso(5.3,-1.55),arm=iso(5.3,1.15);
g.fillStyle='#C5C9CE';g.fillRect(post[0]-6,post[1]-78,12,78);
g.fillStyle='#1C1C1C';g.fillRect(post[0]-10,post[1]-92,20,16);g.fillStyle='#F5F5F5';g.fillRect(post[0]-10,post[1]-92,20,7);
g.fillStyle=m.flash>0?G:A;g.fillRect(post[0]-3,post[1]-82,6,4);
g.save();g.translate(post[0],post[1]-58);g.rotate(-m.open*1.15);
g.fillStyle='#F5F5F5';g.fillRect(0,-4,arm[0]-post[0],8);
g.fillStyle='#1C1C1C';for(var k=8;k<arm[0]-post[0]-6;k+=16)g.fillRect(k,-4,7,8);
g.restore();
g.fillStyle='#AEB3B8';g.fillRect(arm[0]-5,arm[1]-36,10,36);
var focus=null;
m.vs.slice().sort(function(a,b){return a.x-b.x}).forEach(function(v){
if(v.x<0||v.x>11)return;
var pt=car(v.x,v.dir?0.45:-0.4,v.truck,v.col,v.dir);
if(v.x>3.6&&v.x<6.8){focus=v;g.strokeStyle=v.done?G:A;g.lineWidth=2;brk(pt[0]-26,pt[1]-28,52,40,8);tagUp(pt[0]-26,pt[1]-28,v.done?(v.dir?'OUT':'IN'):'READING',v.done?G:A,v.done?tagFg():'#FFFFFF')}});
g.fillStyle='#2A2E33';g.fillRect(468,392,36,28);g.fillRect(448,416,76,10);
g.fillStyle='#111111';g.fillRect(392,292,228,104);
g.fillStyle='#1A1A1A';g.fillRect(398,298,216,92);
g.fillStyle='#F5F5F5';g.fillRect(406,306,128,76);
if(focus){g.fillStyle=focus.col;g.fillRect(430,328,78,28);g.fillStyle='#F5F5F5';g.fillRect(438,348,62,12);
g.font=MONO;g.fillStyle='#1C2830';g.fillText(m.plate||'----',414,372);
g.strokeStyle='#111111';g.lineWidth=2.2;
g.beginPath();g.moveTo(500,314);g.lineTo(522,314);g.lineTo(522,336);g.moveTo(522,352);g.lineTo(522,374);g.lineTo(500,374);g.stroke()}
else{g.font=MONO;g.fillStyle='#5B6570';g.fillText('GATE CLEAR',424,348)}
isoBar();
chips([['IN',pad(m.inn,4),'#F4F4F4'],['OUT',pad(m.out,4),'#A3A3A3']]);
isoCap('CAM-03  ·  GATE')}};

function freshCount(){return {ap:[],sp:0,n:0,total:0,flash:0,step:count.step,draw:count.draw}}
var S={inspect:inspect,safety:safety,count:count};
cvs.forEach(function(c){var sc=c.closest('.feed')&&c.dataset.k==='count'?freshCount():S[c.dataset.k];if(!sc)return;c.sc=sc;c.g=c.getContext('2d');c.g.scale(2,2);
g=c.g;pal();for(var i=0;i<200;i++)sc.step(.03);sc.draw(0);c.vis=false;
new IntersectionObserver(function(es){c.vis=es[0].isIntersecting;if(c.vis){g=c.g;setFs(c);c.sc.draw(performance.now())}},{threshold:0}).observe(c)});
if(!rm){var last=0;requestAnimationFrame(function f(ts){var dt=Math.min(.05,(ts-last)/1000||0);last=ts;
cvs.forEach(function(c){var panel=c.closest('.panel');if(c.sc&&c.vis&&(!panel||panel.classList.contains('show'))){g=c.g;setFs(c);pal();c.sc.step(dt);c.sc.draw(ts)}});
requestAnimationFrame(f)})}
new MutationObserver(function(){pal();cvs.forEach(function(c){if(c.sc&&c.vis){g=c.g;setFs(c);c.sc.draw(performance.now())}})}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
})();
