(()=>{
const N=64,G=66,GY=57,TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
function mulb(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function h2(x,y,s){let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,982451653)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
function vn(x,y,s){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);return lerp(lerp(h2(xi,yi,s),h2(xi+1,yi,s),u),lerp(h2(xi,yi+1,s),h2(xi+1,yi+1,s),u),v)}
function hsl(h,s,l){h=(((h%360)+360)%360)/360;const f=n=>{const k=(n+h*12)%12,a=s*Math.min(l,1-l);return(l-a*Math.max(-1,Math.min(k-3,9-k,1)))*255};return[f(0),f(8),f(4)]}
const mixc=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
function mkRamp(c){const cool=[48,24,104],warm=[255,240,196];return[mixc(mixc(c,cool,.72),[10,4,26],.3),mixc(c,cool,.42),c,mixc(c,warm,.3),mixc(c,warm,.66)]}
const INK=[22,9,34],SCL=[246,242,232],SCL2=[208,198,224];

const sh=(t,o)=>Object.assign({t,z:0,m:'skin',b:0,R:6,rot:0},o);
const E=(x,y,rx,ry,o)=>sh('e',Object.assign({x,y,rx,ry},o));
const C=(pts,o)=>sh('c',Object.assign({pts},o));
const P=(pts,o)=>sh('p',Object.assign({pts},o));
const RG=(x,y,rx,ry,th,o)=>sh('r',Object.assign({x,y,rx,ry,th},o));
const K0=3.5;

function sdE(x,y,s){let px=x-s.x,py=y-s.y;if(s.rot){const c=Math.cos(-s.rot),sn=Math.sin(-s.rot),q=px*c-py*sn;py=px*sn+py*c;px=q}
const k0=Math.hypot(px/s.rx,py/s.ry);if(k0<1e-6)return-Math.min(s.rx,s.ry);const k1=Math.hypot(px/(s.rx*s.rx),py/(s.ry*s.ry));return k0*(k0-1)/k1}
function sdC(x,y,p){let m=1e9;for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],bx=b[0]-a[0],by=b[1]-a[1],l2=bx*bx+by*by||1e-6,h=clamp(((x-a[0])*bx+(y-a[1])*by)/l2,0,1),dx=x-a[0]-bx*h,dy=y-a[1]-by*h,d=Math.sqrt(dx*dx+dy*dy)-lerp(a[2],b[2],h);if(d<m)m=d}return m}
function sdP(x,y,v){let d=(x-v[0][0])**2+(y-v[0][1])**2,s=1;for(let i=0,j=v.length-1;i<v.length;j=i++){const ex=v[j][0]-v[i][0],ey=v[j][1]-v[i][1],wx=x-v[i][0],wy=y-v[i][1],h=clamp((wx*ex+wy*ey)/(ex*ex+ey*ey||1e-6),0,1),bx=wx-ex*h,by=wy-ey*h;d=Math.min(d,bx*bx+by*by);const c1=y>=v[i][1],c2=y<v[j][1],c3=ex*wy>ey*wx;if((c1&&c2&&c3)||(!c1&&!c2&&!c3))s=-s}return s*Math.sqrt(d)}
function sdf(s,x,y){switch(s.t){case'e':return sdE(x,y,s);case'c':return sdC(x,y,s.pts);case'p':return sdP(x,y,s.pts)-(s.rnd||0);default:return Math.abs(sdE(x,y,s))-s.th*.5}}
function lbox(s){if(s.t==='e'||s.t==='r'){const r=Math.max(s.rx,s.ry)+(s.th||0);return[s.x-r,s.y-r,s.x+r,s.y+r]}
let a=1e9,b=1e9,c=-1e9,d=-1e9;if(s.t==='c'){for(const p of s.pts){a=Math.min(a,p[0]-p[2]);b=Math.min(b,p[1]-p[2]);c=Math.max(c,p[0]+p[2]);d=Math.max(d,p[1]+p[2])}}else{const r=s.rnd||0;for(const p of s.pts){a=Math.min(a,p[0]-r);b=Math.min(b,p[1]-r);c=Math.max(c,p[0]+r);d=Math.max(d,p[1]+r)}}return[a,b,c,d]}
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};

function chainW(x,y,ang,len,n,bend,r0,r1,wa,wf,t,ph,side){const pts=[[x,y,r0]];let a=ang;for(let i=1;i<=n;i++){const f=i/n;a+=bend/n+wa*Math.sin(t*wf-i*.85+ph)*(.35+f);const aa=side<0?Math.PI-a:a;x+=Math.cos(aa)*len/n;y+=Math.sin(aa)*len/n;pts.push([x,y,lerp(r0,r1,f)])}return pts}
const rotp=(pts,a,ox,oy)=>{const c=Math.cos(a),s=Math.sin(a);return pts.map(p=>[ox+p[0]*c-p[1]*s,oy+p[0]*s+p[1]*c])};

/* ---------- BODIES ---------- */
const single=(cy,rx,ry,o)=>Object.assign({cy,rx,ry,top:cy-ry*.82,hv:{x:32,y:cy-ry*.25,rx:rx*.85,ry:ry*.72},sy:cy-ry*.1,sw:rx*.95,hw:rx*.58,bel:[32,cy+ry*.3,rx*.62,ry*.62]},o);
const BODIES=[
['Round',(s,b)=>{const ry=14*s,rx=15*s,cy=b-ry;return single(cy,rx,ry,{sh:[E(32,cy,rx,ry,{b:K0})]})}],
['Egg',(s,b)=>{const ry=17*s,rx=12*s,cy=b-ry;return single(cy,rx,ry,{sh:[E(32,cy,rx,ry,{b:K0})]})}],
['Pear',(s,b)=>{const r1=11*s,c1=b-r1,r2=9*s,c2=c1-r1-r2*.55;return single(c2,10*s,r2,{sh:[E(32,c1,16*s,r1,{b:K0}),E(32,c2,10*s,r2,{b:K0})],hw:9*s,sw:12*s,sy:c1-r1*.6,bel:[32,c1,10*s,r1*.72]})}],
['Snowman',(s,b)=>{const r1=9*s,c1=b-r1,r2=8*s,c2=c1-r1-r2*.45;return single(c2,10*s,r2,{sh:[E(32,c1,14*s,r1,{b:K0}),E(32,c2,10*s,r2,{b:K0})],hw:8*s,sw:11*s,sy:c1-r1*.8,bel:[32,c1,9*s,r1*.7]})}],
['Barrel',(s,b)=>{const ry=15*s,rx=15*s,cy=b-ry;return single(cy,rx,ry,{sh:[E(32,cy,rx,ry,{b:K0}),E(32,cy-ry*.5,rx*.92,ry*.6,{b:K0})]})}],
['Puddle',(s,b)=>{const r1=8*s,c1=b-r1,r2=10*s,c2=c1-r1*.9;return single(c2,12*s,r2,{sh:[E(32,c1,19*s,r1,{b:K0}),E(32,c2,12*s,r2,{b:K0})],hw:12*s,sw:13*s,sy:c2+r2*.2,bel:[32,c1-1,11*s,r1*.7]})}],
['Bell',(s,b)=>{const top=b-27*s,cy=b-12*s;return single(cy,15*s,15*s,{sh:[C([[32,top+6*s,7*s],[32,b-10*s,15*s]],{b:K0}),E(32,b-8*s,15*s,8*s,{b:K0})],top:top+3*s,hv:{x:32,y:top+9*s,rx:8*s,ry:8*s},sy:top+13*s,sw:11*s,hw:9*s,bel:[32,b-12*s,9*s,9*s]})}],
['Serpent',(s,b,t)=>{const pts=[];for(let i=0;i<=7;i++){const f=i/7;pts.push([32+Math.sin(i*.95+t*1.6)*5*s*(.3+f),b-5*s-f*29*s,9*s-f*3.5*s])}return single(b-20*s,10*s,17*s,{sh:[C(pts,{b:K0})],top:b-33*s,hv:{x:pts[7][0],y:pts[7][1]+2*s,rx:6*s,ry:6*s},sy:b-20*s,sw:9*s,hw:7*s,bel:[32,b-14*s,5*s,8*s]})}],
['Lanky',(s,b)=>{const c2=b-26*s,c1=b-9*s;return single(c2,9*s,17*s,{sh:[E(32,c2,9*s,17*s,{b:K0}),E(32,c1,11*s,8*s,{b:K0})],hw:8*s,bel:[32,c2+5*s,6*s,10*s]})}],
['Gourd',(s,b)=>{const ry=16*s,rx=17*s,cy=b-ry;return single(cy,rx,ry,{sh:[E(32,cy,rx,ry,{b:K0}),E(32,cy-ry*.75,rx*.55,ry*.4,{b:K0})],hv:{x:32,y:cy-ry*.55,rx:rx*.5,ry:ry*.45},top:cy-ry*.98})}],
['Gem',(s,b)=>{const t0=b-33*s,w=15*s;return single(b-17*s,w,16*s,{sh:[P([[32,t0+2],[32+w-3,b-18*s],[32,b-3],[32-w+3,b-18*s]],{b:K0,rnd:3})],top:t0+5*s,hv:{x:32,y:b-24*s,rx:9*s,ry:8*s}})}],
['Ghost',(s,b,t)=>{const top=b-28*s;return single(b-14*s,12*s,14*s,{sh:[C([[32,top+9*s,10.5*s],[32,b-8*s,13.5*s]],{b:K0}),E(32,b-6*s,13*s,6*s,{b:K0})],top:top+3*s,hv:{x:32,y:top+11*s,rx:9*s,ry:9*s},sy:top+14*s,sw:11*s,hw:9*s,bel:[32,b-12*s,8*s,9*s]})}],
['Bulb',(s,b)=>{const ry=13*s,rx=16*s,cy=b-ry-4*s;return single(cy,rx,ry,{sh:[E(32,cy,rx,ry,{b:K0}),E(32,b-4*s,10*s,4*s,{b:K0})],hw:8*s})}]
];

/* ---------- HEADS ---------- */
const HEADS=[
['None',null],
['Round',{rx:11,ry:10}],
['Frog',{rx:14,ry:8,fy:-.05}],
['Tall',{rx:9,ry:12}],
['Dog snout',{rx:9,ry:8.5,my:.62,mw:.4,ex:(H,S)=>S.push(E(H.x,H.y+H.ry*.55,H.rx*.62,H.ry*.5,{b:2.5}),E(H.x,H.y+H.ry*.3,H.rx*.2,H.ry*.18,{m:'dark',z:1,R:1.5}))}],
['Croc',{rx:8,ry:6.5,my:.75,mw:.65,ex:(H,S)=>S.push(E(H.x,H.y+H.ry*.65,H.rx*.95,H.ry*.75,{b:2.5}))}],
['Cat',{rx:11,ry:9,ex:(H,S)=>S.push(E(H.x-H.rx*.65,H.y+H.ry*.45,H.rx*.45,H.ry*.4,{b:2.5}),E(H.x+H.rx*.65,H.y+H.ry*.45,H.rx*.45,H.ry*.4,{b:2.5}))}],
['Skull',{rx:10,ry:9,my:.72,mw:.5,ex:(H,S)=>S.push(E(H.x,H.y+H.ry*.78,H.rx*.62,H.ry*.5,{b:2.5}))}],
['Big bulb',{rx:13,ry:13}],
['Pancake',{rx:14,ry:6,fy:0}],
['Cone',{rx:10,ry:12,poly:1}],
['Bird',{rx:8.5,ry:8.5,nomouth:1,ex:(H,S)=>S.push(P([[H.x-H.rx*.42,H.y+H.ry*.2],[H.x+H.rx*.42,H.y+H.ry*.2],[H.x,H.y+H.ry*1.08]],{z:1,m:'bone',R:2.6,rnd:.9}))}],
['Mushroom cap',{rx:15,ry:8,fy:.15,ex:(H,S)=>S.push(E(H.x,H.y+H.ry*.9,H.rx*.5,H.ry*.55,{b:2.5}))}]
];

/* ---------- EYES ---------- */
const EYES=['Round','Shiny','Slit','Goat','Beady','Glow','Spiral','Square','Target','Cat','Googly','Lidded'];
const MOUTHS=[
['Flat line',{w:.55,curve:0,open:0}],['Smile',{w:.6,curve:.9,open:0}],['Grin',{w:.75,curve:.8,open:.5,teeth:'flat'}],
['Maw',{w:.7,curve:.2,open:1.2,teeth:'jag',tongue:1}],['Fangs',{w:.55,curve:.2,open:.1,teeth:'fang'}],['Tiny o',{w:.25,curve:0,open:1,round:1}],
['Cat w',{w:.6,curve:.8,cat:1}],['Tongue out',{w:.55,curve:.8,open:.55,tongue:1}],['Jagged',{w:.8,curve:.1,open:.35,teeth:'jag'}],
['Buck teeth',{w:.5,curve:.6,open:0,buck:1}],['Tusks',{w:.7,curve:-.3,open:.15,tusk:1}],['Stitched',{w:.65,curve:0,open:0,stitch:1}],['None',{none:1}]
];

