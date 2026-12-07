/* ===== Mutation Station audio: music, voices, ambience, sfx ===== */
const Sound=(()=>{
let A=null,LIVE=null,want=null,cur=null,started=false;const pos={},flags={danger:false,warn:false};
const SET={music:.7,sfx:.8,amb:.6};
try{Object.assign(SET,(Store.d.settings||{}))}catch(e){}
/* ---------- graph ---------- */
function makeIR(c,sec){const sr=c.sampleRate,n=Math.floor(sr*sec),b=c.createBuffer(2,n,sr);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let lp=0;for(let i=0;i<n;i++){const t=i/n,w=Math.random()*2-1;lp=lp*.55+w*.45;d[i]=lp*Math.pow(1-t,2.6)*(i<sr*.012?i/(sr*.012):1)}}return b}
function build(c){const G={ctx:c};
 const comp=c.createDynamicsCompressor();comp.threshold.value=-16;comp.knee.value=10;comp.ratio.value=3.5;comp.attack.value=.004;comp.release.value=.25;comp.connect(c.destination);
 G.master=c.createGain();G.master.gain.value=.95;const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=85;hp.Q.value=.6;const shelf=c.createBiquadFilter();shelf.type='highshelf';shelf.frequency.value=2500;shelf.gain.value=4;G.master.connect(hp);hp.connect(shelf);shelf.connect(comp);
 G.music=c.createGain();G.sfx=c.createGain();G.amb=c.createGain();const mls=c.createBiquadFilter();mls.type='lowshelf';mls.frequency.value=160;mls.gain.value=-6;G.music.connect(mls);mls.connect(G.master);[G.sfx,G.amb].forEach(x=>x.connect(G.master));
 const rv=c.createConvolver();rv.buffer=makeIR(c,2.8);const rvo=c.createGain();rvo.gain.value=.6;rv.connect(rvo);rvo.connect(G.music);
 G.rev=c.createGain();G.rev.connect(rv);
 const rv2=c.createConvolver();rv2.buffer=makeIR(c,1.4);const rvo2=c.createGain();rvo2.gain.value=.5;rv2.connect(rvo2);rvo2.connect(G.sfx);rvo2.connect(G.amb);G.revS=c.createGain();G.revS.connect(rv2);
 const dl=c.createDelay(1.5);dl.delayTime.value=.357;const fb=c.createGain();fb.gain.value=.3;const df=c.createBiquadFilter();df.type='lowpass';df.frequency.value=2400;dl.connect(df);df.connect(fb);fb.connect(dl);const dOut=c.createGain();dOut.gain.value=.32;df.connect(dOut);dOut.connect(G.music);dOut.connect(G.rev);
 G.dly=c.createGain();G.dly.connect(dl);G.delayNode=dl;
 G.pulse=c.createPeriodicWave(...pulseCoefs(.25));G.pulse50=c.createPeriodicWave(...pulseCoefs(.5));
 return G}
function pulseCoefs(d){const n=32,re=new Float32Array(n),im=new Float32Array(n);for(let k=1;k<n;k++){im[k]=(2/(k*Math.PI))*Math.sin(k*Math.PI*d)*(1/(1+k*.06))}return[re,im]}
function applyVol(){if(!LIVE)return;const t=LIVE.ctx.currentTime;LIVE.music.gain.setTargetAtTime(SET.music*.9,t,.05);LIVE.sfx.gain.setTargetAtTime(SET.sfx,t,.05);LIVE.amb.gain.setTargetAtTime(SET.amb*.9,t,.05)}
function ensure(){if(LIVE){if(LIVE.ctx.state==='suspended')LIVE.ctx.resume();return LIVE.ctx}
 let c;try{c=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return null}LIVE=build(c);A=LIVE;applyVol();
 setInterval(tick,30);if(want!==undefined&&want!==null){const w=want;want=null;music(w)}if(ambOn)ambStart();return c}
const ctx=()=>A.ctx;
/* ---------- helpers ---------- */
const NOTE={C:0,'C#':1,Db:1,D:2,'D#':3,Eb:3,E:4,F:5,'F#':6,Gb:6,G:7,'G#':8,Ab:8,A:9,'A#':10,Bb:10,B:11};
const NC={};function nf(n){if(typeof n==='number')return n;if(NC[n])return NC[n];const m=n.match(/^([A-G][#b]?)(-?\d)$/);const midi=12*(+m[2]+1)+NOTE[m[1]];return NC[n]=440*Math.pow(2,(midi-69)/12)}
function send(node,out,rev,dly){node.connect(out);if(rev){const g=A.ctx.createGain();g.gain.value=rev;node.connect(g);g.connect(A.rev)}if(dly){const g=A.ctx.createGain();g.gain.value=dly;node.connect(g);g.connect(A.dly)}}
function adsr(g,t,a,peak,d,s,dur,r){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.setTargetAtTime(peak*s,t+a,d);g.gain.setValueAtTime(peak*s,t+Math.max(a,dur));g.gain.setTargetAtTime(0,t+Math.max(a,dur),r)}
let NB=null;function noiseBuf(){const c=A.ctx;if(NB&&NB.sampleRate===c.sampleRate&&NB._c===c)return NB;const n=c.sampleRate*2,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;b._c=c;NB=b;return b}
const KS=new Map();
function ksBuf(f,dur,damp){const c=A.ctx,key=c.sampleRate+'|'+Math.round(f*4)+'|'+dur+'|'+damp;let b=KS.get(key);if(b&&b._c===c)return b;const sr=c.sampleRate,n=Math.floor(sr*dur),p=Math.max(2,Math.round(sr/f));b=c.createBuffer(1,n,sr);const d=b.getChannelData(0),buf=new Float32Array(p);let lp=0;for(let i=0;i<p;i++){lp=lp*.5+(Math.random()*2-1)*.5;buf[i]=lp}let idx=0;for(let i=0;i<n;i++){const v=buf[idx],nx=buf[(idx+1)%p];buf[idx]=(v+nx)*.5*damp;d[i]=v;idx=(idx+1)%p}b._c=c;KS.set(key,b);return b}
/* ---------- instruments ---------- */
const I={
 box(t,n,v,out){const c=A.ctx,f=nf(n),o=c.createOscillator(),m=c.createOscillator(),mg=c.createGain(),g=c.createGain(),o2=c.createOscillator(),g2=c.createGain();
  o.frequency.value=f;m.frequency.value=f*4;mg.gain.setValueAtTime(f*1.1,t);mg.gain.exponentialRampToValueAtTime(f*.02,t+.5);m.connect(mg);mg.connect(o.frequency);
  o2.frequency.value=f*2.005;g2.gain.setValueAtTime(v*.11,t);g2.gain.exponentialRampToValueAtTime(.0001,t+.7);const o3=c.createOscillator(),g3=c.createGain();o3.frequency.value=f*3.01;g3.gain.setValueAtTime(v*.04,t);g3.gain.exponentialRampToValueAtTime(.0001,t+.25);o3.connect(g3);g3.connect(g);o3.start(t);o3.stop(t+.3);o2.connect(g2);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*.2,t+.003);g.gain.exponentialRampToValueAtTime(v*.07,t+.3);g.gain.exponentialRampToValueAtTime(.0001,t+2.2);o.connect(g);g2.connect(g);
  send(g,out,.45,.18);[o,m,o2].forEach(x=>{x.start(t);x.stop(t+2.3)})},
 glock(t,n,v,out){const c=A.ctx,f=nf(n),o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain();o.frequency.value=f;o2.frequency.value=f*2.76;const g2=c.createGain();g2.gain.setValueAtTime(v*.3,t);g2.gain.exponentialRampToValueAtTime(.0001,t+.25);o2.connect(g2);g2.connect(g);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*.12,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+1.4);o.connect(g);send(g,out,.5,.25);o.start(t);o2.start(t);o.stop(t+1.5);o2.stop(t+1.5)},
 vibe(t,n,v,out,dur){const c=A.ctx,f=nf(n),o=c.createOscillator(),m=c.createOscillator(),mg=c.createGain(),g=c.createGain(),trem=c.createOscillator(),tg=c.createGain(),amp=c.createGain();
  o.frequency.value=f;m.frequency.value=f*3;mg.gain.setValueAtTime(f*.6,t);mg.gain.exponentialRampToValueAtTime(f*.01,t+.4);m.connect(mg);mg.connect(o.frequency);
  trem.frequency.value=5.2;tg.gain.value=.25;trem.connect(tg);amp.gain.value=.75;tg.connect(amp.gain);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*.16,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(1.2,dur*1.4));o.connect(amp);amp.connect(g);send(g,out,.4,.15);[o,m,trem].forEach(x=>{x.start(t);x.stop(t+Math.max(1.3,dur*1.5))})},
 mallet(t,n,v,out){const c=A.ctx,f=nf(n),o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain(),g2=c.createGain();o.frequency.value=f;o2.frequency.value=f*4;g2.gain.setValueAtTime(v*.35,t);g2.gain.exponentialRampToValueAtTime(.0001,t+.06);o2.connect(g2);g2.connect(g);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*.18,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+.45);o.connect(g);send(g,out,.25,0);o.start(t);o2.start(t);o.stop(t+.5);o2.stop(t+.5)},
 pluck(t,n,v,out,lp,dur,damp){const c=A.ctx,s=c.createBufferSource();s.buffer=ksBuf(nf(n),dur||1.6,damp||.996);const fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.value=lp||2600;const g=c.createGain();g.gain.value=v*.5;s.connect(fl);fl.connect(g);send(g,out,.3,0);s.start(t)},
 pad(t,notes,dur,v,out,cut){const c=A.ctx,fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.setValueAtTime((cut||1100)*.6,t);fl.frequency.linearRampToValueAtTime(cut||1100,t+dur*.5);fl.Q.value=.4;const g=c.createGain();adsr(g,t,Math.min(.8,dur*.35),v*.06,.6,.85,dur,.6);fl.connect(g);send(g,out,.6,0);
  notes.forEach(n=>{[-7,7].forEach(dt=>{const o=c.createOscillator();o.type='triangle';o.frequency.value=nf(n);o.detune.value=dt;o.connect(fl);o.start(t);o.stop(t+dur+3)})})},
 organ(t,notes,dur,v,out){const c=A.ctx,g=c.createGain();adsr(g,t,.12,v*.045,.5,.9,dur,.35);const vib=c.createOscillator(),vg=c.createGain();vib.frequency.value=5.5;vg.gain.value=2.5;vib.connect(vg);vib.start(t);vib.stop(t+dur+2);
  const fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.value=1800;fl.connect(g);send(g,out,.55,0);notes.forEach(n=>{[[1,1],[2,.5],[3,.25],[4,.15]].forEach(([h,a])=>{const o=c.createOscillator(),og=c.createGain();o.frequency.value=nf(n)*h;vg.connect(o.detune);og.gain.value=a;o.connect(og);og.connect(fl);o.start(t);o.stop(t+dur+2)})})},
 chip(t,n,dur,v,out){const c=A.ctx,f=nf(n),o=c.createOscillator();o.setPeriodicWave(A.pulse);o.frequency.value=f;const vib=c.createOscillator(),vg=c.createGain();vib.frequency.value=5.6;vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(f*.012,t+Math.min(.35,dur));vib.connect(vg);vg.connect(o.frequency);
  const fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.setValueAtTime(5200,t);fl.frequency.exponentialRampToValueAtTime(2800,t+dur+.1);const g=c.createGain();adsr(g,t,.008,v*.15,.12,.72,dur*.92,.06);o.connect(fl);fl.connect(g);send(g,out,.25,.22);o.start(t);vib.start(t);o.stop(t+dur+.5);vib.stop(t+dur+.5)},
 sqbass(t,n,dur,v,out){const c=A.ctx,f=nf(n),o=c.createOscillator(),o2=c.createOscillator();o.setPeriodicWave(A.pulse50);o.frequency.value=f;o2.type='sine';o2.frequency.value=f*2;const fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.setValueAtTime(1800,t);fl.frequency.exponentialRampToValueAtTime(520,t+dur);fl.Q.value=4;const g=c.createGain();adsr(g,t,.005,v*.12,.1,.6,dur*.85,.03);const g2=c.createGain();g2.gain.value=.35;o.connect(fl);o2.connect(g2);g2.connect(fl);fl.connect(g);send(g,out,.05,0);o.start(t);o2.start(t);o.stop(t+dur+.2);o2.stop(t+dur+.2)},
 kick(t,v,out){const c=A.ctx,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(170,t);o.frequency.exponentialRampToValueAtTime(55,t+.1);g.gain.setValueAtTime(v*.28,t);g.gain.exponentialRampToValueAtTime(.0001,t+.22);o.connect(g);g.connect(out);o.start(t);o.stop(t+.25);const s=c.createBufferSource();s.buffer=noiseBuf();const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=3200;bp.Q.value=1;const cg=c.createGain();cg.gain.setValueAtTime(v*.07,t);cg.gain.exponentialRampToValueAtTime(.0001,t+.012);s.connect(bp);bp.connect(cg);cg.connect(out);s.start(t,Math.random());s.stop(t+.02)},
 snare(t,v,out){const c=A.ctx,s=c.createBufferSource();s.buffer=noiseBuf();const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=2200;bp.Q.value=.7;const g=c.createGain();g.gain.setValueAtTime(v*.28,t);g.gain.exponentialRampToValueAtTime(.0001,t+.16);s.connect(bp);bp.connect(g);send(g,out,.18,0);s.start(t,Math.random());s.stop(t+.2);
  const o=c.createOscillator(),og=c.createGain();o.frequency.setValueAtTime(240,t);o.frequency.exponentialRampToValueAtTime(160,t+.06);og.gain.setValueAtTime(v*.18,t);og.gain.exponentialRampToValueAtTime(.0001,t+.08);o.connect(og);og.connect(out);o.start(t);o.stop(t+.1)},
 hat(t,v,out,open){const c=A.ctx,s=c.createBufferSource();s.buffer=noiseBuf();const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=7500;const g=c.createGain();g.gain.setValueAtTime(v*.16,t);g.gain.exponentialRampToValueAtTime(.0001,t+(open?.22:.05));s.connect(hp);hp.connect(g);g.connect(out);s.start(t,Math.random());s.stop(t+.25)},
 jingle(t,v,out){const c=A.ctx;for(let k=0;k<4;k++){const o=c.createOscillator(),g=c.createGain(),tt=t+k*.012+Math.random()*.01;o.frequency.value=3200+Math.random()*2800;g.gain.setValueAtTime(v*.035,tt);g.gain.exponentialRampToValueAtTime(.0001,tt+.18);o.connect(g);send(g,out,.2,0);o.start(tt);o.stop(tt+.2)}
  const s=c.createBufferSource();s.buffer=noiseBuf();const hp=c.createBiquadFilter();hp.type='bandpass';hp.frequency.value=9000;hp.Q.value=1.5;const g=c.createGain();g.gain.setValueAtTime(v*.06,t);g.gain.exponentialRampToValueAtTime(.0001,t+.12);s.connect(hp);hp.connect(g);g.connect(out);s.start(t,Math.random());s.stop(t+.15)},
 bubble(t,v,out){const c=A.ctx,o=c.createOscillator(),g=c.createGain(),f=300+Math.random()*500;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*2.6,t+.09);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*.07,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+.1);o.connect(g);send(g,out,.3,0);o.start(t);o.stop(t+.12)}};

