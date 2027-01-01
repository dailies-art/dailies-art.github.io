'use strict';
// watch.bin holds the shapes of the watch as differences, packed with gzip: a tenth of the size. Here they become corners and triangles again.
async function unpack(buf){const raw=await gunzip(buf),v=WATCH.nv,n=WATCH.ni,s=new Int16Array(v*7),b=new Uint8Array(s.buffer),ix=new Uint32Array(n);let o=0;
 for(let c=0;c<5;c++){let p=0;for(let i=0;i<v;i++){const z=raw[o+i]|raw[o+v+i]<<8;p=p+(z&1?-(z+1>>1):z>>1);p=p<<16>>16;s[i*7+c]=p}o+=v*2}
 for(let c=0;c<4;c++){let p=0;for(let i=0;i<v;i++){p=p+raw[o+i]&255;b[i*14+10+c]=p}o+=v}
 let top=0;for(let i=0;i<n;i++){const k=top-(raw[o+i]|raw[o+n+i]<<8|raw[o+2*n+i]<<16);ix[i]=k;if(k===top)top++}return{v:b,i:ix}}
async function gunzip(buf){if(window.DecompressionStream)try{return new Uint8Array(await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}catch(e){}return inflate(new Uint8Array(buf))}
// for phones older than iOS 16.4, which can't unpack by themselves
function inflate(a){let p=10,bit=0,nb=0,q=0;const f=a[3];if(f&4)p+=2+(a[p]|a[p+1]<<8);for(const k of[8,16])if(f&k){while(a[p++]);}if(f&2)p+=2;const e=a.length,out=new Uint8Array(a[e-4]|a[e-3]<<8|a[e-2]<<16|a[e-1]<<24);
 const need=n=>{while(nb<n){bit|=a[p++]<<nb;nb+=8}},bits=n=>{if(!n)return 0;need(n);const r=bit&(1<<n)-1;bit>>>=n;nb-=n;return r};
 const tree=L=>{const c=new Uint16Array(16),at=new Uint16Array(16),sy=new Uint16Array(L.length);for(const l of L)c[l]++;c[0]=0;for(let i=1;i<16;i++)at[i]=at[i-1]+c[i-1];for(let i=0;i<L.length;i++)if(L[i])sy[at[L[i]]++]=i;return{c,sy}};
 const sym=t=>{let code=0,first=0,at=0;for(let l=1;l<16;l++){code|=bits(1);const n=t.c[l];if(code-first<n)return t.sy[at+code-first];at+=n;first=first+n<<1;code<<=1}throw Error('watch.bin')};
 const LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LX=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],DX=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
 for(let end=0;!end;){end=bits(1);const k=bits(2);if(!k){p-=nb>>3;bit=nb=0;const n=a[p]|a[p+1]<<8;p+=4;out.set(a.subarray(p,p+n),q);p+=n;q+=n;continue}let lt,dt;
  if(k===1){const L=new Uint8Array(288).fill(8);L.fill(9,144,256);L.fill(7,256,280);lt=tree(L);dt=tree(new Uint8Array(30).fill(5))}
  else{const hl=bits(5)+257,hd=bits(5)+1,hc=bits(4)+4,C=new Uint8Array(19);for(let i=0;i<hc;i++)C[[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15][i]]=bits(3);const ct=tree(C),L=new Uint8Array(hl+hd);for(let i=0;i<hl+hd;){const s=sym(ct);if(s<16)L[i++]=s;else{const v=s===16?L[i-1]:0;let n=s===16?3+bits(2):s===17?3+bits(3):11+bits(7);while(n--)L[i++]=v}}lt=tree(L.subarray(0,hl));dt=tree(L.subarray(hl))}
  for(;;){const s=sym(lt);if(s<256)out[q++]=s;else if(s===256)break;else{const n=LB[s-257]+bits(LX[s-257]),d=sym(dt),g=DB[d]+bits(DX[d]);for(let i=0;i<n;i++,q++)out[q]=out[q-g]}}}return out}
