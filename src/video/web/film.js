'use strict';
const W=1920,H=1080,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const E={o:x=>1-Math.pow(1-x,3),q:x=>1-Math.pow(1-x,5),io:x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,l:x=>x,b:x=>{const c=1.4;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)}};
const P=(t,a,d,e=E.o)=>e(cl((t-a)/d));
const mix=(a,b,p)=>a+(b-a)*p;
const S=id=>T[id].t, EN=id=>T[id].t+T[id].d;
const at=(id,ph,off=-.1)=>{const k=T[id].x.indexOf(ph);if(k<0)throw Error(id+': '+ph);return T[id].t+T[id].d*(k/T[id].x.length)+off};
const ic=(n,st='')=>`<svg class="ico" viewBox="0 0 24 24" style="${st}">${IC[n]}</svg>`;
const nf=(x,d=0)=>x.toLocaleString('es-AR',{minimumFractionDigits:d,maximumFractionDigits:d});
const $=s=>document.querySelector(s);

/* ---------- entrada / salida de elementos ---------- */
function A(e,t,i,o={}){
  const d=o.d||.65,p=P(t,i,d,o.e||E.q);let op=cl((t-i)/(d*.55)),x=(o.x||0)*(1-p),y=(o.y===undefined?46:o.y)*(1-p),s=mix(o.s===undefined?1:o.s,1,p);
  if(o.out!==undefined&&t>o.out){const q=P(t,o.out,o.od||.35,E.io);op*=1-q;y+=(o.oy===undefined?-26:o.oy)*q}
  e.style.opacity=op*(o.a===undefined?1:o.a);e.style.transform=`translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${s.toFixed(4)}) ${o.tf||''}`}
const set=(e,o)=>{for(const k in o)e.style[k]=o[k]};

/* ---------- escenas ---------- */
const SC=[];
function scene(id,a,b,html,fn){const n=document.createElement('div');n.className='sc';n.id='s-'+id;n.innerHTML=html;$('#scenes').appendChild(n);
  const c={};SC.push({n,a,b,fn,q:k=>c[k]||(c[k]=n.querySelector('.'+k))||(()=>{throw Error(id+' .'+k)})()})}