/* ---------- compositions ---------- */
const CH={Dm:['D3','F4','A4','D4'],Bb:['Bb2','D4','F4','Bb3'],Gm:['G2','Bb3','D4','G4'],A7:['A2','C#4','G4','E4'],F:['F2','A3','C4','F4'],C:['C3','E4','G4','C4'],Edim:['E2','G3','Bb3','C#4']};
const WALTZ_CH=['Dm','Dm','Bb','Bb','Gm','A7','Dm','A7', 'Dm','Dm','Bb','Bb','Gm','A7','Dm','A7', 'F','C','Dm','Bb','Gm','Dm','Edim','A7', 'Dm','Dm','Bb','Bb','Gm','A7','Dm','A7'];
const MA=[[[0,'A4',4],[4,'D5',2]],[[0,'F5',2],[2,'E5',2],[4,'D5',2]],[[0,'D5',4],[4,'F5',2]],[[0,'F5',4],[4,'D5',1],[5,'F5',1]],[[0,'G5',2],[2,'F5',2],[4,'E5',2]],[[0,'E5',2],[2,'C#5',2],[4,'A4',2]],[[0,'D5',4],[4,'F5',2]],[[0,'E5',4],[4,'A4',2]]];
const WALTZ_M=[].concat(MA,MA.slice(0,6),[[[0,'D5',2],[2,'F5',2],[4,'A5',2]],[[0,'G5',2],[2,'E5',2],[4,'C#5',2]]],
 [[[0,'A5',2],[2,'G5',2],[4,'F5',2]],[[0,'E5',4],[4,'G5',2]],[[0,'F5',2],[2,'E5',2],[4,'D5',2]],[[0,'D5',4],[4,'Bb4',2]],[[0,'Bb5',2],[2,'A5',2],[4,'G5',2]],[[0,'F5',4],[4,'A5',2]],[[0,'G5',2],[2,'E5',2],[4,'C#5',2]],[[0,'A4',2],[2,'C#5',1],[3,'E5',1],[4,'A5',2]]],
 MA.slice(0,6),[[[0,'D5',2],[2,'A4',2],[4,'F5',2]],[[0,'E5',4],[4,'C#5',2]]]);
