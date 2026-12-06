/* The Orbis, drawn live (© 2026 Cyryx Labs LLC, all rights reserved). One WebGL shader paints a whole scene: the sky,
   a planet's horizon, the red orbit, each Orbi as a turning world with a glass face, its ring, and the floor that
   reflects them. Faces blink, glance and change expression on their own; nothing here moves for anyone who asked
   for less motion, and every scene stops while it is off screen or the tab is hidden. Exposed as window.Orbis. */
(function () {
  "use strict";

  var MAX = 7;
  var EYES = { bars: 0, happy: 1, almond: 2, flat: 3, round: 4, sleepy: 5 };
  var MOUTHS = { smile: 0, open: 1, flat: 2, small: 3 };
  var KINDS = { marble: 0, clouds: 1, moon: 2, stars: 3 };

  function hex(h) { h = h.replace("#", ""); return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255]; }

  /* The family. Seven looks, each its own world; the faces they may make are listed per Orbi. */
  var LOOKS = {
    kepler: { kind: "marble", c: ["#06222a", "#137a78", "#9ff0df"], ring: "#d8fff6", moon: true, dots: true, spin: 0.05, eyes: ["happy", "bars", "happy", "round"], mouths: ["smile", "smile", "open"], seed: 1.7 },
    argo: { kind: "marble", c: ["#071a5c", "#2f6bff", "#bcd4ff"], ring: "#d9e6ff", spin: 0.08, eyes: ["round", "happy", "bars"], mouths: ["flat", "smile", "small"], seed: 4.2 },
    vega: { kind: "marble", c: ["#1d0b4a", "#8b4dff", "#e7d6ff"], ring: "#efe4ff", beads: true, spin: 0.07, eyes: ["happy", "almond", "round"], mouths: ["open", "smile"], seed: 7.9 },
    lyra: { kind: "clouds", c: ["#063b3a", "#17b9a6", "#c9f7a6"], ring: "#d4fff0", spin: 0.06, eyes: ["happy", "round"], mouths: ["smile", "open"], seed: 2.6 },
    orion: { kind: "stars", c: ["#0b0830", "#3d2fb0", "#b9a8ff"], ring: "#e3dcff", spark: true, spin: 0.05, eyes: ["almond", "happy"], mouths: ["smile", "small"], seed: 5.1 },
    nova: { kind: "clouds", c: ["#5a1b18", "#ef6f55", "#ffd7c2"], ring: "#ffd9cc", spin: 0.07, eyes: ["round", "happy"], mouths: ["open", "smile"], seed: 3.3 },
    cosmo: { kind: "moon", c: ["#4a4c55", "#b9bcc4", "#ffffff"], ring: "#f2f2f5", spin: 0.035, eyes: ["sleepy", "flat", "round"], mouths: ["smile", "small"], seed: 9.4 }
  };

  var VERT = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";

  var FRAG = [
    "precision highp float;",
    "uniform vec2 uRes;uniform float uT;uniform float uDpr;uniform int uN;uniform float uBg;uniform float uFloor;",
    "uniform vec4 uHz;uniform vec4 uRed;uniform vec4 uRed2;uniform float uRedOn;",
    "uniform vec3 uC[7];uniform vec4 uA[7];uniform vec3 uK0[7];uniform vec3 uK1[7];uniform vec3 uK2[7];",
    "uniform vec4 uF[7];uniform vec4 uG[7];uniform vec4 uR[7];uniform vec4 uX[7];uniform vec3 uRc[7];",
    "float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}",
    "float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}",
    "float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);",
    " return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),",
    "  mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}",
    "float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}",
    "float fb3(vec3 p,float q){float s=0.,a=.5;for(int i=0;i<5;i++){if(float(i)>=q)break;s+=a*n3(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}",
    "float fb2(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.02+vec2(3.1,1.7);a*=.5;}return s;}",
    "vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}",
    "float seg(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h);}",
    /* an arc of radius ra around o, the half above (up=1) or below (up=-1) */
    "float arc(vec2 p,vec2 o,float ra,float up,float sq){vec2 q=p-o;q.y/=max(sq,.05);float d;if(q.y*up>=0.)d=abs(length(q)-ra);else d=min(length(q-vec2(ra,0)),length(q+vec2(ra,0)));return d;}",
    "float ell(vec2 p,vec2 r){float k=length(p/r);return (k-1.)*min(r.x,r.y);}",
    /* one eye, in the visor's units; returns distance (negative inside a filled shape) */
    "float eye(vec2 p,float t,float op,float side){",
    " float o=max(op,.06);",
    " if(t<.5)return seg(p,vec2(0,-.2*o),vec2(0,.2*o))-.075;",
    " if(t<1.5)return arc(p,vec2(0,.07),.17,-1.,o)-.055;",
    " if(t<2.5){vec2 q=rot(p,-.22*side);q.y/=o;float d=max(length(q-vec2(0,.16))-.24,length(q+vec2(0,.16))-.24);return d*min(o,1.);}",
    " if(t<3.5)return seg(p,vec2(-.15,.02),vec2(.15,.02))-.05;",
    " if(t<4.5){return ell(p,vec2(.1,.15*o));}",
    " return arc(p,vec2(0,-.05),.16,1.,max(o,.4))-.05;}",
    "float mouth(vec2 p,float t,float op){",
    " if(t<.5)return arc(p,vec2(0,-.06),.17,1.,.85)-.045;",
    " if(t<1.5){vec2 q=p+vec2(0,.02);float d=max(ell(q,vec2(.16,.13+.05*op)),-q.y);return d;}",
    " if(t<2.5)return seg(p,vec2(-.09,0),vec2(.09,0))-.04;",
    " return arc(p,vec2(0,-.04),.09,1.,.8)-.04;}",
    /* the surface of one world at unit normal n */
    "struct O{vec3 C;vec4 A;vec3 k0;vec3 k1;vec3 k2;vec4 F;vec4 G;vec4 R;vec4 X;vec3 rc;};",
    "vec3 surf(vec3 n,O ob,float lq){",
    " vec4 A=ob.A;float sp=uT*A.z;vec3 q=n;q.xz=rot(q.xz,sp+A.y);",
    " vec3 k0=ob.k0,k1=ob.k1,k2=ob.k2;vec3 col;float oc=lq>.5?3.:5.;",
    " if(A.x<.5){float w=fb3(q*1.6+A.y,oc);float v=fb3(q*vec3(1.1,3.6,1.1)+w*2.2+A.y,oc);",
    "  col=mix(k0,k1,smoothstep(.28,.62,v));col=mix(col,k2,smoothstep(.58,.74,v)*.9);col=mix(col,k0*.7,smoothstep(.55,.2,w)*.35);}",
    " else if(A.x<1.5){float w=fb3(q*2.+A.y,oc);float v=fb3(q*2.6+w*1.8,oc);",
    "  col=mix(k0,k1,smoothstep(.25,.55,v));col=mix(col,k2,smoothstep(.55,.72,v));}",
    " else if(A.x<2.5){float v=fb3(q*2.4+A.y,oc);col=mix(k0,k1,smoothstep(.2,.7,v));",
    "  vec3 g=q*3.2;vec3 ci=floor(g);float cr=1.;for(int z=0;z<2;z++)for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec3 c=ci+vec3(x,y,z);vec3 o=vec3(h31(c),h31(c+5.1),h31(c+9.7));float rr=.18+.22*h31(c+2.3);float d=length(g-c-o)/rr;cr=min(cr,d);}",
    "  col*=mix(.62,1.,smoothstep(.55,1.,cr));col+=k2*.35*smoothstep(.75,.95,cr)*(1.-smoothstep(.95,1.,cr));col=mix(col,k2,smoothstep(.62,.8,v)*.3);}",
    " else{float w=fb3(q*1.8+A.y,oc);col=mix(k0,k1,smoothstep(.3,.75,w));col=mix(col,k2,smoothstep(.62,.8,fb3(q*3.+w,oc))*.55);",
    "  vec3 g=q*26.;float s=h31(floor(g));col+=vec3(1.)*step(.965,s)*smoothstep(.5,.1,length(fract(g)-.5))*1.4;}",
    " if(ob.X.x>.5){vec3 g=q*9.;float s=h31(floor(g));float m=smoothstep(.05,-.35,q.x)*smoothstep(.2,-.3,q.y);",
    "  col+=vec3(.85,1.,.97)*step(.93,s)*smoothstep(.22,.05,length(fract(g)-.5))*m*1.6;}",
    " return col;}",
    "vec4 orbi(vec2 p,O ob,float lq){",
    " vec3 C=ob.C;vec2 u=(p-C.xy)/C.z;float r2=dot(u,u);float aa=1.2*uDpr/C.z;float m=1.-smoothstep(1.-aa,1.+aa,sqrt(r2));if(m<=0.)return vec4(0);",
    " vec3 n=vec3(u,sqrt(max(1.-r2,0.)));vec3 L=normalize(vec3(-.55,-.6,.62));",
    " vec3 base=surf(n,ob,lq);float df=max((dot(n,L)+.3)/1.3,0.);",
    " vec3 col=base*(.16+1.05*df);",
    " float fr=pow(1.-n.z,2.6);col+=ob.rc*fr*.55;col+=vec3(.45,.65,1.)*pow(max(dot(n,normalize(vec3(.8,.15,.4))),0.),6.)*.35;",
    " col+=vec3(1.)*pow(max(dot(reflect(-L,n),vec3(0,0,1)),0.),28.)*.38;",
    /* the glass face */
    " vec4 F=ob.F;vec2 vc=vec2(F.z*.16,-.04+F.w*.1);vec2 vr=vec2(.64,.42)*(1.-.08*abs(F.z));vec2 vp=(u-vc);float vd=ell(vp,vr);",
    " float va=1.-smoothstep(-.01,.012,vd);",
    " if(va>0.){vec3 g=mix(vec3(.012,.018,.03),vec3(.05,.07,.1),smoothstep(-.3,.4,vp.y/vr.y));",
    "  g+=ob.k2*.1*smoothstep(.0,-.05,vd)*smoothstep(-.09,-.02,vd);",
    "  float hl=smoothstep(.55,.95,-vp.y/vr.y)*smoothstep(.6,.1,abs(vp.x/vr.x+.15));g+=vec3(.6,.75,.9)*hl*.10;",
    "  vec2 e=vp/.33;float eg=0.,ef=0.;float wf=clamp(150.*uDpr/C.z,1.,2.2)-1.;",
    "  for(int s=0;s<2;s++){float sd=s==0?-1.:1.;vec2 ep=e-vec2(sd*.42,-.1)-vec2(F.z,F.w)*.06;float d=eye(ep,F.x,F.y,sd)-wf*.035;ef=max(ef,1.-smoothstep(-.01,.02,d));eg+=exp(-max(d,0.)*16.)*.55;}",
    "  vec4 G=ob.G;float md=mouth(e-vec2(F.z*.06,.36+F.w*.04),G.x,G.y)-wf*.03;ef=max(ef,1.-smoothstep(-.01,.02,md));eg+=exp(-max(md,0.)*16.)*.45;",
    "  vec3 ec=mix(vec3(.93,.98,1.),ob.k2,.18);g+=ec*(ef*G.z+eg*.35*G.z);",
    "  col=mix(col,g,va*.97);col+=ob.rc*.5*exp(-abs(vd)*90.)*(.4+.6*smoothstep(.2,-.6,vp.y));}",
    " return vec4(col,m);}",
    /* the ring of one Orbi: the half behind (front=0) or before it (front=1), with its moon or beads */
    "vec4 ring(vec2 p,O ob,float front){",
    " vec4 R=ob.R;if(R.z<=0.)return vec4(0);vec3 C=ob.C;vec2 q=rot(p-C.xy,-ob.A.w);vec2 ab=C.z*R.xy;",
    " vec2 e=q/ab;float k=length(e);float d=abs(k-1.)*k/max(length(e/ab),1e-4);",
    " float isF=step(0.,q.y);if(abs(isF-front)>.5)return vec4(0);",
    " float ang=atan(q.y*ab.x,q.x*ab.y);float w=max(1.1,C.z*.012)*uDpr;",
    " float core=1.-smoothstep(w*.5,w*1.1,d);float gl=exp(-d/(w*3.5))*.55;",
    " float br=(front>.5?1.:.45)*(.55+.45*sin(ang+uT*.6));float sw=pow(max(cos(ang-uT*.9),0.),40.)*1.4;",
    " vec3 c=ob.rc;float a=(core+gl)*br*R.z+core*sw*R.z;vec4 o=vec4(c*a,0.);",
    " if(ob.X.y>.5){for(int b=0;b<3;b++){float t=R.w*.7+float(b)*2.1;vec2 bp=vec2(cos(t),sin(t));if((step(0.,bp.y)-front)*(step(0.,bp.y)-front)>.25)continue;",
    "  vec2 bc=bp*ab;float bd=length(q-bc)-C.z*.035;float ba=1.-smoothstep(-.5*uDpr,.8*uDpr,bd);o.rgb=mix(o.rgb,c*1.1,ba*R.z);o.a=max(o.a,ba*R.z);o.rgb+=c*exp(-max(bd,0.)/(3.*uDpr))*.4*R.z;}}",
    " if(ob.X.z>.5){vec2 mp=vec2(cos(R.w),sin(R.w));if(abs(step(0.,mp.y)-front)<.5){vec2 mc=mp*ab;float mr=C.z*.085;vec2 mu=(q-mc)/mr;float md=length(mu);",
    "  if(md<1.2){vec3 mn=vec3(mu,sqrt(max(1.-md*md,0.)));float l=max(dot(mn,normalize(vec3(-.5,-.6,.6))),0.);vec3 mcl=mix(ob.k0,ob.rc,.6)*(.25+.9*l)+vec3(1.)*pow(l,20.)*.4;",
    "   float ma=1.-smoothstep(1.-1.5*uDpr/mr,1.,md);o.rgb=mix(o.rgb,mcl,ma*R.z);o.a=max(o.a,ma*R.z);}o.rgb+=ob.rc*exp(-max(md-1.,0.)*2.5)*.18*R.z;}}",
    " return o;}",
    "vec3 sky(vec2 p,float lq){",
    " vec2 uv=p/uRes;vec3 col=mix(vec3(.012,.02,.05),vec3(.03,.06,.13),smoothstep(1.2,.0,length((uv-vec2(.75,.55))*vec2(1.,1.3))));",
    " col+=vec3(.06,.1,.22)*fb2(uv*vec2(3.,2.)+uT*.01)*smoothstep(.3,1.,uv.x)*.5;",
    " vec2 sg=p/(2.6*uDpr);vec2 si=floor(sg);float sh=h21(si);",
    " if(sh>.985){float tw=.55+.45*sin(uT*(1.+sh*3.)+sh*40.);col+=vec3(.8,.88,1.)*smoothstep(.45,.0,length(fract(sg)-.5))*tw*(sh-.985)*55.;}",
    /* the planet's horizon */
    " if(uHz.z>0.){vec2 d=p-uHz.xy;float dist=length(d);float x=dist-uHz.z;float L=uHz.w;",
    "  float ang=atan(d.y,d.x);",
    "  if(x<0.){float depth=-x/uHz.z;vec2 cp=vec2(ang*uHz.z/(210.*uDpr)+uT*.012,-x/(46.*uDpr));",
    "   float cl=fb2(cp*vec2(1.,1.)+vec2(0.,fb2(cp*.5)*1.5));float lim=exp(-depth*9.);",
    "   vec3 pc=mix(vec3(.01,.025,.07),vec3(.02,.06,.16),lim);pc+=vec3(.55,.7,1.)*smoothstep(.45,.85,cl)*(.18+.9*lim)*L;",
    "   pc+=vec3(.25,.5,1.)*exp(x/(9.*uDpr))*1.3*L;col=mix(col,pc,smoothstep(0.,-1.5*uDpr,x));}",
    "  col+=vec3(.3,.55,1.)*exp(-max(x,0.)/(uHz.z*.035))*.55*L*smoothstep(-3.*uDpr,0.,x);",
    "  col+=vec3(.85,.93,1.)*exp(-abs(x)/(1.6*uDpr))*.9*L;}",
    /* the red orbit: a gentle curve drawn on from its tail, a light running along it */
    " if(uRedOn>.5){vec2 A=uRed.xy,P=uRed.zw,Cc=uRed2.xy;float bd=1e9,bt=0.;vec2 q0=A;",
    "  for(int k=1;k<=28;k++){float t=float(k)/28.;vec2 q1=mix(mix(A,P,t),mix(P,Cc,t),t);vec2 pa=p-q0,ba=q1-q0;float hh=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);float dd=length(pa-ba*hh);if(dd<bd){bd=dd;bt=(float(k)-1.+hh)/28.;}q0=q1;}",
    "  float show=smoothstep(uRed2.z,uRed2.z-.03,bt)*smoothstep(0.,.1,bt);float w=1.4*uDpr;float pul=exp(-pow((bt-uRed2.w)*16.,2.))*1.8;",
    "  col+=vec3(1.,.13,.1)*(1.-smoothstep(w*.45,w*1.2,bd)+exp(-bd/(w*3.5))*.45)*show*(1.+pul);}",
" for(int i=0;i<7;i++){if(i>=uN)break;",
    "  O ob=O(uC[i],uA[i],uK0[i],uK1[i],uK2[i],uF[i],uG[i],uR[i],uX[i],uRc[i]);vec4 rb=ring(p,ob,0.);col=col*(1.-rb.a)+rb.rgb;",
    "  vec4 o=orbi(p,ob,lq);float wk=ob.G.w;col=mix(col,o.rgb,o.a*wk);",
    "  vec4 rf=ring(p,ob,1.);col=col*(1.-rf.a)+rf.rgb;}",
    " return col;}",
    "void main(){vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);vec3 col;",
    " if(uFloor>0.&&p.y>uFloor){float dy=p.y-uFloor;vec2 m=vec2(p.x+sin(p.y*.09/uDpr+uT*1.3)*1.2*uDpr*smoothstep(0.,40.*uDpr,dy),uFloor-dy*1.05);",
    "  vec3 rc=sky(m,1.);float fade=exp(-dy/(uRes.y*.11));col=vec3(.008,.012,.025)+rc*.42*fade;",
    "  for(int i=0;i<7;i++){if(i>=uN)break;vec3 C=uC[i];float sh=exp(-pow((p.x-C.x)/(C.z*.85),2.)-pow(dy/(C.z*.09),2.));col*=1.-sh*.55*uG[i].w;}",
    "  col+=vec3(.5,.7,1.)*exp(-dy/(1.2*uDpr))*.10;col+=vec3(.25,.4,.8)*.06*fb2(vec2(p.x/(90.*uDpr),dy/(8.*uDpr)))*fade;}",
    " else col=sky(p,0.);",
    " if(uBg<.5){float a=clamp(max(max(col.r,col.g),col.b)*1.6,0.,1.);gl_FragColor=vec4(col,a);return;}",
    " gl_FragColor=vec4(col,1.);}"
  ].join("\n");

  function compile(gl, type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { var log = gl.getShaderInfoLog(s); gl.deleteShader(s); throw new Error(log); }
    return s;
  }

  var reducedQuery = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : null;
  function reduced() { return !!(reducedQuery && reducedQuery.matches) || document.documentElement.classList.contains("still"); }

  function ease(v) { v = v < 0 ? 0 : v > 1 ? 1 : v; return 1 - Math.pow(1 - v, 3); }
  function easeBack(v) { v = v < 0 ? 0 : v > 1 ? 1 : v; var c = 1.5; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); }
  function rand(a, b) { return a + Math.random() * (b - a); }

  /* One Orbi's face, alive: blinks at its own rhythm, changes expression while its eyes are shut, glances around. */
  function Face(look, i) {
    this.look = look;
    this.eye = EYES[look.eyes[0]]; this.mouth = MOUTHS[look.mouths[0]];
    this.open = 1; this.nextBlink = rand(1.5, 4) + i * 0.4; this.blinkAt = -1; this.swapAt = rand(5, 9) + i * 1.3; this.pending = null;
    this.lx = 0; this.ly = 0; this.tx = 0; this.ty = 0; this.nextLook = rand(1, 3);
    this.mouthOpen = 0;
  }
  Face.prototype.step = function (t, dt, toward) {
    if (this.blinkAt < 0 && t > this.nextBlink) { this.blinkAt = t; }
    if (this.blinkAt >= 0) {
      var k = (t - this.blinkAt) / 0.2;
      this.open = k < 0.5 ? 1 - k * 2 : (k - 0.5) * 2;
      if (k >= 0.5 && this.pending) { this.eye = this.pending[0]; this.mouth = this.pending[1]; this.pending = null; }
      if (k >= 1) { this.open = 1; this.blinkAt = -1; this.nextBlink = t + (Math.random() < 0.18 ? 0.25 : rand(2.6, 6.5)); }
    }
    if (t > this.swapAt) {
      var L = this.look; this.pending = [EYES[L.eyes[(Math.random() * L.eyes.length) | 0]], MOUTHS[L.mouths[(Math.random() * L.mouths.length) | 0]]];
      this.swapAt = t + rand(6, 12); this.nextBlink = Math.min(this.nextBlink, t + 0.3);
    }
    if (toward) { this.tx = toward[0]; this.ty = toward[1]; }
    else if (t > this.nextLook) { var r = Math.random(); this.tx = r < 0.4 ? 0 : rand(-0.8, 0.8); this.ty = r < 0.4 ? 0 : rand(-0.5, 0.4); this.nextLook = t + rand(1.8, 4.5); }
    var s = 1 - Math.exp(-dt * 4);
    this.lx += (this.tx - this.lx) * s; this.ly += (this.ty - this.ly) * s;
    this.mouthOpen = 0.5 + 0.5 * Math.sin(t * 1.3 + this.look.seed);
  };

  /* A scene: a canvas, a layout function (size → where everything sits) and the choreography. */
  function Scene(canvas, opts) {
    this.canvas = canvas; this.opts = opts || {};
    var gl = canvas.getContext("webgl", { premultipliedAlpha: false, alpha: !!this.opts.transparent, antialias: false, powerPreference: "high-performance" }) ||
      canvas.getContext("experimental-webgl");
    if (!gl) throw new Error("no webgl");
    this.gl = gl;
    var pr = gl.createProgram();
    gl.attachShader(pr, compile(gl, gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, compile(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr); this.pr = pr;
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ["uRes", "uT", "uDpr", "uN", "uBg", "uFloor", "uHz", "uRed", "uRed2", "uRedOn", "uC", "uA", "uK0", "uK1", "uK2", "uF", "uG", "uR", "uX", "uRc"].forEach(function (n) {
      U[n] = gl.getUniformLocation(pr, n) || gl.getUniformLocation(pr, n + "[0]");
    });
    this.U = U;
    this.names = this.opts.cast;
    this.faces = this.names.map(function (n, i) { return new Face(LOOKS[n], i); });
    this.t0 = performance.now(); this.last = this.t0; this.time = window.ORBIS_START_T || 0; this.running = false; this.visible = true; this.scale = 1; this.slow = 0;
    this.pointer = null; this.focus = -1;
    var self = this;
    this.frame = function (now) { self.raf = 0; self.draw(now); if (self.running) self.raf = requestAnimationFrame(self.frame); };
    this.resize();
  }

  Scene.prototype.resize = function () {
    var c = this.canvas, r = c.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, this.opts.maxDpr || 1.5) * this.scale;
    this.dpr = dpr; this.w = Math.max(1, r.width); this.h = Math.max(1, r.height);
    c.width = Math.round(this.w * dpr); c.height = Math.round(this.h * dpr);
    this.gl.viewport(0, 0, c.width, c.height);
    this.layout = this.opts.layout(this.w, this.h);
    if (!this.running) this.draw(performance.now());
  };

  Scene.prototype.start = function () {
    if (this.running || reduced() || !this.visible || document.hidden) { this.draw(performance.now()); return; }
    this.running = true; this.last = performance.now(); this.raf = requestAnimationFrame(this.frame);
  };
  Scene.prototype.stop = function () { this.running = false; if (this.raf) cancelAnimationFrame(this.raf); this.raf = 0; };

  Scene.prototype.draw = function (now) {
    var gl = this.gl, U = this.U, L = this.layout, d = this.dpr, still = reduced();
    var dt = window.ORBIS_FIXED_DT || Math.min(0.1, (now - this.last) / 1000); this.last = now;
    if (!still) this.time += dt;
    /* A device that cannot keep up gets fewer pixels rather than a stutter. */
    if (this.running && !window.ORBIS_FIXED_DT && dt > 0.034) { this.slow++; if (this.slow > 40 && this.scale > 0.55) { this.scale -= 0.15; this.slow = 0; this.resize(); } } else this.slow = Math.max(0, this.slow - 1);
    var t = still ? 30 : this.time, intro = still || this.opts.noIntro ? 99 : t;
    gl.uniform2f(U.uRes, this.canvas.width, this.canvas.height);
    gl.uniform1f(U.uT, t); gl.uniform1f(U.uDpr, d); gl.uniform1f(U.uBg, this.opts.transparent ? 0 : 1);
    gl.uniform1f(U.uFloor, L.floor ? L.floor * d : 0);
    if (L.horizon) { var H = L.horizon; gl.uniform4f(U.uHz, H.x * d, H.y * d, H.r * d, 0.25 + 0.75 * ease((intro - 0.1) / 1.6)); } else gl.uniform4f(U.uHz, 0, 0, 0, 0);
    if (L.red) {
      var R = L.red, draw = 0.02 + ease((intro - 0.9) / 1.6), pulse = ((t * 0.09) % 1.4) - 0.2;
      /* the control point that makes the curve pass through its middle point */
      var px = 2 * R.b[0] - (R.a[0] + R.c[0]) / 2, py = 2 * R.b[1] - (R.a[1] + R.c[1]) / 2;
      gl.uniform1f(U.uRedOn, 1); gl.uniform4f(U.uRed, R.a[0] * d, R.a[1] * d, px * d, py * d); gl.uniform4f(U.uRed2, R.c[0] * d, R.c[1] * d, draw, pulse);
    } else gl.uniform1f(U.uRedOn, 0);

    var n = this.names.length, order = [], i;
    for (i = 0; i < n; i++) order.push(i);
    order.sort(function (a, b) { return L.orbis[a].z - L.orbis[b].z; });
    var C = [], A = [], K0 = [], K1 = [], K2 = [], F = [], G = [], RR = [], X = [], RC = [];
    var pointer = this.pointer;
    for (var j = 0; j < n; j++) {
      i = order[j];
      var o = L.orbis[i], look = LOOKS[this.names[i]], face = this.faces[i];
      var wake = o.wake == null ? (this.opts.noIntro ? 0 : 0.3 + j * 0.22) : o.wake;
      var wk = easeBack((intro - wake) / 0.9), fade = ease((intro - wake) / 0.6);
      var toward = null;
      if (this.focus === i) toward = [0, 0.1];
      else if (pointer) { var dx = (pointer[0] - o.x) / (this.w * 0.5), dy = (pointer[1] - o.y) / (this.h * 0.6); toward = [Math.max(-1, Math.min(1, dx)), Math.max(-0.7, Math.min(0.6, dy))]; }
      else if (o.lookAt != null) { var tg = L.orbis[o.lookAt]; toward = [Math.max(-1, Math.min(1, (tg.x - o.x) / (o.r * 4))), Math.max(-0.6, Math.min(0.5, (tg.y - o.y) / (o.r * 5)))]; if (((t * 0.11 + i * 0.37) % 1) > 0.55) toward = null; }
      if (!still) face.step(t, dt, toward); else { face.open = 1; }
      var eyesUp = still ? 1 : ease((intro - wake - 0.6) / 0.35);
      var bob = still ? 0 : Math.sin(t * (0.55 + 0.07 * i) + look.seed) * o.r * 0.035 + (1 - wk) * o.r * 0.4;
      var hop = this.focus === i && !still ? Math.abs(Math.sin(t * 5)) * o.r * 0.06 : 0;
      var rr = o.r * (0.82 + 0.18 * wk) * (this.focus === i ? 1.1 : 1);
      C.push(o.x * d, (o.y + bob - hop) * d, rr * d);
      var c0 = hex(look.c[0]), c1 = hex(look.c[1]), c2 = hex(look.c[2]), rc = hex(look.ring);
      A.push(KINDS[look.kind], look.seed, still ? 0 : look.spin, o.tilt == null ? -0.2 : o.tilt);
      K0.push(c0[0], c0[1], c0[2]); K1.push(c1[0], c1[1], c1[2]); K2.push(c2[0], c2[1], c2[2]); RC.push(rc[0], rc[1], rc[2]);
      F.push(face.eye, Math.max(0.04, face.open * eyesUp), face.lx, face.ly);
      G.push(face.mouth, face.mouthOpen, 0.25 + 0.75 * eyesUp, Math.max(0, Math.min(1, fade)));
      RR.push(o.ring === false ? 0 : 1.5, o.ring === false ? 0 : 0.3, o.ring === false ? 0 : Math.max(0, Math.min(1, ease((intro - wake - 0.4) / 0.8))) * 0.9, t * 0.35 + look.seed);
      X.push(look.dots ? 1 : 0, look.beads ? 1 : 0, look.moon ? 1 : 0, look.spark ? 1 : 0);
    }
    gl.uniform1i(U.uN, n);
    gl.uniform3fv(U.uC, pad(C, 3)); gl.uniform4fv(U.uA, pad(A, 4)); gl.uniform3fv(U.uK0, pad(K0, 3)); gl.uniform3fv(U.uK1, pad(K1, 3)); gl.uniform3fv(U.uK2, pad(K2, 3));
    gl.uniform4fv(U.uF, pad(F, 4)); gl.uniform4fv(U.uG, pad(G, 4)); gl.uniform4fv(U.uR, pad(RR, 4)); gl.uniform4fv(U.uX, pad(X, 4)); gl.uniform3fv(U.uRc, pad(RC, 3));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  function pad(a, k) { var out = new Float32Array(MAX * k); out.set(a); return out; }

  /* Starts a scene only while it is on screen, stops it when it leaves or the tab is hidden. */
  function mount(canvas, opts) {
    var scene;
    try { scene = new Scene(canvas, opts); } catch (e) { canvas.setAttribute("data-failed", ""); if (window.console) console.warn("Orbis:", e && e.message); return null; }
    canvas.setAttribute("data-live", "");
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { scene.visible = en[0].isIntersecting; if (scene.visible) scene.start(); else scene.stop(); }, { rootMargin: "80px" }).observe(canvas);
    } else scene.start();
    document.addEventListener("visibilitychange", function () { if (document.hidden) scene.stop(); else scene.start(); });
    var rt = 0; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { scene.resize(); }, 120); });
    if (reducedQuery && reducedQuery.addEventListener) reducedQuery.addEventListener("change", function () { scene.stop(); scene.start(); });
    return scene;
  }

  window.Orbis = { mount: mount, LOOKS: LOOKS, Scene: Scene };
})();