/* ---------- campo de puntos: cada punto es un cliente ---------- */
const N=2040,RN=new Float32Array(N),R2=new Float32Array(N),R3=new Float32Array(N);
{let s=20261228;const r=()=>{s|=0;s=s+0x6D2B79F5|0;let z=Math.imul(s^s>>>15,1|s);z=z+Math.imul(z^z>>>7,61|z)^z;return((z^z>>>14)>>>0)/4294967296};for(let i=0;i<N;i++){RN[i]=r();R2[i]=r();R3[i]=r()}}
const TQ=[44,199,216],CO=[255,107,112],MI=[44,216,163],GY=[122,148,164],WH=[255,255,255],INK=[14,26,34],BL=[12,69,114],DC=[190,48,66];
const cm=(a,b,p)=>[a[0]+(b[0]-a[0])*p,a[1]+(b[1]-a[1])*p,a[2]+(b[2]-a[2])*p];
const late=i=>RN[i]<.22;
const pt=(x,y,r,c,a)=>[x,y,r,c[0],c[1],c[2],a];
const gx=i=>i%60,gy=i=>(i/60)|0;
const F={
 full(i,t){const x=16+gx(i)*32,y=12+gy(i)*32,dc=Math.hypot(x-960,y-540)/1100,w=Math.sin(t*1.5-dc*7)*.5+.5;
   const p=late(i)?P(t,at('a1','deja de pagar')+R2[i]*.9,.5):0;
   return pt(x,y,mix(4.2+w*1.6,7.5,p),cm(TQ,CO,p),mix(.22+w*.26,.95,p))},
 side(i,t){const x=850+(i%51)*19.8,y=130+((i/51)|0)*19.8,L=late(i);
   const k=callIdx(i,t);return pt(x,y,k?9:(L?6.2:3.6),k?WH:(L?CO:TQ),k?1:(L?.95:.22))},
 cols(i,t){const c=i%10,k=(i/10)|0,x=132+c*172+(k%7)*18,y=452+((k/7)|0)*17.4,row=(k/7)|0;
   const lim=P(t,at('b2','diez operadores'),3.0,E.l)*7.2,on=row+R2[i]*.7<lim;
   return pt(x,y,on?6.4:5.4,on?TQ:CO,row>28?0:on?1:.62)},
 age(i,t){const u=((R2[i]*1.0+(t-S('b3')+2)*.085*(0.75+R3[i]*.5))%1),x=150+u*1620,hh=90+Math.pow(u,1.7)*430,y=850-Math.pow(R3[i]*.98+.01,1)*hh+Math.sin(t*1.1+i)*3;
   return pt(x,y,4.6+u*3.4,u<.35?cm(TQ,CO,cl(u/.35)):cm(CO,DC,cl((u-.35)/.65)),.92*cl(u*14)*cl((1-u)*14))},
 off(i,t){return pt(16+gx(i)*32,12+gy(i)*32,3,TQ,0)},
 dust(i,t){const x=(R2[i]*2100+t*14*(.3+RN[i]))%2100-90,y=R3[i]*1080;return pt(x,y,1.4+RN[i]*1.8,TQ,i%7==0?.34:0)},
 mass(i,t){if(i>=100)return pt(560+(RN[i]-.5)*900,560+(R2[i]-.5)*900,2,GY,0);
   const x=210+(i%10)*72,y=236+((i/10)|0)*72,g=[37,64,88].includes(i),p=g?P(t,at('c4','cobra poco')+i*.004,.4,E.b):0;
   const s=P(t,S('c4')+.25+i*.013,.3);return pt(x,y,mix(17,27,p)*s,g?cm(GY,TQ,p):GY,mix(.55,1,p))},
 two(i,t){const m=i%2,v=((R2[i]+t*.16)%1),x=(m?1230:690)+(R3[i]-.5)*46,y=130+v*820;return pt(x+(m?-1:1)*Math.sin(v*3.14)*210,y,4.6+RN[i]*3,m?MI:TQ,.9*cl(v*9)*cl((1-v)*9))},
 vee(i,t){const m=i%2,v=R2[i],w=(R3[i]-.5)*92,x=m?mix(1240,960,v)+w:mix(680,960,v)+w,y=250+v*560;return pt(x,y,5+RN[i]*3.4,m?cm(MI,TQ,v):TQ,1)},
 burst(i,t){const a=RN[i]*6.283,d=300+R2[i]*1500;return pt(960+Math.cos(a)*d,540+Math.sin(a)*d*.75,3+R3[i]*5,TQ,0)},
 orb(i,t){return ball(i,t,1370,540,350,(j)=>P(t,at('d4','trabaja con todos')+R2[j]*1.1,.5))},
 orbL(i,t){return ball(i,t,470,560,250,()=>1)},
 trio(i,t){const g=RN[i]<.36?0:RN[i]<.76?1:2,k=i,ph=k*2.39996,cx=[400,960,1520][g],rr=Math.sqrt(R2[i])*190;
   const x=cx+Math.cos(ph)*rr,y=520+Math.sin(ph)*rr+Math.sin(t*1.3+g)*5,on=P(t,[at('e3','puede pagar'),at('e3','necesita cuotas'),at('e3','conviene esperar')][g],.45);
   return pt(x,y,6.2,cm(GY,[MI,TQ,[247,179,122]][g],on),mix(.4,.95,on))},
 lanes(i,t){const m=i%3,yb=[300,540,780][m],sp=.16+.1*RN[i],u=(R2[i]+t*sp)%1,st=[at('f2','por email'),at('f2','por SMS'),at('f2','por WhatsApp')][m],dead=m<2?P(t,st+.75,.4):0,hit=m==2?P(t,st+.35,.5):0,ap=P(t,st-.15,.35);
   const lim=m==2?1:mix(1,.62,dead),x=340+u*980*lim,y=yb+(R3[i]-.5)*mix(54,m==2?120:54,hit);
   return pt(x,y,mix(4.4,6.4,hit),m==2?cm(TQ,MI,hit):cm(TQ,GY,dead),ap*mix(.85,m==2?1:.22,Math.max(dead,hit))*cl(u*12)*cl((1-u)*12))},
 learn(i,t){const c=i%6,r=((i/6)|0)%4,k=(i/24)|0,w=[[.2,.9,.35,.25,.15,.5],[.75,.2,.3,.45,.2,.15],[.15,.3,.25,.2,.95,.3],[.3,.15,.7,.2,.3,.6]][r][c],p=P(t,S('i3')+1.1+(c+r)*.16+R3[i]*.5,.9,E.io);
   const n=w>.6,rad=Math.sqrt(k/85)*mix(26,n?62:20+w*24,p),a=k*2.39996,x=770+c*178+Math.cos(a)*rad,y=280+r*166+Math.sin(a)*rad;return pt(x,y,4.6,cm(TQ,n?MI:GY,p),mix(.7,n?1:.38,p))},
 dots2(i,t){if(i>=200)return pt(960+(RN[i]-.5)*1900,540+(R2[i]-.5)*1000,2,TQ,0);const b=i>=100?1:0,j=i%100,x=(b?1180:150)+(j%10)*62,y=330+((j/10)|0)*62,g=b?[3,11,18,26,32,41,47,55,63,69,74,82,90,97]:[37,64,88],o=g.includes(j),p=o?P(t,S('j2')+1.0+g.indexOf(j)*.09,.4,E.b):0;
   return pt(x,y,mix(15,23,p),o?cm(GY,b?MI:TQ,p):GY,mix(.4,1,p))},
 bars(i,t){const b=i<48?0:1,k=b?i-48:i;if(i>=528)return pt(16+gx(i)*32,12+gy(i)*32,2,INK,0);const row=(k/16)|0,g=b?P(t,at('j3','diez veces')-.1+row*.022,.35):P(t,S('j3')+.15+row*.05,.3);
   return pt((b?1448:1016)+(k%16)*22,892-row*22+(1-g)*-30,7.6*g,INK,b?.94:.6)},
 gridOk(i,t){const x=16+gx(i)*32,y=12+gy(i)*32,dc=Math.hypot(x-960,y-540)/1100,w=Math.sin(t*1.6-dc*8)*.5+.5,p=P(t,S('m1')+dc*1.1,.5);return pt(x,y,4.2+w*1.8,cm(TQ,MI,p),.16+w*.22)},
 vee2(i,t){const m=i%2,v=R2[i],w=(R3[i]-.5)*70,x=m?mix(1170,960,v)+w:mix(750,960,v)+w,y=170+v*420;return pt(x,y,4.6+RN[i]*3,m?cm(MI,TQ,v):TQ,1)},
};
function ball(i,t,cx,cy,R,lit){const y0=1-2*(i+.5)/N,a=i*2.399963+t*.45,q=Math.sqrt(1-y0*y0);let x=Math.cos(a)*q,z=Math.sin(a)*q,y=y0;const c=Math.cos(.35),s=Math.sin(.35);[y,z]=[y*c-z*s,y*s+z*c];
  const k=1+z*.22,p=lit(i),d=(z+1)/2;return pt(cx+x*R*k,cy+y*R*k,1.6+d*4.4,cm(i%5==0?WH:TQ,MI,p*.92),.10+d*d*.9)}