const up=n=>{const m=n.match(/^([A-G][#b]?)(-?\d)$/);return m[1]+(+m[2]+1)};
const TR={
 grounds:{bpm:88,spb:2,bar:6,bars:32,play(s,t,out,st){const se=(window.Store&&Store.season)||{key:'winter'},xm=se.holiday==='christmas',hw=se.holiday==='halloween';
  const bar=Math.floor(s/6)%32,k=s%6,ch=CH[WALTZ_CH[bar]],sd=this.sd(),sec=Math.floor(bar/8);
  if(k===0){I.pluck(t,ch[0],.7,out,1200,2.2,.997);I.pluck(t,up(ch[0]),.3,out,2400,1.2)}
  if(k===2||k===4){I.pluck(t,ch[1],.34,out,4200,1.1,.993);I.pluck(t+.012,ch[2],.3,out,4200,1.1,.993)}
  if(k===0&&sec>=1){if(hw)I.organ(t,[ch[3],ch[1],ch[2]],sd*6,.9,out);else I.pad(t,[ch[3],ch[1],ch[2]],sd*6,.85,out,1000)}
  for(const[ss,n,len]of WALTZ_M[bar])if(ss===k){const nn=hw?n.replace(/(\d)$/,d=>+d):n;I.box(t,nn,.95,out);if(sec===3||xm&&sec>=1)I.glock(t+.004,up(nn),.35,out)}
  if(sec===1&&k===3&&!xm)I.glock(t,up(ch[2]),.22,out);
  if(xm){if(k===0)I.jingle(t,.9,out);else if(k===2||k===4)I.jingle(t,.55,out);else if(sec>=2)I.jingle(t,.3,out)}}},
 lab:{bpm:100,spb:2,bar:8,bars:16,play(s,t,out){const C2={Fmaj7:['F2','F4','A4','C5','E5'],'G/F':['F2','F4','G4','B4','D5'],Em7:['E2','E4','G4','B4','D5'],Am7:['A2','A4','C5','E5','G5'],Dm7:['D2','D4','F4','A4','C5'],G7:['G2','G4','B4','D5','F5'],Cmaj7:['C3','C5','E5','G5','B5'],Bbmaj7:['Bb2','Bb4','D5','F5','A5']};
  const seq=['Fmaj7','G/F','Em7','Am7','Dm7','G7','Cmaj7','Bbmaj7'],bar=Math.floor(s/8)%16,k=s%8,ch=C2[seq[bar%8]],pass=Math.floor(bar/8);
  const ARP=[1,2,3,4,3,2,1,2];I.mallet(t,ch[ARP[k]],k%2?.5:.75,out);
  if(k===0||k===4)I.pluck(t,ch[0],k?.45:.6,out,1300,1.2);if(k===6)I.pluck(t,up(ch[0]),.25,out,1800,.6);
  if(k===2||k===6)I.hat(t,.25,out);
  const MEL=[[[0,'C6',3],[4,'A5',2],[6,'G5',2]],[[0,'B5',4],[4,'D6',4]],[[0,'G5',3],[3,'E5',1],[4,'B5',4]],[[0,'A5',6],[6,'C6',2]],[[0,'F5',2],[2,'A5',2],[4,'C6',2],[6,'D6',2]],[[0,'B5',4],[4,'G5',4]],[[0,'E6',4],[4,'B5',2],[6,'G5',2]],[[0,'A5',4],[4,'F5',4]]];
  for(const[ss,n,len]of MEL[bar%8])if(ss===k&&(pass===0||ss<4||bar%2))I.vibe(t,n,.9,out,len*this.sd());
  if(Math.random()<.12)I.bubble(t+this.sd()*Math.random(),.8,out)}},
 battle:{bpm:126,spb:4,bar:16,bars:16,play(s,t,out){const CB={Em:['E2','E4','G4','B4'],C:['C2','C4','E4','G4'],G:['G2','G4','B4','D5'],D:['D2','D4','F#4','A4'],Am:['A2','A4','C5','E5'],B7:['B1','B3','D#4','F#4','A4']};
  const SEQ=['Em','C','G','D','Am','C','B7','B7','C','D','Em','Em','Am','B7','Em','B7'],bar=Math.floor(s/16)%16,k=s%16,ch=CB[SEQ[bar]],d=this.sd(),dg=flags.danger,wn=flags.warn;
  if(k%2===0){const oct=(dg&&k%4===2)?up(ch[0]):ch[0];I.sqbass(t,oct,d*1.7,k%4===0?1:.75,out)}
  if(k===0||k===8||k===10||(dg&&k===6))I.kick(t,k===0?1:.85,out);
  if(k===4||k===12)I.snare(t,1,out);
  if(k%2===0||dg)I.hat(t,k%4===2?1:.6,out,k===14);
  if(k===0)I.pad(t,ch.slice(1),d*16,.55,out,900);
  const LM=[[[0,'E5',4],[4,'G5',4],[8,'B5',4],[12,'A5',2],[14,'G5',2]],[[0,'E5',6],[6,'D5',2],[8,'E5',8]],[[0,'D5',4],[4,'G5',4],[8,'B5',4],[12,'C6',2],[14,'B5',2]],[[0,'A5',8],[8,'F#5',4],[12,'D5',4]],[[0,'C6',4],[4,'B5',4],[8,'A5',4],[12,'E5',4]],[[0,'G5',4],[4,'A5',4],[8,'G5',2],[10,'E5',2],[12,'D5',4]],[[0,'D#5',4],[4,'F#5',4],[8,'A5',4],[12,'B5',4]],[[0,'B5',6],[6,'A5',2],[8,'F#5',4],[12,'D#5',4]],
   [[0,'G4',2],[2,'G4',2],[4,'E5',4],[8,'D5',2],[10,'C5',2],[12,'D5',4]],[[0,'F#4',2],[2,'F#4',2],[4,'D5',4],[8,'C5',2],[10,'B4',2],[12,'A4',4]],[[0,'B4',4],[4,'E5',4],[8,'G5',4],[12,'F#5',2],[14,'E5',2]],[[0,'B4',12]],[[0,'A4',2],[2,'C5',2],[4,'E5',4],[8,'A5',4],[12,'G5',2],[14,'E5',2]],[[0,'F#5',4],[4,'D#5',4],[8,'B4',4],[12,'D#5',4]],[[0,'E5',4],[4,'G5',2],[6,'F#5',2],[8,'E5',4],[12,'B4',4]],[[0,'D#5',4],[4,'F#5',4],[8,'B5',8]]];
  for(const[ss,n,len]of LM[bar])if(ss===k)I.chip(t,n,len*d,1,out);
  if(dg){const tones=ch.slice(1),ap=[0,1,2,1];I.pluck(t,up(tones[ap[k%4]%tones.length]),.28,out,3500,.5,.99)}
  if(wn&&k%4===0){I.glock(t,k%8?'A#5':'B5',.5,out)}}}};
for(const k in TR){TR[k].sd=function(){return 60/this.bpm/this.spb}}
/* ---------- scheduler ---------- */
function tick(){if(!LIVE||!cur)return;const c=LIVE.ctx,ahead=c.currentTime+.16;A=LIVE;while(cur.nextT<ahead){try{cur.def.play(cur.step,cur.nextT,cur.bus,cur)}catch(e){}cur.step++;cur.nextT+=cur.def.sd()}}
function music(name){if(!LIVE){want=name;return}if(cur&&cur.name===name)return;const c=LIVE.ctx;A=LIVE;
 if(cur){pos[cur.name]=Math.floor(cur.step/cur.def.bar)*cur.def.bar;const ob=cur.bus;ob.gain.setTargetAtTime(0,c.currentTime,.3);setTimeout(()=>{try{ob.disconnect()}catch(e){}},3000)}
 if(!name){cur=null;return}const bus=c.createGain();bus.gain.value=0;bus.connect(LIVE.music);bus.gain.setTargetAtTime(1,c.currentTime+.15,.5);const def=TR[name];cur={name,def,step:name==='battle'?0:(pos[name]||0),nextT:c.currentTime+.15,bus}}
function duck(amount,sec){if(!LIVE||!cur)return;const t=LIVE.ctx.currentTime,g=cur.bus.gain;g.cancelScheduledValues(t);g.setTargetAtTime(amount,t,.05);g.setTargetAtTime(1,t+sec,.4)}
/* ---------- offline render (preview) ---------- */
async function render(name,sec,fl){const c=new OfflineAudioContext(2,44100*sec,44100),prev=A;A=build(c);A.music.gain.value=.9;const of=Object.assign({},flags);Object.assign(flags,fl||{});const def=TR[name];let t=.05,s=0;while(t<sec-.1){def.play(s,t,A.music,{});s++;t+=def.sd()}
 const buf=await c.startRendering();A=prev;Object.assign(flags,of);return buf}
function wav(buf){const n=buf.length,ch=buf.numberOfChannels,out=new DataView(new ArrayBuffer(44+n*ch*2));const w=(o,s)=>{for(let i=0;i<s.length;i++)out.setUint8(o+i,s.charCodeAt(i))};w(0,'RIFF');out.setUint32(4,36+n*ch*2,true);w(8,'WAVE');w(12,'fmt ');out.setUint32(16,16,true);out.setUint16(20,1,true);out.setUint16(22,ch,true);out.setUint32(24,44100,true);out.setUint32(28,44100*ch*2,true);out.setUint16(32,ch*2,true);out.setUint16(34,16,true);w(36,'data');out.setUint32(40,n*ch*2,true);
 const d=[...Array(ch)].map((_,i)=>buf.getChannelData(i));let o=44;for(let i=0;i<n;i++)for(let c2=0;c2<ch;c2++){const v=Math.max(-1,Math.min(1,d[c2][i]));out.setInt16(o,v*32767,true);o+=2}return out.buffer}

/* ---------- monster voices ---------- */
const VOW=[[800,1150],[400,2000],[300,2400],[480,850],[340,700],[650,1700]];
const mulb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const lastV={};
const KINDS={poke:{n:2,c:[1,1.25],sp:.11,v:.8},happy:{n:3,c:[1,1.15,1.35],sp:.1,v:.85},cheer:{n:4,c:[1.1,1.3,1.2,1.5],sp:.09,v:1},excited:{n:5,c:[1.2,1.4,1.3,1.6,1.8],sp:.075,v:.95},sad:{n:2,c:[1,.75],sp:.2,v:.7},meh:{n:2,c:[.9,.85],sp:.14,v:.6},panic:{n:6,c:[1.5,1.7,1.5,1.8,1.6,1.9],sp:.06,v:.8},cry:{n:3,c:[1.5,1.7,1.35],sp:.24,v:.9}};
function voice(seed,kind,stage){if(!ensure())return;const now=LIVE.ctx.currentTime;if(lastV[kind]&&now-lastV[kind]<.35)return;lastV[kind]=now;A=LIVE;const c=A.ctx,R=mulb((seed|0)*7+13),K=KINDS[kind]||KINDS.poke;
 const base=(150+R()*330)*(stage===1?1.25:stage===3?.85:1),wav2=R()<.5?'sawtooth':'square',vset=[Math.floor(R()*6),Math.floor(R()*6),Math.floor(R()*6)];
 let t=now+.01;for(let i=0;i<K.n;i++){const dur=K.sp*(.8+Math.random()*.5),f0=base*K.c[i]*(1+(Math.random()-.5)*.06),v=VOW[vset[(i+Math.floor(Math.random()*2))%3]];
  const o=c.createOscillator();o.type=wav2;o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f0*(kind==='sad'?.85:1.08),t+dur);
  const vib=c.createOscillator(),vg=c.createGain();vib.frequency.value=kind==='cry'?7:11;vg.gain.value=f0*(kind==='cry'?.05:.02);vib.connect(vg);vg.connect(o.frequency);
  const mix=c.createGain();v.forEach((F,j)=>{const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=F*(stage===1?1.12:1);bp.Q.value=7;const bg=c.createGain();bg.gain.value=j?.6:1;o.connect(bp);bp.connect(bg);bg.connect(mix)});
  const body=c.createOscillator();body.type='sine';body.frequency.value=f0;const bdg=c.createGain();bdg.gain.value=.25;body.frequency.linearRampToValueAtTime(f0*1.05,t+dur);body.connect(bdg);bdg.connect(mix);
  const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(K.v*.32,t+.015);g.gain.setValueAtTime(K.v*.32,t+dur*.6);g.gain.exponentialRampToValueAtTime(.0001,t+dur);mix.connect(g);g.connect(A.sfx);const rs=c.createGain();rs.gain.value=.15;g.connect(rs);rs.connect(A.revS);
  [o,vib,body].forEach(x=>{x.start(t);x.stop(t+dur+.05)});t+=dur+.025}}
function growl(seed,kind){if(!ensure())return;A=LIVE;const c=A.ctx,t=c.currentTime+.01,R=mulb((seed|0)+99),f=70+R()*40,dur=kind==='defeat'?1.1:.6;
 const sh=c.createWaveShaper(),cv=new Float32Array(256);for(let i=0;i<256;i++){const x=i/128-1;cv[i]=Math.tanh(x*3)}sh.curve=cv;const fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.value=kind==='defeat'?600:900;const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.32,t+.05);g.gain.setTargetAtTime(0,t+dur*.6,dur*.25);
 [1,1.007,1.5].forEach((m,j)=>{const o=c.createOscillator();o.type=j===2?'square':'sawtooth';o.frequency.setValueAtTime(f*m*(kind==='defeat'?1.4:1),t);o.frequency.exponentialRampToValueAtTime(f*m*(kind==='defeat'?.45:.8),t+dur);const og=c.createGain();og.gain.value=j===2?.3:1;o.connect(og);og.connect(sh);o.start(t);o.stop(t+dur+.3)});
 const trem=c.createOscillator(),tg=c.createGain();trem.frequency.value=kind==='defeat'?9:22;tg.gain.value=.5;trem.connect(tg);const am=c.createGain();am.gain.value=.6;tg.connect(am.gain);sh.connect(am);am.connect(fl);fl.connect(g);g.connect(A.sfx);const rs=c.createGain();rs.gain.value=.25;g.connect(rs);rs.connect(A.revS);trem.start(t);trem.stop(t+dur+.3)}

/* ---------- sfx ---------- */
const lastF={};
function fx(name){if(!ensure())return;A=LIVE;const c=A.ctx,t=c.currentTime+.005;if(lastF[name]&&t-lastF[name]<.08)return;lastF[name]=t;const out=A.sfx;
 const nz=(dur,type,f,q,v,start)=>{const s=c.createBufferSource();s.buffer=noiseBuf();const fl=c.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q||.7;const g=c.createGain();g.gain.setValueAtTime(v,t+(start||0));g.gain.exponentialRampToValueAtTime(.0001,t+(start||0)+dur);s.connect(fl);fl.connect(g);g.connect(out);s.start(t+(start||0),Math.random());s.stop(t+(start||0)+dur+.05);return{fl,g}};
 const tone=(f,dur,v,type,to,start)=>{const st=t+(start||0),o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,st);if(to)o.frequency.exponentialRampToValueAtTime(to,st+dur);g.gain.setValueAtTime(0,st);g.gain.linearRampToValueAtTime(v,st+.004);g.gain.exponentialRampToValueAtTime(.0001,st+dur);o.connect(g);g.connect(out);o.start(st);o.stop(st+dur+.03)};
 if(name==='puff'){const n=nz(.35,'lowpass',2200,.5,.12);n.fl.frequency.exponentialRampToValueAtTime(500,t+.35);nz(.2,'highpass',6000,.5,.03)}
 else if(name==='splat'){const n=nz(.25,'lowpass',900,4,.3);n.fl.frequency.exponentialRampToValueAtTime(160,t+.22);const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(260,t);o.frequency.exponentialRampToValueAtTime(70,t+.18);g.gain.setValueAtTime(.18,t);g.gain.exponentialRampToValueAtTime(.0001,t+.2);o.connect(g);g.connect(out);o.start(t);o.stop(t+.22)}
 else if(name==='whoosh'){const n=nz(.22,'bandpass',600,1.4,.12);n.fl.frequency.exponentialRampToValueAtTime(2600,t+.2)}
 else if(name==='knock'){const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(520,t);o.frequency.exponentialRampToValueAtTime(380,t+.06);g.gain.setValueAtTime(.2,t);g.gain.exponentialRampToValueAtTime(.0001,t+.09);o.connect(g);g.connect(out);o.start(t);o.stop(t+.1);nz(.05,'bandpass',1800,2,.08)}
 else if(name==='bubble'){for(let i=0;i<4;i++){const o=c.createOscillator(),g=c.createGain(),tt=t+i*.07+Math.random()*.03,f=280+Math.random()*400;o.frequency.setValueAtTime(f,tt);o.frequency.exponentialRampToValueAtTime(f*2.4,tt+.08);g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(.08,tt+.01);g.gain.exponentialRampToValueAtTime(.0001,tt+.1);o.connect(g);g.connect(out);o.start(tt);o.stop(tt+.12)}}
 else if(name==='stone'){const n=nz(.32,'bandpass',500,3,.42);n.fl.frequency.exponentialRampToValueAtTime(1400,t+.3);tone(150,.08,.14,'triangle')}
 else if(name==='crate'){tone(140,.12,.2,'sine',70);nz(.06,'bandpass',900,2,.14);tone(520,.03,.06,'triangle');tone(110,.1,.15,'sine',60,.09)}
 else if(name==='pumpkin'){tone(330,.2,.22,'sine',85);nz(.16,'lowpass',700,1,.1);nz(.08,'bandpass',300,4,.08,.05)}
 else if(name==='bush'){nz(.25,'highpass',2400,.7,.16);nz(.22,'highpass',3200,.7,.12,.12);nz(.15,'bandpass',1500,1,.09,.05)}
 else if(name==='rock'){const n=nz(.28,'lowpass',600,1,.28);n.fl.frequency.exponentialRampToValueAtTime(250,t+.28);tone(90,.12,.1,'triangle',70)}
 else if(name==='tree'){[0,.13].forEach(d=>{tone(205,.1,.24,'sine',190,d);tone(410,.03,.05,'triangle',0,d)})}
 else if(name==='door'){const o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain();o.type='sawtooth';o.frequency.setValueAtTime(85,t);o.frequency.linearRampToValueAtTime(135,t+.25);o.frequency.linearRampToValueAtTime(100,t+.55);f.type='bandpass';f.frequency.value=650;f.Q.value=5;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.09,t+.07);g.gain.exponentialRampToValueAtTime(.0001,t+.6);o.connect(f);f.connect(g);g.connect(out);o.start(t);o.stop(t+.65);tone(85,.12,.22,'sine',50,.62);nz(.14,'lowpass',500,1,.09,.62)}
 else if(name==='gate'){[233,369,547,733].forEach((f,i)=>tone(f,1.1,.07/(i+1),'sine'));nz(.09,'bandpass',1900,3,.16);tone(70,.25,.2,'sine',45,.06);[.25,.38].forEach(d=>{tone(1100,.05,.03,'triangle',0,d)})}
 else if(name==='heart'){[0,.17].forEach((d,i)=>{tone(78,.14,i?.2:.28,'sine',46,d);tone(156,.04,.06,'triangle',0,d)})}
 else if(name==='ice'){[1568,2093,2637,3136].forEach((f,i)=>tone(f,.25,.1,'sine',f*1.02,i*.035));nz(.18,'highpass',5000,.7,.09)}
 else if(name==='crack'){nz(.07,'highpass',3000,1,.22);tone(2400,.05,.05,'triangle',1500);nz(.12,'bandpass',1800,4,.08,.03)}
 else if(name==='chain'){[0,.07,.15].forEach((d,i)=>{tone(900-i*120,.06,.12,'square',600,d);nz(.05,'bandpass',3200,5,.16,d)})}
 else if(name==='steal'){const n=nz(.25,'bandpass',900,1.6,.3);n.fl.frequency.exponentialRampToValueAtTime(3600,t+.22);tone(700,.18,.12,'triangle',1500,.05)}
 else if(name==='weak'){[880,1320,1760].forEach((f,i)=>tone(f,.22,.16,'triangle',0,i*.05));nz(.1,'highpass',4000,.7,.1)}
 else if(name==='ui'){const o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.value=880;g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.0001,t+.06);o.connect(g);g.connect(out);o.start(t);o.stop(t+.07)}}
