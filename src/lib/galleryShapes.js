/* The gallery of fifteen generative / agentic AI particle models. Each entry: [name, caption, tag, build(), tilt].
   Points are [x, y, z, tint, phase]; phase says where along its path a point sits so light packets can travel. */
export function buildGallery(N) {
var TAU=Math.PI*2;
var seed=11;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function gauss(){return (rnd()+rnd()+rnd()-1.5)*.8}
function P(x,y,z,tint,phase){return [x,y,z,tint,phase]}
function blob(c,r,tint,phase){var gx=gauss(),gy=gauss(),gz=gauss(),n=Math.hypot(gx,gy,gz)||1,rad=rnd()<.55?r:r*Math.cbrt(rnd());
  return P(c[0]+gx/n*rad,c[1]+gy/n*rad,c[2]+gz/n*rad,tint,phase)}
function seg(A,B,t,tint,phase,w){w=w||.006;return P(A[0]+(B[0]-A[0])*t+w*gauss(),A[1]+(B[1]-A[1])*t+w*gauss(),A[2]+(B[2]-A[2])*t+w*gauss(),tint,phase)}
function bez(A,C,B,t){var q=1-t;return [q*q*A[0]+2*q*t*C[0]+t*t*B[0],q*q*A[1]+2*q*t*C[1]+t*t*B[1],q*q*A[2]+2*q*t*C[2]+t*t*B[2]]}
function gen(fn){var out=[];for(var i=0;i<N;i++)out.push(fn(i,rnd(),rnd()));return out}
function pathFill(d,depth,tint,phaseFn){ // extrude an SVG path drawn in a 200x200 box
  var path=new Path2D(d),ctx=document.createElement('canvas').getContext('2d'),inside=[],edge=[];
  for(var y=0;y<200;y+=1.2)for(var x=0;x<200;x+=1.2){if(!ctx.isPointInPath(path,x,y))continue;inside.push([x,y]);
    if(!ctx.isPointInPath(path,x-1.5,y)||!ctx.isPointInPath(path,x+1.5,y)||!ctx.isPointInPath(path,x,y-1.5)||!ctx.isPointInPath(path,x,y+1.5))edge.push([x,y])}
  return function(i,u,v){var side=i%3===0,pool=side?edge:inside,p=pool[Math.floor(u*pool.length)],z=side?(2*v-1):(v<.3?-1:1);
    return P((p[0]-100)/100,(100-p[1])/100,z*depth,side?.8:tint,phaseFn?phaseFn(p[0],p[1]):p[0]/200)}
}

var S=[];
/* 1 Neural network */
S.push(['Neural network','Layers of neurons, signals flow input to output','Gen AI',function(){
  var sizes=[4,7,8,7,4],xs=[-1.4,-.7,0,.7,1.4],L=sizes.map(function(n,l){var a=[];for(var k=0;k<n;k++)a.push([xs[l],((k+.5)/n-.5)*(n>5?1.6:1.2),Math.sin(k*2.4+l*1.3)*.34,l]);return a});
  var nodes=[].concat.apply([],L),E=[];for(var l=0;l<4;l++)L[l].forEach(function(a){L[l+1].forEach(function(b){E.push([a,b,l])})});
  return gen(function(i,u,v){if(i%4===0){var n=nodes[Math.floor(u*nodes.length)];return blob(n,.06,n[3]===4?1:.3,n[3]/4)}
    var e=E[Math.floor(u*E.length)];return seg(e[0],e[1],v,.05,(e[2]+v)/4,.004)})}]);
/* 2 Attention */
S.push(['Attention heads','Every token looks at every other token: the core of an LLM','Gen AI',function(){
  var T=8,tok=function(k,y){return [-1.3+k*2.6/(T-1),y,0]},pairs=[];for(var a=0;a<T;a++)for(var b=0;b<T;b++)if(rnd()<.45)pairs.push([a,b,rnd()]);
  return gen(function(i,u,v){var m=i%6;
    if(m===0){var k=Math.floor(u*T),top=v<.5,c=tok(k,top?.75:-.75);return P(c[0]+(rnd()-.5)*.2,c[1]+(rnd()-.5)*.12,(rnd()-.5)*.12,top?.95:.3,top?1:0)}
    var p=pairs[Math.floor(u*pairs.length)],A=tok(p[0],-.68),B=tok(p[1],.68),C=[(A[0]+B[0])/2,0,(p[2]-.5)*1.4],q=bez(A,C,B,v);
    return P(q[0]+.005*gauss(),q[1]+.005*gauss(),q[2]+.005*gauss(),p[2]>.8?.6:.06,v)})}]);
/* 3 Agent loop */
S.push(['Agent loop','Plan, act, observe, reflect: round and round until done','Agentic',function(){
  var R=.85,q=Math.PI/2;return gen(function(i,u,v){var m=i%10,k=Math.floor(u*4),a=k*q;
    if(m===0||m===5)return blob([R*Math.cos(a),0,R*Math.sin(a)],.15,k===3?1:.25,k/4);
    if(m===6){var b=(k+.55)*q,s=rnd()<.5?-1:1,len=.17*v,tx=-Math.sin(b),tz=Math.cos(b),rx=Math.cos(b),rz=Math.sin(b);return P(R*rx+(-tx*.8+s*rx*.6)*len,0,R*rz+(-tz*.8+s*rz*.6)*len,.9,(k+.55)/4)}
    if(m===3||m===8)return seg([0,0,0],[R*Math.cos(a),0,R*Math.sin(a)],v,.15,k/4+v*.2,.01);
    if(m===9)return blob([0,0,0],.16,.7,0);
    var b2=(k+v)*q;return P(R*Math.cos(b2)+.02*gauss(),.02*gauss(),R*Math.sin(b2)+.02*gauss(),.06,(k+v)/4)})},.75]);
/* 4 Orchestrator */
S.push(['Orchestrator and sub-agents','One lead agent hands tasks to six specialists','Agentic',function(){
  var sats=[];for(var k=0;k<6;k++){var a=k*TAU/6;sats.push([Math.cos(a)*1.05,Math.sin(a*2)*.25,Math.sin(a)*1.05])}
  return gen(function(i,u,v){var m=i%8,k=Math.floor(u*6);
    if(m===0)return blob([0,0,0],.3,.85,0);
    if(m===1||m===2)return blob(sats[k],.12,k===0?1:.3,.6);
    if(m===3){var a=u*TAU;return P(1.05*Math.cos(a),.25*Math.sin(2*a),1.05*Math.sin(a),.05,u)}
    return seg([0,0,0],sats[k],.15+.85*v,.08,v*.6,.006)})},.5]);
/* 5 Chat bubble */
S.push(['Chat bubble','A model typing its answer, dot by dot','Gen AI',function(){
  var f=pathFill('M30 40 Q30 22 48 22 H152 Q170 22 170 40 V118 Q170 136 152 136 H86 L52 170 L60 136 H48 Q30 136 30 118 Z',.1,.05);
  return gen(function(i,u,v){if(i%5===0){var k=Math.floor(u*3);return blob([-.34+k*.34,.21,.13],.09,1,k/3)}
    if(i%5===1){var r=Math.floor(u*3);return P(-.55+v*(r===2?.7:1.1),-.12-r*.16,.12,.25,v)}return f(i,u,v)})},.2]);
/* 6 AI sparkle */
S.push(['AI sparkle','The symbol people now read as "AI"','Gen AI',function(){
  function star(cx,cy,s,i,u,v){var a=u*TAU,c=Math.cos(a),sn=Math.sin(a),x=Math.sign(c)*Math.pow(Math.abs(c),3),y=Math.sign(sn)*Math.pow(Math.abs(sn),3),k=i%3===0?1:Math.sqrt(v);
    return P(cx+x*s*k,cy+y*s*k,(rnd()-.5)*.14*(1-k),i%3===0?.9:.3,k)}
  return gen(function(i,u,v){return i%5===0?star(.72,.68,.32,i,u,v):star(-.12,-.1,1.05,i,u,v)})},.15]);
/* 7 Token stream */
S.push(['Tokens into a model','A prompt spirals in as tokens; the model lights up','Gen AI',function(){
  return gen(function(i,u,v){var m=i%3;
    if(m===0){var a=u*TAU,b=Math.acos(2*v-1),r=.5;var on=Math.abs(Math.sin(a*6))>.93||Math.abs(Math.cos(b*6))>.93;return P(.7+r*Math.sin(b)*Math.cos(a),r*Math.cos(b),r*Math.sin(b)*Math.sin(a),on?.6:.15,.95)}
    var t=v,a2=t*TAU*3.2,rad=.42*(1-t*.6),x=-1.45+t*1.75;
    if(m===1){var tk=Math.floor(t*28)/28,cx=-1.45+tk*1.75,ca=tk*TAU*3.2,cr=.42*(1-tk*.6);return P(cx+(rnd()-.5)*.06,cr*Math.cos(ca)+(rnd()-.5)*.06,cr*Math.sin(ca)+(rnd()-.5)*.06,.85,tk*.9)}
    return P(x,rad*Math.cos(a2)+.01*gauss(),rad*Math.sin(a2)+.01*gauss(),.06,t*.9)})}]);
/* 8 RAG */
S.push(['Retrieval (RAG)','Documents are searched, the best passages feed the model','Agentic',function(){
  var docs=[[-1.25,.45],[-1.15,0],[-1.25,-.45]],hub=[.0,0,0],llm=[1.05,0,0];
  return gen(function(i,u,v){var m=i%8,k=Math.floor(u*3),d=docs[k];
    if(m<3){var w=.42,h=.34,edge=rnd()<.35,x,y;if(edge){var s=rnd()*4,f=s%1;x=s<1?f:s<2?1:s<3?1-f:0;y=s<1?0:s<2?f:s<3?1:1-f}else{x=rnd();y=Math.floor(rnd()*5)/5+.1}
      return P(d[0]+(x-.5)*w,d[1]+(y-.5)*h,(x-.5)*.25+k*.05,edge?.3:.1,0)}
    if(m===3||m===4)return seg([d[0]+.22,d[1],0],hub,v,.06,v*.5,.006);
    if(m===5)return blob(hub,.12,.9,.5);
    if(m===6)return seg(hub,llm,v,.3,.5+v*.4,.01);
    var a=u*TAU,b=Math.acos(2*v-1);return P(llm[0]+.33*Math.sin(b)*Math.cos(a),.33*Math.cos(b),.33*Math.sin(b)*Math.sin(a),.4,.95)})},.25]);
/* 9 Embedding space */
S.push(['Embedding space','Meaning as position: similar ideas sit together','Gen AI',function(){
  var C=[[-.6,.4,.3],[.55,.5,-.3],[.2,-.55,.5],[-.4,-.4,-.55]],q=[.45,.2,.1];
  return gen(function(i,u,v){var m=i%10;
    if(m===0){var ax=Math.floor(u*3),t=v*2-1;return P(ax===0?t:0,ax===1?t:0,ax===2?t:0,.04,Math.abs(t))}
    if(m===1)return seg(q,C[1],v,.8,v,.004);
    if(m===2)return blob(q,.05,1,0);
    var k=Math.floor(u*4),c=C[k];return P(c[0]+.16*gauss(),c[1]+.16*gauss(),c[2]+.16*gauss(),k===1?.55:.12,k/4)})},.3]);
/* 10 Agent with tools */
S.push(['Agent with tools','One agent calling a database, the web, code and files','Agentic',function(){
  var T=[[1,.55,0],[-1,.55,0],[1,-.55,0],[-1,-.55,0]];
  return gen(function(i,u,v){var m=i%8,k=Math.floor(u*4),c=T[k];
    if(m===0)return blob([0,0,0],.26,.9,0);
    if(m===1||m===2)return seg([0,0,0],c,.2+.6*v,.08,v*.5,.006);
    var a=rnd()*TAU,s=.2;
    if(k===0){var r=Math.floor(rnd()*3);return P(c[0]+s*Math.cos(a),c[1]-.15+r*.15,c[2]+s*Math.sin(a),r===1?.8:.2,.7)} // database
    if(k===1){var b=Math.acos(2*rnd()-1),on=Math.abs(Math.cos(b*4))>.9||Math.abs(Math.sin(a*4))>.95;return P(c[0]+s*Math.sin(b)*Math.cos(a),c[1]+s*Math.cos(b),c[2]+s*Math.sin(b)*Math.sin(a),on?.6:.08,.7)} // web
    if(k===2){var e=Math.floor(rnd()*12),f=rnd()*2-1,ax=e%3,sg1=(e>>2)&1?1:-1,sg2=(e>>3)&1?1:-1,p=[0,0,0];p[ax]=f;p[(ax+1)%3]=sg1;p[(ax+2)%3]=sg2*((e&2)?1:-1);return P(c[0]+p[0]*s*.8,c[1]+p[1]*s*.8,c[2]+p[2]*s*.8,.3,.7)} // code cube
    var g=a,rr=s*(Math.floor(g/TAU*24)%2?1:1.25);return P(c[0]+rr*Math.cos(g),c[1]+rr*Math.sin(g),c[2]+(rnd()-.5)*.08,.5,.7)})},.2]); // gear
/* 11 Diffusion */
S.push(['Diffusion','Noise becomes an image, step by step','Gen AI',function(){
  return gen(function(i,u,v){var gx=Math.floor(u*36)/35,gy=Math.floor(v*36)/35,x=gx*2.4-1.2,y=gy*2-1,noise=Math.pow(1-gx,1.6);
    var r=Math.hypot(x*.9-.25,y),img=(Math.abs(r-.55)<.09||Math.hypot(x*.9-.07,y-.15)<.07||Math.hypot(x*.9-.43,y-.15)<.07||(Math.abs(Math.hypot(x*.9-.25,y+.02)-.3)<.05&&y<-.05))?1:0;
    return P(x+noise*.45*gauss(),y+noise*.45*gauss(),noise*.9*gauss(),img*(1-noise)*.95+.05,gx)})},.0]);
/* 12 Swarm */
S.push(['Multi-agent swarm','Many small agents, each talking to its neighbours','Agentic',function(){
  var A=[];for(var k=0;k<12;k++){var y=1-2*(k+.5)/12,r=Math.sqrt(1-y*y),a=k*2.4;A.push([r*Math.cos(a)*.95,y*.85,r*Math.sin(a)*.95])}
  var E=[];A.forEach(function(a,i){A.map(function(b,j){return [j,Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])]}).filter(function(x){return x[0]!==i}).sort(function(p,q){return p[1]-q[1]}).slice(0,3).forEach(function(x){E.push([a,A[x[0]],i])})});
  return gen(function(i,u,v){if(i%3===0){var k=Math.floor(u*12);return blob(A[k],.1,k%4===0?1:.3,k/12)}
    var e=E[Math.floor(u*E.length)];return seg(e[0],e[1],v,.06,(e[2]/12+v*.3)%1,.005)})}]);
