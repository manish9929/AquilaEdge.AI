/* tab scenes: blueprint-style monitors, one canvas per use case */
(function(){
var cvs=document.querySelectorAll('.scene canvas');
if(!cvs.length)return;
var W=640,H=480,G='#34D399',R='#FB7185',A='#FBBF24',T='#DDE7E1',g,FS=1,MONO,BIG,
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
function alertTag(t,text){g.font=MONO;var w=g.measureText(text).width+18,h=Math.round(22*FS),y=40+Math.round(12*FS);g.fillStyle='rgba(232,85,107,'+(.65+.35*Math.sin(t/110))+')';rr(W-22-w,y,w,h,0);g.fill();g.fillStyle='#fff';g.fillText(text,W-22-w+9,y+h*.68)}
function back(col,gc){
g.lineCap='butt';g.lineJoin='miter';g.setLineDash([]);g.globalAlpha=1;g.shadowBlur=0;
g.fillStyle=col;g.fillRect(0,0,W,H);
g.lineWidth=1;g.strokeStyle='rgba('+gc+',.07)';g.beginPath();var x,y;
for(x=0;x<=W;x+=20){g.moveTo(x+.5,0);g.lineTo(x+.5,H)}for(y=0;y<=H;y+=20){g.moveTo(0,y+.5);g.lineTo(W,y+.5)}g.stroke();
g.strokeStyle='rgba('+gc+',.16)';g.beginPath();
for(x=0;x<=W;x+=100){g.moveTo(x+.5,0);g.lineTo(x+.5,H)}for(y=0;y<=H;y+=100){g.moveTo(0,y+.5);g.lineTo(W,y+.5)}g.stroke()}
function hud(t,name,sub){
g.strokeStyle='rgba(221,231,225,.4)';g.lineWidth=1.5;brk(8,8,W-16,H-16,16);
g.fillStyle=Math.sin(t/350)>0?R:'#5A2A33';el(24,26,3.6,3.6);g.fill();
g.font=MONO;g.textAlign='left';g.fillStyle='rgba(221,231,225,.85)';g.fillText(name,34,30);g.fillStyle='rgba(221,231,225,.5)';g.fillText(sub,22,30+Math.round(15*FS));
var s=Math.floor(t/1000);g.textAlign='right';g.fillText(p2(Math.floor(s/3600))+':'+p2(Math.floor(s/60)%60)+':'+p2(s%60),W-22,30);g.textAlign='left'}
function rail(){g.fillStyle='#131C30';g.fillRect(0,0,W,11);g.fillStyle='#33454C';g.fillRect(0,11,W,2)}
function beam(x,y0,y1,hw,mood,glow){
var b=g.createLinearGradient(0,y0,0,y1);b.addColorStop(0,'rgba(34,211,238,'+(.38+glow*.3)+')');b.addColorStop(1,'rgba(34,211,238,.03)');
g.fillStyle=b;g.beginPath();g.moveTo(x-10,y0);g.lineTo(x+10,y0);g.lineTo(x+hw,y1);g.lineTo(x-hw,y1);g.closePath();g.fill();
if(glow>0){g.globalAlpha=glow*.4;g.fillStyle=mood;g.fill();g.globalAlpha=1}
g.strokeStyle='rgba(34,211,238,.55)';g.lineWidth=1;g.setLineDash([4,4]);ln(x-10,y0,x-hw,y1);ln(x+10,y0,x+hw,y1);g.setLineDash([])}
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
g.fillStyle=Math.sin(t/300)>0?G:'#0E7490';el(15,26,2.4,2.4);g.fill();
g.fillStyle='#5A6B72';el(-17,24,1.3,1.3);g.fill();el(17,58,1.3,1.3);g.fill();
g.fillStyle='#33454C';g.fillRect(-26,35,52,6);
g.fillStyle='#8A979C';rr(-16,63,32,5,1.5);g.fill();
g.fillStyle='#161F24';rr(-14,68,28,10,2);g.fill();g.fillStyle='#B4713A';g.fillRect(-14,70,28,2);
g.fillStyle='#232F35';rr(-16,78,32,14,3);g.fill();g.strokeStyle='#3A4C54';g.lineWidth=1;g.beginPath();for(i=-14;i<=14;i+=3){g.moveTo(i+.5,80);g.lineTo(i+.5,90)}g.stroke();
g.fillStyle='#161F24';rr(-13,92,26,9,2);g.fill();
g.fillStyle='#8A979C';el(0,102,14,4.6);g.fill();
g.fillStyle='#0B1D23';el(0,102,11.5,3.6);g.fill();
if(glow>0){g.globalAlpha=Math.min(1,glow*.9);g.fillStyle=mood;el(0,102,11.5,3.6);g.fill();g.globalAlpha=1}
g.strokeStyle=mood;g.globalAlpha=.7;g.lineWidth=1;el(0,102,7.5,2.2);g.stroke();g.globalAlpha=1;
g.fillStyle='rgba(255,255,255,.6)';el(-4,101,3.5,.9);g.fill();
g.restore()}
var LENS=12+93*1.3;

/* 1. quality inspection */
function plate(cx,cy,k,col,bad,rot){
g.save();g.translate(cx,cy);g.rotate(rot||0);g.scale(k,k);
var pg=g.createLinearGradient(0,-25,0,25);pg.addColorStop(0,col);pg.addColorStop(1,'#6F838B');
g.fillStyle=pg;rr(-25,-25,50,50,7);g.fill();
g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=1.5;rr(-23.5,-23.5,47,47,6);g.stroke();
g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=1;g.beginPath();g.arc(0,0,16,0,6.3);g.stroke();
g.fillStyle='#0A1222';g.beginPath();g.arc(0,0,11,0,6.3);g.fill();g.strokeStyle=T;g.lineWidth=1.5;g.beginPath();g.arc(0,0,11,0,6.3);g.stroke();
[[-17,-17],[17,-17],[-17,17],[17,17]].forEach(function(q){g.fillStyle='#2B3A41';g.beginPath();g.arc(q[0],q[1],2.4,0,6.3);g.fill();g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=1;g.beginPath();g.arc(q[0],q[1],2.4,0,6.3);g.stroke()});
if(bad){g.strokeStyle='#5A1624';g.lineWidth=2.4;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(9,-24);g.lineTo(14,-9);g.lineTo(8,2);g.lineTo(17,16);g.stroke()}
g.restore()}
var inspect={parts:[],sp:1,ok:0,bad:0,off:0,pid:409,flash:0,mood:G,
step:function(dt){var m=this;m.sp+=dt;if(m.sp>1.6){m.sp=0;m.parts.push({x:-70,id:++m.pid,bad:Math.random()<.3,done:false,t:0,ft:0,c:['#A9BBC2','#BCC9CE','#97ABB3'][Math.random()*3|0]})}
m.off=(m.off+dt*100)%22;m.flash=Math.max(0,m.flash-dt*1.8);
m.parts.forEach(function(p){p.x+=dt*100;if(p.x>240)p.t+=dt;if(!p.done&&p.x>290){p.done=true;m.flash=1;m.mood=p.bad?R:G;if(p.bad)m.bad++;else m.ok++}if(p.bad&&p.done&&p.x>430)p.ft+=dt});
m.parts=m.parts.filter(function(p){return p.x<720&&p.ft<.9})},
draw:function(t){var m=this,belt=332,q;
back('#0A1222','141,181,128');
g.fillStyle='rgba(34,211,238,.05)';g.fillRect(220,0,200,belt);g.strokeStyle='rgba(34,211,238,.4)';g.lineWidth=1;g.setLineDash([5,5]);ln(220.5,0,220.5,belt);ln(420.5,0,420.5,belt);g.setLineDash([]);
g.fillStyle='#16213A';g.fillRect(0,belt,W,30);g.fillStyle='#4B636C';g.fillRect(0,belt,W,2);g.fillStyle='rgba(255,255,255,.1)';for(q=-22;q<W;q+=22)g.fillRect(q+m.off,belt+12,10,3);
g.fillStyle='#111A2E';g.fillRect(0,belt+30,W,H-belt-30);g.strokeStyle='#2A3B42';g.lineWidth=2;[60,230,410,580].forEach(function(lx){ln(lx,belt+30,lx,H)});
g.strokeStyle='rgba(221,231,225,.55)';g.lineWidth=1;ln(220,414.5,420,414.5);ln(220.5,408,220.5,421);ln(420.5,408,420.5,421);
g.font=MONO;g.textAlign='center';var dl='FOV 240 mm',dw=g.measureText(dl).width+12;g.fillStyle='#111A2E';g.fillRect(320-dw/2,407,dw,14);g.fillStyle='rgba(221,231,225,.8)';g.fillText(dl,320,418);g.textAlign='left';
beam(320,LENS,belt,100,m.mood,m.flash);
if(m.parts.some(function(p){return!p.done&&p.x>160&&p.x<290})){var sy=LENS+((t/7)%(belt-LENS)),hw=10+90*(sy-LENS)/(belt-LENS);g.strokeStyle='rgba(221,231,225,.75)';g.lineWidth=1.5;ln(320-hw,sy,320+hw,sy)}
rail();cam(320,12,1.3,m.mood,m.flash,t);
m.parts.forEach(function(p){var u=p.ft,yo=p.bad&&u>0?-260*u+470*u*u:0,xo=u>0?u*120:0,cx=p.x+xo+30,cy=belt-30+yo;
if(!u){g.fillStyle='rgba(0,0,0,.35)';el(p.x+30,belt+5,28,6);g.fill()}
plate(cx,cy,1.2,p.c,p.bad,u*9);
if(p.bad&&u>0&&u<.25){g.strokeStyle='rgba(221,231,225,.6)';g.lineWidth=1.2;g.setLineDash([3,3]);[-10,0,10].forEach(function(d){ln(p.x+30+d,belt,p.x+30+d,cy+32)});g.setLineDash([])}
if(p.x>150&&p.x<500&&!u){var pop=1+Math.max(0,.1*Math.sin(Math.min(p.t*7,3.14))),s=76*pop,bx=p.x+30-s/2,by=cy-s/2,col=!p.done?A:(p.bad?R:G),cf=p.bad?90+(p.id*7)%9:96+(p.id*3)%4;
g.strokeStyle=col;g.lineWidth=2.4;g.lineCap='square';brk(bx,by,s,s,14);g.lineCap='butt';g.lineWidth=1;ln(p.x+24,cy+.5,p.x+36,cy+.5);ln(p.x+30.5,cy-6,p.x+30.5,cy+6);
tagUp(bx,by,!p.done?'#'+p.id+' ANALYSING':(p.bad?'#'+p.id+' DEFECT '+cf+'%':'#'+p.id+' OK '+cf+'%'),col,p.done&&p.bad?'#fff':'#0B1A10')}});
g.fillStyle='#16213A';g.strokeStyle='#4B636C';g.lineWidth=1.5;g.beginPath();g.moveTo(540,belt-36);g.lineTo(632,belt-36);g.lineTo(612,belt+34);g.lineTo(560,belt+34);g.closePath();g.fill();g.stroke();
g.font=MONO;g.fillStyle=R;g.fillText('REJECT',560,belt-14);
chips([['PASSED',pad(m.ok,4),G],['REJECTED',pad(m.bad,4),R]]);
hud(t,'REC  CAM-01','1920×1080 · 30 FPS')}};

/* 2. worker safety */
function person(x,base,s,helmet,ph){
g.save();g.translate(x,base);g.scale(s,s);
var sw=Math.sin(ph)*15,sw2=-sw;
g.fillStyle='rgba(0,0,0,.35)';el(0,2,22,5);g.fill();
g.lineCap='round';
g.strokeStyle='#B9791F';g.lineWidth=8;ln(2,-98,2+sw2*.8,-62);
g.strokeStyle='#27343E';g.lineWidth=10;ln(-3,-52,-3+sw,-4);ln(3,-52,3+sw2,-4);
g.strokeStyle='#10181C';g.lineWidth=7;ln(-3+sw,-3,3+sw,-3);ln(3+sw2,-3,9+sw2,-3);
g.fillStyle='#E8A33D';rr(-15,-102,30,52,9);g.fill();
g.fillStyle='rgba(255,255,255,.88)';g.fillRect(-15,-84,30,5);g.fillRect(-15,-68,30,5);
g.strokeStyle='#E8A33D';g.lineWidth=8;ln(-2,-98,-2+sw*.8,-62);
g.fillStyle='#F1C9A5';g.beginPath();g.arc(0,-116,13,0,6.3);g.fill();
if(helmet){g.fillStyle='#F5C242';g.beginPath();g.arc(0,-118,15,Math.PI,0);g.fill();g.fillRect(-17,-119,34,5)}
else{g.fillStyle='#2B2118';g.beginPath();g.arc(0,-119,13.5,Math.PI*1.05,Math.PI*1.95);g.fill()}
g.fillStyle='#2E2118';el(5,-114,1.8,1.8);g.fill();
g.restore()}
var safety={ps:[],sp:1.6,seq:0,seen:0,viol:0,alert:0,id:100,
list:[{b:0,h:1},{b:0,h:0},{b:1,h:1},{b:0,h:1},{b:1,h:0}],
step:function(dt){var m=this;m.sp+=dt;if(m.sp>2.3){m.sp=0;var d=m.list[m.seq++%m.list.length];m.ps.push({x:-40,b:d.b,h:d.h,id:++m.id,ph:Math.random()*6,seen:false,fh:0,fz:0,z:false})}
m.alert=Math.max(0,m.alert-dt);
m.ps.forEach(function(p){p.x+=dt*(p.b?52:64);p.ph+=dt*(p.b?5:6);if(!p.seen&&p.x>320){p.seen=true;m.seen++}
p.z=!!p.b&&p.x>380&&p.x<520;
if(p.x>70&&p.x<600){if(!p.h&&!p.fh){p.fh=1;m.viol++;m.alert=1.6}if(p.z&&!p.fz){p.fz=1;m.viol++;m.alert=1.6}}});
m.ps=m.ps.filter(function(p){return p.x<700})},
draw:function(t){var m=this,gl=Math.min(1,m.alert);
back('#0A1222','141,181,128');
g.strokeStyle='rgba(34,211,238,.28)';g.lineWidth=1.2;g.strokeRect(40,232,120,128);g.strokeRect(56,250,88,46);g.beginPath();g.arc(100,326,14,0,6.3);g.stroke();g.strokeRect(470,214,130,146);for(var k=0;k<5;k++)ln(480,230+k*24,590,230+k*24);
g.fillStyle='#111A2E';g.fillRect(0,360,W,120);g.fillStyle='#33454C';g.fillRect(0,360,W,2);
g.save();g.beginPath();g.moveTo(372,374);g.lineTo(528,374);g.lineTo(540,418);g.lineTo(360,418);g.closePath();g.clip();
g.fillStyle='rgba(251,191,36,.07)';g.fillRect(350,370,200,60);g.strokeStyle='rgba(251,191,36,.32)';g.lineWidth=2;for(var h=-60;h<220;h+=14)ln(360+h,420,400+h,372);g.restore();
g.strokeStyle=A;g.lineWidth=1.2;g.setLineDash([6,4]);g.beginPath();g.moveTo(372,374);g.lineTo(528,374);g.lineTo(540,418);g.lineTo(360,418);g.closePath();g.stroke();g.setLineDash([]);
g.font=MONO;g.fillStyle=A;g.fillText('RESTRICTED ZONE',384,432);
beam(320,LENS,430,250,gl>0?R:G,gl);
rail();cam(320,12,1.3,gl>0?R:G,gl,t);
var order=m.ps.slice().sort(function(a,b){return b.b-a.b});
order.forEach(function(p){var s=p.b?.85:1.05,base=p.b?398:444;person(p.x,base,s,p.h,p.ph)});
order.forEach(function(p){if(p.x<40||p.x>600)return;var s=p.b?.85:1.05,base=p.b?398:444,top=base-138*s,bad=!p.h||p.z,col=bad?R:G;
g.strokeStyle=col;g.lineWidth=2.2;g.lineCap='square';brk(p.x-31*s,top-6,62*s,base-top+12,12);g.lineCap='butt';
tagUp(p.x-31*s,top-6,!p.h?'NO HELMET':(p.z?'ZONE BREACH':'PPE OK'),col,bad?'#fff':'#0B1A10')});
if(m.alert>0)alertTag(t,'! ALERT SENT');
chips([['WORKERS',pad(m.seen,4),G],['VIOLATIONS',pad(m.viol,4),R]]);
hud(t,'REC  CAM-02','PPE + ZONE MONITOR')}};

/* 3. counting, vehicles and gates */
function wheel(cx,cy,r){g.fillStyle='#0B1114';g.beginPath();g.arc(cx,cy,r,0,6.3);g.fill();g.fillStyle='#8A979C';g.beginPath();g.arc(cx,cy,r*.4,0,6.3);g.fill()}
function veh(x,base,k,truck,dir,col){
g.save();g.translate(x,base);g.scale(dir*k,k);
g.fillStyle='rgba(0,0,0,.35)';el(0,2,truck?84:56,5);g.fill();
if(truck){g.fillStyle='#27343E';g.fillRect(-76,-26,152,10);
g.fillStyle=col;rr(-76,-88,104,64,4);g.fill();g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1.2;rr(-76,-88,104,64,4);g.stroke();
g.strokeStyle='rgba(0,0,0,.18)';[-50,-24,2].forEach(function(lx){ln(lx,-86,lx,-26)});
g.fillStyle='#5F7F8C';rr(32,-64,44,40,6);g.fill();g.fillStyle='#0A1222';rr(54,-58,17,17,3);g.fill();
wheel(-52,-13,13);wheel(8,-13,13);wheel(54,-13,13);
g.fillStyle='#F3EFD6';rr(-74,-36,20,8,1.5);g.fill()}
else{g.fillStyle=col;rr(-46,-34,92,22,6);g.fill();rr(-26,-56,50,26,9);g.fill();
g.fillStyle='rgba(15,26,32,.85)';rr(-20,-52,38,17,5);g.fill();
wheel(-28,-11,11);wheel(28,-11,11);
g.fillStyle='#F3EFD6';rr(-44,-26,16,7,1.5);g.fill()}
g.restore()}
var count={vs:[],sp:1.5,n:0,inn:0,out:0,flash:0,id:40,
step:function(dt){var m=this;m.sp+=dt;if(m.sp>1.7){m.sp=0;var lane=m.n++%2,tr=Math.random()<.5;m.vs.push({l:lane,x:lane?830:-180,truck:tr,id:++m.id,col:tr?'#9FB4BC':['#FBBF24','#34D399','#7FA3B8','#C9D3D6'][Math.random()*4|0],counted:false})}
m.flash=Math.max(0,m.flash-dt*2);
m.vs.forEach(function(v){v.x+=dt*(v.l?-78:96);if(!v.counted&&(v.l?v.x<320:v.x>320)){v.counted=true;if(v.l)m.out++;else m.inn++;m.flash=1}});
m.vs=m.vs.filter(function(v){return v.x>-200&&v.x<850})},
draw:function(t){var m=this;
back('#0A1222','141,181,128');
g.strokeStyle='rgba(34,211,238,.28)';g.lineWidth=1.2;g.strokeRect(36,226,568,110);[70,250,430].forEach(function(dx){g.strokeRect(dx,262,140,74);for(var r=0;r<4;r++)ln(dx,274+r*16,dx+140,274+r*16)});
g.fillStyle='#111A2E';g.fillRect(0,338,W,142);g.fillStyle='#33454C';g.fillRect(0,338,W,2);
g.strokeStyle='rgba(221,231,225,.3)';g.lineWidth=2;g.setLineDash([16,12]);ln(0,412,W,412);g.setLineDash([]);
beam(320,LENS,412,150,G,m.flash);
rail();cam(320,12,1.3,m.flash>0?G:'#0E7490',m.flash,t);
g.lineWidth=1.5;g.setLineDash([6,5]);g.strokeStyle=m.flash>0?'rgba(34,211,238,'+(.5+m.flash*.5)+')':'rgba(251,191,36,.65)';ln(320.5,338,320.5,H-12);g.setLineDash([]);
g.font=MONO;g.fillStyle=A;g.fillText('COUNT LINE',328,468);
var order=m.vs.slice().sort(function(a,b){return b.l-a.l});
order.forEach(function(v){veh(v.x,v.l?382:450,v.l?.8:1,v.truck,v.l?-1:1,v.col)});
order.forEach(function(v){if(v.x<110||v.x>530)return;var k=v.l?.8:1,base=v.l?382:450,w=(v.truck?160:104)*k,h=(v.truck?96:62)*k,bx=v.x-w/2,by=base-h;
var done=v.counted,col=done?G:A,pl=['MH','KA','GJ','DL','TN'][v.id%5]+' '+p2(1+(v.id*7)%29)+' '+['AB','XY','MK','RT'][v.id%4]+' '+(1000+(v.id*977)%9000);
g.strokeStyle=col;g.lineWidth=2.2;g.lineCap='square';brk(bx,by,w,h+6,12);g.lineCap='butt';
tagUp(bx,by,done?pl:(v.truck?'TRUCK':'CAR')+' #'+v.id,col,'#0B1A10')});
chips([['IN',pad(m.inn,4),G],['OUT',pad(m.out,4),A]]);
hud(t,'REC  CAM-03','COUNT + PLATE READ')}};

/* 4. farms and security: night vision */
function plant(x,y,k,t,seed){
g.save();g.translate(x,y);g.rotate(Math.sin(t/900+seed)*.06);g.scale(k,k);
g.strokeStyle='#5F9A55';g.lineWidth=3;g.lineCap='round';ln(0,0,0,-48);
g.fillStyle='#8DC27D';
[[-1,-18,-.5],[1,-26,.5],[-1,-36,-.4],[1,-42,.4]].forEach(function(l){g.save();g.translate(l[0]*10,l[1]);g.rotate(l[2]);el(l[0]*8,0,15,5);g.fill();g.restore()});
g.fillStyle='#C7E6B9';el(0,-52,5,8);g.fill();
g.restore();g.lineCap='butt'}
function deer(x,gy,ph){
g.save();g.translate(x,gy);g.shadowColor=G;g.shadowBlur=14;
g.fillStyle='#CFE8C6';g.strokeStyle='#CFE8C6';g.lineCap='round';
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
draw:function(t){var m=this,tt=(t/1000)%16,cyc=Math.floor(t/16000),ax=700-tt*85,i;
back('#07140E','141,181,128');
STARS.forEach(function(s,j){g.fillStyle='rgba(221,231,225,'+(.35+.3*Math.sin(t/600+j*2))+')';g.fillRect(s[0],s[1],2,2)});
g.fillStyle='rgba(207,232,198,.85)';g.shadowColor=G;g.shadowBlur=18;g.beginPath();g.arc(566,134,14,0,6.3);g.fill();g.shadowBlur=0;
g.fillStyle='#0C1F16';g.beginPath();g.moveTo(0,300);g.quadraticCurveTo(160,250,320,290);g.quadraticCurveTo(480,330,640,270);g.lineTo(640,380);g.lineTo(0,380);g.fill();
g.fillStyle='#0F2A1D';g.fillRect(0,372,W,108);g.fillStyle='#1E4A32';g.fillRect(0,372,W,2);
for(i=0;i<14;i++)plant(10+i*46,404,.55,t,i);
var sx=((t/1000)*95)%(W+100)-30,marked=0;
for(i=0;i<9;i++){var px=40+70*i;plant(px,436,.8,t,i+3);if(px<sx){marked++;g.strokeStyle=G;g.lineWidth=1.4;brk(px-17,436-66,34,70,7)}}
g.strokeStyle='rgba(34,211,238,.6)';g.lineWidth=1.5;ln(sx,300,sx,H-12);
var vis=ax>-120,det=ax<590&&ax>30,glow=det?1:0;
if(det&&cyc!==m.cyc){m.cyc=cyc;m.alerts++}
beam(320,LENS,430,240,det?R:G,glow*.45);
rail();g.fillStyle='#16213A';g.fillRect(26,11,8,H-11);cam(320,12,1.3,det?R:G,glow,t);
if(vis){deer(ax,452,t/110);
if(det){g.strokeStyle=R;g.lineWidth=2.4;g.lineCap='square';brk(ax-94,452-156,150,162,14);g.lineCap='butt';tagUp(ax-94,452-156,'ANIMAL '+(88+Math.floor(ax)%6)+'%',R,'#fff')}}
if(det)alertTag(t,'! ALERT TO PHONE');
chips([['CROP COUNT',pad(marked,2)+'/09',G],['ALERTS',pad(m.alerts,4),R]]);
hud(t,'REC  CAM-04','NIGHT VISION · IR')}};

var S={inspect:inspect,safety:safety,count:count,farm:farm};
cvs.forEach(function(c){var sc=S[c.dataset.k];if(!sc)return;c.sc=sc;c.g=c.getContext('2d');c.g.scale(2,2);
g=c.g;for(var i=0;i<200;i++)sc.step(.03);sc.draw(sc===farm?5200:0);c.vis=false;
new IntersectionObserver(function(es){c.vis=es[0].isIntersecting;if(rm&&c.vis){g=c.g;setFs(c);c.sc.draw(c.sc===farm?5200:0)}},{threshold:.1}).observe(c)});
if(!rm){var last=0;requestAnimationFrame(function f(ts){var dt=Math.min(.05,(ts-last)/1000||0);last=ts;
cvs.forEach(function(c){if(c.sc&&c.vis&&c.closest('.panel').classList.contains('show')){g=c.g;setFs(c);c.sc.step(dt);c.sc.draw(ts)}});
requestAnimationFrame(f)})}
})();