function step(surface){if(!LIVE)return;A=LIVE;const c=A.ctx,t=c.currentTime+.005,out=A.amb,s=c.createBufferSource();s.buffer=noiseBuf();const fl=c.createBiquadFilter(),g=c.createGain();
 if(surface==='snow'){fl.type='lowpass';fl.frequency.value=1800;g.gain.setValueAtTime(0,t);[0,.025,.05,.075].forEach((d,i)=>{g.gain.setValueAtTime(.09*(1-i*.15)*(.6+Math.random()*.4),t+d);g.gain.setValueAtTime(.01,t+d+.015)});g.gain.exponentialRampToValueAtTime(.0001,t+.13)}
 else if(surface==='stone'){fl.type='highpass';fl.frequency.value=2500;g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.0001,t+.04);const o=c.createOscillator(),og=c.createGain();o.frequency.value=1500+Math.random()*400;og.gain.setValueAtTime(.025,t);og.gain.exponentialRampToValueAtTime(.0001,t+.03);o.connect(og);og.connect(out);o.start(t);o.stop(t+.04)}
 else if(surface==='dirt'){fl.type='lowpass';fl.frequency.value=700;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.0001,t+.06)}
 else{fl.type='bandpass';fl.frequency.value=2800;fl.Q.value=.8;g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.0001,t+.08)}
 s.connect(fl);fl.connect(g);g.connect(out);s.start(t,Math.random());s.stop(t+.16)}