/* 13 AI chip */
S.push(['AI chip','Compute: the silicon the models run on','Gen AI',function(){
  return gen(function(i,u,v){var m=i%6;
    if(m===0||m===1){var x=u*1.2-.6,z=v*1.2-.6,core=Math.abs(x)<.25&&Math.abs(z)<.25,grid=(Math.abs((x*10)%1)<.12||Math.abs((z*10)%1)<.12);return P(x,0,z,core?1:grid?.2:.06,Math.hypot(x,z))}
    if(m===2){var s=u*4,f=s%1,x2=s<1?f:s<2?1:s<3?1-f:0,z2=s<1?0:s<2?f:s<3?1:1-f;return P(x2*1.3-.65,.02,z2*1.3-.65,.4,.5)}
    var side=Math.floor(u*4),k=Math.floor(v*8),t=rnd(),o=-.52+k*.149,len=.65+t*.45;
    var p=side===0?[o,0,-len]:side===1?[o,0,len]:side===2?[-len,0,o]:[len,0,o];return P(p[0],p[1],p[2],t>.85?.8:.12,t)})},.85]);
/* 14 Robot agent */
S.push(['Robot agent','A friendly face for an autonomous agent','Agentic',function(){
  var f=pathFill('M40 62 Q40 50 52 50 H148 Q160 50 160 62 V150 Q160 162 148 162 H52 Q40 162 40 150 Z M68 86 V114 H92 V86 Z M108 86 V114 H132 V86 Z M76 134 V142 H124 V134 Z M96 50 H104 V30 H96 Z',.16,.2,function(x,y){return y/200});
  return gen(function(i,u,v){if(i%9===0)return blob([0,.78,0],.08,1,0);if(i%9===1){var k=v<.5?0:1;return blob([k?.2:-.2,.0,.17],.07,1,.4)}return f(i,u,v)})},.1]);