/* ---------- HEAD GEAR ---------- */
const both=f=>(H,K,t,ph,S,eyes,ek)=>{for(const sg of[-1,1])f(sg,H,K,t,ph,S,eyes,ek,(dx,dy,r)=>[H.x+sg*dx,H.y+dy,r])};
const TOPS=[
['None',()=>{}],
['Curved horns',both((sg,H,K,t,ph,S,e,ek,q)=>S.push(C([q(.5*H.rx,-.75*H.ry,3.2*K),q(.9*H.rx+3*K,-.8*H.ry-5*K,2.4*K),q(.75*H.rx+2*K,-H.ry-11*K,.4*K)],{z:1,m:'bone',R:2.6})))],
['Bull horns',both((sg,H,K,t,ph,S,e,ek,q)=>S.push(C([q(.6*H.rx,-.7*H.ry,3.4*K),q(H.rx+4*K,-.85*H.ry-1*K,2.8*K),q(H.rx+6*K,-.9*H.ry-10*K,.5*K)],{z:1,m:'bone',R:2.8})))],
['Ram curls',both((sg,H,K,t,ph,S,e,ek,q)=>{const pts=[];for(let i=0;i<=6;i++){const th=lerp(-2.4,1.5,i/6);pts.push(q(H.rx*.8+K*2+Math.cos(th)*5.5*K*(1-i*.05),-H.ry*.4+Math.sin(th)*5.5*K*(1-i*.05),lerp(3.4*K,1*K,i/6)))}S.push(C(pts,{z:1,m:'bone',R:2.6}))})],
['Unicorn',(H,K,t,ph,S)=>S.push(C([[H.x,H.y-H.ry*.7,3.4*K],[H.x,H.y-H.ry-6*K,2.3*K],[H.x+.4,H.y-H.ry-14*K,.3*K]],{z:1,m:'glow',R:2.6}))],
['Antlers',both((sg,H,K,t,ph,S,e,ek,q)=>{S.push(C([q(.45*H.rx,-.8*H.ry,2.2*K),q(.8*H.rx,-H.ry-4*K,1.9*K),q(.9*H.rx,-H.ry-10*K,1.4*K)],{z:1,m:'bone',R:2.2}),C([q(.8*H.rx,-H.ry-4*K,1.5*K),q(.8*H.rx+5*K,-H.ry-6*K,.8*K)],{z:1,m:'bone',R:1.8}),C([q(.9*H.rx,-H.ry-9*K,1.2*K),q(.9*H.rx-4*K,-H.ry-13*K,.5*K)],{z:1,m:'bone',R:1.6}))})],
['Cat ears',both((sg,H,K,t,ph,S,e,ek,q)=>{const f=Math.sin(t*3.1+ph*(sg+2))>.96?-2:0;S.push(P([q(.3*H.rx,-.8*H.ry),q(.98*H.rx,-.5*H.ry),q(.78*H.rx+f,-H.ry-8*K)],{z:-1,rnd:1,R:3}),P([q(.5*H.rx,-.75*H.ry),q(.85*H.rx,-.6*H.ry),q(.75*H.rx+f*.6,-H.ry-4.5*K)],{z:-.5,m:'accent',rnd:.4,R:2}))})],
['Bunny ears',both((sg,H,K,t,ph,S,e,ek,q)=>{const a=sg*(.22+.1*Math.sin(t*1.9+ph+sg));const c=q(.5*H.rx,-H.ry-8*K);S.push(E(c[0],c[1],3.2*K,9.5*K,{z:-1,rot:a,R:3}),E(c[0],c[1]+K,1.8*K,6.5*K,{z:-.5,rot:a,m:'accent',R:2}))})],
['Bat ears',both((sg,H,K,t,ph,S,e,ek,q)=>S.push(P([q(.3*H.rx,-.8*H.ry),q(1.1*H.rx+3*K,-.3*H.ry),q(.95*H.rx+4*K,-H.ry-10*K),q(.55*H.rx,-H.ry-1)],{z:-1,m:'mem',rnd:.8,R:3})))],
['Bear ears',both((sg,H,K,t,ph,S,e,ek,q)=>{const c=q(.8*H.rx,-.75*H.ry);S.push(E(c[0],c[1],4*K,4*K,{b:2}),E(c[0],c[1]+.3,2*K,2*K,{z:.5,m:'accent',R:1.5}))})],
['Floppy ears',both((sg,H,K,t,ph,S,e,ek,q)=>{const sw=Math.sin(t*2.2+ph+sg)*1.2;S.push(C([q(.85*H.rx,-.55*H.ry,3.6*K),q(1.1*H.rx+1+sw,.1*H.ry,4.6*K),q(1.08*H.rx+sw*1.6,.85*H.ry,3.2*K)],{z:-1,m:'accent',R:4}))})],
['Frills',both((sg,H,K,t,ph,S,e,ek,q)=>{for(let i=0;i<4;i++){const a=-1.35+i*.42,p0=q(H.rx*.92,-.15*H.ry+(i-1.5)*H.ry*.28,1.6);const pts=chainW(p0[0],p0[1],a,9*K,3,0,1.7*K,.4,.35,3,t,ph+i,sg);S.push(C(pts,{z:-1,m:'accent',R:1.7}))}})],
['Mohawk',(H,K,t,ph,S)=>{for(let i=-2;i<=2;i++){const hh=(8-Math.abs(i)*1.6+Math.sin(t*3+i+ph)*.7)*K,x=H.x+i*H.rx*.26,y=H.y-H.ry*(.92-Math.abs(i)*.06);S.push(P([[x-2.6*K,y+3],[x,y-hh],[x+2.6*K,y+3]],{z:-1,m:'accent',rnd:.6,R:2.5}))}}],
['Antennae',both((sg,H,K,t,ph,S,e,ek,q)=>{const w=Math.sin(t*2.6+ph+sg)*1.6,a=q(.3*H.rx,-.85*H.ry,1.2),b=q(.5*H.rx+2*K+w*.5,-H.ry-6*K,1),c=q(.58*H.rx+4*K+w,-H.ry-12*K,.9);S.push(C([a,b,c],{z:-1,R:1.3}),E(c[0],c[1],2.5*K,2.5*K,{z:1,m:'glow',R:2.5}))})],
['Halo',(H,K,t,ph,S)=>S.push(RG(H.x,H.y-H.ry-7*K+Math.sin(t*2+ph)*1.2,H.rx*.8,2.7*K,1.8*K,{z:1,m:'glow',R:1.2}))],
['Eyestalks',both((sg,H,K,t,ph,S,eyes,ek,q)=>{const w=Math.sin(t*2.1+ph+sg*1.3)*1.5,a=q(.38*H.rx,-.8*H.ry,2),b=q(.55*H.rx+w*.4,-H.ry-5*K,1.6),c=q(.65*H.rx+w,-H.ry-10*K,1.5);S.push(C([a,b,c],{b:2}));eyes.push({x:c[0],y:c[1]-.5,r:Math.max(3.2,3.6*K)*ek,stalk:1})})],
['Sprout',(H,K,t,ph,S)=>{const w=Math.sin(t*2+ph)*.12;S.push(C([[H.x,H.y-H.ry+2,1.4],[H.x,H.y-H.ry-5*K,1.1]],{z:1,m:'bone',R:1.3}),E(H.x-4.5*K,H.y-H.ry-7*K,5*K,2.5*K,{z:1,m:'accent',rot:-.55+w,R:2.4}),E(H.x+4.5*K,H.y-H.ry-7*K,5*K,2.5*K,{z:1,m:'accent',rot:.55-w,R:2.4}))}],
['Crown',(H,K,t,ph,S)=>{const y=H.y-H.ry*.9,w=H.rx*.62;S.push(P([[H.x-w,y+2],[H.x-w,y-5*K],[H.x-w*.5,y-1*K],[H.x,y-8*K],[H.x+w*.5,y-1*K],[H.x+w,y-5*K],[H.x+w,y+2]],{z:1,m:'bone',rnd:.6,R:2.2}))}]
];

/* ---------- WINGS ---------- */
const flapA=(t,ph,sg,amp,f)=>amp*Math.sin(t*f+ph)+.1;
const WINGS=[
['None',()=>{}],
['Bat wings',(sg,sx,sy,K,t,ph,S)=>{const a=flapA(t,ph,sg,.28,3.2),pts=rotp([[0,0],[11,-11],[23,-8],[19,-1],[15,5],[10,1],[4,6]].map(p=>[p[0]*K*sg,p[1]*K]),a*sg,sx,sy);S.push(P(pts,{z:-1,m:'mem',rnd:.5,R:3}),C([pts[0].concat(2),pts[1].concat(1.4),pts[2].concat(1)],{z:-.9,m:'dark',R:1.5}))}],
['Dragon wings',(sg,sx,sy,K,t,ph,S)=>{const a=flapA(t,ph,sg,.22,2.3),pts=rotp([[0,0],[14,-17],[31,-13],[27,-4],[23,3],[18,0],[13,8],[7,3]].map(p=>[p[0]*K*sg,p[1]*K]),a*sg,sx,sy);S.push(P(pts,{z:-1,m:'mem',rnd:.5,R:3}),C([pts[0].concat(2.2),pts[1].concat(1.6),pts[2].concat(1)],{z:-.9,m:'dark',R:1.5}))}],
['Feather wings',(sg,sx,sy,K,t,ph,S)=>{const a=flapA(t,ph,sg,.2,2.6);for(let i=0;i<5;i++){const ang=(-1.1+i*.36+a)*1,d=(6+i*.4)*K,len=(10+(4-Math.abs(i-1.5))*1.4)*K;const ca=Math.cos(ang),sa=Math.sin(ang);S.push(E(sx+sg*ca*d,sy+sa*d,len,2.6*K,{z:-1-i*.01,rot:sg>0?ang:Math.PI-ang,m:i%2?'belly':'bone',R:2.4}))}}],
['Butterfly',(sg,sx,sy,K,t,ph,S)=>{const f=1+.12*Math.sin(t*5+ph);S.push(E(sx+sg*9*K*f,sy-8*K,10*K*f,7*K,{z:-1,rot:-.55*sg,m:'accent',R:3.5}),E(sx+sg*7*K*f,sy+5*K,7*K*f,5*K,{z:-1,rot:.5*sg,m:'accent',R:3}),E(sx+sg*10*K*f,sy-8*K,4*K,3*K,{z:-.9,rot:-.55*sg,m:'belly',R:2}))}],
['Fairy wings',(sg,sx,sy,K,t,ph,S)=>{const f=Math.sin(t*9+ph)*.12;S.push(E(sx+sg*8*K,sy-9*K,10*K,3.6*K,{z:-1,rot:(-.8+f)*sg,m:'glass',R:2.2}),E(sx+sg*7*K,sy-1*K,8*K,2.8*K,{z:-1,rot:(.2-f)*sg,m:'glass',R:2.2}))}],
['Leaf wings',(sg,sx,sy,K,t,ph,S)=>{const a=Math.sin(t*2.4+ph)*.14;S.push(E(sx+sg*10*K,sy-4*K,11*K,4.6*K,{z:-1,rot:(-.42+a)*sg,m:'accent',R:3}),C([[sx,sy,.9],[sx+sg*19*K,sy-8*K+a*8,.6]],{z:-.9,m:'belly',R:1}))}],
['Flame wings',(sg,sx,sy,K,t,ph,S)=>{const f=Math.sin(t*11+ph*sg)*1.4,g=Math.sin(t*8+ph)*1.2;S.push(P([[sx,sy+1],[sx+sg*10*K,sy-10*K+f],[sx+sg*20*K+g,sy-12*K],[sx+sg*17*K,sy-3*K+f],[sx+sg*21*K+g,sy+2*K],[sx+sg*10*K,sy+4*K-f],[sx+sg*4*K,sy+8*K]],{z:-1,m:'glow',rnd:1,R:4,flat:1}))}],
['Nub wings',(sg,sx,sy,K,t,ph,S)=>S.push(E(sx+sg*5*K,sy-3*K,6*K,3*K,{z:-1,rot:-.6*sg+Math.sin(t*6+ph)*.15,R:2.5}))],
['Angel wings',(sg,sx,sy,K,t,ph,S)=>{const a=flapA(t,ph,sg,.12,1.8);for(let i=0;i<6;i++){const ang=-1.25+i*.33+a,d=7*K,len=(13+(5-Math.abs(i-1.8))*1.6)*K,ca=Math.cos(ang),sa=Math.sin(ang);S.push(E(sx+sg*ca*d,sy+sa*d,len,3*K,{z:-1-i*.01,rot:sg>0?ang:Math.PI-ang,m:'belly',R:2.8}))}}]
];