/* ---------- ambience ---------- */
let ambOn=false,AM=null,nextEv={};
function ambStart(){ambOn=true;if(!LIVE||AM)return;A=LIVE;const c=A.ctx;AM={};
 const wind=c.createBufferSource();wind.buffer=noiseBuf();wind.loop=true;const wf=c.createBiquadFilter();wf.type='bandpass';wf.frequency.value=500;wf.Q.value=.6;const wg=c.createGain();wg.gain.value=0;wind.connect(wf);wf.connect(wg);wg.connect(A.amb);wind.start();AM.wind={f:wf,g:wg};
 const hum=c.createOscillator();hum.type='sawtooth';hum.frequency.value=120;const hf=c.createBiquadFilter();hf.type='lowpass';hf.frequency.value=260;const hg=c.createGain();hg.gain.value=0;hum.connect(hf);hf.connect(hg);hg.connect(A.amb);hum.start();AM.hum=hg;
 const rum=c.createBufferSource();rum.buffer=noiseBuf();rum.loop=true;const rf=c.createBiquadFilter();rf.type='lowpass';rf.frequency.value=110;const rg=c.createGain();rg.gain.value=0;rum.connect(rf);rf.connect(rg);rg.connect(A.amb);rum.start();AM.rum=rg;
 AM.src=[wind,hum,rum];AM.level=1}