/* 15 Workflow DAG */
S.push(['Workflow graph','Trigger, AI step, branches, actions: an n8n-style flow','Agentic',function(){
  var nd=[[-1.35,0],[-.65,0],[0,.5],[0,-.5],[.65,.5],[.65,-.5],[1.35,0]],ed=[[0,1],[1,2],[1,3],[2,4],[3,5],[4,6],[5,6]];
  return gen(function(i,u,v){var m=i%5;
    if(m<2){var k=Math.floor(u*7),c=nd[k],s=rnd()*4,f=s%1,x=s<1?f:s<2?1:s<3?1-f:0,y=s<1?0:s<2?f:s<3?1:1-f,fill=rnd()<.4;
      if(fill){x=rnd();y=rnd()}return P(c[0]+(x-.5)*.34,c[1]+(y-.5)*.28,fill?(rnd()-.5)*.1:0,k===1?.95:k===6?.7:(fill?.08:.3),(c[0]+1.35)/2.7)}
    var e=ed[Math.floor(u*7)],A=nd[e[0]],B=nd[e[1]],a=[A[0]+.17,A[1],0],b=[B[0]-.17,B[1],0],t=v,sm=t*t*(3-2*t);
    return P(a[0]+(b[0]-a[0])*t+.005*gauss(),a[1]+(b[1]-a[1])*sm+.005*gauss(),.005*gauss(),.07,(a[0]+(b[0]-a[0])*t+1.35)/2.7)})}]);


  return S.map(function (s) { return { name: s[0], desc: s[1], tag: s[2], tilt: s[4] == null ? .2 : s[4], pts: s[3]() } })
}
