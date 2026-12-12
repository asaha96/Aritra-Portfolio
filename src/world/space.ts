import * as T from "three";
import { group, Kit, Parent, randomStream, tau } from "./model";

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

// The cloud field uses local surface coordinates. The day/night boundary stays
// in view space as the planet turns, and the storm travels with the surface.
function jupiter(parent: Parent, tall: boolean) {
  const system = group(parent, tall ? 0.1 : -1.21, tall ? 13.94 : 6.99, -44);
  const size = tall ? 1.14 : 1.59;
  system.scale.setScalar(size);
  const orbit = group(system);
  orbit.rotation.z = 0.22;
  const body = new T.Mesh(
    new T.SphereGeometry(1, 96, 64),
    new T.ShaderMaterial({
      vertexShader: `
        varying vec3 local, view;
        void main(){
          local=normal;
          view=normalMatrix*normal;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader: `
        varying vec3 local, view;
        ${noise}
        void main(){
          vec3 n=normalize(local), N=normalize(view);
          vec2 q=vec2(n.x/.233,(n.y+.295)/.119);
          float r=length(q)+max(0.,-n.z)*10.;
          float bend=exp(-r*r*.36);
          float whorl=atan(q.y,q.x)+r*3.7;
          float y=n.y+.082*bend*sin(whorl)+.032*(noise(n.xy*6.+n.z*3.)-.5);
          vec2 uv=vec2(n.x*3.5+n.z*2.,y*32.);
          float wisps=fbm(uv+vec2(1.,2.8)*fbm(uv*.47));
          y+=.064*(wisps-.45);
          float stripe=.5+.5*sin(20.*y+.27*sin(33.*y)+.8);
          float belt=smoothstep(.06,.84,stripe+wisps*.43-.19);
          vec3 surface=mix(vec3(1.,.822,.591),vec3(.825,.355,.211),belt);
          surface=mix(surface,vec3(.465,.161,.234),.63*smoothstep(.56,.98,abs(y)));
          surface+=.17*(wisps-.5)+.035*cos(y*126.);
          surface=mix(surface,vec3(1.,.838,.576),1.-smoothstep(1.02,1.49,r));
          vec3 storm=mix(vec3(.84,.178,.092),vec3(1.,.404,.163),.5+.5*sin(whorl*2.+r*11.));
          surface=mix(surface,storm,1.-smoothstep(.83,1.09,r));
          float sun=dot(N,normalize(vec3(-.82,.58,.51)));
          float edge=pow(1.-max(0.,N.z),3.3);
          vec3 shade=mix(vec3(.119,.055,.239),surface*vec3(.62,.33,.58),smoothstep(-.81,.19,sun));
          vec3 color=mix(shade,surface*(.68+.43*sun),smoothstep(-.15,.53,sun));
          color+=edge*mix(vec3(.48,.24,.92),vec3(1.,.79,.49),smoothstep(-.53,.4,sun));
          gl_FragColor=vec4(color,1.);
        }`,
    }),
  );
  body.scale.y = 0.94;
  orbit.add(body);
  const halo = new T.Mesh(
    new T.PlaneGeometry(3.4, 3.4),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `varying vec2 v; void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 v;void main(){
        float r=length(v*vec2(1.,1.06));
        gl_FragColor=vec4(1.,.53,.32,.34*exp(-8.*abs(r-.94)));
      }`,
    }),
  );
  halo.position.z = -0.51;
  halo.rotation.z = 0.22;
  system.add(halo);

  const moons = [
    [1.48, 0.078, 0xffcc78, 0.26],
    [1.88, 0.059, 0xbadfff, 3.29],
    [2.27, 0.094, 0xd4ad96, 2.38],
    [2.68, 0.067, 0x9c9dbf, 5.88],
  ].map(([radius, r, color, phase]) => {
    const sphere = new T.Mesh(
      new T.SphereGeometry(r, 20, 12),
      new T.MeshStandardMaterial({ color }),
    );
    orbit.add(sphere);
    return { sphere, radius, phase };
  });
  let turn = 0,
    pitch = 0;
  return {
    body,
    size,
    spin(dx: number, dy: number) {
      turn += dx;
      pitch = T.MathUtils.clamp(pitch + dy, -0.89, 0.89);
    },
    update(time: number, angle: number, tilt: number) {
      orbit.rotation.x = 0.13 + pitch + (tilt - (tall ? 0.79 : 0.626)) * 0.73;
      body.rotation.y = time * 0.154 + turn - angle * 0.68 - 0.43;
      moons.forEach(({ sphere, radius, phase }) => {
        const a = phase + (time * 0.69) / Math.pow(radius, 1.5) + angle * 0.7;
        sphere.position.set(
          radius * Math.cos(a),
          0.06 * Math.sin(a + phase),
          radius * Math.sin(a),
        );
      });
    },
  };
}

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
  const gasGiant = jupiter(backdrop, tall);
  function planet(x: number, y: number, size: number, colors: string[]) {
    const g = group(backdrop, x, y, -44);
    g.rotation.z = -0.34;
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
  }
  planet(tall ? 6.4 : 3.28, tall ? 6.93 : -6.44, 0.62, [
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
  return { uniforms, backdrop, gasGiant };
}