function ambStop(){ambOn=false;if(!AM||!LIVE)return;const t=LIVE.ctx.currentTime;[AM.wind.g,AM.hum,AM.rum].forEach(g=>g.gain.setTargetAtTime(0,t,.2));const src=AM.src;AM=null;setTimeout(()=>src.forEach(s=>{try{s.stop()}catch(e){}}),1500)}
function ambLevel(l){if(AM)AM.level=l}
function ambUpdate(o){if(!AM||!LIVE)return;A=LIVE;const c=A.ctx,t=c.currentTime,se=(window.Store&&Store.season)||{key:'winter'},L=AM.level,w=se.key==='winter';
 AM.wind.g.gain.setTargetAtTime((w?.11:.06)*L*(.7+.3*Math.sin(t*.13)+.25*Math.sin(t*.37)),t,.8);AM.wind.f.frequency.setTargetAtTime(380+260*(.5+.5*Math.sin(t*.21))+(w?200:0),t,1);
 AM.hum.gain.setTargetAtTime(.012*L*Math.max(0,1-o.lantern/2.2),t,.3);AM.rum.gain.setTargetAtTime(.22*L*Math.max(0,1-o.crypt/5),t,.4);
 const ev=(k,minS,maxS,fn)=>{if(!nextEv[k])nextEv[k]=t+minS*Math.random();if(t>=nextEv[k]){nextEv[k]=t+minS+Math.random()*(maxS-minS);fn()}};
 if(L<.5)return;
 ev('owl',18,40,()=>owl());if(se.key!=='winter')ev('crow',28,60,()=>crow());
 if(se.holiday==='christmas')ev('bell',30,55,()=>bell());if(se.holiday==='halloween')ev('howl',35,70,()=>howl());
 if(se.key==='summer'||se.key==='autumn')ev('crick',.7,1.6,()=>cricket());
 if(o.pond<4.5&&se.key!=='winter')ev('frog',1.4,4,()=>frog(Math.max(0,1-o.pond/4.5)))}