/* llamada de a una */
const LT=[];for(let i=0;i<N;i++)if(late(i)&&(i%51)<34&&(i/51|0)>4&&(i/51|0)<33)LT.push(i);
const SEQ=[60,190,20,250,130,90,210,45].map(k=>LT[k%LT.length]);
const callN=t=>Math.floor((t-(S('a2')+1.5))/.62);
function callIdx(i,t){const n=callN(t);return n>=0&&SEQ[n%SEQ.length]===i}

const KF=[
 {t:-9,d:.01,f:'full',st:0},{t:S('a2')-.15,d:.9,f:'side',st:.25},{t:S('b1')-.35,d:.6,f:'dust',st:.2},
 {t:S('b2')-.25,d:.9,f:'cols',st:.35},{t:S('b3')-.35,d:1.0,f:'age',st:.4},{t:S('c1')-.35,d:.6,f:'dust',st:.2},
 {t:S('c4')-.2,d:.6,f:'mass',st:.05},{t:S('d1')-.3,d:.9,f:'two',st:.3},{t:at('d2','que llegó')-.1,d:.75,f:'vee',st:.12},{t:at('d2','Vektor')+.35,d:1.0,f:'burst',st:.1},
 {t:S('d3')-.6,d:1.3,f:'orb',st:.5},{t:S('e1')-.3,d:1.0,f:'orbL',st:.2},{t:S('e3')-.25,d:.9,f:'trio',st:.35},{t:S('f1')-.3,d:.5,f:'dust',st:.1},
 {t:S('f2')-.25,d:.7,f:'lanes',st:.2},{t:S('g1')-.3,d:.6,f:'dust',st:.2},{t:S('i1')-.4,d:.4,f:'off',st:0},{t:S('i3')-.1,d:.9,f:'learn',st:.3},
 {t:S('j1')-.4,d:.6,f:'dust',st:.2},{t:S('j2')-.1,d:.8,f:'dots2',st:.2},{t:S('j3')-.35,d:.8,f:'bars',st:.25},{t:S('j4')-.3,d:.4,f:'off',st:.1},
 {t:S('k1')-.3,d:.6,f:'dust',st:.2},{t:S('l1')-.3,d:.5,f:'dust',st:0},{t:S('m1')-.5,d:.9,f:'gridOk',st:.4},{t:S('n1')-.35,d:1.1,f:'vee2',st:.35},{t:S('n2')-.15,d:.9,f:'burst',st:.15}];