/* ---------- BACK ---------- */
const BACKS=[
['None',()=>{}],
['Spike ring',(A,H,K,t,ph,S)=>{for(let i=0;i<7;i++){const a=-1.35+i*.45,cx=32+Math.sin(a)*A.rx*.95,cy=A.cy-Math.cos(a)*A.ry*.95,nx=Math.sin(a),ny=-Math.cos(a),L=(7+3*Math.sin(i*2.1))*K,px=-ny,py=nx;S.push(P([[cx+px*3.2,cy+py*3.2],[cx+nx*L,cy+ny*L],[cx-px*3.2,cy-py*3.2]],{z:-2,m:'bone',rnd:.5,R:2.5}))}}],
['Dorsal fin',(A,H,K,t,ph,S)=>{const y=H.y-H.ry*.5,w=sway(t,ph);S.push(P([[H.x-9*K,y+8],[H.x-4*K+w,y-14*K],[H.x+2*K+w,y-9*K],[H.x+4*K+w,y-17*K],[H.x+10*K,y+8]],{z:-2,m:'accent',rnd:.8,R:3.5}))}],
['Shell',(A,H,K,t,ph,S)=>S.push(E(32,A.cy-2,A.rx*1.18,A.ry*1.1,{z:-2,m:'accent',R:7,pf:'scales'}))],
['Mane',(A,H,K,t,ph,S)=>S.push(E(H.x,H.y,H.rx*1.55,H.ry*1.45,{z:-2,m:'accent',R:6,pf:'fur'}))],
['Crystals',(A,H,K,t,ph,S)=>{for(let i=0;i<5;i++){const a=-.9+i*.45,L=(11+(i%2)*5)*K,bx=32+Math.sin(a)*A.rx*.6,by=A.cy-A.ry*.4;const tx=bx+Math.sin(a)*L*.9,ty=by-Math.cos(a)*L;S.push(P([[bx-3.2,by+3],[tx,ty],[bx+3.2,by+3]],{z:-2.1,m:'glow',rnd:.6,R:3}))}}],
['Sails',(A,H,K,t,ph,S)=>{for(const sg of[-1,1]){S.push(P([[32+sg*A.rx*.3,A.sy+8],[32+sg*(A.rx+13*K),A.sy-19*K],[32+sg*(A.rx+8*K),A.sy+5*K]],{z:-2,m:'accent',rnd:.8,R:4}))}}],
['Flame mane',(A,H,K,t,ph,S)=>{for(let i=0;i<7;i++){const a=-1.5+i*.5,f=Math.sin(t*9+i*1.7+ph)*1.3,cx=H.x+Math.sin(a)*H.rx*.9,cy=H.y-Math.cos(a)*H.ry*.9,L=(8+Math.sin(i*1.3)*2)*K+f,nx=Math.sin(a),ny=-Math.cos(a);S.push(P([[cx-ny*3,cy+nx*3],[cx+nx*L,cy+ny*L],[cx+ny*3,cy-nx*3]],{z:-2,m:'glow',rnd:.8,R:3,flat:1}))}}],
['Tentacle hair',(A,H,K,t,ph,S)=>{for(let i=-2;i<=2;i++){const a=-1.57+i*.5,p0=[H.x+i*H.rx*.35,H.y-H.ry*.8];S.push(C(chainW(p0[0],p0[1],a+(i<0?0:0),12*K,4,i*.35,2.1*K,.5,.5,2.6,t,ph+i,1),{z:-2,m:'accent',R:2.2}))}}]
];
function sway(t,ph){return Math.sin(t*2+ph)*1.2}

/* ---------- ARMS ---------- */
const ARMS=[
['None',()=>{}],
['Stubby',(sg,sx,sy,K,t,sw,S)=>S.push(C([[sx,sy,3.6*K],[sx+sg*(5+sw*.3)*K,sy+(6)*K,3*K]],{b:2.5}))],
['Long arms',(sg,sx,sy,K,t,sw,S)=>{const p=[[sx,sy,3.2*K],[sx+sg*(8+sw*.5)*K,sy+9*K,2.6*K],[sx+sg*(11+sw)*K,sy+17*K,2.4*K]];S.push(C(p,{b:2.5}),E(p[2][0],p[2][1]+1,3.8*K,3.4*K,{b:2}))}],
['Clawed',(sg,sx,sy,K,t,sw,S)=>{const p=[[sx,sy,3.4*K],[sx+sg*(6+sw*.4)*K,sy+8*K,2.8*K]];S.push(C(p,{b:2.5}));for(let i=-1;i<=1;i++)S.push(P([[p[1][0]+i*2.2-1,p[1][1]+1],[p[1][0]+i*2.2+1,p[1][1]+1],[p[1][0]+i*2.6+sg*.6,p[1][1]+5*K]],{z:1,m:'bone',R:1.4,rnd:.3}))}],
['Tentacle arms',(sg,sx,sy,K,t,sw,S,ph)=>S.push(C(chainW(sx,sy,1.2,19*K,6,sg*-.3,3.4*K,.7,.6,3,t,ph+sg,sg),{b:2.5}))],
['Big fists',(sg,sx,sy,K,t,sw,S)=>{const p=[[sx,sy,4*K],[sx+sg*(6+sw*.4)*K,sy+7*K,4.4*K]];S.push(C(p,{b:3}),E(p[1][0]+sg*1.5,p[1][1]+4*K,6*K,5.6*K,{b:3}))}],
['Pincers',(sg,sx,sy,K,t,sw,S)=>{const p=[[sx,sy,3*K],[sx+sg*(7+sw*.3)*K,sy+8*K,2.6*K]],x=p[1][0],y=p[1][1],o=Math.sin(t*3+sg)*1.2;S.push(C(p,{b:2.5}),P([[x-1,y],[x-5*K+o,y+8*K],[x-1,y+5*K]],{z:1,m:'accent',rnd:.5,R:2}),P([[x+1,y],[x+5*K-o,y+8*K],[x+1,y+5*K]],{z:1,m:'accent',rnd:.5,R:2}))}],
['Tiny arms',(sg,sx,sy,K,t,sw,S)=>S.push(C([[sx,sy,2.3*K],[sx+sg*3*K,sy+4*K,1.7*K]],{b:2}))],
['Four arms',(sg,sx,sy,K,t,sw,S)=>{S.push(C([[sx,sy-3*K,3*K],[sx+sg*(6+sw*.3)*K,sy+2*K,2.5*K]],{b:2.5}),C([[sx,sy+4*K,3*K],[sx+sg*(7-sw*.3)*K,sy+10*K,2.5*K]],{b:2.5}))}],
['Noodle arms',(sg,sx,sy,K,t,sw,S,ph)=>S.push(C(chainW(sx,sy,.9,24*K,7,-.2*sg,2.2*K,1.4*K,1.1,3.4,t,ph+sg*2,sg),{b:2}))],
['Flippers',(sg,sx,sy,K,t,sw,S)=>S.push(E(sx+sg*6*K,sy+6*K,7.5*K,3.4*K,{rot:sg*(.95+sw*.06),b:2.5}))]
];

/* ---------- LEGS ---------- */
const LEGS=[
['Stubs',{lift:5,f:(A,b,s,t,ph,S)=>{for(const sg of[-1,1])S.push(E(32+sg*A.hw*.95,GY-3.5*s,5.2*s,3.9*s,{b:3}))}}],
['Long legs',{lift:15,f:(A,b,s,t,ph,S)=>{for(const sg of[-1,1]){const x=32+sg*A.hw*.8;S.push(C([[x,b-4*s,4*s],[x+sg*1.5,(b+GY)/2,3*s],[x+sg*2.5,GY-2,2.6*s]],{b:3}),E(x+sg*5*s,GY-2,6*s,2.6*s,{b:2.5}))}}}],
['Hooves',{lift:9,f:(A,b,s,t,ph,S)=>{for(const sg of[-1,1]){const x=32+sg*A.hw*.8;S.push(C([[x,b-3*s,4.4*s],[x,GY-5,3.4*s]],{b:3}),P([[x-3.5*s,GY-5],[x+3.5*s,GY-5],[x+4*s,GY],[x-4*s,GY]],{z:1,m:'dark',rnd:.5,R:2.5}))}}}],
['Claw feet',{lift:5,f:(A,b,s,t,ph,S)=>{for(const sg of[-1,1]){const x=32+sg*A.hw*.95;S.push(E(x,GY-3.5*s,5.2*s,3.9*s,{b:3}));for(let i=-1;i<=1;i++)S.push(P([[x+i*3-1.1,GY-3],[x+i*3+1.1,GY-3],[x+i*3.3,GY+1.2]],{z:1,m:'bone',R:1.2,rnd:.2}))}}}],
['Webbed feet',{lift:3,f:(A,b,s,t,ph,S)=>{for(const sg of[-1,1]){const x=32+sg*A.hw*1.05;S.push(P([[x-3*s,GY-5],[x+3*s,GY-5],[x+sg*9*s+3*s,GY],[x+sg*9*s-9*s,GY]],{b:2,rnd:1}))}}}],
['Tentacle skirt',{lift:11,f:(A,b,s,t,ph,S)=>{for(let i=0;i<5;i++){const x=32+(i-2)*A.hw*.42,w=Math.sin(t*2.4+i*1.2+ph)*2.2;S.push(C([[x,b-5,4.2*s],[x+w*.6,(b+GY)/2,3*s],[x+w,GY-1.5,1.3*s]],{b:2.5}))}}}],
['Spider legs',{lift:12,f:(A,b,s,t,ph,S)=>{for(const sg of[-1,1])for(let j=0;j<3;j++){const x0=32+sg*A.hw*(.5+.28*j),kx=32+sg*(A.hw+8+j*4),fx=32+sg*(A.hw+11+j*7),w=Math.sin(t*3+j*1.5+sg)*.8;S.push(C([[x0,b-5,2.2],[kx,b-9+j*2,1.9],[fx+w,GY-1,.9]],{b:1.8}))}}}],
['Ghost wisp',{lift:10,float:1,f:(A,b,s,t,ph,S)=>{const w=Math.sin(t*2.2+ph)*3;S.push(C([[32,b-8*s,11*s],[32+w*.6,b+2,7*s],[32+w,b+10,1.6*s]],{b:3}),C([[32-8*s,b-5*s,4.5*s],[32-9*s-w*.4,b+3,2.2*s],[32-10*s-w*.6,b+8,.8]],{b:2.5}),C([[32+8*s,b-5*s,4.5*s],[32+9*s-w*.4,b+3,2.2*s],[32+10*s-w*.6,b+8,.8]],{b:2.5}))}}],
['Flame jet',{lift:14,float:1,f:(A,b,s,t,ph,S)=>{const f=Math.sin(t*12+ph)*1.6,g=Math.sin(t*9)*1.2;S.push(P([[32-8*s,b-2],[32+8*s,b-2],[32+5*s+f,b+8],[32+g,b+16],[32-5*s-f,b+8]],{z:-1,m:'glow',rnd:1.5,R:5,flat:1}))}}],
['Slug foot',{lift:6,f:(A,b,s,t,ph,S)=>{S.push(E(32,GY-5*s,A.hw*1.55+4,5.5*s,{b:3.5}))}}],
['Roots',{lift:6,f:(A,b,s,t,ph,S)=>{for(let i=0;i<5;i++){const f=(i-2),w=Math.sin(t*1.6+i+ph)*.7;S.push(C([[32+f*3.5,b-4,2.8*s],[32+f*7+w,GY-3,2*s],[32+f*11+w,GY,.8]],{b:2.4}))}}}],
['Peg legs',{lift:11,f:(A,b,s,t,ph,S)=>{for(const sg of[-1,1]){const x=32+sg*A.hw*.7;S.push(C([[x,b-3,2.6*s],[x,GY-2,1.9*s]],{b:2}),E(x,GY-1.4,3.1*s,1.7*s,{z:1,m:'bone',R:1.6}))}}}]
];

/* ---------- TAILS ---------- */
const TAILS=[
['None',()=>{}],
['Whip',(A,b,s,K,t,ph,side,S)=>S.push(C(chainW(32+side*A.hw*.4,b-5,.5,26*K,7,-.5,2.8*K,.5,.5,2.8,t,ph,side),{z:-1.5,R:2.8}))],
['Croc tail',(A,b,s,K,t,ph,side,S)=>S.push(C(chainW(32+side*A.hw*.4,b-4,.2,23*K,6,-.3,6*K,1.5,.3,2.2,t,ph,side),{z:-1.5,R:5}))],
['Fluffy',(A,b,s,K,t,ph,side,S)=>{const p=chainW(32+side*A.hw*.5,b-4,-.3,19*K,5,-1.8,3.5*K,6*K,.3,2,t,ph,side),e=p[p.length-1];S.push(C(p,{z:-1.5,m:'accent',R:5}),E(e[0],e[1],6.5*K,6.5*K,{z:-1.5,m:'accent',R:5,pf:'fur'}))}],
['Fish fin',(A,b,s,K,t,ph,side,S)=>{const p=chainW(32+side*A.hw*.4,b-4,.1,11*K,3,-.2,3.2*K,2*K,.4,3,t,ph,side),e=p[3],f=Math.sin(t*4+ph)*2;S.push(C(p,{z:-1.5,R:3}),P([[e[0],e[1]],[e[0]+side*10*K,e[1]-9*K+f],[e[0]+side*7*K,e[1]],[e[0]+side*10*K,e[1]+9*K-f]],{z:-1.55,m:'accent',rnd:1,R:3}))}],
['Spade',(A,b,s,K,t,ph,side,S)=>{const p=chainW(32+side*A.hw*.4,b-5,.5,17*K,5,-.7,2.3*K,1.2*K,.5,2.8,t,ph,side),e=p[5],d=side;S.push(C(p,{z:-1.5,R:2.4}),P([[e[0]-d*1,e[1]-5*K],[e[0]+d*7*K,e[1]],[e[0]-d*1,e[1]+5*K],[e[0]-d*3*K,e[1]]],{z:-1.55,m:'accent',rnd:.7,R:2.5}))}],
['Scorpion',(A,b,s,K,t,ph,side,S)=>{const p=chainW(32+side*A.hw*.45,b-4,-.2,28*K,8,-3.4,3.8*K,1.7*K,.12,2,t,ph,side),e=p[8];S.push(C(p,{z:-1.5,R:3.5}),P([[e[0]-1.5,e[1]-1],[e[0]+1.5,e[1]-1],[e[0]+side*.4,e[1]+6*K]],{z:-1.55,m:'bone',rnd:.3,R:1.6}))}],
['Club tail',(A,b,s,K,t,ph,side,S)=>{const p=chainW(32+side*A.hw*.4,b-4,.25,18*K,5,-.3,2.8*K,2.2*K,.3,2.4,t,ph,side),e=p[5];S.push(C(p,{z:-1.5,R:2.6}),E(e[0],e[1],5.5*K,5.5*K,{z:-1.5,m:'bone',R:4.5}))}],
['Flame tail',(A,b,s,K,t,ph,side,S)=>{const x=32+side*A.hw*.5,y=b-4,f=Math.sin(t*10+ph)*1.5,g=Math.sin(t*7)*1.5;S.push(P([[x,y+3],[x+side*7*K+f,y-5*K],[x+side*10*K+g,y-14*K],[x+side*12*K,y-4*K],[x+side*8*K,y+5]],{z:-1.5,m:'glow',rnd:1,R:4,flat:1}))}],
['Cat S-tail',(A,b,s,K,t,ph,side,S)=>S.push(C(chainW(32+side*A.hw*.5,b-4,-.9,28*K,8,.2,2.8*K,2.1*K,.55,3,t,ph,side),{z:-1.5,R:2.5}))],
['Ribbons',(A,b,s,K,t,ph,side,S)=>{for(let i=0;i<2;i++)S.push(C(chainW(32+side*A.hw*.4,b-4-i*3,.1+i*.5,28*K,7,-.5+i*1,3*K,.6,.6,3.2,t,ph+i*2,side),{z:-1.5-i*.01,m:'accent',R:2.6}))}],
['Lizard',(A,b,s,K,t,ph,side,S)=>S.push(C(chainW(32+side*A.hw*.4,b-3,.15,36*K,10,-.2,3.3*K,.4,.4,2.5,t,ph,side),{z:-1.5,R:3}))],
['Puff',(A,b,s,K,t,ph,side,S)=>S.push(E(32+side*A.hw*.95,b-6,4.6*K,4.6*K,{z:-1.5,m:'belly',R:4,pf:'fur'}))]
];