const pan=(node,p)=>{const c=A.ctx;if(c.createStereoPanner){const s=c.createStereoPanner();s.pan.value=p;node.connect(s);return s}return node};
function owl(){const c=A.ctx,t=c.currentTime+.05,p=Math.random()*1.6-.8;[0,.42].forEach((d,i)=>{const o=c.createOscillator(),g=c.createGain(),f=i?380:420;o.frequency.setValueAtTime(f*1.04,t+d);o.frequency.exponentialRampToValueAtTime(f*.93,t+d+.34);g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(.05,t+d+.06);g.gain.exponentialRampToValueAtTime(.0001,t+d+.36);o.connect(g);pan(g,p).connect(A.amb);const rs=c.createGain();rs.gain.value=.4;g.connect(rs);rs.connect(A.revS);o.start(t+d);o.stop(t+d+.4)})}
function crow(){const c=A.ctx,t=c.currentTime+.05,p=Math.random()*1.6-.8;[0,.32].forEach(d=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(760,t+d);o.frequency.exponentialRampToValueAtTime(520,t+d+.22);const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1300;bp.Q.value=2;const g=c.createGain();g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(.04,t+d+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d+.24);o.connect(bp);bp.connect(g);pan(g,p).connect(A.amb);const rs=c.createGain();rs.gain.value=.4;g.connect(rs);rs.connect(A.revS);o.start(t+d);o.stop(t+d+.26)})}
function bell(){const c=A.ctx,t=c.currentTime+.05;[0,1.3,2.6].forEach((d,i)=>{const f=[196,174.6,146.8][i],o=c.createOscillator(),m=c.createOscillator(),mg=c.createGain(),g=c.createGain();o.frequency.value=f;m.frequency.value=f*2.76;mg.gain.setValueAtTime(f*1.6,t+d);mg.gain.exponentialRampToValueAtTime(f*.1,t+d+2);m.connect(mg);mg.connect(o.frequency);g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(.03,t+d+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d+4);o.connect(g);g.connect(A.amb);const rs=c.createGain();rs.gain.value=.8;g.connect(rs);rs.connect(A.revS);o.start(t+d);m.start(t+d);o.stop(t+d+4.2);m.stop(t+d+4.2)})}
function howl(){const c=A.ctx,t=c.currentTime+.05,o=c.createOscillator(),g=c.createGain(),vib=c.createOscillator(),vg=c.createGain();o.frequency.setValueAtTime(300,t);o.frequency.linearRampToValueAtTime(620,t+.8);o.frequency.linearRampToValueAtTime(560,t+1.8);o.frequency.linearRampToValueAtTime(380,t+2.4);vib.frequency.value=5;vg.gain.value=8;vib.connect(vg);vg.connect(o.frequency);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.025,t+.4);g.gain.setValueAtTime(.025,t+1.8);g.gain.exponentialRampToValueAtTime(.0001,t+2.5);o.connect(g);g.connect(A.amb);const rs=c.createGain();rs.gain.value=.9;g.connect(rs);rs.connect(A.revS);o.start(t);vib.start(t);o.stop(t+2.6);vib.stop(t+2.6)}
function cricket(){const c=A.ctx,t=c.currentTime+.02,p=Math.random()*1.4-.7,f=4300+Math.random()*600;for(let i=0;i<3;i++){const o=c.createOscillator(),g=c.createGain(),tt=t+i*.035;o.frequency.value=f;g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(.008,tt+.005);g.gain.exponentialRampToValueAtTime(.0001,tt+.025);o.connect(g);pan(g,p).connect(A.amb);o.start(tt);o.stop(tt+.03)}}
function frog(near){const c=A.ctx,t=c.currentTime+.02;[0,.11].forEach(d=>{const o=c.createOscillator();o.type='square';o.frequency.setValueAtTime(200,t+d);o.frequency.exponentialRampToValueAtTime(130,t+d+.07);const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=650;bp.Q.value=3;const g=c.createGain();g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(.06*near,t+d+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d+.08);o.connect(bp);bp.connect(g);g.connect(A.amb);o.start(t+d);o.stop(t+d+.1)})}

