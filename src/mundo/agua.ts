/* Fundo de tela inteira: rio visto de fora, de cima e por baixo. uL = linha d'água na tela (0 embaixo, 1 em cima). */
export const AGUA = `
precision highp float;
uniform vec2 uRes; uniform float uT,uE,uL,uFim,uFundo; uniform vec3 uPos; uniform mat3 uCam;
uniform sampler2D uRef; uniform float uRefOn; uniform vec3 uToque; uniform vec4 uAnel;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
const mat2 R=mat2(.8,.6,-.6,.8);
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=R*p*2.03+7.1;a*=.5;}return s;}
float waves(vec2 p){
  float r=length(p-uToque.xy);
  return noise(p*1.3+vec2(uT*.25,-uT*.5))*.6+noise(R*p*3.1+vec2(-uT*.4,-uT*.7))*.28+noise(p*7.3-vec2(0,uT*1.1))*.12
    +sin(r*13.-uT*9.)*exp(-r*1.5)*.22*uToque.z;}
vec3 sky(vec3 d,vec3 sun){
  float y=max(d.y,0.);
  vec3 c=mix(vec3(.62,.33,.19),vec3(.10,.13,.16),smoothstep(0.,.22,y));
  c=mix(c,vec3(.016,.026,.034),smoothstep(.12,.62,y));
  float s=max(dot(d,sun),0.);
  c+=vec3(1.,.55,.26)*(pow(s,14.)*.32+pow(s,180.)*.7);
  return c*(.78+.5*smoothstep(.35,.7,fbm(vec2(d.x*3.,y*16.)+vec2(uT*.01,3.))));}
vec3 rio(vec2 uv,float fim){
  float e=max(uE,fim);
  vec3 rd=uCam*normalize(vec3(uv,-1.35)); rd.z=-rd.z;
  float h=uPos.y;
  vec3 sun=normalize(vec3(.2,.055,1.));
  if(rd.y>=-.0008){
    float az=rd.x/max(rd.z,.001);
    float tree=.012+.016*fbm(vec2(az*22.,1.))+.006*noise(vec2(az*90.,4.));
    return mix(sky(rd,sun),vec3(.014,.02,.02)+vec3(.09,.045,.02)*exp(-abs(az-.2)*5.),1.-smoothstep(tree-.0015,tree+.0015,rd.y));
  }
  float d=-h/rd.y; vec2 p=vec2(rd.x,rd.z)*d+vec2(uPos.x,-uPos.z);
  float far=exp(-d*.022);
  vec2 f=vec2(p.x,p.y-uT*.35);
  vec2 w=vec2(fbm(f*.33+vec2(0.,uT*.03)),fbm(f*.33+vec2(5.2,-uT*.025)));
  vec2 w2=vec2(fbm(f*.7+w*3.1+1.7),fbm(f*.7+w*2.7+9.2));
  float ret=smoothstep(1.1,.6,uRes.x/uRes.y);
  float edge=p.x-.55+((w.x-.47)*5.2+(w2.x-.47)*2.6)*mix(1.,.42,ret*e)-uv.y*e*mix(3.2,5.4,ret)-ret*e*.1+fim*30.;
  float mixv=smoothstep(-.16,.16,edge);
  float silt=smoothstep(.2,.75,fbm(f*vec2(.8,.45)+w2*1.6));
  vec3 negro=mix(vec3(.010,.017,.021),vec3(.035,.050,.054),silt);
  vec3 sol=mix(vec3(.44,.255,.135),vec3(.78,.53,.33),mix(silt,.55+.45*silt,fim))*(1.+.38*e);
  vec3 base=mix(negro,sol,mixv);
  float fil=smoothstep(.035,0.,abs(fract((edge+w2.y*1.8)*1.1)-.5)-.02)*exp(-abs(edge)*1.1);
  base=mix(base,mix(sol,negro,mixv),fil*.55);
  base+=vec3(.22,.17,.12)*exp(-abs(edge)*9.)*(.4+w2.y);
  float ep=.02+d*.004;
  float h0=waves(p),hx=waves(p+vec2(ep,0)),hz=waves(p+vec2(0,ep));
  float k=mix(.17,.10,e)*mix(.35,1.,far)*(1.-.35*fim);
  vec3 n=normalize(vec3(-(hx-h0)/ep*k,1.,-(hz-h0)/ep*k));
  float fr=.03+.97*pow(1.-max(dot(n,-rd),0.),5.);
  vec3 r=reflect(rd,n); r.y=abs(r.y);
  vec3 refl=sky(r,sun);
  if(uRefOn>.5){
    vec4 q=texture2D(uRef,gl_FragCoord.xy/uRes+vec2(n.x*.10,n.z*.16));
    refl=mix(refl,q.rgb/max(q.a,.001),q.a*.92); fr=mix(fr,max(fr,.62),q.a);
  }
  vec3 L=normalize(vec3(.45,.75,.5));
  vec3 col=mix(base*(.55+.6*max(dot(n,L),0.))*mix(.62,1.,e),refl,clamp(fr,0.,.92));
  col+=vec3(1.,.62,.34)*pow(max(dot(r,sun),0.),220.)*.9;
  col+=vec3(1.,.85,.7)*pow(max(dot(n,normalize(L-rd)),0.),160.)*.16*e;
  return mix(vec3(.30,.17,.105),col,mix(clamp(far*1.25,0.,1.),1.,e));
}
// o Rio Negro por dentro: a luz atravessa a água cor de chá
vec3 fundo(vec2 uv){
  float y=uv.y+.5;
  float cl=mix(1.,.42,uFundo);
  vec3 c=mix(vec3(.0025,.0045,.006),vec3(.020,.018,.018),smoothstep(-.1,1.1,y)*cl);
  vec2 s=vec2(.22+.08*sin(uT*.07),.86);
  vec2 q=uv-s; float a=atan(q.x,-q.y);
  float raio=noise(vec2(a*7.+uT*.05,uT*.11))*noise(vec2(a*19.-uT*.07,3.+uT*.09));
  float cai=exp(-length(q)*mix(1.5,2.6,uFundo));
  c+=vec3(.86,.44,.21)*raio*raio*cai*2.3*cl;
  c+=vec3(.9,.42,.18)*exp(-length(q)*4.2)*.5*cl;
  c+=vec3(.022,.017,.014)*(fbm(uv*2.4+vec2(uT*.02,-uT*.03))-.45)*cl;
  return max(c,0.);
}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*uRes)/uRes.y;
  float y=gl_FragCoord.y/uRes.y;
  float o=(noise(vec2(uv.x*2.6+uT*.5,uT*.4))-.5)*.10+(noise(vec2(uv.x*8.-uT*.8,uT*.7))-.5)*.022;
  float amp=smoothstep(0.,.12,uL)*smoothstep(1.,.88,uL);
  // anéis onde o objeto do final sai da água
  float anel=0.;
  if(uFim>.5){
    vec2 q=(uv-uAnel.xy)*vec2(1.,1.35); float r=length(q);
    anel=sin(r*52.-uT*3.2)*exp(-r*4.2)*.05*uAnel.w;
    float f=r-uAnel.z*.62;
    anel+=sin(f*46.)*exp(-f*f*130.)*exp(-uAnel.z*1.5)*.42*uAnel.w;
  }
  float dist=uL+o*amp-y; // positivo = abaixo da linha
  vec3 col;
  if(dist>0.) col=uFim>.5?rio(uv+(uv-uAnel.xy)*anel*.5,1.)*(1.+anel):fundo(uv); else col=uFim>.5?fundo(uv):rio(uv,0.);
  col+=vec3(1.,.66,.42)*(exp(-abs(dist)*160.)*.55+exp(-abs(dist)*22.)*.10)*amp;
  col*=1.-.32*dot(uv,uv);
  col=col/(1.+col*.28);
  col=pow(col,vec3(.8));
  col+=(hash(gl_FragCoord.xy+fract(uT))-.5)*.022;
  gl_FragColor=vec4(col,1.);
}`