/* ---------- PATTERNS ---------- */
const PATS=[
['Plain',()=>0],
['Spots',(x,y,s)=>{const cs=7,gx=Math.floor(x/cs),gy=Math.floor(y/cs);for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const a=gx+i,b=gy+j;if(h2(a,b,s+5)>.35){const cx=(a+h2(a,b,s))*cs,cy=(b+h2(a,b,s+9))*cs;if(Math.hypot(x-cx,y-cy)<1.2+h2(a,b,s+3)*1.9)return 1}}return 0}],
['Stripes',(x,y,s)=>Math.sin(x*.85+Math.sin(y*.2+s)*1.2+s)>.55?2:0],
['Bands',(x,y,s)=>Math.sin(y*.75+Math.sin(x*.25)*.6+s)>.45?1:0],
['Scales',(x,y)=>{const sz=4.4,row=Math.floor(y/(sz*.8)),ox=(row&1)*sz/2,cx=(Math.floor((x+ox)/sz)+.5)*sz-ox,cy=(row+.5)*sz*.8,d=Math.hypot(x-cx,(y-cy)*1.25);return d>1.95?2:(y<cy?3:0)}],
['Fur',(x,y,s)=>{const n=h2(Math.floor(x),Math.floor(y*.5+Math.sin(x*.5)*1.2),s);return n>.8?3:(n<.14?2:0)}],
['Camo',(x,y,s)=>{const n=vn(x*.16,y*.16,s);return n>.62?1:(n<.3?2:0)}],
['Speckle',(x,y,s)=>{const n=h2(Math.floor(x),Math.floor(y),s);return n>.92?3:(n<.05?2:0)}],
['Checker',(x,y)=>((Math.floor(x/5)+Math.floor(y/5))&1)?3:0],
['Hood',(x,y,s,c)=>y<c.hood?1:0],
['Veins',(x,y,s)=>Math.abs(Math.sin(x*.32+Math.sin(y*.22+s)*2.2+s))<.085?4:0],
['Dalmatian',(x,y,s)=>{const cs=11,gx=Math.floor(x/cs),gy=Math.floor(y/cs);for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const a=gx+i,b=gy+j;if(h2(a,b,s+5)>.3){const cx=(a+h2(a,b,s))*cs,cy=(b+h2(a,b,s+9))*cs;if(Math.hypot(x-cx,y-cy)<2+h2(a,b,s+3)*1.8)return 2}}return 0}],
['Rosettes',(x,y,s)=>{const cs=10,gx=Math.floor(x/cs),gy=Math.floor(y/cs);for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const a=gx+i,b=gy+j;if(h2(a,b,s+5)>.3){const cx=(a+h2(a,b,s))*cs,cy=(b+h2(a,b,s+9))*cs,d=Math.hypot(x-cx,y-cy);if(d<1.3)return 1;if(d>2&&d<3.3)return 2}}return 0}]
];

/* ---------- PALETTES ---------- */
const PALS=[['Toxic',110,300],['Ember',12,48],['Frost',200,275],['Bubblegum',330,180],['Swamp',82,28],['Void',268,160],['Goldie',44,205],['Slime',135,62],['Rust',22,195],['Orchid',298,58],['Ocean',188,18],['Bonehead',42,345],['Lava',2,52],['Moss',98,302],['Candy',172,328],['Neon ink',252,42]];
function baseCols(i,R,hue){const[n,h,h2_]=PALS[i],j=()=>(R()-.5)*16,H=h+j()+hue,H2=h2_+j()+hue,dull=n==='Bonehead'?.3:1;
const sat=(.5+R()*.25)*dull,ls=.48+R()*.1,bj=(R()-.5)*30,es=R()<.5?60:-60;
const o={n,c:{skin:hsl(H,sat,ls),belly:hsl(H+bj,.5*dull,.78),accent:hsl(H2,.72,.57),bone:hsl(46,.4,.86),mem:hsl(H+22,.55,.43),glow:hsl(H2+18,.95,.62),dark:hsl(H,.35,.2),glass:hsl(H+150,.7,.8)},eye:hsl(H2+es,.85,.55)};
if(n==='Snowman'){o.c.skin=hsl(H,.18,.9);o.c.belly=hsl(H,.12,.97);o.c.mem=hsl(H,.2,.78);o.c.dark=hsl(H,.25,.3);o.eye=hsl(20,.2,.12)}else if(n==='Gingerbread'){o.c.skin=hsl(H,.55,.42);o.c.belly=hsl(H,.45,.55);o.c.accent=hsl(40,.35,.93);o.c.mem=hsl(H,.5,.34)}
return o}
function mkPal(g,t){const rot=g.rainbow?t*45:0,A=baseCols(g.pal,mulb(g.seed+11),g.hue+rot);let c=A.c,eye=A.eye;
if(g.palB>=0&&g.mix>0){const B=baseCols(g.palB,mulb(g.seed+13),g.hue+rot);c={};for(const k in A.c)c[k]=mixc(A.c[k],B.c[k],g.mix);eye=mixc(A.eye,B.eye,g.mix)}
const r={};for(const k in c)r[k]=mkRamp(c[k]);for(const k in XCOL)r[k]=XRAMP[k];return{name:A.n,r,eye:mkRamp(eye)}}
const PALC=new Map();
function getPal(g,t){if(g.rainbow)return mkPal(g,t);const k=g.pal+'|'+g.hue+'|'+g.palB+'|'+g.mix+'|'+g.seed;let p=PALC.get(k);if(!p){p=mkPal(g,0);PALC.set(k,p);if(PALC.size>200)PALC.delete(PALC.keys().next().value)}return p}

/* ---------- MOODS ---------- */
const MOODS={neutral:{lift:0,lidT:0,slant:0,lidB:0,pupil:1,curve:0,open:0},happy:{lift:.5,lidT:0,slant:0,lidB:.85,pupil:1.1,curve:1.2,open:.4},angry:{lift:-.2,lidT:.36,slant:.9,lidB:0,pupil:.85,curve:-1.3,open:.3},sleepy:{lift:-.3,lidT:.58,slant:0,lidB:0,pupil:.8,curve:-.1,open:0},surprised:{lift:1.1,lidT:0,slant:0,lidB:0,pupil:.62,curve:0,open:1.1},derp:{lift:.2,lidT:.12,slant:-.3,lidB:0,pupil:.8,curve:.5,open:.6}};

/* ---------- GENOME ---------- */
function genome(seed){const R=mulb(seed),pk=n=>Math.floor(R()*n);
const g={seed,body:pk(BODIES.length),head:R()<.15?0:1+pk(HEADS.length-1),eyes:pk(EYES.length),ec:[1,2,2,2,2,3,4][pk(7)],mouth:pk(MOUTHS.length),top:R()<.14?0:1+pk(COUNT.top-1),arms:R()<.2?0:1+pk(ARMS.length-1),legs:pk(LEGS.length),tail:R()<.2?0:1+pk(COUNT.tail-1),wings:R()<.38?0:1+pk(WINGS.length-1),back:R()<.42?0:1+pk(COUNT.back-1),pat:pk(COUNT.pat),pal:pk(COUNT.pal),scale:.92+R()*.18,hs:R(),side:R()<.5?-1:1,ph:R()*TAU,mood:pk(6)};
if(g.body===7)g.legs=9;if(g.body===11)g.legs=7;
if(HEADS[g.head][1]&&HEADS[g.head][1].nomouth)g.mouth=12;
g.sc={body:1,head:1,eyes:1,mouth:1,top:1,arms:1,legs:1,tail:1,wings:1,back:1};g.hue=0;g.palB=-1;g.mix=0;g.twin=0;g.xarms=0;g.wpairs=1;g.tcount=1;g.rainbow=0;g.quirks=[];
return g}

/* ---------- RIG ---------- */
function eyeLay(n,F,ek){let r0=clamp(F.w*.46*ek*1.12,3.2,7.2);r0=Math.max(2.8,Math.min(r0,(n>=3?.55:.52)*F.w-1.15));if(n>=5)r0*=.8;const L=[];
if(n===1)L.push({x:F.x,y:F.y,r:clamp(F.w*.62*ek*1.1,3.8,Math.max(4,F.w*.78))});
else if(n===2)L.push({x:F.x-F.w*.52,y:F.y-F.h*.1,r:r0},{x:F.x+F.w*.52,y:F.y-F.h*.1,r:r0});
else if(n===3)L.push({x:F.x-F.w*.55,y:F.y+F.h*.1,r:r0*.9},{x:F.x+F.w*.55,y:F.y+F.h*.1,r:r0*.9},{x:F.x,y:F.y-F.h*.5,r:r0*.78});
else if(n===4)L.push({x:F.x-F.w*.6,y:F.y+F.h*.12,r:r0*.85},{x:F.x+F.w*.6,y:F.y+F.h*.12,r:r0*.85},{x:F.x-F.w*.25,y:F.y-F.h*.48,r:r0*.62},{x:F.x+F.w*.25,y:F.y-F.h*.48,r:r0*.62});
else{for(let i=-1;i<=1;i++)L.push({x:F.x+i*F.w*.62,y:F.y-F.h*.42,r:r0*.68});for(let i=-1;i<=1;i++)L.push({x:F.x+i*F.w*.62,y:F.y+F.h*.22,r:r0*.76})}
return L}
function build(g,stage,t,sk){
sk=sk||{};const sc=g.sc,K=n=>(sc[n]||1)*(sk[n]===undefined?1:sk[n]);
const ev=(stage-1)/2,ph=g.ph,br=Math.sin(t*2.6+ph),swy=Math.sin(t*1.7+ph*2);
const s=lerp(.8,1.06,ev)*g.scale*K('body'),hk=lerp(1.22,1,ev)*(.88+.24*g.hs)*(g.ec>=4&&!g.twin?1.15:1)*K('head'),ek=lerp(1.25,1,ev)*K('eyes');
const wingK=clamp((ev-.3)/.7,0,1)*1.1*K('wings'),backK=clamp((ev-.4)/.6,0,1)*K('back'),topK=lerp(.55,1.1,ev)*K('top'),tailK=lerp(.7,1.1,ev)*K('tail'),limK=lerp(.8,1.05,ev)*K('arms');
const leg=LEGS[g.legs][1],lk=clamp(K('legs'),.5,2),lift=leg.lift*lk,bot=GY-lift-(leg.float?(1+br)*1.4:0);
const A=BODIES[g.body][1](s,bot,t),S=A.sh.slice(),eyes=[];
leg.f(A,bot,s*clamp(lk,.7,1.6),t,ph,S);
const hd0=HEADS[g.head][1],hd=g.twin?(hd0||HEADS[1][1]):hd0,faces=[];let H;
if(hd){const hs=g.twin?[[-.62,.8],[.62,.8]]:[[0,1]];
hs.forEach(([off,kk],hi)=>{const rx=hd.rx*hk*s*kk,ry=hd.ry*hk*s*kk,hx=32+swy*.9+off*hd.rx*hk*s,hy=A.top-ry*.35-br*.3+(hi?Math.sin(t*2+ph)*.5:0),Hh={x:hx,y:hy,rx,ry};
if(hd.poly)S.push(P([[hx,hy-ry*1.05],[hx+rx,hy+ry*.7],[hx-rx,hy+ry*.7]],{b:K0,rnd:rx*.3}));else S.push(E(hx,hy,rx,ry,{b:K0}));
if(hd.ex)hd.ex(Hh,S);if(hi===0)H=Hh;
faces.push({H:Hh,F:{x:hx,y:hy+ry*(hd.fy!==undefined?hd.fy:.05),w:rx*.8,h:ry*.9,my:hy+ry*(hd.my||.5),mw:rx*(hd.mw||.5)}})})}
else{const v=A.hv;H={x:v.x+swy*.4,y:v.y,rx:v.rx,ry:v.ry};faces.push({H,F:{x:H.x,y:H.y+H.ry*.05,w:H.rx*.82,h:H.ry*.9,my:H.y+H.ry*.5,mw:H.rx*.5}})}
const el=[];faces.forEach(fc=>{let n=g.twin?2:g.ec;if(n>=4&&fc.F.w<9)n=n>=5?4:3;el.push(...eyeLay(n,fc.F,ek))});
if(g.top&&topK>.03)faces.forEach(fc=>TOPS[g.top][1](fc.H,topK*s*(g.twin?.8:1),t,ph,S,eyes,ek));
const armsF=ARMS[g.arms][1],swA=Math.sin(t*2.1+ph);
if(g.arms&&limK>.03)for(const sg of[-1,1]){armsF(sg,32+sg*A.sw,A.sy,limK*s,t,swA*sg,S,ph);for(let p=1;p<=g.xarms;p++)armsF(sg,32+sg*A.sw*(1-.1*p),A.sy+p*5.5*limK*s,limK*s*.92,t,Math.sin(t*2.1+ph+p*1.3)*sg,S,ph+p)}
if(wingK>.05&&g.wings)for(let p=0;p<g.wpairs;p++)for(const sg of[-1,1])WINGS[g.wings][1](sg,32+sg*A.sw*(.75-.05*p),A.sy+p*10*s,wingK*s*(p?.78:1),t,ph+(sg>0?0:.4)+p*1.1,S);
if(backK>.02&&g.back)BACKS[g.back][1](A,H,backK*s,t,ph,S);
if(g.tail&&tailK>.03)for(let q=0;q<g.tcount;q++)TAILS[g.tail][1](A,bot,s,tailK*s*(q?.9:1),t,ph+q*2.1,q===1?-g.side:g.side,S);
return{S,A,H,F:faces[0].F,faces,eyes:el.concat(eyes),br,ph}
}