/* ---------- settings panel ---------- */
let panel=null;
function openSettings(){ensure();if(!panel){panel=document.createElement('div');panel.id='sndp';panel.innerHTML='<div class="sbox"><h3>Sound</h3>'+[['music','Music'],['sfx','Sound effects'],['amb','Ambience']].map(([k,l])=>'<label><span>'+l+'</span><input type="range" min="0" max="100" data-k="'+k+'"></label>').join('')+'<div id="sxtra"></div><button class="go" id="sndclose">Done</button></div>';document.body.appendChild(panel);try{if(window.__settingsExtra)window.__settingsExtra(panel.querySelector('#sxtra'))}catch(e){}
  panel.querySelectorAll('input[type=range]').forEach(i=>{i.oninput=()=>{SET[i.dataset.k]=i.value/100;applyVol()};i.onchange=()=>{try{Store.d.settings=Object.assign({},SET);Store.save(false)}catch(e){}}});
  panel.querySelector('#sndclose').onclick=()=>panel.classList.remove('on');panel.onclick=e=>{if(e.target===panel)panel.classList.remove('on')}}
 panel.querySelectorAll('input[type=range]').forEach(i=>i.value=Math.round(SET[i.dataset.k]*100));try{if(window.__settingsOpen)window.__settingsOpen()}catch(e){}panel.classList.add('on')}
document.addEventListener('visibilitychange',()=>{try{if(!LIVE)return;if(document.hidden)LIVE.ctx.suspend();else LIVE.ctx.resume()}catch(e){}});
return{ensure,music,duck,voice,growl,fx,step,ambStart,ambStop,ambLevel,ambUpdate,openSettings,flag(k,v){flags[k]=!!v},sfxBus:()=>{ensure();return LIVE?LIVE.sfx:null},ctx:()=>{ensure();return LIVE?LIVE.ctx:null},render,wav}})();
