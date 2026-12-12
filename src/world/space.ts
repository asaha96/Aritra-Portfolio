import * as T from "three";
import { group, Kit, Parent, pi, randomStream, tau } from "./model";

const noise = `
float hash(vec2 p){
  vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float fbm(vec2 p){
  mat2 m=mat2(1.66,1.21,-1.21,1.66);
  float f=0.,a=.5;
  for(int i=0;i<6;i++){f+=noise(p)*a;p=m*p+2.;a*=.5;}
  return f;
}
`;

export function universe(k: Kit, scene: Parent, tall: boolean) {
  const uniforms = {
    aspect: { value: 1 },
    time: { value: 0 },
    shift: { value: new T.Vector2() },
  };
  const surface = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      depthTest: false,
      depthWrite: false,
      vertexShader: `varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,1.,1.);}`,
      fragmentShader: `varying vec2 p;
      uniform float aspect,time;
      uniform vec2 shift;
      ${noise}
      vec3 stars(vec2 uv,float freq,float size,float density){
        vec2 a=uv*freq;
        float id=hash(floor(a));
        vec2 b=fract(a)-.5+.34*sin(id*vec2(93.,132.));
        float d=length(b)/size;
        float flick=.68+.32*sin(time*1.84+id*714.);
        float f=exp(-d*d)+.11*exp(-d*.89);
        if(freq<42.) f+=.75*exp(-55.*abs(b.x*b.y)/size-1.6*d*.25);
        return mix(vec3(.49,.72,1.),vec3(1.,.88,.84),fract(id*104.))*f*step(density,id)*flick;
      }
      void main(){
        vec2 uv=(p-.5)*vec2(aspect,1.)+shift;
        vec2 a=uv*3.4+vec2(1.3,2.6);
        float l=fbm(a);
        float cloud=fbm(a*1.86+l*2.);
        float band=abs(uv.y-.51*uv.x+(.5-l)*.7+.025);
        float nebula=clamp(1.-band*1.56,0.,1.)*smoothstep(.29,.85,cloud);
        vec3 c=mix(vec3(.017,.025,.091),vec3(.078,.057,.213),l);
        c+=mix(vec3(.052,.212,.58),vec3(.472,.119,.664),smoothstep(.35,.66,l))*nebula*.89;
        c+=vec3(.092,.13,.31)*exp(-4.2*length(uv-vec2(.38,.23)));
        c+=vec3(.22,.068,.31)*exp(-4.6*length(uv+vec2(.62,-.32)));
        c+=stars(uv,235.,.108,.88)*.54+stars(uv,99.,.084,.86)*.89+stars(uv,33.,.05,.941)*1.35;
        float cycle=floor(time/7.);
        vec2 meteor=uv-vec2(.45-hash(vec2(cycle,8.))*.5,.48)+vec2(.84,.46)*mod(time,7.);
        vec2 m=mat2(.877,-.48,.48,.877)*meteor;
        c+=vec3(.56,.8,1.)*exp(-abs(m.y)*895.-abs(m.x)*9.)*smoothstep(-.004,.001,m.x);
        gl_FragColor=vec4(c,1.);
      }`,
    }),
  );
  surface.frustumCulled = false;
  surface.renderOrder = -1000;
  scene.add(surface);
  // Distant planets live in camera space, with a slower parallax than the map.
  const backdrop = group(scene);
  function planet(
    x: number,
    y: number,
    size: number,
    ring: boolean,
    colors: string[],
  ) {
    const g = group(backdrop, x, y, -44);
    g.rotation.z = ring ? 0.31 : -0.34;
    g.rotation.x = 0.28;
    const body = new T.Mesh(
      new T.SphereGeometry(size, 64, 48),
      new T.ShaderMaterial({
        uniforms: {
          a: { value: new T.Color(colors[0]) },
          b: { value: new T.Color(colors[1]) },
          c: { value: new T.Color(colors[2]) },
        },
        vertexShader: `varying vec3 n;varying vec3 v;void main(){n=normal;v=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `uniform vec3 a,b,c;varying vec3 n;varying vec3 v;${noise}
        void main(){
          float f=n.y+.055*noise(n.xy*5.+n.z);
          float t=smoothstep(-.2,.7,sin(f*18.)*.28+.59*noise(vec2(f*17.,1.)));
          float light=dot(normalize(v),normalize(vec3(-.68,.52,.31)));
          vec3 color=mix(c,mix(a,b,t),smoothstep(-.29,.68,light));
          color+=a*pow(1.-max(0.,v.z),3.)*.89;
          gl_FragColor=vec4(color,1.);
          #include <colorspace_fragment>
        }`,
      }),
    );
    g.add(body);
    if (ring) {
      for (const [r, w, col] of [
        [1.25, 0.49, "#ffab87"],
        [1.8, 0.082, "#ffdfb3"],
        [2, 0.024, "#ff947b"],
      ] as const) {
        const circle = new T.Mesh(
          new T.RingGeometry(size * r, size * (r + w), 100),
          new T.MeshBasicMaterial({
            color: col,
            side: T.DoubleSide,
            transparent: true,
            opacity: 0.84,
          }),
        );
        circle.rotation.x = pi / 2;
        g.add(circle);
      }
    }
  }
  planet(tall ? 0.1 : -1.21, tall ? 13.94 : 7.04, tall ? 0.89 : 1.16, true, [
    "#ffe5a7",
    "#fc7c68",
    "#852e79",
  ]);
  planet(tall ? 6.4 : 3.28, tall ? 6.93 : -6.44, 0.62, false, [
    "#96fbff",
    "#4583ff",
    "#392289",
  ]);
  const random = randomStream(6621);
  const rocks = group(scene);
  for (let i = 0; i < 104; i++) {
    const a = random() * tau,
      dist = 9 + random() * 14;
    const r = 0.055 + Math.pow(random(), 3) * 0.61;
    const rock = k.blob(
      rocks,
      ["#363568", "#504883", "#706797", "#393164"][i % 4],
      dist * Math.cos(a),
      -3 - random() * 6,
      dist * Math.sin(a),
      r * 1.27,
      r,
      r * 0.817,
    );
    rock.rotation.set(random() * 4, random() * 3, random() * 3);
    if (Math.abs(rock.position.x) < 3.6 && rock.position.z < 0)
      rock.position.x -= 5;
  }
  k.batch(rocks);
  return { uniforms, backdrop };
}
