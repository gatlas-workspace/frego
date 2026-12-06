// Variant I = H + edge unmixing (halo quanh đèn) + lấp chấm lẻ
window.edgeFix=function(orig,p,W,H,m,opt){opt=opt||{};const N=W*H,R2=opt.r2??2,off=opt.off??.14;
 const op=i=>orig[i*4+3]>200,isB=i=>m[i]>.6&&op(i),c=(a,i)=>[a[i*4]/255,a[i*4+1]/255,a[i*4+2]/255];
 const alpha=new Float32Array(N);let ring=new Uint8Array(N);
 const pass=(cand)=>{const upd=[];for(let i=0;i<N;i++){if(!cand[i])continue;const x=i%W,y=(i/W)|0;
  let bo=[0,0,0],bn=[0,0,0],nb=0,wsum=0;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const j=Y*W+X;
   const w=isB(j)?1:(alpha[j]>.5?alpha[j]*.8:0);if(!w)continue;const o=c(orig,j),t=c(p,j);for(let k=0;k<3;k++){bo[k]+=o[k]*w;bn[k]+=t[k]*w}wsum+=w;nb++}
  if(!nb)continue;bo=bo.map(v=>v/wsum);bn=bn.map(v=>v/wsum);
  const P0=c(orig,i),F=[];for(let dy=-R2;dy<=R2;dy++)for(let dx=-R2;dx<=R2;dx++){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const j=Y*W+X;if(!op(j)||m[j]>.1||alpha[j]>.3||j===i)continue;const o=c(orig,j);F.push([(o[0]-bo[0])**2+(o[1]-bo[1])**2+(o[2]-bo[2])**2,o])}
  if(!F.length)continue;F.sort((a,b)=>b[0]-a[0]);const top=F.slice(0,Math.max(1,F.length>>1));const f=[0,1,2].map(k=>top.reduce((s,q)=>s+q[1][k],0)/top.length);
  const d=[bo[0]-f[0],bo[1]-f[1],bo[2]-f[2]],dd=d[0]**2+d[1]**2+d[2]**2;if(dd<.012)continue;
  let a=((P0[0]-f[0])*d[0]+(P0[1]-f[1])*d[1]+(P0[2]-f[2])*d[2])/dd;a=Math.max(0,Math.min(1,a));
  const e=Math.hypot(P0[0]-f[0]-a*d[0],P0[1]-f[1]-a*d[1],P0[2]-f[2]-a*d[2]);if(e>off)a*=Math.max(0,1-(e-off)/off);
  if(a<=m[i]+.02)continue;upd.push([i,a,bo,bn])}
  for(const [i,a,bo,bn] of upd){alpha[i]=a;const P0=c(orig,i);for(let k=0;k<3;k++)p[i*4+k]=Math.max(0,Math.min(1,P0[k]+a*(bn[k]-bo[k])))*255}
  return upd.length};
 // vòng 1: kề thân xe
 const c1=new Uint8Array(N);for(let i=0;i<N;i++){if(!op(i)||m[i]>=.6)continue;const x=i%W,y=(i/W)|0;let ok=0;for(let dy=-1;dy<=1&&!ok;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<W&&Y<H&&isB(Y*W+X)){ok=1;break}}c1[i]=ok}
 const n1=opt.rings===false?0:pass(c1);
 // vòng 2: kề pixel vòng 1 đã nhận màu mạnh
 const c2=new Uint8Array(N);if(opt.ring2!==false&&opt.rings!==false)for(let i=0;i<N;i++){if(!op(i)||m[i]>=.6||alpha[i])continue;const x=i%W,y=(i/W)|0;let ok=0;for(let dy=-1;dy<=1&&!ok;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<W&&Y<H&&alpha[Y*W+X]>.6){ok=1;break}}c2[i]=ok}
 const n2=(opt.ring2===false||opt.rings===false)?0:pass(c2);
 // chấm lẻ: cụm sáng <= 5px nằm lọt trong thân xe
 let ns=0;const seen=new Uint8Array(N);const lit=i=>op(i)&&m[i]<.5&&alpha[i]<.5;
 for(let s=0;s<N;s++){if(seen[s]||!lit(s))continue;const comp=[s],st=[s];seen[s]=1;let border=0,bodyB=0,big=false;
  while(st.length&&!big){const q=st.pop(),x=q%W,y=(q/W)|0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H){border++;continue}const n=Y*W+X;if(lit(n)){if(!seen[n]){seen[n]=1;st.push(n);comp.push(n);if(comp.length>5)big=true}}else{border++;if(isB(n)||alpha[n]>.5)bodyB++}}}
  if(big||bodyB<border)continue;
  for(const q of comp){const P0=c(orig,q);const L=.2126*P0[0]+.7152*P0[1]+.0722*P0[2];if(L<.45)continue;const x=q%W,y=(q/W)|0;let bo=[0,0,0],bn=[0,0,0],n=0;
   for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const j=Y*W+X;if(!isB(j))continue;const o=c(orig,j),t=c(p,j);for(let k=0;k<3;k++){bo[k]+=o[k];bn[k]+=t[k]}n++}
   if(!n)continue;for(let k=0;k<3;k++)p[q*4+k]=Math.max(0,Math.min(1,P0[k]+(bn[k]-bo[k])/n))*255;alpha[q]=1;ns++}}
 return {n1,n2,ns,alpha}};