function fitZ(g){const r=build(g,3,0);let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const s of r.S){if(s.z<-1.9&&false)continue;const q=lbox(s);a=Math.min(a,q[0]);b=Math.min(b,q[1]);c=Math.max(c,q[2]);d=Math.max(d,q[3])}
const w=Math.max(Math.abs(a-32),Math.abs(c-32))*2,h=GY+3-b;return clamp(Math.min(58/Math.max(w,1),56/Math.max(h,1)),.62,1.32)}

/* ---------- RENDER ---------- */
const IMG=new ImageData(N,N),COL=IMG.data,ID=new Int8Array(N*N),FLD=new Float32Array(G*G);
const LXv=-.5,LYv=-.7,LZv=.55,LLv=Math.hypot(LXv,LYv,LZv);
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16);
function hgt(d,R){return d>=0?0:R*Math.sqrt(1-(1-Math.min(1,-d/R))**2)}
function put(i,c,rank){const o=i*4;COL[o]=c[0];COL[o+1]=c[1];COL[o+2]=c[2];COL[o+3]=255;ID[i]=rank}
function sbox(s,w,pad){const q=lbox(s),xs=[],ys=[];for(const[x,y]of[[q[0],q[1]],[q[2],q[1]],[q[0],q[3]],[q[2],q[3]]]){xs.push(32+(x-32)*w.sx+w.ox);ys.push(GY-(GY-y)*w.sy+w.oy)}
return[Math.max(0,Math.floor(Math.min(...xs)-pad)),Math.max(0,Math.floor(Math.min(...ys)-pad)),Math.min(N-1,Math.ceil(Math.max(...xs)+pad)),Math.min(N-1,Math.ceil(Math.max(...ys)+pad))]}
function field(s,w,k,init){const pad=2+(k||0)*w.sm,bb=sbox(s,w,pad);
for(let y=bb[1];y<=bb[3];y++)for(let x=bb[0];x<=bb[2];x++){const lx=32+(x+.5-32-w.ox)/w.sx,ly=GY-(GY-(y+.5-w.oy))/w.sy,d=sdf(s,lx,ly)*w.sm,i=(y+1)*G+x+1;FLD[i]=k?smin(FLD[i],d,k*w.sm):d}
return bb}
function shadeIdx(i,x,y,R){const d=FLD[i],h=hgt(d,R),hl=hgt(FLD[i-1],R),hr=hgt(FLD[i+1],R),hu=hgt(FLD[i-G],R),hd=hgt(FLD[i+G],R);
const nx=-(hr-hl)*.5,ny=-(hd-hu)*.5,nz=1,v=(nx*LXv+ny*LYv+nz*LZv)/(Math.hypot(nx,ny,nz)*LLv);
return clamp(Math.floor(v*4.4+.2+(BAY[(y&3)*4+(x&3)]-.5)*.5),0,4)}
function paintShape(s,w,pal,rank,ctx){FLD.fill(1e3);const bb=field(s,w,0);const ramp=pal.r[s.m]||pal.r.skin,R=s.R*w.sm,pf=s.pf?PATS[s.pf==='scales'?4:5][1]:null;
for(let y=bb[1];y<=bb[3];y++)for(let x=bb[0];x<=bb[2];x++){const i=(y+1)*G+x+1;if(FLD[i]>=0)continue;let idx=shadeIdx(i,x,y,R);if(s.flat)idx=clamp(idx+1,2,4);let rp=ramp;
if(pf){const lx=32+(x+.5-32-w.ox)/w.sx,ly=GY-(GY-(y+.5-w.oy))/w.sy,pv=pf(lx,ly,ctx.seed,ctx);if(pv===2)idx=Math.max(0,idx-1);else if(pv===3)idx=Math.min(4,idx+1)}
put(y*N+x,rp[idx],rank)}}
function paintMass(shapes,w,pal,rank,ctx){FLD.fill(1e3);let x0=63,y0=63,x1=0,y1=0;
for(const s of shapes){const bb=field(s,w,s.b);x0=Math.min(x0,bb[0]);y0=Math.min(y0,bb[1]);x1=Math.max(x1,bb[2]);y1=Math.max(y1,bb[3])}
const pf=PATS[ctx.pat][1],bel=ctx.bel,R=7*w.sm,sk=pal.r.skin,fcs=ctx.faces;
for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=(y+1)*G+x+1;if(FLD[i]>=0)continue;let idx=shadeIdx(i,x,y,R);
const lx=32+(x+.5-32-w.ox)/w.sx,ly=GY-(GY-(y+.5-w.oy))/w.sy;let rp=sk;
const inBel=((lx-bel[0])/bel[2])**2+((ly-bel[1])/bel[3])**2<1;if(inBel)rp=pal.r.belly;
let pv=pf(lx,ly,ctx.seed,ctx);
let fq=1e9;for(const fc of fcs){const q=((lx-fc.x)/fc.rx)**2+((ly-fc.y)/fc.ry)**2;if(q<fq)fq=q}if(fq<1){pv=0;rp=sk;const lum=(sk[2][0]*.3+sk[2][1]*.59+sk[2][2]*.11)/255,pi=lum<.42?3:2;idx=fq<.6?pi:(idx<pi?Math.max(idx,pi-1):Math.min(idx,pi+1))}
if(pv===1&&!inBel)rp=pal.r.accent;else if(pv===2)idx=Math.max(0,idx-1);else if(pv===3)idx=Math.min(4,idx+1);else if(pv===4){rp=pal.r.glow;idx=Math.max(idx,3)}
put(y*N+x,rp[idx],rank)}}

function mixPx(i,c,t){const o=i*4;COL[o]=COL[o]+(c[0]-COL[o])*t;COL[o+1]=COL[o+1]+(c[1]-COL[o+1])*t;COL[o+2]=COL[o+2]+(c[2]-COL[o+2])*t}
function drawEye(e,type,X,Y,R,mood,bl,look,pal,t,ph,stalk,Z){
if(type==='Beady')R*=.74;
const Rx=R,Ry=R*1.08,side=X<32?1:-1,eyeR=pal.eye,lid=pal.r.skin[2];
for(let y=Math.floor(Y-Ry-1);y<=Math.ceil(Y+Ry+1);y++)for(let x=Math.floor(X-Rx-1);x<=Math.ceil(X+Rx+1);x++){
if(x<0||y<0||x>=N||y>=N)continue;const i=y*N+x;if(ID[i]<0&&!stalk)continue;
const u=(x+.5-X)/Rx,v=(y+.5-Y)/Ry,r2=u*u+v*v;if(r2>1.15)continue;const r=Math.sqrt(r2);let c;
if(r>.84)c=INK;else{
c=v>.5?SCL2:SCL;
let lx=look.x*.36,ly=look.y*.36;if(type==='Googly'){lx=Math.sin(t*5+ph+side)*.35;ly=Math.cos(t*4.3+ph)*.3}
if(mood.cross){lx=-side*.32;ly=.1}
const du=u-lx,dv=v-ly,dd=Math.hypot(du,dv),pk=mood.pupil;
const iris=(rad)=>dd<rad?(dv<-.25?eyeR[1]:(dv>.3?eyeR[3]:eyeR[2])):null;
switch(type){
case'Round':{const q=iris(.62);if(q)c=q;if(dd<.3*pk)c=INK;break}
case'Shiny':{const q=iris(.74);if(q)c=q;if(dd<.38*pk)c=INK;if(Math.hypot(du+.3,dv+.32)<.2)c=SCL;if(Math.hypot(du-.28,dv-.3)<.12)c=SCL;break}
case'Slit':{const q=iris(.8);if(q)c=mixc(eyeR[3],[255,214,70],.6);if(dd<.8&&Math.abs(du)<.13*pk)c=INK;break}
case'Goat':{const q=iris(.82);if(q)c=mixc(eyeR[3],[255,214,70],.6);if(Math.abs(dv)<.15*pk+.05&&Math.abs(du)<.5)c=INK;break}
case'Beady':c=dd<.9?INK:INK;if(Math.hypot(u+.3,v+.3)<.2)c=SCL;break;
case'Glow':c=dd<.95?(dd<.45?eyeR[4]:eyeR[3]):INK;break;
case'Spiral':{const q=iris(.9);if(q){const a=Math.atan2(dv,du)+dd*7+t*3;c=Math.sin(a*1)>.1?INK:eyeR[3]}break}
case'Square':{const q=iris(.66);if(q)c=q;if(Math.abs(du)<.28*pk&&Math.abs(dv)<.28*pk)c=INK;break}
case'Target':{if(dd<.85)c=((Math.floor(dd*4.2))&1)?eyeR[2]:INK;if(dd<.2)c=INK;break}
case'Cat':{const q=iris(.8);if(q)c=mixc(eyeR[3],[120,255,160],.35);if(Math.abs(du)<.12*pk&&dd<.8)c=INK;break}
case'Googly':{if(dd<.34*pk+.1)c=INK;break}
case'Lidded':{const q=iris(.6);if(q)c=q;if(dd<.28*pk)c=INK;if(v<-.1)c=lid;if(Math.abs(v+.1)<.13)c=INK;break}
}
if(type!=='Beady'&&type!=='Glow'&&type!=='Target'&&type!=='Spiral'&&type!=='Googly'&&type!=='Lidded'&&dd<.8&&Math.hypot(du+.28,dv+.32)<.15)c=SCL}
// lids
const inn=u*side,lidT=Math.max(mood.lidT,bl);
if(lidT>.02){const cut=-1+2*lidT+mood.slant*inn*.9;if(v<cut)c=lid;else if(v<cut+.34)c=INK}
if(lidT>.8&&Math.abs(v-(.1+.4*u*u))<.3)c=INK;
if(mood.lidB>.05){const vb=lerp(1.3,-.15,mood.lidB)+.9*u*u;if(v>vb)c=lid;else if(v>vb-.34)c=INK}
const o=i*4;COL[o]=c[0];COL[o+1]=c[1];COL[o+2]=c[2];COL[o+3]=255;if(stalk&&ID[i]<0)ID[i]=3}}