const cx=$('#cv').getContext('2d');
function field(t){cx.clearRect(0,0,W,H);let k=0;while(k+1<KF.length&&t>=KF[k+1].t)k++;const c=KF[k],b=KF[k-1];const cf=F[c.f],bf=b&&F[b.f];
  const done=!b||t>c.t+c.d+c.st+.05;const cut=c.f==='two'&&0;
  for(let i=0;i<N;i++){let v=cf(i,t);if(!done){const p=E.io(cl((t-c.t-R2[(i*7)%N]*c.st)/c.d));if(p<1){const u=bf(i,t);for(let j=0;j<7;j++)v[j]=u[j]+(v[j]-u[j])*p}}
    if(v[6]<.012||v[2]<.2)continue;cx.globalAlpha=cl(v[6]);cx.fillStyle=`rgb(${v[3]|0},${v[4]|0},${v[5]|0})`;cx.beginPath();cx.arc(v[0],v[1],v[2],0,6.2832);cx.fill()}
  cx.globalAlpha=1}
const BG=[['ink',-9],['red',S('b1')-.4],['blue',S('d1')-.4],['tq',at('d2','Vektor')-.15],['ink',S('e1')-.4],['light',S('i1')-.45],['ink',S('i3')-.35],['blue',S('j2')-.3],['mint',S('j3')-.35],['blue',S('j4')-.4],['light',S('k1')-.4],['cy',S('l1')-.4],['blue',S('m1')-.5],['tq',S('n1')-.4]];
function bgs(t){let k=0;while(k+1<BG.length&&t>=BG[k+1][1])k++;const p=k?P(t,BG[k][1],.55,E.io):1;for(const e of document.querySelectorAll('.bg')){const n=e.id.slice(3);let o=0;if(n===BG[k][0])o=1;else if(k&&n===BG[k-1][0]&&p<1)o=1;e.style.opacity=n===BG[k][0]?p:o;e.style.zIndex=n===BG[k][0]?1:0}
  }
