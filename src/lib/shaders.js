export const vertexShader = `
attribute vec4 sourceShape, targetShape;

uniform float progress, time, density, pixelRatio, ripple, spread, scatter;
varying vec4 color;
vec2 dec(float w){float ph=floor(w/64.);return vec2((w-ph*64.)/60.,ph/1000.);}
void main(){
  vec3 jitter=position;
  float t=smoothstep(0.,1.,clamp(progress*1.22-jitter.z*.22,0.,1.));
  float drift=4.*t*(1.-t);
  vec4 point=mix(sourceShape,targetShape,t);
  vec2 tp=mix(dec(sourceShape.w),dec(targetShape.w),t);
  vec3 p=point.xyz;
  p+=drift*(jitter-.5)*vec3(1.05,.85,1.7);
  p+=normalize(p+vec3(.001))*drift*.38*jitter.y;
  float loose=scatter*(.8+.2*sin(time*.7+jitter.z*6.));
  p+=(jitter-.5)*vec3(.5,.5,.5)*loose*pow(jitter.y,2.);
  p*=1.+loose*.34*pow(jitter.x,3.);
  float twist=drift*(.48+p.y*.52);
  p.xz=mat2(cos(twist),sin(twist),-sin(twist),cos(twist))*p.xz;
  float wave=sin(6.*p.x+3.*p.z+time*1.1)+.5*sin(7.*p.y-time);
  p*=1.+ripple*wave*.026;
  vec4 mv=modelViewMatrix*vec4(p,1.);
  // Unwind the sphere into a tilted, porous annulus in camera space.
  // The inner edge clears the labels even as the camera-facing side rotates.
  float opening=smoothstep(.23*jitter.z,.77+.23*jitter.z,spread);
  if(opening>0.){
    vec3 local=mat3(modelViewMatrix)*p/density;
    float theta=atan(local.y,local.x)+opening*(.22+.75*jitter.x);
    float radius=1.045+.37*jitter.y*jitter.y+.065*sin(5.*theta+time+3.*jitter.z);
    radius+=.25*sin(opening*3.14159)*jitter.z;
    vec3 halo=vec3(radius*cos(theta),radius*sin(theta),.52*(jitter.x-.5)+.2*sin(2.*theta+time*.45));
    mv.xyz+=opening*density*(halo-local);
  }
  gl_Position=projectionMatrix*mv;
  float fp=fract(tp.y*2.-time*.3);
  float pulse=min(1.,smoothstep(0.,.025,fp)*exp(-fp*9.)*1.5)*step(.01,tp.x);
  float nearSide=smoothstep(-1.,.95,(modelViewMatrix*vec4(p,0.)).z/density);
  float sparkle=.86+.14*sin(time*1.4+jitter.y*46.);
  float light=.20+.8*nearSide;
  vec3 lavender=mix(vec3(.47,.35,.85),vec3(.88,.83,1.),nearSide);
  vec3 lime=vec3(.87,1.,.22);
  color=vec4(mix(lavender,lime,clamp(tp.x+pulse*.85,0.,1.)),light*sparkle*(.56+.44*jitter.x)*(1.-.52*drift));
  color.a*=1.-opening*(.26+.58*jitter.y);
  color.a*=1.+pulse*.9;
  gl_PointSize=max(1.,pixelRatio*(.85+.98*nearSide)*(.68+.63*jitter.y)*(1.+pulse*.55)*8./(-mv.z));
}`

export const fragmentShader = `
varying vec4 color;
void main(){
  float dist=length(gl_PointCoord-.5);
  if(dist>.5)discard;
  gl_FragColor=vec4(color.rgb,color.a*(1.-smoothstep(.25,.5,dist)));
}`