function drawMouth(mv,MX,MY,HW,mood,pal,Z){
const cu=clamp(mv.curve+mood.curve,-2,2),op=clamp(mv.open+mood.open*.9-(mv.open>0?0:0),0,1.6),skin=pal.r.skin,INT=[84,16,38],TNG=[232,98,122],WH=[250,246,236];
for(let y=Math.floor(MY-5);y<=Math.ceil(MY+HW*.9+4);y++)for(let x=Math.floor(MX-HW-3);x<=Math.ceil(MX+HW+3);x++){
if(x<0||y<0||x>=N||y>=N)continue;const i=y*N+x;if(ID[i]<0)continue;
let u=(x+.5-MX)/HW;const au=Math.abs(u);let c=null;
if(mv.round){const rx=HW*.55*(.6+op*.5),ry=rx*1.1,q=((x+.5-MX)/rx)**2+((y+.5-(MY+ry*.4))/ry)**2;if(q<1.25&&q>.75)c=INK;else if(q<=.75)c=INT;if(c){const o=i*4;COL[o]=c[0];COL[o+1]=c[1];COL[o+2]=c[2]}continue}
if(au>1.02&&!mv.tusk)continue;
let cc=cu;let uu=u;if(mv.cat){uu=(au*2-1);cc=cu;}
const cv=cc*(1-uu*uu)*HW*.26,yc=y+.5-(MY+cv),od=op*Math.pow(Math.max(0,1-u*u),.6)*HW*.5*(mv.cat?0:1);
if(au<=1.02){
 if(yc>0&&yc<od)c=INT;
 if(mv.tongue&&yc>od*.35&&yc<od+1.2&&au<.62&&od>1.5)c=TNG;
 if(mv.teeth==='flat'&&yc>0&&yc<1.9&&od>.8&&au<.88)c=WH;
 if(mv.teeth==='jag'&&yc>0&&od>.8&&yc<2.6-(((Math.floor(u*HW*.55+50))&1)?1.8:0)&&au<.9)c=WH;
 if(mv.teeth==='fang'&&Math.abs(au-.55)<.2&&yc>0&&yc<3.4-Math.abs(au-.55)*14)c=WH;
 if(mv.buck&&au<.24&&yc>0&&yc<3.6)c=WH;
 if(Math.abs(yc)<.62||(od>1&&Math.abs(yc-od)<.6&&au<.97))c=INK;
 if(mv.stitch&&Math.abs(yc)<2.2&&((Math.floor(u*HW*.9+50))%3===0))c=INK;
 if(mv.cat&&Math.abs(u)<.04&&yc>-2&&yc<.5)c=INK}
if(mv.tusk&&Math.abs(au-.95)<.22&&yc<1&&yc>-5+Math.abs(au-.95)*14)c=WH;
if(!c&&!mv.cat&&au<.85&&od<1&&yc>.62&&yc<1.7)c=skin[4];if(c){const o=i*4;COL[o]=c[0];COL[o+1]=c[1];COL[o+2]=c[2]}}}

function mkInst(g,seed,stage){const c=JSON.parse(JSON.stringify(g));return{g:c,base:JSON.parse(JSON.stringify(g)),mods:[],seed,stage:stage||1,Z:fitZ(c),moodName:'neutral',cur:Object.assign({},MOODS.neutral),look:{x:0,y:0,tx:0,ty:0,next:0},blink:{start:-9,next:1.5},tapT:-9,nextMood:3,lock:false,last:0,rnd:mulb(seed^0x9e3779b1),name:mkName(seed),fx:null,react:null,nextHic:3,hopT:-9}}
function newInst(seed){return mkInst(genome(seed),seed,1)}
function mkName(seed){const R=mulb(seed*7+3),a=['Glo','Mor','Zib','Blor','Skru','Pim','Dre','Quo','Fluff','Gnar','Wub','Snik','Mu','Vor','Bis'],b=['ptik','mo','zle','bo','nk','ra','dle','gg','ooz','ssy','p','bble'],c=['','','y','ie','us','o'];return a[Math.floor(R()*a.length)]+b[Math.floor(R()*b.length)]+c[Math.floor(R()*c.length)]}
function setMood(inst,name,lock){inst.moodName=name;inst.lock=!!lock}
function update(inst,t){const dt=clamp(t-inst.last,0,.2);inst.last=t;const R=inst.rnd;
if(inst.fx&&t>inst.fx.t0+inst.fx.dur){inst.g=inst.fx.g2;inst.Z=inst.fx.Z2;inst.fx=null}
const g=inst.g,tap=t-inst.tapT,rc=inst.react;let target=MOODS[inst.moodName];
if(inst.fx&&t-inst.fx.t0<.9)target=MOODS.surprised;
else if(tap>=0&&tap<.9)target=MOODS.surprised;
else if(rc&&t>=rc.from&&t<rc.until)target=MOODS[rc.mood];
else if(!inst.lock&&t>inst.nextMood){const list=['neutral','neutral','happy','happy','angry','sleepy','derp','surprised'];inst.moodName=list[Math.floor(R()*list.length)];inst.nextMood=t+3+R()*4}
const k=1-Math.exp(-dt*8);for(const key in MOODS.neutral)inst.cur[key]+=(target[key]-inst.cur[key])*k;
inst.cur.cross=(inst.moodName==='derp'||g.quirks.includes('derp'))&&!(tap>=0&&tap<.9);
const L=inst.look;if(t>L.next){const a=R()*TAU,r=Math.sqrt(R())*.95;L.tx=Math.cos(a)*r;L.ty=Math.sin(a)*r*.7;L.next=t+1.2+R()*2.2}const kl=1-Math.exp(-dt*9);L.x+=(L.tx-L.x)*kl;L.y+=(L.ty-L.y)*kl;
if(t>inst.blink.next){inst.blink.start=t;inst.blink.next=t+2.4+R()*3.6}
if(g.quirks.includes('hiccup')&&t>inst.nextHic){inst.hopT=t;inst.nextHic=t+2.5+R()*4}}
const SHRINK={head:.5,top:.08,arms:.08,tail:.08,wings:.08,back:.08};
const easeE=q=>q<=0?0:q>=1?1:Math.pow(2,-9*q)*Math.sin((q*10-.75)*TAU/3)+1;
function fxInfo(inst,t){const fx=inst.fx;if(!fx)return null;const tt=t-fx.t0,sk={},A=.9,resh=fx.kind==='reshape'||fx.kind==='giant';let g,Z,shake=0,flash=0;
if(tt<A){g=fx.g1;Z=fx.Z1;const p=clamp(tt/A,0,1);shake=p*p*2.4;flash=Math.pow(p,2.4);if(!resh&&SHRINK[fx.slot]!==undefined)sk[fx.slot]=Math.max(SHRINK[fx.slot],1-p*p)}
else{g=fx.g2;Z=fx.Z2;const q=(tt-A)/.85,pop=easeE(q);flash=Math.max(0,1-(tt-A)/.5);
if(resh)sk[fx.slot]=lerp(fx.oldMult/fx.newMult,1,pop);else if(SHRINK[fx.slot]!==undefined)sk[fx.slot]=Math.max(SHRINK[fx.slot],pop);
shake=tt-A<.25?(1-(tt-A)/.25)*2:0}
return{g,Z,sk,shake,flash,tt}}
function blendPx(i,c,a){const o=i*4,al=a/255;if(COL[o+3]===0){COL[o]=c[0];COL[o+1]=c[1];COL[o+2]=c[2];COL[o+3]=a;return}COL[o]+=(c[0]-COL[o])*al;COL[o+1]+=(c[1]-COL[o+1])*al;COL[o+2]+=(c[2]-COL[o+2])*al}
function drawFx(inst,fxi){const fx=inst.fx,tt=fxi.tt,tier=fx.mod.tier,cols=tier==='chaos'?[[255,170,60],[255,92,60],[255,230,120]]:[[196,182,214],[160,146,184],[226,216,238]];
for(let k=0;k<12;k++){const tk=tt-.15-k*.06;if(tk<0||tk>1.5)continue;const cx=32+Math.cos(k*2.4+1)*(9+tk*9),cy=GY-22+Math.sin(k*1.9)*9-tk*13,rad=1.6+(k%3)*.9+tk*1.8,a=Math.round(200*(1-tk/1.5)),c=cols[k%3];
for(let y=Math.floor(cy-rad);y<=cy+rad;y++)for(let x=Math.floor(cx-rad);x<=cx+rad;x++){if(x<0||y<0||x>=N||y>=N)continue;if((x+.5-cx)**2+(y+.5-cy)**2<rad*rad)blendPx(y*N+x,c,a)}}
if(tier!=='minor'){const q=(tt-.9)/.5;if(q>0&&q<1){const L=q*28,cx=32,cy=GY-24;for(let r=0;r<14;r++){const ang=r*TAU/14+.2;for(let d=Math.max(0,L-7);d<L;d+=.5){const x=Math.round(cx+Math.cos(ang)*d),y=Math.round(cy+Math.sin(ang)*d);if(x>=0&&y>=0&&x<N&&y<N){const c=r%2?[255,230,120]:[255,150,60],o=(y*N+x)*4;COL[o]=c[0];COL[o+1]=c[1];COL[o+2]=c[2];COL[o+3]=255}}}}}}
function render(inst,t){
const fxi=fxInfo(inst,t),g=fxi?fxi.g:inst.g,pal=getPal(g,t);
const rig=build(g,inst.stage,t,fxi?fxi.sk:null),tap=t-inst.tapT;
let sqx=1,sqy=1,oy=0;if(tap>=0&&tap<2){const e=Math.exp(-tap*3.4);sqx=1+.2*e*Math.cos(tap*17);sqy=1-.2*e*Math.cos(tap*17);oy=-Math.abs(Math.sin(tap*8))*7*Math.exp(-tap*2.6)}
const hp=t-(inst.hopT||-9);if(hp>=0&&hp<.4)oy-=Math.sin(hp/.4*Math.PI)*3.5;
let oxs=0;if(inst.jit)oxs=Math.round(Math.sin(t*70)*inst.jit);if(fxi&&fxi.shake>0){oxs=Math.round(Math.sin(t*70)*fxi.shake);oy+=Math.round(Math.cos(t*53)*fxi.shake*.5)}
const br=rig.br,Z=fxi?fxi.Z:inst.Z,w={sx:Z*sqx*(1-.012*br),sy:Z*sqy*(1+.026*br),ox:oxs,oy:oy};w.sm=(w.sx+w.sy)/2;
COL.fill(0);ID.fill(-1);
// shadow
const sw=(rig.A.hw*1.4+4)*w.sx*.8*(1-(-oy)/30);for(let y=GY-1;y<=GY+3;y++)for(let x=0;x<N;x++){const dx=(x+.5-32)/sw,dy=(y+.5-(GY+1.2))/2.3;if(dx*dx+dy*dy<1){const i=y*N+x,o=i*4;COL[o]=16;COL[o+1]=6;COL[o+2]=30;COL[o+3]=110;ID[i]=-2}}
const S=rig.S.slice().sort((a,b)=>a.z-b.z),ctx={seed:g.seed%97,pat:g.pat,bel:rig.A.bel,hood:rig.A.top+(rig.A.cy-rig.A.top)*.9,faces:rig.faces.map(c=>({x:c.F.x,y:c.F.y+c.F.h*.18,rx:c.F.w*1.35,ry:c.F.h*1.45}))};
let rank=0;const ranks=[];let mi=0;
for(let i=0;i<S.length;){let j=i;const z=S[i].z;if(z!==0){paintShape(S[i],w,pal,rank,ctx);rank++;i++;continue}
const grp=[];while(j<S.length&&S[j].z===0){grp.push(S[j]);j++}paintMass(grp,w,pal,rank,ctx);mi=rank;rank++;i=j}
// face
const fw=p=>[32+(p.x-32)*w.sx+w.ox,GY-(GY-p.y)*w.sy+w.oy];
const lookv=inst.look,mood=inst.cur,bt=t-inst.blink.start,bl=bt>=0&&bt<.17?Math.sin(bt/.17*Math.PI):0,etype=EYES[g.eyes];
for(const e of rig.eyes){const p=fw(e),er=e.r*w.sm,ty=er<4.2?(SIMPLE[etype]||etype):etype;drawEye(e,ty,p[0],p[1],e.r*w.sm,mood,bl,lookv,pal,t,g.ph,e.stalk,Z)}
if(!g.quirks.includes('nobrows'))for(const e of rig.eyes){if(e.stalk)continue;const p=fw(e),R=e.r*w.sm,side=p[0]<32?1:-1,bc=mixc(pal.r.skin[0],INK,.55);for(let k=-1;k<=1;k+=.25){const u=k*1.0,inn=u*side,bx=p[0]+u*R*1.05,by=p[1]-R*1.38+inn*mood.slant*R*.55-mood.lift*R*.45+(1-u*u)*(mood.lidB>.3?-R*.25:0),xi=Math.round(bx-.5),yi=Math.round(by-.5);if(xi>=0&&yi>=0&&xi<N&&yi<N&&ID[yi*N+xi]>=0){const o=(yi*N+xi)*4;COL[o]=bc[0];COL[o+1]=bc[1];COL[o+2]=bc[2];if(R>3.2){const y2=yi-1;if(y2>=0&&ID[y2*N+xi]>=0){const o2=(y2*N+xi)*4;COL[o2]=bc[0];COL[o2+1]=bc[1];COL[o2+2]=bc[2]}}}}}
const mv=MOUTHS[g.mouth][1],mk=g.sc.mouth*((fxi&&fxi.sk.mouth!==undefined)?fxi.sk.mouth:1);if(!mv.none&&mk>.25)for(const fc of rig.faces){const F=fc.F,p=fw({x:F.x,y:F.my});drawMouth(mv,p[0],p[1],clamp(F.mw*mv.w/.55*w.sm*1.12*mk,2.8,11*Math.max(1,mk)),mood,pal,Z)}
// outline
const ids=ID.slice();
for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,m=ids[i];
const a=x>0?ids[i-1]:-1,b=x<N-1?ids[i+1]:-1,c=y>0?ids[i-N]:-1,d=y<N-1?ids[i+N]:-1;
if(m<0){if(a>=0||b>=0||c>=0||d>=0){put(i,INK,-1);ID[i]=-1}}
else{const mx=Math.max(a,b,c,d);if(mx>m)mixPx(i,INK,.62)}}
// sparkles on boss form
if(inst.stage>=3||g.quirks.includes('sparkle')){const gc=pal.r.glow[4];for(let k=0;k<7;k++){const a=t*.9+k*.9,rr=22+Math.sin(t*1.3+k*2)*5,x=Math.round(32+Math.cos(a)*rr),y=Math.round(GY-24+Math.sin(a*1.3)*20-Math.abs(Math.sin(t*2+k))*3);const tw=Math.sin(t*6+k*3)>-.3;if(!tw)continue;for(const[dx,dy]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy;if(xx>=0&&yy>=0&&xx<N&&yy<N&&ID[yy*N+xx]<0){const o=(yy*N+xx)*4;COL[o]=gc[0];COL[o+1]=gc[1];COL[o+2]=gc[2];COL[o+3]=dx||dy?150:255}}}}
if(fxi){if(fxi.flash>.02)for(let i=0;i<N*N;i++)if(COL[i*4+3]===255)mixPx(i,[255,255,255],fxi.flash*.92);drawFx(inst,fxi)}
return IMG}


