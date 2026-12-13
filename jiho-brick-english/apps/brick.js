/* 큰 그림(이모지)을 1x1 브릭 모자이크로 바꿔 줍니다 */
(function(){
 const N=16,C=16,D=7;
 const PAL=['F4F4F4','1B2A34','C91A09','0055BF','F2CD37','237841','4B9F4A','FE8A18','583927','82422A','E4CD9E','958A73','A0A5A9','6C6E68','5A93DB','0A3463','FC97AC','923978','BBE90B','720E0F','A0BCAC','36AEBF','E1D5ED','D09168','F6D7B3','F8BB3D','A95500','AC78BA','ADC3C0','FFF03A','9BA19D','352100'].map(h=>[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4),16)]);
 const near=(r,g,b)=>{let best=PAL[0],bd=1e9;for(const p of PAL){const dr=r-p[0],dg=g-p[1],db=b-p[2];const d=2*dr*dr+4*dg*dg+3*db*db;if(d<bd){bd=d;best=p}}return best};
 const sh=(p,f)=>`rgb(${p.map(v=>Math.max(0,Math.min(255,Math.round(v*f))))})`;
 const cache=new Map();
 function make(e){
  if(cache.has(e))return cache.get(e);
  const s=N*8,src=document.createElement('canvas');src.width=src.height=s;
  const x=src.getContext('2d',{willReadFrequently:true});x.textAlign='center';x.textBaseline='middle';
  x.font=`${s*.86}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;x.fillText(e,s/2,s/2+s*.06);
  const d=x.getImageData(0,0,s,s).data,k=s/N,cells=[];
  for(let gy=0;gy<N;gy++)for(let gx=0;gx<N;gx++){
   let r=0,g=0,b=0,a=0,n=0;
   for(let yy=0;yy<k;yy++)for(let xx=0;xx<k;xx++){const i=((gy*k+yy)*s+gx*k+xx)*4;n++;if(d[i+3]>90){r+=d[i];g+=d[i+1];b+=d[i+2];a++}}
   if(a>=n*.42)cells.push([gx,gy,near(r/a,g/a,b/a)]);
  }
  if(!cells.length){cache.set(e,null);return null}
  const W=N*C+D,out=document.createElement('canvas');out.width=out.height=W;const o=out.getContext('2d');
  /* 1) 두께(옆면) */
  for(let t=D;t>0;t--)for(const [gx,gy,p] of cells){o.fillStyle=sh(p,.55+.15*(1-t/D));o.fillRect(gx*C+t,gy*C+t,C,C)}
  /* 2) 브릭 윗면 + 모서리 */
  for(const [gx,gy,p] of cells){const X=gx*C,Y=gy*C;
   o.fillStyle=sh(p,1);o.fillRect(X,Y,C,C);
   o.fillStyle=sh(p,1.22);o.fillRect(X,Y,C,2);o.fillRect(X,Y,2,C);
   o.fillStyle=sh(p,.72);o.fillRect(X,Y+C-2,C,2);o.fillRect(X+C-2,Y,2,C);
   o.fillStyle='rgba(0,0,0,.25)';o.fillRect(X+C-.6,Y,.6,C);o.fillRect(X,Y+C-.6,C,.6);
   /* 3) 스터드(원기둥) */
   const cx=X+C/2,cy=Y+C/2,R=C*.3;
   o.beginPath();o.arc(cx+1.6,cy+1.8,R,0,7);o.fillStyle=sh(p,.6);o.fill();
   o.beginPath();o.arc(cx,cy,R,0,7);o.fillStyle=sh(p,1.06);o.fill();
   o.beginPath();o.arc(cx,cy,R,Math.PI*.9,Math.PI*1.6);o.strokeStyle='rgba(255,255,255,.6)';o.lineWidth=1.3;o.stroke();
   o.beginPath();o.arc(cx-R*.35,cy-R*.4,R*.22,0,7);o.fillStyle='rgba(255,255,255,.55)';o.fill();
  }
  const url=out.toDataURL();cache.set(e,url);return url;
 }
 const EMO=/\p{Extended_Pictographic}|\p{Regional_Indicator}|[0-9]️?⃣/u;
 const seg=typeof Intl!=='undefined'&&Intl.Segmenter?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
 function swap(node){
  const el=node.parentElement;if(!el||el.closest('.kb,textarea,input,select,.nobrick'))return;
  const t=node.nodeValue;if(!t||!EMO.test(t))return;
  if(parseFloat(getComputedStyle(el).fontSize)<36)return;
  const parts=seg?[...seg.segment(t)].map(s=>s.segment):Array.from(t);
  const frag=document.createDocumentFragment();let changed=false;
  for(const g of parts){
   if(EMO.test(g)){const u=make(g);if(u){const im=document.createElement('img');im.src=u;im.alt=g;im.className='brk';im.draggable=false;frag.appendChild(im);changed=true;continue}}
   frag.appendChild(document.createTextNode(g));
  }
  if(changed)node.replaceWith(frag);
 }
 function scan(root){
  const w=document.createTreeWalker(root||document.body,NodeFilter.SHOW_TEXT);const list=[];let n;while(n=w.nextNode())list.push(n);list.forEach(swap);
 }
 let q=false;
 const mo=new MutationObserver(()=>{if(q)return;q=true;requestAnimationFrame(()=>{q=false;mo.disconnect();scan();mo.observe(document.body,{childList:true,subtree:true,characterData:true})})});
 const st=document.createElement('style');st.textContent='img.brk{width:1em;height:1em;vertical-align:-.12em;display:inline-block;image-rendering:auto;filter:drop-shadow(0 .03em 0 rgba(0,0,0,.18))}.shadow img.brk{filter:none}';
 function start(){document.head.appendChild(st);scan();mo.observe(document.body,{childList:true,subtree:true,characterData:true})}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
