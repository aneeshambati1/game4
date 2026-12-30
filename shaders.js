/* Procedural shader library. All surfaces, atmosphere and post effects are generated at runtime. */
window.SHADERS = (() => {
const meshVS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPosition;
layout(location=1) in vec3 aNormal;
layout(location=2) in vec4 aInstance0; layout(location=3) in vec4 aInstance1; layout(location=4) in vec4 aInstance2; layout(location=5) in vec4 aInstance3; layout(location=6) in vec4 aInstanceColor;
uniform int uUseInstances;
uniform mat4 uViewProj;
uniform mat4 uLightViewProj;
uniform mat4 uModel;
uniform mat3 uNormalMatrix;
out vec3 vWorld;
out vec3 vNormal;
out vec3 vLocal;
out vec4 vShadowCoord; out vec4 vInstanceColor;
void main(){ mat4 model=uUseInstances==1?mat4(aInstance0,aInstance1,aInstance2,aInstance3):uModel; vec4 w=model*vec4(aPosition,1.0); vWorld=w.xyz; vNormal=normalize(uUseInstances==1?transpose(inverse(mat3(model)))*aNormal:uNormalMatrix*aNormal); vLocal=aPosition; vShadowCoord=uLightViewProj*w; vInstanceColor=uUseInstances==1?aInstanceColor:vec4(1.0); gl_Position=uViewProj*w; }`;
const meshFS = `#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 vWorld; in vec3 vNormal; in vec3 vLocal; in vec4 vShadowCoord; in vec4 vInstanceColor;
uniform sampler2DShadow uShadowMap;
uniform float uShadowStrength;
uniform vec3 uCamera; uniform float uInside; uniform vec3 uColor; uniform vec4 uParams;
uniform vec4 uLightPos[4]; uniform vec3 uLightCol[4]; uniform int uLightCount;
uniform float uTime; uniform float uOpacity;
out vec4 outColor;
float h(vec3 p){p=fract(p*0.3183099+vec3(.1,.2,.3));p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 fresnel(float c,vec3 f0){return f0+(1.0-f0)*pow(1.0-c,5.0);}
float D_GGX(float nh,float a){float a2=a*a;float d=nh*nh*(a2-1.0)+1.0;return a2/(3.14159265*d*d+1e-6);}
float G_Schlick(float nv,float k){return nv/(nv*(1.0-k)+k+1e-6);}
float shadowPCF(vec3 N,vec3 L){vec3 p=vShadowCoord.xyz/max(vShadowCoord.w,.00001);p=p*.5+.5;if(p.z>1.0||p.z<0.0||any(lessThan(p.xy,vec2(0.0)))||any(greaterThan(p.xy,vec2(1.0))))return 1.0;vec2 texel=1.0/vec2(textureSize(uShadowMap,0));float bias=max(.0014*(1.0-dot(N,L)),.00035),sum=0.0;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++)sum+=texture(uShadowMap,vec3(p.xy+vec2(float(x),float(y))*texel,p.z-bias));return sum/25.0;}
void main(){
 vec3 N=normalize(vNormal), V=normalize(uCamera-vWorld); if(uParams.w>1.5){float wx=sin(vWorld.x*.34+uTime*1.3)*.045;float wz=cos(vWorld.z*.29-uTime*.9)*.05;N=normalize(N+vec3(wx,0.0,wz));} float rough=clamp(uParams.x,0.055,1.0); float metal=clamp(uParams.y,0.0,1.0); float emit=uParams.z;
 float macro=noise3(vWorld*.055), micro=noise3(vWorld*3.7); rough=clamp(rough+(macro-.5)*.22+(micro-.5)*.055,.045,1.0);float bump=(noise3(vWorld*8.0)-.5)*.035+(noise3(vWorld*31.0)-.5)*.012;N=normalize(N+vec3(bump,bump*.7,-bump)*clamp(uParams.w,0.0,2.0));
 vec3 albedo=uColor*vInstanceColor.rgb*(.78+.35*macro); vec3 f0=mix(vec3(.04),albedo,metal); vec3 Lo=vec3(0.0); float nv=max(dot(N,V),.001); vec3 F;
 for(int i=0;i<4;i++){if(i>=uLightCount)break;vec3 delta=uLightPos[i].xyz-vWorld;float d=length(delta);vec3 L=delta/max(d,.001);vec3 H=normalize(V+L);float nl=max(dot(N,L),0.0), nh=max(dot(N,H),0.0), vh=max(dot(V,H),0.0);float att=1.0/(1.0+.0018*d+.000012*d*d);float a=rough*rough;float D=D_GGX(nh,a);float k=(rough+1.0)*(rough+1.0)/8.0;float G=G_Schlick(nv,k)*G_Schlick(max(nl,.001),k);F=fresnel(vh,f0);vec3 spec=(D*G*F)/(4.0*nv*max(nl,.001)+.001);vec3 kd=(1.0-F)*(1.0-metal);float visibility=i==0?mix(1.0,shadowPCF(N,L),uShadowStrength):1.0;Lo+=(kd*albedo/3.14159265+spec)*uLightCol[i]*nl*att*visibility;}
 float cavity=clamp(noise3(vWorld*1.25)*.23+.77,.5,1.0);vec3 ambient=albedo*(.018+.035*max(N.y,0.0))*cavity;vec3 color=ambient+Lo+uColor*vInstanceColor.rgb*emit;float rim=pow(1.0-max(dot(N,V),0.0),3.2);color+=uColor*rim*uParams.w;float viewDistance=length(uCamera-vWorld);float fog=clamp((1.0-exp(-viewDistance*(uInside>.5?.0022:.00042)))*.7,0.0,.68);vec3 haze=mix(vec3(.012,.022,.028),vec3(.035,.076,.073),uInside);color=mix(color,haze,fog);
 outColor=vec4(color,uOpacity*vInstanceColor.a);
}`;
const fsVS = `#version 300 es
precision highp float; layout(location=0) in vec2 aPosition; out vec2 vUv; void main(){vUv=aPosition*.5+.5;gl_Position=vec4(aPosition,0.0,1.0);}`;
const depthVS = `#version 300 es
precision highp float; layout(location=0) in vec3 aPosition; layout(location=2) in vec4 aInstance0; layout(location=3) in vec4 aInstance1; layout(location=4) in vec4 aInstance2; layout(location=5) in vec4 aInstance3; uniform int uUseInstances; uniform mat4 uLightViewProj; uniform mat4 uModel; void main(){mat4 model=uUseInstances==1?mat4(aInstance0,aInstance1,aInstance2,aInstance3):uModel;gl_Position=uLightViewProj*model*vec4(aPosition,1.0);}`;
const depthFS = `#version 300 es
precision highp float; void main(){}`;
const skyFS = `#version 300 es
precision highp float; in vec2 vUv; uniform mat4 uInvViewProj; uniform vec3 uCamera; uniform vec3 uLightDir; uniform float uTime; uniform float uInside; out vec4 outColor;
float h(vec3 p){p=fract(p*.3183099+vec3(.1,.2,.3));p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
void main(){vec4 a=uInvViewProj*vec4(vUv*2.0-1.0,-1.0,1.0);vec4 b=uInvViewProj*vec4(vUv*2.0-1.0,1.0,1.0);vec3 ray=normalize(b.xyz/max(b.w,.0001)-a.xyz/max(a.w,.0001));float mu=dot(ray,normalize(uLightDir));float horizon=exp(-abs(ray.y)*7.0);float rayleighPhase=.75*(1.0+mu*mu);float g=.76;float miePhase=(1.0-g*g)/(pow(max(1.0+g*g-2.0*g*mu,.025),1.5)*12.56637);vec3 betaR=vec3(.055,.12,.18),betaM=vec3(.075,.052,.028);float optical=1.0/max(.12,abs(ray.y)+.12);vec3 scatter=(betaR*rayleighPhase+betaM*miePhase)*min(optical,3.5);float disc=smoothstep(.99925,.99992,mu);vec3 exterior=vec3(.0035,.007,.012)+scatter*.36+vec3(1.0,.72,.43)*disc*3.4;float warp=sin(ray.z*7.0+sin(ray.x*11.0+uTime*.004)*1.8)+cos(ray.x*5.5-ray.y*8.0);float cloud=sin(ray.x*17.0+uTime*.008+warp)*sin(ray.z*13.0-ray.y*4.0+warp*.7)*.5+.5;float cloudBand=exp(-pow((ray.y-.24)*4.3,2.0))*smoothstep(.48,.82,cloud);vec3 interior=mix(vec3(.004,.012,.015),vec3(.024,.052,.052),horizon*.55)+vec3(.035,.067,.069)*pow(max(ray.y,0.0),2.0)+vec3(.016,.032,.029)*cloud*horizon*.13+vec3(.045,.064,.06)*cloudBand*.11;vec3 c=mix(exterior,interior,uInside);outColor=vec4(c,1.0);}`;
const downFS = `#version 300 es
precision highp float; in vec2 vUv; uniform sampler2D uSource; uniform vec2 uTexel; uniform float uThreshold; uniform float uKaris; out vec4 outColor;
void main(){vec3 c=vec3(0);float sum=0.0;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 s=texture(uSource,vUv+vec2(float(x),float(y))*uTexel).rgb;float w=1.0/(1.0+dot(s,vec3(.2126,.7152,.0722))*uKaris);c+=s*w;sum+=w;}c/=max(sum,.001);float l=max(max(c.r,c.g),c.b);c*=max(l-uThreshold,0.0)/max(l,.0001);outColor=vec4(c,1.0);}`;
const upFS = `#version 300 es
precision highp float; in vec2 vUv; uniform sampler2D uLow; uniform sampler2D uHigh; uniform vec2 uLowTexel; uniform float uStrength; out vec4 outColor;
void main(){vec3 low=texture(uLow,vUv).rgb;vec3 high=texture(uHigh,vUv).rgb;vec3 blur=(texture(uLow,vUv+vec2(uLowTexel.x,0)).rgb+texture(uLow,vUv-vec2(uLowTexel.x,0)).rgb+texture(uLow,vUv+vec2(0,uLowTexel.y)).rgb+texture(uLow,vUv-vec2(0,uLowTexel.y)).rgb)*.25;outColor=vec4(high+(low*.6+blur*.4)*uStrength,1.0);}`;
const finalFS = `#version 300 es
precision highp float; in vec2 vUv; uniform sampler2D uScene; uniform sampler2D uBloom; uniform float uBloomStrength; uniform float uVignette; uniform float uAberration; out vec4 outColor;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.0,1.0);}
vec3 sourceAt(vec2 uv){return texture(uScene,uv).rgb+texture(uBloom,uv).rgb*uBloomStrength;}
void main(){vec2 d=(vUv-.5)*uAberration;vec3 col;col.r=sourceAt(vUv+d).r;col.g=sourceAt(vUv).g;col.b=sourceAt(vUv-d).b;col=aces(col);float vig=1.0-uVignette*smoothstep(.25,.78,length(vUv-.5));col*=vig;col=pow(max(col,vec3(0.0)),vec3(1.0/2.2));outColor=vec4(col,1.0);}`;
const fxaaFS = `#version 300 es
precision highp float; in vec2 vUv; uniform sampler2D uSource; uniform vec2 uTexel; uniform float uEdgeThreshold; uniform float uEdgeThresholdMin; uniform float uTime; out vec4 outColor;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 addGrain(vec3 c){return clamp(c+vec3((hash(gl_FragCoord.xy+uTime)-.5)*.012),0.0,1.0);}
float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){vec3 m=texture(uSource,vUv).rgb;float lm=luma(m);float lnw=luma(texture(uSource,vUv+uTexel*vec2(-1.0,-1.0)).rgb);float lne=luma(texture(uSource,vUv+uTexel*vec2(1.0,-1.0)).rgb);float lsw=luma(texture(uSource,vUv+uTexel*vec2(-1.0,1.0)).rgb);float lse=luma(texture(uSource,vUv+uTexel*vec2(1.0,1.0)).rgb);float lmin=min(lm,min(min(lnw,lne),min(lsw,lse)));float lmax=max(lm,max(max(lnw,lne),max(lsw,lse)));float range=lmax-lmin;if(range<max(uEdgeThresholdMin,lmax*uEdgeThreshold)){outColor=vec4(addGrain(m),1.0);return;}vec2 dir=vec2(-((lnw+lne)-(lsw+lse)),((lnw+lsw)-(lne+lse)));float reduce=max((lnw+lne+lsw+lse)*.03125,.0078125);float reciprocal=1.0/(min(abs(dir.x),abs(dir.y))+reduce);dir=clamp(dir*reciprocal,vec2(-8.0),vec2(8.0))*uTexel;vec3 a=.5*(texture(uSource,vUv+dir*(1.0/3.0-.5)).rgb+texture(uSource,vUv+dir*(2.0/3.0-.5)).rgb);vec3 b=a*.5+.25*(texture(uSource,vUv+dir*-.5).rgb+texture(uSource,vUv+dir*.5).rgb);float lb=luma(b);vec3 filtered=(lb<lmin||lb>lmax)?a:b;outColor=vec4(addGrain(filtered),1.0);}`;
const starVS = `#version 300 es
precision highp float; layout(location=0) in vec3 aPosition; layout(location=1) in float aSize; uniform mat4 uViewProj; uniform float uTime; out float vTwinkle; void main(){gl_Position=uViewProj*vec4(aPosition,1.0);gl_PointSize=clamp(aSize*(260.0/max(1.0,gl_Position.w)),1.0,4.0);vTwinkle=.65+.35*sin(uTime*1.7+aPosition.x*19.0);}`;
const starFS = `#version 300 es
precision highp float; in float vTwinkle; out vec4 outColor; void main(){vec2 p=gl_PointCoord-.5;float d=length(p);float a=1.0-smoothstep(.12,.5,d);outColor=vec4(vec3(.62,.78,.84)*(0.55+vTwinkle*.7),a);}`;
return {meshVS,meshFS,fsVS,downFS,upFS,finalFS,fxaaFS,starVS,starFS,depthVS,depthFS,skyFS};
})();