/* ---------- MUTATIONS ---------- */
const SLOTS=[['body','Body'],['head','Head'],['eyes','Eyes'],['mouth','Mouth'],['top','Head gear'],['arms','Arms'],['legs','Legs'],['tail','Tail'],['wings','Wings'],['back','Back'],['pat','Skin'],['pal','Colors']];
const SLB=Object.fromEntries(SLOTS);
const COUNT={body:BODIES.length,head:HEADS.length,eyes:EYES.length,mouth:MOUTHS.length,top:TOPS.length,arms:ARMS.length,legs:LEGS.length,tail:TAILS.length,wings:WINGS.length,back:BACKS.length,pat:PATS.length,pal:PALS.length};
const NAMEOF={body:v=>BODIES[v][0],head:v=>HEADS[v][0],eyes:v=>EYES[v],mouth:v=>MOUTHS[v][0],top:v=>TOPS[v][0],arms:v=>ARMS[v][0],legs:v=>LEGS[v][0],tail:v=>TAILS[v][0],wings:v=>WINGS[v][0],back:v=>BACKS[v][0],pat:v=>PATS[v][0],pal:v=>PALS[v][0]};
const OPTIONAL=new Set(['head','top','arms','tail','wings','back']);
const QUIRKS=[['derp','Permanent derp eyes'],['nobrows','Burnt eyebrows'],['hiccup','Hiccups'],['sparkle','Sparkle trail']];
const ELEMENTS=['Poison','Fire','Ice','Candy','Bog','Void','Gold','Slime','Rust','Spore','Water','Bone','Lava','Moss','Sugar','Neon'];
const pickOther=(cur,n,R,min)=>{min=min||0;if(n-min<=1)return min;let v;do{v=min+Math.floor(R()*(n-min))}while(v===cur);return v};
function applyOne(g,m){switch(m.kind){
case'reshape':case'giant':g.sc[m.slot]=clamp(g.sc[m.slot]*m.mult,.5,2.3);break;
case'recolor':g.hue+=m.hue;break;
case'reskin':g.pat=m.val;break;
case'swap':case'add':g[m.slot]=m.val;if(m.slot==='body'){if(m.val===7)g.legs=9;if(m.val===11)g.legs=7}break;
case'remove':g[m.slot]=0;break;
case'eyecount':g.ec=clamp(g.ec+m.d,1,4);break;
case'multiarm':if(!g.arms)g.arms=m.val;g.xarms=2;break;
case'twin':g.twin=1;break;
case'doublewing':if(!g.wings)g.wings=m.val;g.wpairs=2;break;
case'manyeyes':g.ec=6;break;
case'triptail':if(!g.tail)g.tail=m.val;g.tcount=3;break;
case'rainbow':g.rainbow=1;break;
case'quirk':if(!g.quirks.includes(m.q))g.quirks.push(m.q);break}}
function applyMods(base,mods){const g=JSON.parse(JSON.stringify(base));g.quirks=[];for(const m of mods)applyOne(g,m);return g}
function describe(m){const L=SLB[m.slot];switch(m.kind){
case'reshape':return L+(m.mult>1?' enlarged':' shrunk')+' x'+m.mult.toFixed(2);
case'reskin':return'Skin: '+m.from+' to '+m.to;
case'recolor':return'Colors shifted '+Math.round(m.hue)+' degrees';
case'eyecount':return'Eyes '+(m.d>0?'+1':'-1');
case'add':return L+' added: '+m.to;
case'remove':return L+' removed ('+m.from+')';
case'swap':return L+': '+m.from+' to '+m.to;
case'giant':return'Giant '+L.toLowerCase()+' x'+m.mult.toFixed(1);
case'twin':return'Twin heads';case'manyeyes':return'Six eyes';case'multiarm':return'Six arms';case'triptail':return'Triple tail';case'doublewing':return'Double wings';case'rainbow':return'Rainbow skin';
default:return m.label||m.kind}}
function rollMutation(g,o,R){
const tg=o.target&&o.target!=='any'?o.target:null;let slot;
if(tg&&(o.acc>=.8||R()<o.acc))slot=tg;else slot=SLOTS[Math.floor(R()*SLOTS.length)][0];
const pw=o.power,ht=o.heat,wMin=.6-.45*pw,wMaj=.3+.2*pw,wCha=.1+.25*pw+.3*ht*ht,r=R()*(wMin+wMaj+wCha);
let tier=r<wMin?'minor':(r<wMin+wMaj?'major':'chaos');if(o.force)tier=o.force;
const absent=OPTIONAL.has(slot)&&!g[slot],nm=NAMEOF[slot],m={id:Math.floor(R()*1e9),tier,slot,hit:!!tg&&slot===tg};
if(absent&&tier==='minor')m.tier=tier='major';
const addRand=()=>1+Math.floor(R()*(COUNT[slot]-1));
if(tier==='minor'){
if(slot==='pat'){m.kind='reskin';m.val=pickOther(g.pat,COUNT.pat,R);m.from=nm(g.pat);m.to=nm(m.val)}
else if(slot==='pal'){m.kind='recolor';m.hue=(35+R()*50)*(R()<.5?-1:1)}
else{m.kind='reshape';const mag=.18+.2*ht+R()*.18;m.mult=Math.exp((R()<(o.down===undefined?.5:o.down)?-1:1)*mag)}}
else if(tier==='major'){
if(slot==='eyes'&&R()<.5){m.kind='eyecount';m.d=g.ec>=4?-1:(g.ec<=1?1:(R()<.5?-1:1))}
else if(absent){m.kind='add';m.val=addRand();m.from='none';m.to=nm(m.val)}
else if(OPTIONAL.has(slot)&&!o.noRemove&&R()<.25){m.kind='remove';m.from=nm(g[slot])}
else{m.kind='swap';m.val=pickOther(g[slot],COUNT[slot]-(slot==='mouth'?1:0),R,OPTIONAL.has(slot)?1:0);m.from=nm(g[slot]);m.to=nm(m.val)}}
else{
const ch={body:'giant',head:g.twin?'giant':'twin',eyes:g.ec>=6?'giant':'manyeyes',mouth:'giant',top:'giant',arms:'multiarm',legs:'giant',tail:'triptail',wings:'doublewing',back:'giant',pat:'rainbow',pal:'rainbow'}[slot];
if(ch==='giant'&&OPTIONAL.has(slot)&&!g[slot]){m.kind='add';m.tier='major';m.val=addRand();m.from='none';m.to=nm(m.val)}
else if(ch==='rainbow'&&g.rainbow){m.kind='recolor';m.tier='minor';m.hue=90}
else{m.kind=ch;m.mult=1.55+R()*.4;if(ch==='multiarm'||ch==='triptail'||ch==='doublewing')m.val=addRand()}}
m.label=describe(m);return m}
const CAPS={
reshape_up:['{S} had a growth spurt.','{S} is now a size larger. Nobody measured.','{S} absorbed something it should not have.'],
reshape_down:['{S} shrank in the wash.','{S} is on a diet it did not choose.','{S} is feeling a little compact.'],
recolor:['Color me surprised.','The paint job was not part of the plan.','New season, new shade.'],
reskin:['Skin changed. The mirror disagrees.','A fresh coat of weird.','Pattern update installed.'],
eyecount:['Eye count adjusted without anyone being consulted.','Depth perception: unclear.'],
add:['{S} installed. Instructions not included.','{S} appeared. HR is looking into it.','Surprise {s}! Nobody ordered this.'],
remove:['{S}: gone. Nobody knows where.','The {s} left a note. It says brb.','{S} has retired early.'],
swap:['{S} swapped. Warranty void.','Out with the old {s}, in with the weird.','{S} replaced. The old one was keeping secrets.'],
giant:['{S} has opinions about its size now.','{S} is now structurally concerning.','{S} went to the gym. Only that one.'],
twin:['Two heads. Zero agreement.','Now there are two of them, and both are confused.'],
manyeyes:['Eye count: unwise.','Six eyes, one blink. Somehow.'],
multiarm:['Arms: yes. How many? Yes.','High fives are now a team sport.'],
triptail:['Tail times three. Nobody asked.','The tails have formed a union.'],
doublewing:['Wings: now with seconds.','Flight is no longer a rumor.'],
rainbow:['Skin is now a light show.','Please do not stare at the creature directly.']};
const pk=(a,R)=>a[Math.floor(R()*a.length)];
function caption(m,R){const key=m.kind==='reshape'?(m.mult>1?'reshape_up':'reshape_down'):m.kind;const S=SLB[m.slot];return pk(CAPS[key]||CAPS.swap,R).replace('{S}',S).replace('{s}',S.toLowerCase())}
function doMutation(inst,o,t){
const R=mulb((Math.random()*1e9)|0),g1=inst.g,Z1=inst.Z,mods0=inst.mods,st1=statsOf(g1,mods0,inst.stage);
const mod=rollMutation(o.rollG||g1,o,R);let mods=mods0.slice(),faded=null;
if(mod.tier==='chaos'){const ci=mods.findIndex(m=>m.tier==='chaos');if(ci>=0){faded=mods[ci];mods.splice(ci,1)}}
mods.push(mod);
while(mods.filter(m=>m.kind!=='quirk').length>(o.cap||inst.stage)){const oi=mods.findIndex(m=>m.kind!=='quirk'&&m!==mod);if(oi<0)break;const gone=mods.splice(oi,1)[0];faded=faded||gone}
let quirk=null;const qn=mods.filter(m=>m.kind==='quirk').length;
if(R()<o.heat*.55&&qn<3){const free=QUIRKS.filter(q=>!mods.some(m=>m.q===q[0]));if(free.length){const q=pk(free,R);quirk={kind:'quirk',tier:'quirk',q:q[0],label:q[1],slot:'quirk'};mods.push(quirk)}}
const g2=applyMods(inst.base,mods),Z2=fitZ(g2);inst.mods=mods;
inst.fx={t0:t,dur:o.dur||2.5,g1,g2,Z1,Z2,slot:mod.slot,kind:mod.kind,mod,oldMult:g1.sc[mod.slot]||1,newMult:g2.sc[mod.slot]||1};
const rm=mod.tier==='minor'?'happy':(mod.tier==='major'?pk(['surprised','happy','derp'],R):pk(['derp','surprised','angry'],R));
inst.react={mood:rm,from:t+.9,until:t+3.6};inst.tapT=t+.9;
return{mod,quirk,faded,g1,g2,Z1,Z2,mods:mods.slice(),stats1:st1,stats2:statsOf(g2,mods,inst.stage),caption:caption(mod,R),t0:t}}
function setStage(inst,stage){inst.stage=stage;const out=[];while(inst.mods.filter(m=>m.kind!=='quirk').length>stage){const i=inst.mods.findIndex(m=>m.kind!=='quirk');out.push(inst.mods.splice(i,1)[0])}inst.g=applyMods(inst.base,inst.mods);inst.Z=fitZ(inst.g);inst.fx=null;return out}
const TIERR={chaos:3,major:2,minor:1};
function fuse(a,b,t){const seed=(Math.random()*1e9)|0,R=mulb(seed),A=a.base,B=b.base,c=JSON.parse(JSON.stringify(A));
for(const k of['body','head','eyes','mouth','top','arms','legs','tail','wings','back','pat'])c[k]=R()<.5?A[k]:B[k];
c.scale=(A.scale+B.scale)/2;c.hs=(A.hs+B.hs)/2;for(const k in c.sc)c.sc[k]=(A.sc[k]+B.sc[k])/2;
c.ec=clamp(Math.round((A.ec+B.ec)/2+(R()-.5)*1.4),1,4);c.pal=R()<.5?A.pal:B.pal;c.palB=c.pal===A.pal?B.pal:A.pal;c.mix=c.palB===c.pal?0:.5;c.hue=(A.hue+B.hue)/2;
c.seed=seed;c.ph=R()*TAU;c.side=R()<.5?A.side:B.side;c.mood=0;
if(c.body===7)c.legs=9;if(c.body===11)c.legs=7;
const inh=a.mods.concat(b.mods).filter(m=>m.kind!=='quirk').sort((x,y)=>TIERR[y.tier]-TIERR[x.tier]).slice(0,1);
const child=mkInst(c,seed,2);child.mods=inh.slice();child.g=applyMods(child.base,child.mods);child.Z=fitZ(child.g);
const bonus=doMutation(child,{target:null,acc:.5,power:.5,heat:.35},t);return{child,bonus,inherited:inh[0]||null}}

