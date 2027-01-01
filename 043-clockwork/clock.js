'use strict';
// Clockwork. A real watch movement, drawn live. Shapes: watch.bin (our own Blender model). Light, metal, focus and every turn: here.
const $=id=>document.getElementById(id),Q=new URLSearchParams(location.search),cv=$('c'),W=window.WATCH,PI=Math.PI,D2=PI/180;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const EMBED=Q.has('embed');let gl,pr={},bin=null,lutIm=null,V={},hands=new Map();const dead=()=>!gl||gl.isContextLost();
/* ── drawing ── */
const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler3D;
uniform mat4 VP;uniform vec3 eye,fwd;uniform vec4 lens;uniform sampler2D hm,nz;uniform mediump sampler3D lut;
vec3 agx(vec3 c){c=log2(1.+clamp(c,0.,16.)*64.)/log2(1025.);return texture(lut,c*(31./32.)+.5/32.).rgb;}
float coc(vec3 p){return .5+.5*clamp((dot(p-eye,fwd)-lens.x)*lens.y/lens.z,-1.,1.);}
`;
const VS=HEAD+`layout(location=0)in vec3 a;layout(location=1)in vec2 c;layout(location=2)in vec3 n;layout(location=3)in float m;uniform mat4 MD;out vec3 P,N,F;out vec2 L;out float Z;flat out int M;
void main(){vec3 p=a/1500.;L=p.xy-c/1500.;Z=p.z;P=(MD*vec4(p,1.)).xyz;F=n;N=mat3(MD)*n;M=int(m+.5);gl_Position=VP*vec4(P,1.);}`;
// a flat spring standing on its edge: one instance per piece of its line
const RV=HEAD+`layout(location=0)in vec4 q0;layout(location=1)in vec4 q1;uniform mat4 MD;uniform vec3 rib;uniform int mat;out vec3 P,N,F;out vec2 L;out float Z;flat out int M;
void main(){int k=gl_VertexID%6,f=gl_VertexID/6;float t=k==1||k==2||k==4?1.:0.,s=k==2||k==4||k==5?1.:0.;vec4 q=mix(q0,q1,t);vec3 p,n;if(f==0){p=vec3(q.xy+q.zw*(s*2.-1.)*rib.z,rib.y);n=vec3(q.zw*(s*2.-1.)*.35,1.);}else{float d=f==1?-1.:1.;p=vec3(q.xy+q.zw*d*rib.z,mix(rib.y,rib.x,s));n=vec3(q.zw*d,.25);}
L=p.xy;Z=p.z;P=(MD*vec4(p,1.)).xyz;F=normalize(n);N=mat3(MD)*F;M=mat;gl_Position=VP*vec4(P,1.);}`;
const MATS=`//            color, roughness
const vec4 MC[21]=vec4[21](vec4(.012,.070,.190,.17),vec4(.42,.39,.35,.34),vec4(.8,.012,.075,.03),vec4(.56,.555,.55,.13),vec4(.64,.635,.625,.24),vec4(.76,.47,.165,.24),vec4(.86,.62,.30,.14),vec4(.76,.47,.165,.26),vec4(.665,.65,.625,.27),vec4(.76,.75,.73,.10),vec4(.60,.59,.57,.32),vec4(.64,.625,.60,.31),vec4(.52,.505,.48,.36),vec4(.86,.57,.245,.13),vec4(.86,.58,.26,.21),vec4(.50,.50,.51,.19),vec4(.42,.43,.47,.2),vec4(.58,.575,.565,.22),vec4(.03,.03,.03,.5),vec4(.90,.86,.78,.42),vec4(.60,.595,.59,.13));
//            grain: 0 none, 1 turned round the axle, 2 brushed one way, 3 rays, 4 beads; how strong, how fine, which way
const vec4 MG[21]=vec4[21](vec4(1.,.05,22.,0.),vec4(0.),vec4(0.),vec4(1.,.05,20.,0.),vec4(2.,.16,30.,.35),vec4(1.,.17,34.,0.),vec4(0.),vec4(0.),vec4(2.,.17,30.,.66),vec4(0.),vec4(0.),vec4(4.,.02,1.,0.),vec4(1.,.07,26.,0.),vec4(1.,.04,18.,0.),vec4(1.,.20,26.,0.),vec4(0.),vec4(0.),vec4(3.,.16,26.,0.),vec4(0.),vec4(0.),vec4(0.));
`;
const LIGHT=`uniform vec4 look;uniform vec3 span;// brightness of the window, the wall, the room, unused
const vec3 WD=vec3(-.48515,.37904,.78801),WX=vec3(-.61566,-.78801,0.),WY=vec3(.62097,-.48515,.61566);// where the window stands, 70 mm away; its width and height
float erfa(float x){float t=1./(1.+.47047*abs(x)),y=1.-t*(.3480242-t*(.0958798-t*.7478556))*exp(-x*x);return x<0.?-y:y;}
float bx(float x,float c,float h,float s){float k=.7071/s;return .5*(erfa((x-c+h)*k)-erfa((x-c-h)*k));}
float win(vec3 P,vec3 R,vec3 a,vec3 b,float sa,float sb){float c=dot(R,WD);if(c<.04)return 0.;float t=(70.-dot(P,WD))/c;vec3 q=P+R*t-WD*70.;float x=dot(q,WX),y=dot(q,WY);
float ax=dot(a,WX),ay=dot(a,WY),bX=dot(b,WX),bY=dot(b,WY);float sx=t*sqrt(sa*sa*ax*ax+sb*sb*bX*bX+.0002),sy=t*sqrt(sa*sa*ay*ay+sb*sb*bY*bY+.0002);
return (bx(x,-13.3,11.6,sx)+bx(x,13.3,11.6,sx))*(.72*bx(y,-21.2,8.9,sy)+bx(y,0.,8.9,sy)+1.15*bx(y,21.2,8.9,sy))*smoothstep(.04,.3,c);}
vec3 room(vec3 R,float ro){float p=.5*R.z+.5;vec3 c=mix(vec3(.05,.032,.02),vec3(.10,.088,.075),smoothstep(.45-ro*.3,.72,p));c=mix(c,vec3(.34,.33,.315),smoothstep(.70-ro*.2,1.02,p));vec3 w=vec3(.785,.0687,.6157);float k=dot(R,w);return c*look.z+vec3(1.,.86,.70)*look.y*smoothstep(.62-ro*.5,.96,k);}
vec4 hmap(vec2 p,float l){vec4 s=textureLod(hm,p/(2.*span.z)+.5,l);s.a=s.a*span.y+span.x;return s;}
// how much of what lies that way is hidden by the parts around, and what color they have
vec4 way(vec3 P,vec3 R,float wide){float v=1.;vec3 c=vec3(0.);float d=.10;for(int i=0;i<6;i++){vec3 q=P+R*d;vec4 s=hmap(q.xy,log2(max(2.6*14./span.z,d*wide*26.*14./span.z)));float o=smoothstep(0.,1.,(s.a-q.z)/(d*wide*1.3+.22));c+=v*o*s.rgb;v*=1.-o;d*=1.85;}return vec4(c,v);}
`;
const SHADE=MATS+LIGHT+`
uniform float glow;uniform vec3 gcol;
uniform mat4 MD;
vec3 metal(vec3 P,vec3 n,vec3 F,vec2 L,int M){vec4 mc=MC[M],mg=MG[M];vec3 v=normalize(eye-P);mat3 g=mat3(MD);float r=length(L)+1e-4;vec2 e=L/r;vec3 ta=g*vec3(-e.y,e.x,0.),ac=g*vec3(e,0.);float flatN=smoothstep(.9,.99,abs(F.z)),al=mc.w*mc.w;
float sp=texture(nz,L*.045+.3).y-.5,mo=texture(nz,L*.33+.1).z-.5;al*=1.+sp*.9;al+=mo*.012;
float across=1.4*al,along=1.4*al;
if(M==0)n=normalize(n+ac*r*.17*flatN);
if(mg.x>.5&&flatN>0.){float an=atan(e.y,e.x);float s;if(mg.x<1.5){s=texture(nz,vec2(r*mg.z*.075,an*.12)).x-.5;s+=.6*(texture(nz,vec2(r*mg.z*.2,an*.3)).y-.5);}
else if(mg.x<2.5){float ca=cos(mg.w),sa=sin(mg.w);vec2 q=vec2(L.x*ca+L.y*sa,L.y*ca-L.x*sa);s=texture(nz,vec2(q.y*mg.z*.075,q.x*.02)).x-.5;s+=.6*(texture(nz,vec2(q.y*mg.z*.2,q.x*.05)).y-.5);ac=g*vec3(-sa,ca,0.);ta=g*vec3(ca,sa,0.);}
else if(mg.x<3.5){s=texture(nz,vec2(an*3.2,r*.03)).x-.5;s+=.6*(texture(nz,vec2(an*7.,r*.06)).y-.5);vec3 x=ac;ac=ta;ta=x;}
else{s=0.;vec2 b=texture(nz,L*1.9).xy-.5;n=normalize(n+g*vec3(b,0.)*mg.y);}
n=normalize(n+ac*s*mg.y*.5*flatN);across+=mg.y*.6*flatN;along*=mix(1.,.8,flatN);mc.rgb*=1.+s*mg.y*.45;}
if(dot(n,v)<0.)n=normalize(n-2.*dot(n,v)*v);vec3 R=reflect(-v,n);vec3 a=normalize(ac-R*dot(ac,R)),b=normalize(cross(R,a));
float w=.60*win(P,R,a,b,across,along)+.32*win(P,R,a,b,across*3.,along*3.+.05)+.10*win(P,R,a,b,across*7.+.1,along*7.+.15);
vec4 sh=way(P+n*.05,WD,.55),am=way(P+n*.02,normalize(R+n*.15),.45+mc.w);float up=hmap(P.xy,3.2*1.).a-P.z,ao=1.-.42*smoothstep(0.,1.8,up);
float fr=pow(1.-max(dot(n,v),0.),5.);vec3 f=mix(mc.rgb,vec3(1.),fr*.6);
vec3 c=f*(vec3(.80,.90,1.)*look.x*w*mix(.44,1.,sh.a)+room(R,mc.w)*am.a*ao+am.rgb*.17*ao*mix(.5,1.,sh.a));
if(M==19){float k=max(dot(n,WD),0.);c=mc.rgb*(vec3(.95,.98,1.)*look.x*.50*k*mix(.16,1.,sh.a)+vec3(1.,.93,.84)*(.15+.10*n.z)*ao)+vec3(.05)*(look.x*.5*win(P,R,a,b,.16,.16)*sh.a+room(R,.4))*(.6+3.*fr);}
if(M==2){float k=clamp(.5-.5*dot(normalize(n.xy+1e-4),normalize(WD.xy)),0.,1.);c=vec3(.40,.006,.028)*(.22+.75*k*(1.-flatN)+.38*flatN)*mix(.45,1.,sh.a)*ao+vec3(.9,.95,1.)*(.05+.6*fr)*(look.x*win(P,R,a,b,.02,.02)*(1.-.75*flatN)*sh.a+room(R,.05)*am.a);}
return c;}
`;
const FS=HEAD+`in vec3 P,N,F;in vec2 L;in float Z;flat in int M;uniform vec4 cut;out vec4 o;`+SHADE+`
void main(){if(Z>cut.x)discard;vec3 c=metal(P,normalize(N),normalize(F),L,M);c+=(M==0?vec3(.10,.26,.62):gcol)*glow*(M==0?.62:M==1?.10:.17+.9*pow(1.-abs(normalize(F).z),1.5));o=vec4(agx(c),cut.y>0.?cut.y:coc(P));}`;
// a wheel that turns too fast to see: its metal, spread round
const DV=HEAD+`uniform mat4 MD;uniform vec2 disc;out vec3 P;out vec2 L;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;L=q*disc.x;P=(MD*vec4(L,disc.y,1.)).xyz;gl_Position=VP*vec4(P,1.);}`;
const DF=HEAD+`in vec3 P;in vec2 L;uniform sampler2D cov;uniform float rr,al;uniform int mat;out vec4 o;`+SHADE+`void main(){float r=length(L);float k=texture(cov,vec2(r/8.,rr)).r*al;if(k<.01)discard;o=vec4(agx(metal(P,mat3(MD)[2],vec3(0.,0.,1.),L,mat)),k);}`;
const HF=`#version 300 es
precision highp float;precision highp int;in vec3 P,N,F;in vec2 L;in float Z;flat in int M;uniform vec4 cut;uniform vec3 span;uniform vec4 pick;out vec4 o;`+MATS+`void main(){if(Z>cut.x)discard;o=pick.w>.5?vec4(pick.xyz,1.):vec4(MC[M].rgb,clamp((P.z-span.x)/span.y,.004,1.));}`;
const BV=`#version 300 es
out vec2 q;void main(){q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(q*2.-1.,.99999,1.);}`;
// the wooden table, 34 mm below and far out of focus
const BF=HEAD+`in vec2 q;uniform mat4 IV;out vec4 o;void main(){vec4 a=IV*vec4(q*2.-1.,1.,1.);vec3 d=normalize(a.xyz/a.w-eye);vec3 p=eye+d*((-34.-eye.z)/d.z);float c=cos(.30),s=sin(.30);vec2 u=vec2(p.x*c+p.y*s,p.y*c-p.x*s);float g=textureLod(nz,vec2(u.x*.0016,u.y*.0105),1.5).x*.7+textureLod(nz,vec2(u.x*.004,u.y*.03),2.).y*.3;
vec3 w=mix(vec3(.27,.145,.07),vec3(.72,.47,.265),clamp(g*2.2-.6,0.,1.));float l=.42*exp(-dot(p.xy-vec2(-26.,34.),p.xy-vec2(-26.,34.))/5200.)+.05;float sh=smoothstep(12.,34.,length(p.xy-vec2(17.,-14.)));o=vec4(agx(w*l*mix(.45,1.,sh)),1.);}`;
// focus: every point spreads as far as it is out of focus; what is sharp never takes from what lies behind it blurred
const PF=`#version 300 es
precision highp float;in vec2 q;uniform sampler2D pic;uniform vec2 px;uniform vec2 most;out vec4 o;
void main(){vec4 c=texture(pic,q);float me=abs(c.a-.5)*2.*most.x;vec3 s=c.rgb;float w=1.;float an=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.283;const int K=20;for(int i=0;i<K;i++){float r=sqrt((float(i)+.5)/float(K)),t=float(i)*2.39996+an;float R=r*most.x;vec2 d=vec2(cos(t),sin(t))*R;vec4 k=textureLod(pic,q+d*px,0.);float it=abs(k.a-.5)*2.*most.x;if(k.a>c.a)it=min(it,me);float g=smoothstep(R-1.,R+1.,it);s+=k.rgb*g;w+=g;}
vec3 z=s/w;z+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5)/255.;o=vec4(z,1.);}`;
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost()){const e=gl.getShaderInfoLog(h);console.error('shader',e);throw new Error(e)}gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw new Error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}}
const HN=768;let vao,rv,rbuf,pts,tex={},fb={},size=[0,0],q=1,covs={};
function tx(unit,w,h,fmt,type,data,o={}){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,fmt,w,h,0,gl.RGBA,type,data);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,o.mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);const w_=o.rep?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w_);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w_);if(o.mip)gl.generateMipmap(gl.TEXTURE_2D);return t}
function noise(){// three soft noises that repeat, one per color
 const n=256,d=new Uint8Array(n*n*4);let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;for(let ch=0;ch<3;ch++){const a=new Float32Array(n*n);let amp=1;for(let f=[8,5,4][ch];f<=128;f*=2){const g=new Float32Array(f*f).map(rnd);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*f,v=y/n*f,i=u|0,j=v|0;let a_=u-i,b=v-j;a_=a_*a_*(3-2*a_);b=b*b*(3-2*b);const G=(i,j)=>g[(j%f)*f+i%f];a[y*n+x]+=amp*mix(mix(G(i,j),G(i+1,j),a_),mix(G(i,j+1),G(i+1,j+1),a_),b)}amp*=.68}let lo=1e9,hi=-1e9;for(const z of a){lo=Math.min(lo,z);hi=Math.max(hi,z)}for(let i=0;i<n*n;i++)d[i*4+ch]=255*(a[i]-lo)/(hi-lo)}
 for(let i=0;i<n*n;i++)d[i*4+3]=255;return tx(1,n,n,gl.RGBA,gl.UNSIGNED_BYTE,d,{rep:1,mip:1})}
function setup(){gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)return false;
 pr={w:prog(VS,FS),r:prog(RV,FS),d:prog(DV,DF),h:prog(VS,HF),hr:prog(RV,HF),b:prog(BV,BF),p:prog(BV,PF)};
 vao=gl.createVertexArray();gl.bindVertexArray(vao);const vb=gl.createBuffer(),S=14;gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,bin.v,gl.STATIC_DRAW);
 for(const[i,n,t,nr,o]of[[0,3,gl.SHORT,false,0],[1,2,gl.SHORT,false,6],[2,3,gl.BYTE,true,10],[3,1,gl.UNSIGNED_BYTE,false,13]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,nr,S,o)}
 const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,bin.i,gl.STATIC_DRAW);
 rv=gl.createVertexArray();gl.bindVertexArray(rv);rbuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,rbuf);gl.bufferData(gl.ARRAY_BUFFER,NP*2*16,gl.DYNAMIC_DRAW);for(const i of[0,1]){gl.enableVertexAttribArray(i);gl.vertexAttribDivisor(i,1)}gl.bindVertexArray(null);
 tex.nz=noise();{const c=document.createElement('canvas');c.width=1024;c.height=32;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(lutIm,0,0);const s=x.getImageData(0,0,1024,32).data,d=new Uint8Array(32*32*32*4);for(let b=0;b<32;b++)for(let g=0;g<32;g++)for(let r=0;r<32;r++){const i=((31-g)*1024+b*32+r)*4,j=(b*1024+g*32+r)*4;d[j]=s[i];d[j+1]=s[i+1];d[j+2]=s[i+2];d[j+3]=255}
 const t=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_3D,t);gl.texImage3D(gl.TEXTURE_3D,0,gl.RGBA8,32,32,32,0,gl.RGBA,gl.UNSIGNED_BYTE,d);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_3D,k,gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(gl.TEXTURE_3D,k,gl.CLAMP_TO_EDGE)}
 tex.hm=tx(0,HN,HN,gl.RGBA,gl.UNSIGNED_BYTE,null,{mip:1});fb.h=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb.h);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex.hm,0);const hd=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,hd);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,HN,HN);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,hd);
 size=[0,0];bin=null;/* the graphics have it now */coverage();return true}
function sizeGL(){// 2 points a pixel at most, and never more than 1.5 million in all on a phone: memory first
 const w=innerWidth,h=innerHeight,most=Math.min(w,h)<600?1.55e6:2.6e6;let d=Math.min(devicePixelRatio||1,EMBED?1.25:2)*q;d=Math.min(d,Math.sqrt(most/(w*h)));const a=Math.max(2,Math.round(w*d)),b=Math.max(2,Math.round(h*d));if(a===size[0]&&b===size[1])return;size=[a,b];cv.width=a;cv.height=b;
 for(const k of['mc','md'])fb[k]&&gl.deleteRenderbuffer(fb[k]);fb.m&&gl.deleteFramebuffer(fb.m);fb.s&&gl.deleteFramebuffer(fb.s);tex.s&&gl.deleteTexture(tex.s);const sm=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));
 fb.m=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb.m);fb.mc=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,fb.mc);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,sm,gl.RGBA8,a,b);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,fb.mc);fb.md=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,fb.md);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,sm,gl.DEPTH_COMPONENT24,a,b);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,fb.md);
 tex.s=tx(3,a,b,gl.RGBA,gl.UNSIGNED_BYTE,null);fb.s=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb.s);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex.s,0)}
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o};
function inv(m){const a=Array.from(m),n=4,r=[];for(let i=0;i<4;i++){r.push([]);for(let j=0;j<4;j++)r[i][j]=a[j*4+i];for(let j=0;j<4;j++)r[i].push(i===j?1:0)}for(let i=0;i<n;i++){let p=i;for(let k=i;k<n;k++)if(Math.abs(r[k][i])>Math.abs(r[p][i]))p=k;[r[i],r[p]]=[r[p],r[i]];const d=r[i][i];for(let j=0;j<8;j++)r[i][j]/=d;for(let k=0;k<n;k++)if(k!==i){const f=r[k][i];for(let j=0;j<8;j++)r[k][j]-=f*r[i][j]}}const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)o[j*4+i]=r[i][j+4];return o}
/* ── turning the watch: the light, the table and the camera stay, the watch turns in between ── */
const qm=(a,b)=>[a[0]*b[0]-a[1]*b[1]-a[2]*b[2]-a[3]*b[3],a[0]*b[1]+a[1]*b[0]+a[2]*b[3]-a[3]*b[2],a[0]*b[2]-a[1]*b[3]+a[2]*b[0]+a[3]*b[1],a[0]*b[3]+a[1]*b[2]-a[2]*b[1]+a[3]*b[0]],qn=q=>{const l=Math.hypot(...q);return q.map(x=>x/l)},qa=(ax,t)=>[Math.cos(t/2),...ax.map(x=>x*Math.sin(t/2))];
const slerp=(a,b,t)=>{let d=a.reduce((s,x,i)=>s+x*b[i],0);if(d<0){b=b.map(x=>-x);d=-d}if(d>.9995)return qn(a.map((x,i)=>mix(x,b[i],t)));const w=Math.acos(d),s=Math.sin(w);return a.map((x,i)=>(x*Math.sin((1-t)*w)+b[i]*Math.sin(t*w))/s)};
const rows=q=>{const[w,x,y,z]=q;return[[1-2*(y*y+z*z),2*(x*y-w*z),2*(x*z+w*y)],[2*(x*y+w*z),1-2*(x*x+z*z),2*(y*z-w*x)],[2*(x*z-w*y),2*(y*z+w*x),1-2*(x*x+y*y)]]};
const BACK=qa([0,0,1],W.turn*D2),FACE=[0,Math.SQRT1_2,Math.SQRT1_2,0],SIDE=qm(qa([1,0,0],-62*D2),BACK),PZ=.2;// FACE: twelve o'clock up, the crown on the right
let O=rows(BACK);const mir=(d)=>O.map(r=>r[0]*d[0]+r[1]*d[1]+r[2]*d[2]),world=p=>{const v=mir([p[0],p[1],p[2]-PZ]);v[2]+=PZ;return v};
/* ── the camera: far away with a long lens, as in the picture ── */
const VIEW={open:{look:[1.7,.2,1.],high:80,w:17,sharp:2.2,q:FACE},wheels:{look:[.2,.3,1.4],high:76,w:25.5,sharp:2.3,q:BACK},back:{look:[.55,.35,1.5],high:73,w:12.6,sharp:2.4,q:BACK},whole:{look:[0,0,1.],high:76,w:43,sharp:2.4,q:BACK},face:{look:[1.3,0,1.],high:80,w:42.5,sharp:2.9,q:FACE},side:{look:[0,0,0],high:76,w:43,sharp:2.,q:SIDE}};
let cam={...VIEW.face,look:[...VIEW.face.look],q:[...FACE]},goal=VIEW.face,want=FACE,mine={zoom:1,x:0,y:0,up:0},turning=false,VP,eye,fwd,fr=[1,1],AX=[[1,0,0],[0,1,0]];
function glide(dt){const t=1-Math.exp(-dt*3.6);for(const k of['high','w','sharp'])cam[k]+=(goal[k]-cam[k])*t;cam.look=cam.look.map((x,i)=>x+(goal.look[i]-x)*t);if(!turning)cam.q=slerp(cam.q,want,t);O=rows(cam.q)}
// after two fingers let go: keep how far it leans, only bring the top back up. So it is never left standing on its head
function upright(q){const n=[0,1,2].map(i=>rows(q)[i][2]),side=n[2]>0?BACK:FACE,m=[0,1,2].map(i=>rows(side)[i][2]),d=n[0]*m[0]+n[1]*m[1]+n[2]*m[2],a=[m[1]*n[2]-m[2]*n[1],m[2]*n[0]-m[0]*n[2],m[0]*n[1]-m[1]*n[0]];return qm(qn([1+d,...a]),side)}
const facing=()=>O[2][2]<0;// true: we look at the hands
function look3(){const h=clamp(cam.high,18,89.5)*D2,t=-90*D2,D=[Math.cos(t)*Math.cos(h),Math.sin(t)*Math.cos(h),Math.sin(h)],as=innerWidth/innerHeight,dist=125;const tall=Math.max(cam.w/as,cam.w<20?Math.min(cam.w*2.05,27):cam.w*(innerWidth<760?1.12:1.32)),ht=tall/mine.zoom,wd=ht*as;
 const cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nm=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)};const X=nm(cr([0,0,1],D)),Y=cr(D,X);AX=[X,Y,D];
 const L=cam.look.map((x,i)=>x+X[i]*mine.x+Y[i]*(mine.y-mine.up*ht));eye=L.map((x,i)=>x+D[i]*dist);fwd=D.map(x=>-x);const f=2*dist,n=20,z=600,P=new Float32Array([f/wd,0,0,0,0,f/ht,0,0,0,0,-(z+n)/(z-n),-1,0,0,-2*z*n/(z-n),0]),dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const M=new Float32Array([X[0],Y[0],D[0],0,X[1],Y[1],D[1],0,X[2],Y[2],D[2],0,-dt(X,eye),-dt(Y,eye),-dt(D,eye),1]);VP=mul(P,M);fr=[wd,ht];return dt([L[0]-eye[0],L[1]-eye[1],cam.sharp-eye[2]],fwd)}
const screen=(x,y,z)=>{[x,y,z]=world([x,y,z]);const o=[0,1,3].map(r=>VP[r]*x+VP[4+r]*y+VP[8+r]*z+VP[12+r]);return[(o[0]/o[2]*.5+.5)*innerWidth,(.5-o[1]/o[2]*.5)*innerHeight]};
/* ── the watch: every angle comes from the escape wheel, by real tooth counts ── */
const HALF=W.lever.length/2;/* every piece belongs to one axle; its angle is one straight line through three numbers: E (escape wheel), set (the hands, when they slip on their pipe), rat (the winding side) */
const OF={hand_h:'hour',hand_m:'cannon',hand_s:'fourth'},of=k=>{k=k.replace('_w','');return OF[k]||k};
const S={phase:0,E:0,E0:0,amp:0,wind:.7,want:.7,rat:0,out:0,see:0,v:0,held:'',coast:0,on:false,aside:0,off:0,apart:0,showCase:1,set:0,give:{},hand:-70*D2,st:0,m:0,lam:0,b:0,blur:{},ghost:{},glow:{},click:0};
const leverAt=b=>{b=((b+PI)%(2*PI)+2*PI)%(2*PI)-PI;return Math.abs(b)<W.lift?-Math.atan2(W.rpin*Math.sin(b),W.c-W.rpin*Math.cos(b)):(b>0?-W.bank:W.bank)};
const tab=(half,lam)=>{const n=HALF,t=half?(lam+W.bank)/(2*W.bank):(W.bank-lam)/(2*W.bank),x=clamp(t)*(n-1),i=Math.min(n-2,x|0),o=half*n;return-mix(W.wheel[o+i],W.wheel[o+i+1],x-i)};// how far the wheel has gone, clockwise
const P18=18*D2,TOOTH=2*PI/63;
const HOUR=2*PI*720,T0=W.time[0]+W.time[1]/60+W.time[2]/3600,clockT=()=>T0+S.E/HOUR,setT=t=>{S.E=(t-T0)*HOUR;S.to=null};// 720 turns of the escape wheel make an hour
function clockwork(dt){const E1=S.E,b1=S.b;
 if(S.want>S.wind+1e-4){const t0=totOf(S.wind),t1=Math.min(totOf(S.want),t0+dt*2);S.wind=Math.min(S.want,windOf(t1));S.rat+=(totOf(S.wind)-t0)*2*PI;S.wound=1}else if(S.wound){const r=Math.ceil(S.rat/TOOTH-.02)*TOOTH;S.rat+=(r-S.rat)*Math.min(1,dt*16);if(r-S.rat<1e-3){S.rat=r;S.wound=0}}
 S.amp+=(mix(200,295,smooth(.1,1,S.wind))*D2-S.amp)*Math.min(1,dt*1.7);S.phase+=dt*8*PI;const h=Math.floor(S.phase/PI+.5);S.b=S.amp*Math.sin(S.phase);S.lam=Math.abs(S.b)<W.lift?leverAt(S.b):(S.b>0?-1:1)*W.bank;const tb=Math.floor(h/2)*P18+tab(h&1,S.lam);
 // held by a finger, or still rolling: the lever steps aside. Let go: the wheel goes on to its next tooth, and the lever takes over again
 const free=S.held||Math.abs(S.coast)>30;if(free){S.on=false;S.to=null;if(!S.held){S.E+=S.coast*dt;S.coast*=Math.exp(-dt*5)}}
 else if(!S.on){S.coast=0;if(S.to==null){S.to=Math.ceil((S.E-tb)/P18-1e-6)*P18;S.gap=S.to+tb-S.E}S.gap*=Math.exp(-dt*9);S.E=S.to+tb-S.gap;if(S.gap<.004){S.on=true;S.E0=S.to;S.to=null}}else S.E=S.E0+tb;
 S.aside+=((S.on?0:1)-S.aside)*Math.min(1,dt*(S.on?9:22));for(const k in S.give)if(S.held!==k)S.give[k]*=Math.exp(-dt*18);
 // the barrel lets the spring out by just that much. Run far ahead, the watch winds itself as this kind of watch does; run far back, the spring slips on its wall
 const turned=(S.E-E1)*5/W.T.barrel[0]/(2*PI);if(turned){let t=totOf(S.wind)-turned;const lo=totOf(.25),hi=totOf(.96);if(t<lo){S.rat+=(lo-t)*2*PI;t=lo}if(t>hi)t=Math.max(hi,totOf(S.wind));const same=S.want<=S.wind+1e-4;S.wind=windOf(t);if(same)S.want=S.wind}
 const f=S.rat/TOOTH-Math.floor(S.rat/TOOTH+1e-6);S.click=5.6*D2*(f<.1?0:f<.72?(f-.1)/.62:Math.max(0,1-(f-.72)/.14));
 const dE=Math.abs(S.E-E1);for(const k in SYM)if(k!=='balance'){const per=dE*5/W.T[k][0]/(2*PI/SYM[k]);S.blur[k]=S.held||S.blur[k]>.02||!S.on?mix(S.blur[k]||0,smooth(.12,.45,per),Math.min(1,dt*9)):0}
 const sp=Math.abs(S.b-b1)/Math.max(dt,.004)/60/(2*PI/SYM.balance);S.blur.balance=mix(S.blur.balance||0,.9,Math.min(1,dt*2.5));S.ghost.balance=1-smooth(.06,.5,sp)}
// how far each wheel turns for one radian of E, of set, of rat. Turning any wheel means dividing by its own number: all others follow by theirs
const per=(k)=>5/W.T[k][0]*W.T[k][1],RE={escape:-1,fourth:per('fourth'),third:per('third'),inter:per('inter'),barrel:per('barrel'),drive:per('cannon'),cannon:per('cannon'),minute:per('minute'),hour:per('hour'),setting:per('setting')};
const RS={cannon:1,minute:-16/36,hour:16*12/(36*64),setting:16/12},RR={ratchet:-1,crown:63/52,stem:-63/52*26/12};
const base=k=>(W.groups[k]||W.groups[k+'_w']||{a:0}).a,ang=q=>{const k=of(q);return k==='fork'?S.lam:k==='balance'?S.b:base(k)+(RE[k]||0)*S.E+(RS[k]||0)*S.set+(RR[k]||0)*S.rat+(S.give[k]||0);};
const can=k=>{k=of(k);return RR[k]?'wind':RS[k]?'hands':RE[k]?'train':k==='balance'?'balance':''};
// a finger turned piece k by d (radians, seen from the bridge side). Says what gave way
function turn(k,d){k=of(k);const c=can(k);if(c==='wind'){const x=d/RR[k];if(x>0){S.want=windOf(Math.min(TOT[100],totOf(S.want)+x/(2*PI)));return'winds'}S.give[k]=clamp((S.give[k]||0)+d*.1,-.02,.02);return'click holds'}
 if(c==='hands'||c==='train'){S.E+=d/RE[k];return'all'}return''}
/* springs. The mainspring keeps its length: tight coils at the axle, one that crosses over, loose coils on the wall */
const NP=1300,R0=1.02,PIN=.152,RW=5.46,POUT=.112,LEN=381;let ribs=[null,null];
const inner=k=>2*PI*(R0*k+PIN*k*k/2),outer=k=>2*PI*(RW*k-POUT*k*k/2);
function split(w){const n1=mix(.8,20.75,w);let a=0,b=14;for(let i=0;i<30;i++){const m=(a+b)/2;inner(n1)+outer(m)+2*PI*1.4*(R0+PIN*n1+RW-POUT*m)/2<LEN?a=m:b=m}return[n1,(a+b)/2,n1+1.4+(a+b)/2]}
const TOT=Array.from({length:101},(_,i)=>split(i/100)[2]),TURNS=TOT[100]-TOT[0];// how many turns the spring takes from empty to full
const windOf=t=>{let i=0;while(i<99&&TOT[i+1]<t)i++;return clamp((i+(t-TOT[i])/(TOT[i+1]-TOT[i]))/100)},totOf=w=>{const x=clamp(w)*100,i=Math.min(99,x|0);return mix(TOT[i],TOT[i+1],x-i)};
function mainspring(w){const n=1300,o=new Float32Array(n*4),[n1,n2,tot]=split(w),inA=-S.rat;
 for(let i=0;i<n;i++){const k=tot*i/(n-1);let r;if(k<n1)r=R0+PIN*k;else if(k>n1+1.4)r=RW-POUT*(tot-k);else{const t=(k-n1)/1.4,s=t*t*(3-2*t);r=mix(R0+PIN*k,RW-POUT*(tot-k),s)}const th=k*2*PI+inA;r+=.012*Math.sin(th+.6);o[i*4]=r*Math.cos(th);o[i*4+1]=r*Math.sin(th);o[i*4+2]=Math.cos(th);o[i*4+3]=Math.sin(th)}return o}
function hairspring(b){const h=W.hair,n=NP,o=new Float32Array(n*4),TH=2*PI*h.n;for(let i=0;i<n;i++){const u=i/(n-1);let r=h.r0+(h.r1-h.r0)*u;const e=clamp((u-.965)/.035);r=r*(1+b/TH*3.6*u*(1-u))+.16*e*e;const th=TH*u+h.a0+b*(1-Math.min(1,u/.95));o[i*4]=r*Math.cos(th);o[i*4+1]=r*Math.sin(th);o[i*4+2]=Math.cos(th);o[i*4+3]=Math.sin(th)}return o}
const SPIN={escape:[5,2.5,.91,4,0],fourth:[60,3.6,2.72,5,1],third:[600,3.6,2.36,5,2],inter:[3553.846,3.5,.47,5,3],balance:[0,5,2.02,14,4]},SYM={escape:4,fourth:8,third:6,inter:5,balance:3};
const mat=(p,a,z)=>{const c=Math.cos(a),s=Math.sin(a),w=world([p[0],p[1],z]),o=new Float32Array(16);for(let i=0;i<3;i++){o[i]=O[i][0]*c+O[i][1]*s;o[4+i]=O[i][1]*c-O[i][0]*s;o[8+i]=O[i][2];o[12+i]=w[i]}o[15]=1;return o};
const place=k=>{const g=W.groups[k],b=k.replace('_w',''),u=lift(b);if(b==='stem'){const a=ang('stem'),c=Math.cos(a),s=Math.sin(a),w=world([g.at[0]+u[0],g.at[1]+u[1],1.62+u[2]]),o=new Float32Array(16);for(let i=0;i<3;i++){o[i]=O[i][0]*c-O[i][2]*s;o[4+i]=O[i][1];o[8+i]=O[i][0]*s+O[i][2]*c;o[12+i]=w[i]}o[15]=1;return o}
 return mat([g.at[0]+u[0],g.at[1]+u[1]],b==='click'?S.click||0:can(b)||b==='fork'?ang(of(b)):0,u[2])};
// taking the face off: the hands rise, the face and its ring slide out from under them, the hands go back on their pipes
function lift(b){const o=S.off,up=smooth(0,.26,o)-smooth(.74,1,o);if(b.startsWith('hand_'))return[0,0,-up*6];if(b==='dial'||b==='bezel')return[0,-smooth(.22,.80,o)*62,-smooth(.05,.26,o)*(b==='bezel'?1.2:2.4)];return[0,0,0]}
const gone=b=>(b==='case'&&S.showCase<.5)||((b==='dial'||b==='bezel')&&S.off>.84)||(S.bare&&b.startsWith('hand_'));
function coverage(){// how much metal there is at each distance from the axle: drawn once from above and counted
 const n=512,f=fb.h,d=new Uint8Array(256*5*4),px=new Uint8Array(n*n*4);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,n,n);gl.enable(gl.DEPTH_TEST);for(const k in SPIN){const g=W.groups[k+'_w'];if(!g)continue;gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const p=pr.h;gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.VP,false,ortho(7));gl.uniformMatrix4fv(p.u.MD,false,ID);gl.uniform3f(p.u.span,-2,6,14);gl.uniform4f(p.u.pick,0,0,0,0);gl.uniform4f(p.u.cut,99,0,0,0);gl.bindVertexArray(vao);gl.drawElements(gl.TRIANGLES,g.i[1],gl.UNSIGNED_INT,g.i[0]*4);gl.readPixels(0,0,n,n,gl.RGBA,gl.UNSIGNED_BYTE,px);const a=new Float32Array(256),c=new Float32Array(256);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const r=Math.hypot(x-n/2+.5,y-n/2+.5)/(n/2)*7/8*256|0;if(r<256){c[r]++;if(px[(y*n+x)*4+3]>0)a[r]++}}const row=SPIN[k][4];for(let i=0;i<256;i++){d[(row*256+i)*4]=c[i]?255*a[i]/c[i]:0;d[(row*256+i)*4+3]=255}}
 tex.cov=tx(4,256,5,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.bindVertexArray(null)}
const ortho=r=>new Float32Array([1/r,0,0,0,0,1/r,0,0,0,0,-.02,0,0,0,0,1]),ID=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);let SPAN=[-2,6,14];
const LK=[+(Q.get('win')||3.15),+(Q.get('wall')||.10),+(Q.get('room')||1),0];
const NAMES=Object.keys(W.groups);
function parts(p,hm){const ghost=S.see||0,pick=hm===2;gl.bindVertexArray(vao);for(const k of NAMES){const g=W.groups[k],b=k.replace('_w','');if(gone(b)||b==='fork'&&S.aside>.02&&!pick)continue;const u=lift(b);if(hm===1&&Math.hypot(...u)>1.5&&S.apart<.05)continue;const bl=k.endsWith('_w')?S.blur[b]||0:0;if(bl>.5&&!pick)continue;const c=b==='balance'&&ghost>.02?mix(3.2,1.33,smooth(0,.6,ghost)):99;
  gl.uniformMatrix4fv(p.u.MD,false,place(k));gl.uniform4f(p.u.cut,c,0,0,0);if(pick)gl.uniform4f(p.u.pick,(NAMES.indexOf(k)+1)/255,0,0,1);if(!hm)gl.uniform1f(p.u.glow,S.glow&&S.glow[b]||0);gl.drawElements(gl.TRIANGLES,g.i[1],gl.UNSIGNED_INT,g.i[0]*4)}}
function ribbons(p,hm){gl.bindVertexArray(rv);gl.bindBuffer(gl.ARRAY_BUFFER,rbuf);if(hm)gl.bufferSubData(gl.ARRAY_BUFFER,0,ribs[0]),gl.bufferSubData(gl.ARRAY_BUFFER,NP*16,ribs[1]);
 for(let j=0;j<2-(hm?1:0);j++){if(gone(j?'hair':'spring'))continue;const u=lift(j?'hair':'spring');if(hm&&Math.abs(u[2])>1.5)continue;for(const i of[0,1])gl.vertexAttribPointer(i,4,gl.FLOAT,false,16,(j*NP+i)*16);const g=W.groups[j?'balance':'ratchet'];gl.uniformMatrix4fv(p.u.MD,false,mat([g.at[0]+u[0],g.at[1]+u[1]],0,u[2]));gl.uniform3f(p.u.rib,j?W.hair.z[0]:.82,j?W.hair.z[1]:1.93,j?.016:.0525);gl.uniform1i(p.u.mat,j?16:15);gl.uniform4f(p.u.cut,99,0,0,0);if(!hm)gl.uniform1f(p.u.glow,S.glow&&S.glow[j?'balance':'spring']||0);gl.drawArraysInstanced(gl.TRIANGLES,0,18,NP-1)}}
// which piece lies under a finger: the pieces drawn small, each in its own number, around that point
function pickAt(x,y,only=null,rad=24){const n=45,px=new Uint8Array(n*n*4),keep=VP,sx=innerWidth/(2*rad),sy=innerHeight/(2*rad),cx=x/innerWidth*2-1,cy=1-y/innerHeight*2;VP=mul(new Float32Array([sx,0,0,0,0,sy,0,0,0,0,1,0,-cx*sx,-cy*sy,0,1]),VP);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fb.h);gl.viewport(0,0,n,n);gl.clearColor(0,0,0,0);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(pr.h.p);gl.uniformMatrix4fv(pr.h.u.VP,false,VP);gl.uniform3f(pr.h.u.span,...SPAN);parts(pr.h,2);gl.readPixels(0,0,n,n,gl.RGBA,gl.UNSIGNED_BYTE,px);VP=keep;
 const at=i=>px[i]?NAMES[px[i]-1].replace('_w',''):'',ok=k=>k&&(only?only.includes(k):can(k)),m=at((22*n+22)*4);if(ok(m))return m;let best='',bd=1e9;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=at((j*n+i)*4);if(!ok(k))continue;const d=Math.hypot(i-22,j-22);if(d<bd&&d<22){bd=d;best=k}}return best}
// the angle of a finger round the axle of piece k, in the watch's own measure
function angleAt(k,x,y){const g=W.groups[of(k)]||W.groups[of(k)+'_w'],u=lift(k.replace('_w','')),iv=inv(VP),un=z=>{const a=[x/innerWidth*2-1,1-y/innerHeight*2,z,1],o=[0,1,2,3].map(r=>iv[r]*a[0]+iv[4+r]*a[1]+iv[8+r]*a[2]+iv[12+r]);return o.slice(0,3).map(v=>v/o[3])},a=un(-1),b=un(1),d=b.map((v,i)=>v-a[i]),zr=(W.groups[k]||W.groups[k+'_w']).z,c=world([g.at[0]+u[0],g.at[1]+u[1],u[2]+(zr[0]+zr[1])/2]),n=[O[0][2],O[1][2],O[2][2]],dn=d[0]*n[0]+d[1]*n[1]+d[2]*n[2];if(Math.abs(dn)/Math.hypot(...d)<.12)return null;
 const t=((c[0]-a[0])*n[0]+(c[1]-a[1])*n[1]+(c[2]-a[2])*n[2])/dn,p=a.map((v,i)=>v+d[i]*t-c[i]),lx=p[0]*O[0][0]+p[1]*O[1][0]+p[2]*O[2][0],ly=p[0]*O[0][1]+p[1]*O[1][1]+p[2]*O[2][1];return{a:Math.atan2(ly,lx),r:Math.hypot(lx,ly)}}
let lean=0;// tilted, the metal would mirror only the dark side of the room: a little more light from there
function draw(){lean=smooth(.10,.55,1-Math.abs(O[2][2]));const fd=look3();{const z=Math.abs(O[2][2]),h=z*4.7+Math.sqrt(Math.max(0,1-z*z))*(S.showCase>.5?21.6:16)+.1+7*3.1*S.apart*z;SPAN=[PZ-h,2*h,S.showCase>.5?20.5:14.6]}const wide=size[0]/fr[0],most=Math.min(14,.019*wide*3.2+3),ze=clamp(12.6/fr[0],.8,2.4);ribs[0]=mainspring(S.wind);ribs[1]=hairspring(S.b);
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);gl.depthMask(true);
 const all=(p)=>{gl.useProgram(p.p);const u=p.u;gl.uniformMatrix4fv(u.VP,false,VP);u.eye&&gl.uniform3fv(u.eye,eye);u.fwd&&gl.uniform3fv(u.fwd,fwd);u.lens&&gl.uniform4f(u.lens,fd,.019*wide*Math.pow(ze,-.35),most,0);u.hm&&gl.uniform1i(u.hm,0);u.nz&&gl.uniform1i(u.nz,1);u.lut&&gl.uniform1i(u.lut,2);u.look&&gl.uniform4f(u.look,LK[0],LK[1]+.5*lean,LK[2]*(1+1.9*lean),0);u.span&&gl.uniform3f(u.span,...SPAN);u.pick&&gl.uniform4f(u.pick,0,0,0,0);u.gcol&&gl.uniform3f(u.gcol,1.5,.85,.25);u.glow&&gl.uniform1f(u.glow,0);return p};
 // 1. the watch from above, small: heights and colors, for shadows and for what the metal mirrors
 const vp=VP;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fb.h);gl.viewport(0,0,HN,HN);gl.clearColor(.1,.07,.04,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);VP=ortho(SPAN[2]);parts(all(pr.h),1);ribbons(all(pr.hr),1);VP=vp;gl.bindTexture(gl.TEXTURE_2D,tex.hm);gl.generateMipmap(gl.TEXTURE_2D);
 // 2. the picture
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb.m);gl.viewport(0,0,...size);gl.clear(gl.DEPTH_BUFFER_BIT);parts(all(pr.w));ribbons(all(pr.r));gl.bindVertexArray(null);let p=all(pr.b);gl.uniformMatrix4fv(p.u.IV,false,inv(VP));gl.drawArrays(gl.TRIANGLES,0,3);
 // 3. what turns too fast to see, as a veil; and in slow motion the swinging wheel as a breath of itself
 gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);p=all(pr.d);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,tex.cov);gl.uniform1i(p.u.cov,4);for(const k in SPIN){const s=SPIN[k],bl=S.blur[k]||0,u=lift(k);if(bl<.02||gone(k))continue;gl.uniformMatrix4fv(p.u.MD,false,place(k+'_w'));gl.uniform2f(p.u.disc,s[1],s[2]);gl.uniform1f(p.u.rr,(s[4]+.5)/5);gl.uniform1f(p.u.al,bl*(k==='balance'?1-(S.see||0):1));gl.uniform1i(p.u.mat,s[3]);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
 if(S.see>.02){p=all(pr.w);gl.bindVertexArray(vao);gl.blendColor(0,0,0,.13);gl.blendFuncSeparate(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA,gl.ZERO,gl.ONE);for(const k of['balance','balance_w']){const g=W.groups[k];gl.uniformMatrix4fv(p.u.MD,false,place(k));gl.uniform4f(p.u.cut,99,0,0,0);gl.drawElements(gl.TRIANGLES,g.i[1],gl.UNSIGNED_INT,g.i[0]*4)}}
 if((S.blur.balance||0)>.5&&(S.see||0)<.5&&S.ghost.balance>.02&&!gone('balance')){p=all(pr.w);gl.bindVertexArray(vao);gl.blendColor(0,0,0,S.ghost.balance*.7);gl.blendFuncSeparate(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA,gl.ZERO,gl.ONE);const g=W.groups.balance_w;gl.uniformMatrix4fv(p.u.MD,false,place('balance_w'));gl.uniform4f(p.u.cut,99,0,0,0);gl.drawElements(gl.TRIANGLES,g.i[1],gl.UNSIGNED_INT,g.i[0]*4)}
 if(S.aside>.02&&S.aside<.97&&!facing()){p=all(pr.w);gl.bindVertexArray(vao);gl.blendColor(0,0,0,1-S.aside);gl.blendFuncSeparate(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA,gl.ZERO,gl.ONE);const g=W.groups.fork;gl.uniformMatrix4fv(p.u.MD,false,place('fork'));gl.uniform4f(p.u.cut,99,0,0,0);gl.depthMask(true);gl.drawElements(gl.TRIANGLES,g.i[1],gl.UNSIGNED_INT,g.i[0]*4)}
 gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null);
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb.m);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,fb.s);gl.blitFramebuffer(0,0,...size,0,0,...size,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT]);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST);gl.useProgram(pr.p.p);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,tex.s);gl.uniform1i(pr.p.u.pic,3);gl.uniform2f(pr.p.u.px,1/size[0],1/size[1]);gl.uniform2f(pr.p.u.most,most,0);gl.drawArrays(gl.TRIANGLES,0,3)}
