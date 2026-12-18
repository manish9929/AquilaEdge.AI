/* hero canvas: simulated inspection camera over a conveyor */
(function(){
var c=document.getElementById('feed');if(!c)return;
var g=c.getContext('2d'),W=560,H=320;g.scale(2,2);
var parts=[],fx=[],sp=0,ins=0,rej=0,last=0,off=0,belt=H*.7,cols=['#A9BBC2','#BCC9CE','#97ABB3'],camX=W*.5,flash=0,camMood='#0E7490',pid=409;
var e1=document.getElementById('s1'),e2=document.getElementById('s2'),e3=document.getElementById('s3');
function step(dt){
sp+=dt;if(sp>1.25){sp=0;parts.push({x:-60,id:++pid,bad:Math.random()<.28,done:false,t:0,ft:0,col:cols[Math.random()*3|0]})}
off=(off+dt*85)%22;
parts.forEach(function(p){p.x+=dt*85;if(p.x>W*.38)p.t+=dt;
if(!p.done&&p.x>W*.5){p.done=true;flash=1;camMood=p.bad?'#FB7185':'#0E7490';ins++;if(p.bad)rej++;else for(var i=0;i<14;i++)fx.push({x:p.x+24,y:belt-60,vx:(Math.random()-.5)*160,vy:-60-Math.random()*130,l:1,c:'#34D399'})}
if(p.bad&&p.done&&p.x>W*.68)p.ft+=dt});
fx.forEach(function(f){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=420*dt;f.l-=dt*1.3});
fx=fx.filter(function(f){return f.l>0});
parts=parts.filter(function(p){return p.x<W+60&&p.ft<.9});
if(e1){e1.textContent=ins;e2.textContent=ins-rej;e3.textContent=rej}}
function rr(x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
var MONO="600 10px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";
function brk(x,y,w,h,l){g.beginPath();g.moveTo(x,y+l);g.lineTo(x,y);g.lineTo(x+l,y);g.moveTo(x+w-l,y);g.lineTo(x+w,y);g.lineTo(x+w,y+l);g.moveTo(x+w,y+h-l);g.lineTo(x+w,y+h);g.lineTo(x+w-l,y+h);g.moveTo(x+l,y+h);g.lineTo(x,y+h);g.lineTo(x,y+h-l);g.stroke()}
function tagm(x,y,txt,bg,fg){g.font=MONO;var w=g.measureText(txt).width+14;g.fillStyle=bg;rr(x,y,w,17,0);g.fill();g.fillStyle=fg;g.fillText(txt,x+7,y+12)}
function p2(n){return(n<10?'0':'')+n}
function el(x,y,rx,ry){g.beginPath();g.ellipse(x,y,rx,ry,0,0,6.3)}
function draw(t){
var cx=camX,zl=W*.38,zr=W*.62,fov=W*.12,lensY=139,x,y,i,m;
g.clearRect(0,0,W,H);g.lineCap='butt';g.lineJoin='miter';g.setLineDash([]);
g.fillStyle='#0A1222';g.fillRect(0,0,W,H);
g.lineWidth=1;g.strokeStyle='rgba(34,211,238,.07)';g.beginPath();
for(x=0;x<=W;x+=20){g.moveTo(x+.5,0);g.lineTo(x+.5,H)}for(y=0;y<=H;y+=20){g.moveTo(0,y+.5);g.lineTo(W,y+.5)}g.stroke();
g.strokeStyle='rgba(34,211,238,.16)';g.beginPath();
for(x=0;x<=W;x+=100){g.moveTo(x+.5,0);g.lineTo(x+.5,H)}for(y=0;y<=H;y+=100){g.moveTo(0,y+.5);g.lineTo(W,y+.5)}g.stroke();
g.fillStyle='rgba(34,211,238,.05)';g.fillRect(zl,0,zr-zl,belt);
g.strokeStyle='rgba(34,211,238,.4)';g.setLineDash([5,5]);g.beginPath();g.moveTo(zl+.5,0);g.lineTo(zl+.5,belt);g.moveTo(zr+.5,0);g.lineTo(zr+.5,belt);g.stroke();g.setLineDash([]);
g.fillStyle='#16213A';g.fillRect(0,belt,W,26);g.fillStyle='#4B636C';g.fillRect(0,belt,W,2);
g.fillStyle='rgba(255,255,255,.1)';for(m=-22;m<W;m+=22)g.fillRect(m+off,belt+11,10,3);
g.fillStyle='#111A2E';g.fillRect(0,belt+26,W,H-belt-26);
g.strokeStyle='#2A3B42';g.lineWidth=2;g.beginPath();[50,190,370,510].forEach(function(lx){g.moveTo(lx,belt+26);g.lineTo(lx,H)});g.stroke();
g.strokeStyle='rgba(221,231,225,.55)';g.lineWidth=1;g.beginPath();g.moveTo(zl,H-22.5);g.lineTo(zr,H-22.5);g.moveTo(zl+.5,H-28);g.lineTo(zl+.5,H-17);g.moveTo(zr+.5,H-28);g.lineTo(zr+.5,H-17);g.stroke();
g.font=MONO;g.textAlign='center';var dl='FOV 240 mm',dw=g.measureText(dl).width+12;g.fillStyle='#111A2E';g.fillRect(cx-dw/2,H-29,dw,13);g.fillStyle='rgba(221,231,225,.8)';g.fillText(dl,cx,H-19);g.textAlign='left';
flash=Math.max(0,flash-.03);
var bm=g.createLinearGradient(0,lensY,0,belt);bm.addColorStop(0,'rgba(34,211,238,'+(.42+flash*.3)+')');bm.addColorStop(1,'rgba(34,211,238,.03)');
g.fillStyle=bm;g.beginPath();g.moveTo(cx-9,lensY);g.lineTo(cx+9,lensY);g.lineTo(cx+fov,belt);g.lineTo(cx-fov,belt);g.closePath();g.fill();
if(flash>0){g.globalAlpha=flash*.45;g.fillStyle=camMood;g.fill();g.globalAlpha=1}
g.strokeStyle='rgba(34,211,238,.55)';g.setLineDash([4,4]);g.beginPath();g.moveTo(cx-9,lensY);g.lineTo(cx-fov,belt);g.moveTo(cx+9,lensY);g.lineTo(cx+fov,belt);g.stroke();g.setLineDash([]);
if(parts.some(function(p){return!p.done&&p.x>W*.34&&p.x<W*.5})){var sy=lensY+((t/7)%(belt-lensY)),hw=9+(fov-9)*(sy-lensY)/(belt-lensY);g.strokeStyle='rgba(221,231,225,.75)';g.lineWidth=1.5;g.beginPath();g.moveTo(cx-hw,sy);g.lineTo(cx+hw,sy);g.stroke()}
g.fillStyle='#131C30';g.fillRect(0,0,W,9);g.fillStyle='#33454C';g.fillRect(0,9,W,2);
g.save();g.translate(cx,9);g.scale(1.35,1.35);g.translate(-cx,-9);
g.fillStyle='#33454C';g.fillRect(cx+24,9,7,32);
g.lineCap='round';g.strokeStyle='#070B0D';g.lineWidth=4;g.beginPath();g.moveTo(cx-10,19);g.bezierCurveTo(cx-10,8,cx-30,14,cx-48,10);g.moveTo(cx-2,19);g.bezierCurveTo(cx-2,4,cx-26,8,cx-48,5);g.stroke();
g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=1;g.beginPath();g.moveTo(cx-11,19);g.bezierCurveTo(cx-11,9,cx-30,15,cx-48,11);g.moveTo(cx-3,19);g.bezierCurveTo(cx-3,5,cx-26,9,cx-48,6);g.stroke();g.lineCap='butt';
g.fillStyle='#2B3A41';rr(cx-14,13,18,8,2);g.fill();
var bd=g.createLinearGradient(cx-22,0,cx+22,0);bd.addColorStop(0,'#1A2328');bd.addColorStop(.5,'#2E3C43');bd.addColorStop(1,'#141B1F');
g.fillStyle=bd;rr(cx-22,19,44,44,6);g.fill();g.strokeStyle='#4B636C';g.lineWidth=1.2;rr(cx-22,19,44,44,6);g.stroke();
g.fillStyle='#CDD6D9';rr(cx-14,45,28,12,2);g.fill();g.fillStyle='#131C30';for(i=0;i<8;i++)g.fillRect(cx-11+i*3.2,47,1.4,8);
g.fillStyle=Math.sin(t/300)>0?'#34D399':'#0E7490';el(cx+15,26,2.4,2.4);g.fill();
g.fillStyle='#5A6B72';[[-17,24],[17,58]].forEach(function(q){el(cx+q[0],q[1],1.3,1.3);g.fill()});
g.fillStyle='#33454C';g.fillRect(cx-26,35,52,6);
g.fillStyle='#8A979C';rr(cx-16,63,32,5,1.5);g.fill();
g.fillStyle='#161F24';rr(cx-14,68,28,10,2);g.fill();g.fillStyle='#B4713A';g.fillRect(cx-14,70,28,2);
g.fillStyle='#232F35';rr(cx-16,78,32,14,3);g.fill();g.strokeStyle='#3A4C54';g.lineWidth=1;g.beginPath();for(i=-14;i<=14;i+=3){g.moveTo(cx+i+.5,80);g.lineTo(cx+i+.5,90)}g.stroke();
g.fillStyle='#161F24';rr(cx-13,92,26,9,2);g.fill();
g.fillStyle='#8A979C';el(cx,102,14,4.6);g.fill();
g.fillStyle='#0B1D23';el(cx,102,11.5,3.6);g.fill();
if(flash>0){g.globalAlpha=Math.min(1,flash*.9);g.fillStyle=camMood;el(cx,102,11.5,3.6);g.fill();g.globalAlpha=1}
g.strokeStyle=camMood;g.globalAlpha=.7;g.lineWidth=1;el(cx,102,7.5,2.2);g.stroke();g.globalAlpha=1;
g.fillStyle='rgba(255,255,255,.6)';el(cx-4,101,3.5,.9);g.fill();g.restore();
parts.forEach(function(p){
var u=p.ft,yo=p.bad&&p.ft>0?-170*u+330*u*u:0,xo=p.ft>0?u*110:0,x=p.x+xo,y=belt-50+yo;
if(!p.ft){g.fillStyle='rgba(0,0,0,.35)';el(p.x+25,belt+4,24,5);g.fill()}
g.save();g.translate(x+25,y+25);g.rotate(p.ft*9);
var pg=g.createLinearGradient(0,-25,0,25);pg.addColorStop(0,p.col);pg.addColorStop(1,'#6F838B');
g.fillStyle=pg;rr(-25,-25,50,50,7);g.fill();
g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=1.5;rr(-23.5,-23.5,47,47,6);g.stroke();
g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=1;g.beginPath();g.arc(0,0,16,0,6.3);g.stroke();
g.fillStyle='#0A1222';g.beginPath();g.arc(0,0,11,0,6.3);g.fill();g.strokeStyle='#DDE7E1';g.lineWidth=1.5;g.beginPath();g.arc(0,0,11,0,6.3);g.stroke();
[[-17,-17],[17,-17],[-17,17],[17,17]].forEach(function(q){g.fillStyle='#2B3A41';g.beginPath();g.arc(q[0],q[1],2.4,0,6.3);g.fill();g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=1;g.beginPath();g.arc(q[0],q[1],2.4,0,6.3);g.stroke()});
if(p.bad){g.strokeStyle='#ff4757';g.lineWidth=2.8;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(9,-24);g.lineTo(14,-9);g.lineTo(8,2);g.lineTo(17,16);g.stroke()}
g.restore();
if(p.bad&&p.ft>0&&p.ft<.25){g.strokeStyle='rgba(221,231,225,.6)';g.lineWidth=1.2;g.setLineDash([3,3]);g.beginPath();[-9,0,9].forEach(function(d){g.moveTo(p.x+25+d,belt);g.lineTo(p.x+25+d,y+52)});g.stroke();g.setLineDash([])}
if(p.x>W*.34&&p.x<W*.8&&!p.ft){
var pop=1+Math.max(0,.1*Math.sin(Math.min(p.t*7,3.14))),sz=62*pop,bx=p.x+25-sz/2,by=y+25-sz/2;
var col=!p.done?'#FBBF24':(p.bad?'#FB7185':'#34D399');
g.strokeStyle=col;g.lineWidth=2.2;g.lineCap='square';brk(bx,by,sz,sz,12);g.lineCap='butt';
g.lineWidth=1;g.beginPath();g.moveTo(p.x+20,y+25);g.lineTo(p.x+30,y+25);g.moveTo(p.x+25,y+20);g.lineTo(p.x+25,y+30);g.stroke();
var cf=p.bad?90+(p.id*7)%9:96+(p.id*3)%4;
tagm(bx,by-20,!p.done?'#'+p.id+' ANALYSING':(p.bad?'#'+p.id+' DEFECT '+cf+'%':'#'+p.id+' OK '+cf+'%'),col,p.done&&p.bad?'#fff':'#0B1A10')}});
g.fillStyle='#16213A';g.strokeStyle='#4B636C';g.lineWidth=1.5;g.beginPath();g.moveTo(W*.87,belt-30);g.lineTo(W*.99,belt-30);g.lineTo(W*.96,belt+24);g.lineTo(W*.9,belt+24);g.closePath();g.fill();g.stroke();
g.font=MONO;g.fillStyle='#FB7185';g.fillText('REJECT',W*.885,belt-12);
fx.forEach(function(f){g.globalAlpha=Math.max(0,f.l);g.fillStyle=f.c;g.beginPath();g.arc(f.x,f.y,2.6,0,6.3);g.fill()});g.globalAlpha=1;
g.strokeStyle='rgba(221,231,225,.4)';g.lineWidth=1.5;brk(6,6,W-12,H-12,14);
g.fillStyle=Math.sin(t/350)>0?'#FB7185':'#5A2A33';el(18,20,3.5,3.5);g.fill();
g.font=MONO;g.fillStyle='rgba(221,231,225,.85)';g.fillText('REC  CAM-01',28,24);g.fillStyle='rgba(221,231,225,.5)';g.fillText('1920×1080 · 30 FPS',16,38);
var sec=Math.floor(t/1000);g.textAlign='right';g.fillStyle='rgba(221,231,225,.85)';g.fillText('LAT '+(17+Math.round(2*Math.sin(t/500)))+' ms',W-16,24);g.fillStyle='rgba(221,231,225,.5)';g.fillText(p2(Math.floor(sec/3600))+':'+p2(Math.floor(sec/60)%60)+':'+p2(sec%60),W-16,38);g.textAlign='left'}
if(matchMedia('(prefers-reduced-motion:reduce)').matches){for(var s=0;s<400;s++)step(.016);draw(0)}
else{requestAnimationFrame(function f(t){var dt=Math.min(.05,(t-last)/1000||0);last=t;step(dt);draw(t);requestAnimationFrame(f)})}
})();