/* ---------- STATS ---------- */
const FX={
body:{0:{HP:4},1:{HP:3,Luck:1},2:{HP:4},3:{HP:3,Defense:1},4:{HP:5,Defense:2},5:{HP:4,Stealth:1},6:{HP:3,Luck:1},7:{Speed:2,Stealth:2},8:{Speed:3,Scout:1},9:{HP:6},10:{Defense:3,Luck:2},11:{Stealth:3},12:{HP:3,Defense:1}},
head:{1:{Scout:1},2:{Speed:1,Stealth:1},3:{Scout:2},4:{Scout:2},5:{Attack:2},6:{Stealth:2},7:{Attack:1,Luck:1},8:{Luck:2},9:{Defense:1},10:{Attack:1},11:{Scout:2,Flight:1},12:{HP:2,Stealth:1}},
top:{1:{Attack:4},2:{Attack:4},3:{Attack:5},4:{Attack:3,Luck:2},5:{Attack:4},6:{Scout:2},7:{Scout:2,Speed:1},8:{Scout:2,Stealth:1},9:{HP:2},10:{Scout:1,Stealth:1},11:{Stealth:2,Luck:1},12:{Attack:1,Luck:1},13:{Scout:3},14:{Luck:4},15:{Scout:4},16:{HP:3},17:{Luck:3}},
arms:{1:{Attack:1},2:{Attack:2},3:{Attack:3},4:{Attack:2,Stealth:1},5:{Attack:4,Defense:1},6:{Attack:3,Defense:1},7:{Luck:1},8:{Attack:3},9:{Stealth:2,Attack:1},10:{Speed:2}},
legs:{0:{Speed:2,Defense:1},1:{Speed:5},2:{Speed:4,Attack:1},3:{Speed:2,Attack:2},4:{Speed:2,Stealth:1},5:{Stealth:2,Speed:1},6:{Speed:4,Defense:1},7:{Stealth:4,Flight:2},8:{Flight:4,Speed:1},9:{Defense:2,Stealth:2},10:{Defense:3},11:{Speed:3}},
tail:{1:{Speed:1,Attack:1},2:{Attack:2,Defense:1},3:{Stealth:2},4:{Speed:2},5:{Attack:2,Luck:1},6:{Attack:4},7:{Attack:4},8:{Attack:3},9:{Stealth:2,Speed:1},10:{Luck:2,Speed:1},11:{Speed:2,Stealth:1},12:{Luck:2}},
wings:{1:{Flight:4},2:{Flight:6,Attack:1},3:{Flight:4,Luck:1},4:{Flight:3,Stealth:1},5:{Flight:3,Luck:2},6:{Flight:3,Defense:1},7:{Flight:4,Attack:2},8:{Flight:1},9:{Flight:5,Luck:2}},
back:{1:{Defense:3,Attack:1},2:{Speed:2},3:{Defense:5},4:{Defense:2,Luck:1},5:{Luck:2,Attack:2},6:{Speed:2,Flight:1},7:{Attack:3},8:{Stealth:1,Scout:1}},
mouth:{2:{Attack:1},3:{Attack:3},4:{Attack:2},7:{Luck:1},8:{Attack:2},10:{Attack:3}},
pat:{4:{Defense:2},5:{Stealth:1,Defense:1},6:{Stealth:3},1:{Stealth:1},2:{Stealth:1},9:{Stealth:1},10:{Luck:1},12:{Stealth:2}}};
function statsOf(g,mods,stage){
const st={HP:10+((stage||1)-1)*5,Attack:0,Defense:0,Speed:0,Flight:0,Stealth:0,Scout:0,Luck:0},tm={};
(mods||[]).forEach(m=>{if(m.kind==='quirk')return;const v=m.tier==='chaos'?1.2:m.tier==='major'?.6:.25;tm[m.slot]=Math.max(tm[m.slot]||0,v)});
const add=(slot,eff)=>{if(!eff)return;const k=(1+(tm[slot]||0))*clamp(g.sc[slot]||1,.6,2.3);for(const s in eff)st[s]+=eff[s]*k};
for(const sl of['body','head','top','arms','legs','tail','wings','back','mouth','pat'])add(sl,FX[sl][g[sl]]);
add('eyes',{Scout:g.ec*1.2});
if(g.xarms)st.Attack+=3*(1+(tm.arms||0));if(g.tcount>1)st.Attack+=2;if(g.twin)st.Scout+=4;if(g.wpairs>1)st.Flight+=3;if(g.rainbow)st.Luck+=4;
for(const k in st)st[k]=Math.round(st[k]*10)/10;return st}
const elementOf=g=>ELEMENTS[g.pal];
const SIMPLE={Spiral:'Round',Target:'Round',Goat:'Slit',Square:'Round',Cat:'Slit',Shiny:'Round'};
const genes=g=>[['Body',BODIES[g.body][0],BODIES.length],['Head',HEADS[g.head][0],HEADS.length],['Eyes',EYES[g.eyes]+' x'+g.ec,EYES.length],['Mouth',MOUTHS[g.mouth][0],MOUTHS.length],['Head gear',TOPS[g.top][0],TOPS.length],['Arms',ARMS[g.arms][0],ARMS.length],['Legs',LEGS[g.legs][0],LEGS.length],['Tail',TAILS[g.tail][0],TAILS.length],['Wings',WINGS[g.wings][0],WINGS.length],['Back',BACKS[g.back][0],BACKS.length],['Skin',PATS[g.pat][0],PATS.length],['Palette',PALS[g.pal][0],PALS.length]];
/* ---------- CHRISTMAS (holiday eggs only) ---------- */
const XCOL={xred:hsl(356,.78,.5),xwhite:hsl(215,.25,.94),xgreen:hsl(142,.62,.36),xgold:hsl(46,.9,.58),xbrown:hsl(24,.48,.33)},XRAMP={};for(const k in XCOL)XRAMP[k]=mkRamp(XCOL[k]);
const XM={top:[],tail:[],back:[],pat:[],pal:[]};
const flop=ph=>Math.sin(ph*3.1)>0?1:-1;
XM.top.push(TOPS.length);TOPS.push(['Santa hat',(H,K,t,ph,S)=>{const f=flop(ph),w=Math.sin(t*2.2+ph)*1.2,by=H.y-H.ry*.62,tx=H.x+f*(H.rx*1.05+3*K)+w,ty=H.y-H.ry-5*K;
 S.push(P([[H.x-H.rx*.9,by],[H.x+H.rx*.9,by],[H.x+f*H.rx*.35,H.y-H.ry-10*K],[tx,ty]],{z:1.1,m:'xred',rnd:1.2,R:3}),E(H.x,by+1,H.rx*1.02,3*K,{z:1.25,m:'xwhite',R:2,pf:'fur'}),E(tx,ty,3.2*K,3.2*K,{z:1.3,m:'xwhite',R:2.2,pf:'fur'}))}]);
XM.top.push(TOPS.length);TOPS.push(['Elf hat',(H,K,t,ph,S)=>{const f=flop(ph),w=Math.sin(t*2.6+ph)*1.4,by=H.y-H.ry*.62,mx=H.x+f*H.rx*.2,my=H.y-H.ry-11*K,tx=H.x+f*(H.rx*.9+4*K)+w,ty=H.y-H.ry-16*K;
 S.push(P([[H.x-H.rx*.85,by],[H.x+H.rx*.85,by],[mx+f*2*K,my],[tx,ty],[mx-f*2*K,my+2*K]],{z:1.1,m:'xgreen',rnd:1,R:3}),E(H.x,by+1,H.rx*.98,2.6*K,{z:1.25,m:'xred',R:2}),E(tx,ty+1.5*K,2.4*K,2.4*K,{z:1.3,m:'xgold',R:1.8}))}]);
XM.tail.push(TAILS.length);TAILS.push(['Candy cane',(A,b,s,K,t,ph,side,S)=>{const w=Math.sin(t*1.8+ph)*1.2,x0=32+side*A.hw*.45,y0=b-5,pts=[];for(let i=0;i<=5;i++)pts.push([x0+side*(3+i*1.6)*K,y0-i*3.6*K]);const hx=pts[5][0],hy=pts[5][1];for(let i=1;i<=4;i++){const a=Math.PI-i*Math.PI/4.2;pts.push([hx+side*(4.2*K+Math.cos(a)*4.2*K)+w*.3,hy-Math.sin(a)*4.2*K])}
 for(let i=0;i<pts.length-1;i++)S.push(C([[pts[i][0],pts[i][1],2.4*K],[pts[i+1][0],pts[i+1][1],2.4*K]],{z:-1.5,m:i%2?'xwhite':'xred',R:2.4}))}]);
XM.back.push(BACKS.length);BACKS.push(['Scarf',(A,H,K,t,ph,S)=>{const f=flop(ph),y=H.y+H.ry*.78,w=Math.sin(t*2+ph)*1.5;
 S.push(E(H.x,y,H.rx*.92,3.2*K,{z:1.4,m:'xred',R:2.5}),C([[H.x+f*H.rx*.45,y+1,2.8*K],[H.x+f*H.rx*.6+w*.4,y+7*K,2.6*K],[H.x+f*H.rx*.62+w,y+11*K,2.6*K]],{z:1.45,m:'xred',R:2.4}),E(H.x+f*H.rx*.62+w,y+12.5*K,2.8*K,1.4*K,{z:1.5,m:'xgreen',R:1.5}))}]);
XM.pat.push(PATS.length);PATS.push(['Sweater',(x,y)=>{const zz=Math.abs(((x+100)%6)-3),r=(y+60+zz)%11;if(r<1.6)return 1;if(r>5.2&&r<6.2&&((Math.floor(x)+Math.floor(y))%4===0))return 3;return 0}]);
XM.pat.push(PATS.length);PATS.push(['Snowflakes',(x,y,s)=>{const cs=8,gx=Math.floor(x/cs),gy=Math.floor(y/cs),cx=(gx+.5)*cs+(h2(gx,gy,s)-.5)*3,cy=(gy+.5)*cs+(h2(gx,gy,s+4)-.5)*3,dx=Math.abs(x-cx),dy=Math.abs(y-cy);if(h2(gx,gy,s+7)<.45)return 0;return(dx<.6&&dy<2.2)||(dy<.6&&dx<2.2)||(Math.abs(dx-dy)<.5&&dx<1.5)?3:0}]);
[['Festive',356,140],['Evergreen',140,356],['Snowman',205,28],['Gingerbread',26,40]].forEach(p=>{XM.pal.push(PALS.length);PALS.push(p);ELEMENTS.push(p[0]==='Snowman'?'Ice':p[0]==='Gingerbread'?'Sugar':'Festive')});
Object.assign(FX.top,{[XM.top[0]]:{Luck:3,HP:1},[XM.top[1]]:{Speed:2,Luck:2}});Object.assign(FX.tail,{[XM.tail[0]]:{Attack:2,Luck:1}});Object.assign(FX.back,{[XM.back[0]]:{Defense:3,HP:1}});Object.assign(FX.pat,{[XM.pat[0]]:{Defense:2},[XM.pat[1]]:{Stealth:2}});
function xmasGenome(seed){const g=genome(seed),R=mulb(Math.imul((seed^0x5a17c0de)>>>0,2654435761)^0x9e37),pick=a=>a[Math.floor(R()*a.length)];R();R();
 const pr=R();g.pal=XM.pal[pr<.36?0:pr<.6?2:pr<.84?3:1];const r=R();g.top=r<.42?XM.top[0]:r<.7?XM.top[1]:r<.88?5:g.top;
 if(R()<.5)g.tail=XM.tail[0];if(R()<.45)g.back=XM.back[0];const q=R();if(q<.35)g.pat=XM.pat[0];else if(q<.6)g.pat=XM.pat[1];
 g.xmas=1;return g}
const isXmas=g=>!!g&&(g.xmas===1||XM.top.includes(g.top)||XM.tail.includes(g.tail)||XM.back.includes(g.back)||XM.pat.includes(g.pat)||XM.pal.includes(g.pal));
const combos=()=>BODIES.length*HEADS.length*EYES.length*4*MOUTHS.length*TOPS.length*ARMS.length*LEGS.length*TAILS.length*WINGS.length*BACKS.length*PATS.length*PALS.length;
window.MS={xmasGenome,isXmas,XM,fitZ,newInst,mkInst,update,render,setMood,genes,combos,MOODS,genome,applyMods,rollMutation,doMutation,fuse,setStage,statsOf,elementOf,describe,SLOTS,QUIRKS,counts:{bodies:BODIES.length,heads:HEADS.length,eyes:EYES.length,mouths:MOUTHS.length,gear:TOPS.length,arms:ARMS.length,legs:LEGS.length,tails:TAILS.length,wings:WINGS.length,backs:BACKS.length,skins:PATS.length,palettes:PALS.length}};
})();
