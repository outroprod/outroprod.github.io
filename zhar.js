// Zhar : trois photos du flacon, une par lampe. La souris ou le doigt dose les lampes.
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],R=document.documentElement;
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches,tact=matchMedia('(pointer:coarse)').matches;
if(tact)$('#geste').textContent="Glisse le doigt, c'est toi qui tiens la lampe.";
const dlg=$('dialog');$('#cmd').onclick=()=>dlg.showModal();$('#ferme').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
const cv=$('canvas'),gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});
const VS=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FS=`#version 300 es
precision highp float;out vec4 o;uniform vec2 res,lam;uniform float t,Z,ouv,cam,am,niv,mou,eclat,vie;uniform vec2 dec;uniform vec4 off,pw;uniform sampler2D G,D,H,M;
const float A=2./3.;
vec3 lu(sampler2D s,vec2 q){vec3 c=texture(s,q).rgb;return c*c*2.2;}
vec2 cell(vec2 u,float n){return vec2((mod(n,3.)+u.x)/3.,(floor(n/3.)+u.y)/2.);}
float dans(vec2 u){vec2 a=step(vec2(.004),u)*step(u,vec2(.996));return a.x*a.y;}
vec3 piece(vec2 u,float n,vec3 w){float k=dans(u);if(k<.5)return vec3(0.);vec2 q=cell(u,n);vec3 c=lu(G,q)*w.x+lu(D,q)*w.y;if(n<2.5&&u.y>.655)c=c*(.42+2.6*c.r)*vec3(1.08,1.12,1.25);return c+lu(H,q)*w.z*1.22;}
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return no(p)*.5+no(p*2.03+7.)*.27+no(p*4.1+3.)*.14;}
void main(){
 vec2 p=(gl_FragCoord.xy-.5*res)/res.y;// 1 = hauteur de la fenetre
 vec2 L=lam;float gx=L.x/(res.x/res.y)*2.;
 vec3 w=vec3(smoothstep(.95,-.75,gx)*1.5+.06,smoothstep(-.95,.75,gx)*1.5+.06,.0);
 w.z=eclat*(.34+.95*exp(-dot((p*0.+L-dec)*vec2(1.2,.9),(L-dec)*vec2(1.2,.9))*2.6));
 vec3 c=vec3(.0020,.0009,.0004);
 // mur : a peine visible autour de la lampe, puis l'ombre du moucharabieh
 float hal=exp(-dot(p-L,p-L)*3.2);float pl=.55+.75*fb(p*3.+4.);c+=vec3(.017,.0072,.0026)*hal*pl*(1.-.4*mou);
 if(mou>.001){float a=t*.05+.35;vec2 q=p-vec2(.10,.02);q.x*=1.-.18*q.y;q=mat2(cos(a),-sin(a),sin(a),cos(a))*q;vec2 m=q*.62+.5+L*.035;float b=1.6+3.4*length(q);
  float s=textureLod(M,m,b).r*.5+textureLod(M,m+vec2(.0022,.001),b+.7).r*.5;float f=smoothstep(1.25,.05,length(p-vec2(.12,.02)))*(.55+.65*exp(-dot(p-L,p-L)*1.6));
  float front=smoothstep(0.,.35,mou*1.75-length(p));float ar=res.x/res.y;float tx=ar>1.?smoothstep(-.52*ar,.02,p.x+.10*p.y):smoothstep(-.42,-.02,p.y);c+=vec3(.46,.185,.052)*s*f*pl*front*mix(.10,1.,tx);}
 // le flacon entier, ou ses pieces
 vec2 v=(p-dec)/Z;vec2 u=v/vec2(A,1.)+.5;float un=1.-smoothstep(.0,.06,ouv);
 vec2 onde=vec2(sin(u.y*19.+t*1.1)+.6*sin(u.y*41.-t*.8),sin(u.x*23.+t*.9))*.0028*vie;
 if(un>.0){float k=dans(u);float mk=k>.5?texture(G,cell(u,5.)).r:0.;c*=1.-mk*un*.985;
  float jus=smoothstep(.235,.28,u.x)*smoothstep(.74,.70,u.x)*smoothstep(.20,.25,u.y)*smoothstep(.55,.50,u.y);
  c+=piece(u+onde*jus,0.,w)*un;
  vec2 r=vec2(u.x,.206-u.y);if(u.y<.103)c+=piece(vec2(r.x+(no(vec2(u.x*40.,u.y*90.))-.5)*.006,r.y),0.,w)*un*.16*smoothstep(-.12,.103,u.y);}
 if(ouv>.0){float y=cam;vec4 e=off*ouv;float pr=1.-un;
  c+=piece(u+vec2(0.,y-e.x),1.,w*1.15)*pr*pw.x;c+=piece(u+vec2(0.,y-e.y),2.,w*1.25)*pr*pw.y;c+=piece(u+vec2(0.,y-e.z),3.,vec3(w.xy,w.z*.8))*pr*pw.z;c+=piece(u+vec2(0.,y-e.w)+onde,4.,w)*pr*pw.w;}
 // l'ambre remplit l'ecran, puis redescend comme un niveau de liquide
 if(am>.001){float lig=mix(-.62,.62,niv)+.010*sin(p.x*7.+t*1.6)*vie+.006*sin(p.x*17.-t*2.1)*vie;float dl=lig-p.y;float px=1.5/res.y;float in_=smoothstep(-px,px,dl);
  vec2 q=p*1.4+vec2(t*.03,-t*.02)*vie;float n=fb(q+fb(q*1.7+t*.05*vie)*1.4);float lu_=exp(-dot(p-L,p-L)*1.15);
  vec3 a=mix(vec3(.16,.022,.0),vec3(1.15,.33,.014),clip_(n*.55+lu_*.75));a+=vec3(1.,.42,.05)*pow(lu_,3.)*.45;a+=vec3(1.,.62,.25)*exp(-abs(dl)*90.)*.55*step(niv,.985);
  float bord=smoothstep(0.,1.,am);c=mix(c,a,in_*bord);}
 c*=1.-.32*dot(p/vec2(res.x/res.y,1.),p/vec2(res.x/res.y,1.))*2.*(1.-am*.6);
 c=c*(1.+c*.12)/(1.+c*.55);c=pow(max(c,0.),vec3(1./2.2));c+=(h1(gl_FragCoord.xy+fract(t)*61.)-.5)*.016;o=vec4(c,1.);
}`.replace('float h1(','float clip_(float x){return clamp(x,0.,1.);}\nfloat h1(');
const img=s=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=s});
async function lance(){
 const sh=(k,s)=>{const x=gl.createShader(k);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x},P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.bindAttribLocation(P,0,'p');const ap=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(ap);gl.vertexAttribPointer(ap,2,gl.FLOAT,false,0,0);
 const U=n=>gl.getUniformLocation(P,n),I=await Promise.all(['g.jpg','d.jpg','h.jpg','m.jpg'].map(img));gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
 I.forEach((im,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);const w=i==3?gl.MIRRORED_REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,i==3?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);if(i==3)gl.generateMipmap(gl.TEXTURE_2D);gl.uniform1i(U('GDHM'[i]),i)});
 const u=Object.fromEntries(['res','lam','t','Z','ouv','cam','am','niv','mou','eclat','vie','dec','off','pw'].map(n=>[n,U(n)]));
 let W,H,q=1;const taille=()=>{W=cv.clientWidth;H=cv.clientHeight;const d=Math.min(devicePixelRatio||1,tact?1.5:1.6)*q;cv.width=Math.round(W*d);cv.height=Math.round(H*d);gl.viewport(0,0,cv.width,cv.height)};addEventListener('resize',taille);taille();
 // la lampe
 let cx=-.34,cy=.12,lx=-.9,ly=.3,dern=-1e9;const vise=e=>{cx=(e.clientX-W/2)/H;cy=(H/2-e.clientY)/H;dern=performance.now()};addEventListener('pointermove',vise,{passive:true});addEventListener('pointerdown',vise,{passive:true});addEventListener('touchmove',e=>vise(e.touches[0]),{passive:true});
 const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
 const Ls=$$('.l'),Ns=$$('.n'),montre=(e,o,d=0)=>{e.style.opacity=o;e.style.visibility=o>.01?'visible':'hidden'};
 // hauteur de chaque piece dans la photo, et sa place une fois ouvert
 const C=window.PIECES=[.79,.69,.42,.40],O=[.95,.30,-.50,-1.55];
 let sy=scrollY,t0=performance.now(),tp=t0,lent=0;
 const cadre=location.hash=='#cadre';const prog=id=>{if(cadre)return -9;const e=$(id),a=e.offsetTop,h=e.offsetHeight;return (sy-a+H)/h*(h/(H))};// en hauteurs d'ecran, 1 = la section arrive en haut
 function dessine(now){
  const t=calme?3:(now-t0)/1000,dt=Math.min(60,now-tp);tp=now;sy=calme?scrollY:mix(sy,scrollY,1-Math.exp(-dt/110));if(Math.abs(sy-scrollY)<.3)sy=scrollY;
  const asp=W/H,etroit=W<=820;if(now-dern>(tact?2600:9000)&&!calme){cx=Math.sin(t*.42)*asp*.42;cy=.08+.14*Math.sin(t*.31)}const k=1-Math.exp(-dt/170);lx=mix(lx,cx,k);ly=mix(ly,cy,k);
  const b=prog('#b')-1,c=prog('#c')-1,d=prog('#d')-1;// b : 0 au debut du demontage, 4.2 a la fin
  const Z=Math.min(1.02,asp*.86/.667*1.12),op=ss(-.55,.45,b);let i=Math.min(3,Math.max(0,b-.35));const j=Math.min(2,Math.floor(i)),f=ss(.30,.95,i-j)*(i<3?1:0)+(i>=3?1:0);
  const pos=n=>C[n]+O[n]-.5,cible=mix(pos(j),pos(j+1),f),zo=[1.9,2.5,1.02,1.25],zz=mix(1,mix(zo[j],zo[j+1],f),op),gros=ss(3.55,4.6,b);
  const plein=ss(3.75,4.45,b)*(1-ss(.72,.73,d)),niv=1-ss(-.55,.62,d),ferme=d>-.7;
  const ouv=ferme?0:op,dx=ferme?0:mix(asp>1?.16*asp*.5:0,etroit?0:-.17*asp,op),dy=ferme?(etroit?.13:.02):mix(etroit?.10:.01,etroit?.13:0,op);
  const Zf=(ferme?Z*(etroit?.80:1.0):Z*zz*(1+gros*2.2)*(etroit?mix(.86,.82,op):1)),X=ferme?(etroit?0:.17*asp):dx*(1-gros);
  gl.uniform2f(u.res,cv.width,cv.height);gl.uniform2f(u.lam,lx,ly);gl.uniform1f(u.t,t);gl.uniform1f(u.Z,Zf);gl.uniform1f(u.ouv,ouv);gl.uniform1f(u.cam,ferme?0:cible*op);gl.uniform1f(u.am,plein);gl.uniform1f(u.niv,niv);gl.uniform1f(u.mou,ss(.05,1.0,d));gl.uniform1f(u.eclat,mix(.0,1,ss(0,2.2,t))*(ferme?1:mix(1,1.15,op)));gl.uniform1f(u.vie,calme?0:1);gl.uniform2f(u.dec,X,dy);gl.uniform4f(u.off,...O);gl.uniform4f(u.pw,...[0,1,2,3].map(n=>mix(1,.03+.97*(1-ss(.28,.72,Math.abs(pos(n)-cible))),op)));gl.drawArrays(gl.TRIANGLES,0,3);
  $('#d .k').style.opacity=ss(.52,.95,d);
  Ls.forEach((e,n)=>{const v=b-.35-n;montre(e,ss(-.42,-.12,v)*(1-(n<3?ss(.30,.55,v):ss(.14,.42,v))))});
  Ns.forEach((e,n)=>{const v=c+.02-n*1.0;montre(e,ss(-.42,-.08,v)*(1-(n<2?ss(.38,.62,v):ss(.50,.80,v))))});
  document.querySelector('header').style.color=plein>.5&&niv>.93?'#1a0b02':'';
  $('#a .t').style.opacity=1-ss(-.95,-.55,b);
  lent=dt>34?lent+1:Math.max(0,lent-1);if(lent>40&&q>.55){q*=.8;lent=0;taille()}
 }
 window.pose=(y,x,yy,s)=>{sy=y;scrollTo(0,y);lx=cx=x;ly=cy=yy;dern=1e12;t0=performance.now()-(s||4)*1000;tp=performance.now();dessine(performance.now())};
 let vu=true;new IntersectionObserver(e=>vu=e[0].isIntersecting).observe(cv);const boucle=n=>{if(!window.fige&&vu&&!document.hidden)dessine(n);requestAnimationFrame(boucle)};requestAnimationFrame(boucle);
}
if(gl)lance().catch(e=>{console.error(e);document.body.classList.add('sans')});else document.body.classList.add('sans');
