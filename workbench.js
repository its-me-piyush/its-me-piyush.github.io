import * as THREE from './vendor/three.module.js';
import {OrbitControls} from './vendor/OrbitControls.js';
const host=document.querySelector('#scene'),hotspots=document.querySelector('#hotspots'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
try{
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setClearColor('#181b19',0);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;host.appendChild(renderer.domElement);renderer.domElement.setAttribute('aria-label','A 3D engineering workbench with clickable objects. Use the numbered controls for keyboard access.');
 const scene=new THREE.Scene();scene.fog=new THREE.Fog('#181b19',25,65);const camera=new THREE.PerspectiveCamera(34,1,.1,100);camera.position.set(12,16,19);const controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,0,0);controls.enableDamping=true;controls.dampingFactor=.07;controls.enablePan=false;controls.enableZoom=true;controls.minDistance=14;controls.maxDistance=48;controls.enabled=false;controls.minPolarAngle=.3;controls.maxPolarAngle=1.25;
 scene.add(new THREE.HemisphereLight('#ffe8c0','#4e6657',2.5));const sun=new THREE.DirectionalLight('#ffe1ac',4);sun.position.set(-4,12,4);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-14;sun.shadow.camera.right=14;sun.shadow.camera.top=10;sun.shadow.camera.bottom=-10;sun.shadow.camera.far=35;sun.shadow.bias=-.0008;sun.shadow.normalBias=.03;scene.add(sun);const fill=new THREE.DirectionalLight('#d5e3e9',1.5);fill.position.set(6,7,-6);scene.add(fill);const lampLight=new THREE.SpotLight('#ffcc87',70,18,.75,.7,1.5);lampLight.position.set(-6,6,-3);lampLight.target.position.set(-1,0,0);lampLight.castShadow=false;scene.add(lampLight,lampLight.target);
 const M={wood:new THREE.MeshStandardMaterial({color:'#76543a',roughness:.85}),edge:new THREE.MeshStandardMaterial({color:'#493827',roughness:.85}),mat:new THREE.MeshStandardMaterial({color:'#203d33',roughness:.96}),cream:new THREE.MeshStandardMaterial({color:'#ddd8bf',roughness:.6}),white:new THREE.MeshStandardMaterial({color:'#e6e5d4',roughness:.45}),black:new THREE.MeshStandardMaterial({color:'#202629',roughness:.65}),rubber:new THREE.MeshStandardMaterial({color:'#151c1c',roughness:.95}),metal:new THREE.MeshStandardMaterial({color:'#b5b8ad',metalness:.85,roughness:.26}),gold:new THREE.MeshStandardMaterial({color:'#c59b46',metalness:.65,roughness:.4}),blue:new THREE.MeshStandardMaterial({color:'#224a6a',metalness:.3,roughness:.45}),orange:new THREE.MeshStandardMaterial({color:'#c97d37',roughness:.55}),green:new THREE.MeshStandardMaterial({color:'#245442',roughness:.65}),paper:new THREE.MeshStandardMaterial({color:'#e8dfba',roughness:.95})};
 const objects={},pickables=[];
 function group(id,x,z,angle=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=angle;g.userData.artifact=id;objects[id]=g;scene.add(g);return g}
 function mesh(parent,geometry,material,x=0,y=0,z=0){const o=new THREE.Mesh(geometry,material);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);if(parent.userData.artifact)pickables.push(o);return o}
 const box=(p,w,h,d,m,x=0,y=0,z=0)=>mesh(p,new THREE.BoxGeometry(w,h,d),m,x,y,z);
 const cyl=(p,r,h,m,x=0,y=0,z=0,r2=r)=>mesh(p,new THREE.CylinderGeometry(r,r2,h,40),m,x,y,z);
 function tube(p,pts,r,material){const curve=new THREE.CatmullRomCurve3(pts.map(v=>new THREE.Vector3(...v)));return mesh(p,new THREE.TubeGeometry(curve,32,r,8,false),material)}
 function lineCylinder(p,a,b,r,m){const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),mid=av.clone().add(bv).multiplyScalar(.5);const o=mesh(p,new THREE.CylinderGeometry(r,r,av.distanceTo(bv),12),m,...mid.toArray());o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),bv.sub(av).normalize());return o}
 function texture(w,h,paint){const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');paint(ctx,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=renderer.capabilities.getMaxAnisotropy();return {canvas:c,ctx,texture:t}}
 function decal(p,t,w,h,x,y,z,vertical=false){const m=new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,side:THREE.DoubleSide,depthWrite:false});const o=mesh(p,new THREE.PlaneGeometry(w,h),m,x,y,z);if(!vertical)o.rotation.x=-Math.PI/2;o.castShadow=false;o.receiveShadow=false;return o}
 function words(p,lines,w,h,x,y,z,vertical=false,bg=null,color='#dad9bd'){const t=texture(1024,Math.round(1024*h/w),(c,W,H)=>{if(bg){c.fillStyle=bg;c.fillRect(0,0,W,H)}c.textAlign='center';c.textBaseline='middle';lines.forEach((l,i)=>{let fs=H/(lines.length+1)*.75;c.font=fs+'px monospace';while(c.measureText(l).width>W*.9)c.font=(--fs)+'px monospace';c.fillStyle=color;c.fillText(l,W/2,H*(i+1)/(lines.length+1))})});return decal(p,t.texture,w,h,x,y,z,vertical)}
 // Warm wood tabletop and a slightly worn cutting mat.
 const woodTex=texture(1024,512,(c,W,H)=>{c.fillStyle='#8b6342';c.fillRect(0,0,W,H);let seed=7;function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}for(let i=0;i<1300;i++){const yy=rand()*H;c.strokeStyle=rand()>.5?'rgba(56,33,16,.09)':'rgba(225,180,122,.07)';c.lineWidth=rand()*2;c.beginPath();c.moveTo(0,yy);c.bezierCurveTo(W*.3,yy+(rand()-.5)*8,W*.7,yy+(rand()-.5)*10,W,yy);c.stroke()}for(let i=1;i<6;i++){c.fillStyle='#3e2b2233';c.fillRect(0,i*H/6,W,2)}});M.wood.map=woodTex.texture;box(scene,20,.38,11,M.wood,0,-.21,0);box(scene,20.1,.08,11.1,M.edge,0,-.43,0);
 const matTex=texture(1024,640,(c,W,H)=>{c.fillStyle='#294237';c.fillRect(0,0,W,H);c.strokeStyle='#a2b98b24';c.lineWidth=1;for(let x=0;x<W;x+=32){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}for(let y=0;y<H;y+=32){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}c.strokeStyle='#a2b98b40';c.strokeRect(20,20,W-40,H-40);c.font='12px monospace';c.fillStyle='#a2b98b70';c.fillText('NAGPAL / PERSONAL DEVELOPMENT BENCH',35,H-34)});const matmat=M.mat.clone();matmat.map=matTex.texture;box(scene,14,.035,7.8,matmat,.3,.015,.1);
 // Oscilloscope: bezel, recessed screen, real controls, carry handle.
 const scope=group('scope',-3.9,-1.95,-.08);box(scope,3.3,1.7,1.55,M.cream,0,.94,0);box(scope,3.15,1.45,.1,M.white,0,.94,.81);box(scope,1.98,1.15,.06,M.black,-.4,1,.89);const scopeImage=texture(640,360,(c,W,H)=>{c.fillStyle='#11221c';c.fillRect(0,0,W,H)});decal(scope,scopeImage.texture,1.83,1.02,-.4,1,.93,true);
 for(const [x,y,r] of [[1.02,1.39,.18],[1.02,.86,.13],[1.36,.86,.13],[1.04,.42,.1],[1.36,.42,.1]]){const o=cyl(scope,r,.12,M.black,x,y,.95);o.rotation.x=Math.PI/2;const dot=box(scope,.025,.07,.01,M.white,x,y+r*.5,1.018)}for(let i=0;i<3;i++)box(scope,.18,.08,.05,M.orange,.8+i*.25,1.7,.9);words(scope,['FIELD SCOPE / 01'],1.5,.15,-.43,1.65,.937,true,null,'#42513e');words(scope,['V / DIV   TIME / DIV'],.8,.11,1.05,1.15,.94,true,null,'#41513e');tube(scope,[[-1.3,1.8,-.4],[-1.3,2.15,-.4],[1.2,2.15,-.4],[1.2,1.8,-.4]],.045,M.black);for(const x of [-1.15,1.15])box(scope,.4,.12,.8,M.black,x,.08,0);
 tube(scope,[[1,.24,.9],[1.6,.15,1.4],[.5,.1,2],[.6,.12,2.5],[1.5,.1,2.4]],.022,M.black);
 // Rover with six wheels, sensor pair, development board and bright wire harness.
 const rover=group('rover',-.6,.2,.13);box(rover,2.3,.19,1.8,M.white,0,.55,0);box(rover,2.1,.1,1.66,M.orange,0,.7,0);for(const x of [-1.22,1.22])for(const z of [-.7,0,.7]){const wheel=cyl(rover,.35,.24,M.rubber,x,.36,z);wheel.rotation.z=Math.PI/2;const hub=cyl(rover,.16,.26,M.metal,x,.36,z);hub.rotation.z=Math.PI/2;for(let k=0;k<12;k++){const a=k*Math.PI/6;const grip=box(rover,.25,.07,.1,M.black,x,.36+Math.sin(a)*.35,z+Math.cos(a)*.35);grip.rotation.x=a}}
 box(rover,1.1,.045,.72,M.green,0,.8,-.15);box(rover,.4,.09,.38,M.black,-.18,.86,-.2);words(rover,['ESP32 / CAN'],.78,.15,0,.92,-.2);for(let i=0;i<8;i++)for(const side of [-1,1])cyl(rover,.018,.1,M.gold,-.42+i*.12,.87,side*.3-.15);box(rover,.6,.18,.4,M.black,.45,.88,.4);box(rover,1.15,.5,.14,M.blue,0,.85,.9);for(const x of [-.31,.31]){const sensor=cyl(rover,.19,.12,M.metal,x,.9,1.03);sensor.rotation.x=Math.PI/2;const eye=cyl(rover,.145,.13,M.black,x,.9,1.04);eye.rotation.x=Math.PI/2}tube(rover,[[-.4,.9,-.4],[-.8,1.1,0],[-.7,.9,.6],[0,.83,.75]],.018,M.orange);tube(rover,[[.4,.89,-.4],[.8,1,-.1],[.7,.88,.5]],.018,M.black);lineCylinder(rover,[.8,.8,-.6],[.8,1.65,-.6],.02,M.metal);cyl(rover,.04,.08,new THREE.MeshStandardMaterial({color:'#b7cba7',emissive:'#b7cba7',emissiveIntensity:1}),.4,.96,.35);
 // Satellite study model: gold bus, blue panel wings and antenna on a display stand.
 const sat=group('satellite',3.6,-2.05,-.16);cyl(sat,.73,.09,M.black,0,.06,0);lineCylinder(sat,[0,.1,0],[0,.6,0],.05,M.metal);box(sat,1.1,1.35,1.1,M.gold,0,1.3,0);for(const y of [.68,1.9])box(sat,1.17,.055,1.17,M.black,0,y,0);for(const x of [-.5,.5])for(const z of [-.5,.5])box(sat,.035,1.3,.035,M.metal,x,1.3,z);box(sat,.5,.44,.03,M.black,0,1.3,.57);words(sat,['SPACE','SYSTEMS'],.46,.35,0,1.3,.59,true);for(const side of [-1,1]){box(sat,.45,.06,.12,M.metal,side*.73,1.3,0);box(sat,1.32,.06,1.7,M.blue,side*1.58,1.3,0);for(let i=0;i<5;i++)box(sat,.013,.015,1.68,M.metal,side*1.58-.55+i*.27,1.34,0);for(let i=0;i<7;i++)box(sat,1.3,.015,.012,M.metal,side*1.58,1.34,-.74+i*.245)}lineCylinder(sat,[0,1.95,0],[.25,2.65,-.15],.02,M.metal);cyl(sat,.085,.1,M.black,0,2,.0);lineCylinder(sat,[-.45,.8,.4],[-.85,.45,.8],.02,M.metal);
 // Phone with an illustrated AstroNav screen.
 const phone=group('phone',2.3,2.05,-.2);box(phone,1.18,.14,2.25,M.black,0,.13,0);const phoneScreen=texture(512,960,(c,W,H)=>{const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#122739');g.addColorStop(1,'#07121d');c.fillStyle=g;c.fillRect(0,0,W,H);for(let i=0;i<70;i++){const x=(i*127.7)%W,y=(i*97.3)%H;c.fillStyle=i%5?'#859ba4':'#e9dcc0';c.fillRect(x,y,i%5?2:4,i%5?2:4)}c.fillStyle='#d7e0d4';c.font='18px monospace';c.fillText('TONIGHT / BOULDER',35,69);c.font='42px Georgia';c.fillText('AstroNav',35,135);c.strokeStyle='#abc5c0';c.lineWidth=2;c.beginPath();c.arc(W/2,H*.49,155,0,Math.PI*2);c.stroke();c.beginPath();c.arc(W/2,H*.49,100,0,Math.PI*2);c.stroke();c.beginPath();c.moveTo(W/2,260);c.lineTo(W/2,680);c.moveTo(50,H*.49);c.lineTo(W-50,H*.49);c.stroke();c.fillStyle='#e6b65b';c.beginPath();c.arc(320,410,9,0,7);c.fill();c.font='18px monospace';c.fillStyle='#d2d8c9';c.fillText('FIND YOUR NEXT QUESTION.',35,800);c.strokeStyle='#456d72';c.strokeRect(35,840,W-70,65);c.fillText('EXPLORE THE SKY  ↗',67,880)});decal(phone,phoneScreen.texture,1.07,2.04,0,.211,0);box(phone,.3,.015,.05,M.black,0,.22,-.95);box(phone,.025,.07,.28,M.metal,.605,.15,-.2);
 // Work badges: readable experience tokens with lanyards.
 const badges=group('badges',-3.15,2.28,.22);box(badges,1.65,.045,2.1,M.white,0,.08,0);const badgeTex=texture(600,800,(c,W,H)=>{c.fillStyle='#ece9d9';c.fillRect(0,0,W,H);c.fillStyle='#3155a4';c.font='54px Arial';c.fillText('Qualcomm',50,110);c.fillStyle='#acb5a7';c.fillRect(50,180,180,220);c.fillStyle='#637960';c.beginPath();c.arc(140,255,40,0,7);c.fill();c.beginPath();c.ellipse(140,350,65,42,0,0,7);c.fill();c.fillStyle='#384639';c.font='29px monospace';c.fillText('PIYUSH NAGPAL',50,470);c.font='21px monospace';c.fillText('INFRASTRUCTURE TEST',50,520);c.fillText('ENGINEERING INTERN',50,560);c.fillStyle='#3155a4';c.fillRect(0,H-145,W,145);c.fillStyle='#fff';c.font='26px monospace';c.fillText('BOULDER / 2026',50,H-75)});decal(badges,badgeTex.texture,1.56,2,0,.108,0);box(badges,.5,.04,.11,M.metal,0,.15,-1.04);tube(badges,[[-.2,.12,-1],[-.55,.15,-1.8],[-.2,.15,-2.3],[.3,.15,-1.8],[.2,.12,-1]],.045,M.blue);
 const cuCard=new THREE.Group();cuCard.position.set(1.3,.02,.22);cuCard.rotation.y=-.25;badges.add(cuCard);box(cuCard,1.25,.04,1.85,M.paper,0,.08,0);words(cuCard,['CU BOULDER','PIYUSH NAGPAL','EMBEDDED SYSTEMS','M.S. / GLA'],1.13,1.65,0,.108,0,false,'#e5dab0','#3e4735');cuCard.traverse(o=>{if(o.isMesh)pickables.push(o)});
 // Chai cup with a modeled hollow rim, handle, tea surface, and a little steam.
 const chai=group('chai',5.25,1.75,.1);cyl(chai,.64,.05,M.paper,0,.05,0);cyl(chai,.43,.78,M.cream,0,.47,0,.38);const rimCup=mesh(chai,new THREE.TorusGeometry(.41,.042,10,48),M.white,0,.87,0);rimCup.rotation.x=Math.PI/2;cyl(chai,.37,.008,new THREE.MeshStandardMaterial({color:'#854e29',roughness:.25}),0,.86,0);const handle=mesh(chai,new THREE.TorusGeometry(.25,.06,10,36),M.cream,.48,.5,0);words(chai,['chai.'],.58,.27,0,.49,.414,true,null,'#897251');
 const steam=[];for(let i=0;i<3;i++){const material=new THREE.MeshBasicMaterial({color:'#e9dcc2',transparent:true,opacity:.12,depthWrite:false});const o=tube(chai,[[-.13+i*.13,.96,0],[-.2+i*.13,1.22,-.04],[-.1+i*.13,1.48,.02],[-.19+i*.13,1.73,0]],.009,material);steam.push(o)}

 // NeoPixel Defence: Flipper-style controller, ESP32 receiver, and the 15-pixel game strip.
 const neo=group('neopixel',-.2,-3.65,.04);box(neo,3.9,.045,.24,M.white,0,.085,-.65);
 const neoLeds=[];const colors=['#ef5245','#62d188','#559df1','#f3cd56'];
 for(let i=0;i<15;i++){const x=-1.76+i*.252;box(neo,.15,.025,.15,M.cream,x,.12,-.65);const m=new THREE.MeshStandardMaterial({color:colors[i%4],emissive:colors[i%4],emissiveIntensity:.45,roughness:.28});neoLeds.push(cyl(neo,.056,.018,m,x,.145,-.65));if(i<14)box(neo,.07,.006,.022,M.gold,x+.126,.111,-.65)}
 box(neo,1.05,.17,1.45,M.white,-.56,.16,.44);box(neo,.97,.06,1.33,M.cream,-.56,.27,.44);
 const neoScreen=texture(640,400,(c,W,H)=>{c.fillStyle='#c6cba7';c.fillRect(0,0,W,H);c.fillStyle='#364231';c.textAlign='center';c.font='48px monospace';c.fillText('NEOPIXEL',W/2,100);c.fillText('DEFENCE',W/2,160);c.font='26px monospace';c.fillText('SCORE 000   LIVES 3',W/2,240);for(let i=0;i<15;i++){c.strokeStyle='#364231';c.strokeRect(30+i*39,300,27,27)}});
 decal(neo,neoScreen.texture,.8,.49,-.56,.307,.07);const orange=M.orange.clone();orange.color.set('#e7953f');
 cyl(neo,.16,.045,orange,-.69,.325,.65);box(neo,.31,.045,.1,orange,-.69,.325,.65);box(neo,.1,.045,.31,orange,-.69,.325,.65);cyl(neo,.06,.05,M.white,-.69,.35,.65);cyl(neo,.065,.045,orange,-.31,.325,.83);
 words(neo,['FLIPPER ZERO'],.8,.12,-.56,.309,.98,false,null,'#727858');
 box(neo,.73,.04,.53,M.green,.77,.13,.42);box(neo,.28,.08,.28,M.black,.75,.19,.4);box(neo,.24,.07,.14,M.metal,.77,.19,.13);words(neo,['ESP32'],.5,.13,.77,.236,.4);tube(neo,[[.8,.17,.18],[1.2,.19,-.1],[1.5,.14,-.35],[1.74,.12,-.65]],.014,M.orange);tube(neo,[[.85,.16,.18],[1.28,.16,-.1],[1.6,.13,-.35],[1.8,.12,-.65]],.014,M.black);
 words(neo,['UART → ESP-NOW → LEDs'],2,.16,.12,.07,1.28);

 // ATOMIC is an educational software metaphor: a physical stack and a FIFO channel.
 const atomic=group('atomic',-5.75,.25,-.05);
 box(atomic,2.75,.14,1.45,M.cream,0,.12,0);
 box(atomic,2.65,1.38,.14,M.cream,0,.88,-.59);
 for(const x of [-1.05,1.05])cyl(atomic,.14,.14,M.rubber,x,.07,.45);
 words(atomic,['ATOMIC'],1.35,.3,.48,1.29,-.51,true,null,'#4e5e45');
 words(atomic,['CONCURRENT CONTAINERS'],1.7,.16,.25,.95,-.51,true,null,'#56614d');
 const stackBlocks=[],queueBlocks=[];
 for(const x of [-1.13,-.41])box(atomic,.07,1.32,.65,M.metal,x,.86,.06);
 for(let i=0;i<4;i++)stackBlocks.push(box(atomic,.57,.22,.55,M.orange,-.77,.38+i*.25,.06));
 for(const z of [.05,.69])box(atomic,1.54,.12,.06,M.metal,.47,.29,z);
 const queueMat=new THREE.MeshStandardMaterial({color:'#92b5be',roughness:.55});
 for(let i=0;i<4;i++)queueBlocks.push(box(atomic,.29,.31,.47,queueMat,-.12+i*.37,.43,.37));
 words(atomic,['STACK / LIFO'],.76,.15,-.77,.202,.6);
 words(atomic,['QUEUE / FIFO'],1.38,.15,.45,.202,.9);
 for(const [x,c] of [[.2,'#aac98b'],[.6,'#e5a264']]){
   const m=new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.35});
   const led=cyl(atomic,.055,.035,m,x,1.05,-.48);led.rotation.x=Math.PI/2;
 }
 // Deep Sleep: purple printed body, black lid, solar panel, eight pixels and strap slots.
 const wearable=group('deepsleep',5.05,3.7,-.12);
 const purple=new THREE.MeshStandardMaterial({color:'#654584',roughness:.85});
 const lidMat=new THREE.MeshStandardMaterial({color:'#22252a',roughness:.82});
 function roundedBody(parent,w,h,d,material,y){
   const r=.12,shape=new THREE.Shape();
   shape.moveTo(-w/2+r,-d/2);shape.lineTo(w/2-r,-d/2);shape.quadraticCurveTo(w/2,-d/2,w/2,-d/2+r);
   shape.lineTo(w/2,d/2-r);shape.quadraticCurveTo(w/2,d/2,w/2-r,d/2);shape.lineTo(-w/2+r,d/2);
   shape.quadraticCurveTo(-w/2,d/2,-w/2,d/2-r);shape.lineTo(-w/2,-d/2+r);shape.quadraticCurveTo(-w/2,-d/2,-w/2+r,-d/2);
   const geo=new THREE.ExtrudeGeometry(shape,{depth:h,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:2,steps:1});
   geo.translate(0,0,-h/2);const o=mesh(parent,geo,material,0,y,0);o.rotation.x=-Math.PI/2;return o;
 }
 roundedBody(wearable,2.5,.58,2.12,purple,.39);
 roundedBody(wearable,2.56,.08,2.17,lidMat,.73);
 // Layer seams suggest a printed shell without adding an expensive texture.
 for(const y of [.19,.28,.37,.46,.55,.64])box(wearable,2.45,.009,.008,new THREE.MeshStandardMaterial({color:'#54396e',roughness:1}),0,y,1.065);
 for(const x of [-.68,.68]){
   box(wearable,.85,.12,.12,purple,x,.17,1.29);
   for(const side of [-1,1])box(wearable,.12,.12,.35,purple,x+side*.365,.17,1.13);
 }
 const panelMat=new THREE.MeshStandardMaterial({color:'#203044',roughness:.45,metalness:.25});
 box(wearable,1.46,.035,1.12,M.metal,-.24,.8,-.33);box(wearable,1.4,.015,1.06,panelMat,-.24,.826,-.33);
 for(let i=0;i<9;i++)box(wearable,.008,.005,1.05,M.blue,-.86+i*.155,.837,-.33);
 for(const z of [-.68,-.33,.02])box(wearable,1.39,.005,.009,M.metal,-.24,.838,z);
 const wearableLeds=[];
 box(wearable,2.05,.035,.25,M.white,0,.8,.69);
 for(let i=0;i<8;i++){
   const x=-.87+i*.249;box(wearable,.19,.045,.19,M.cream,x,.84,.69);
   const m=new THREE.MeshStandardMaterial({color:'#bec9a9',emissive:'#9fc977',emissiveIntensity:.12,roughness:.25});
   wearableLeds.push(cyl(wearable,.064,.018,m,x,.87,.69));
 }
 for(const x of [-1.1,1.1])for(const z of [-.91,.92]){cyl(wearable,.05,.015,M.metal,x,.79,z);box(wearable,.055,.004,.009,M.black,x,.801,z);}
 words(wearable,['DEEP SLEEP'],.85,.16,.67,.8,-.52);
 words(wearable,['TEAM 8 / R8.3'],.81,.12,.68,.8,-.27);
 words(wearable,['CUSTOM PCB / POWER FIRMWARE / VALIDATION'],2.05,.15,0,.78,.28);
 const projectMotion={atomic:{start:-10000,action:'push'},deepsleep:{start:-10000}};
 const stackHomes=stackBlocks.map(o=>o.position.clone()),queueHomes=queueBlocks.map(o=>o.position.clone());
 function playProject(id,action){if(projectMotion[id]){projectMotion[id].start=performance.now();projectMotion[id].action=action||'push';}}
 function animateProjects(time){
   const state=projectMotion.atomic,age=time-state.start;
   stackBlocks.forEach((o,i)=>o.position.copy(stackHomes[i]));queueBlocks.forEach((o,i)=>o.position.copy(queueHomes[i]));
   if(!reduced&&age>=0&&age<1400){
     const pulse=Math.sin(age/1400*Math.PI);
     if(state.action==='enqueue'||state.action==='dequeue')queueBlocks.forEach((o,i)=>{o.position.x+=pulse*(state.action==='dequeue'?-.28:.28);o.position.y+=Math.sin(pulse*Math.PI)*.08;});
     else stackBlocks[3].position.y+=pulse*.66;
   }
   const ageLed=time-projectMotion.deepsleep.start;
   wearableLeds.forEach((led,i)=>{
     if(ageLed>=0&&ageLed<3900){const lit=reduced||i>=Math.floor(ageLed/450);led.material.emissiveIntensity=lit?1.6:.06;led.material.color.set(lit?'#e4be5c':'#56624c');led.material.emissive.set('#d2a64b');}
     else if(ageLed>=3900&&ageLed<5600){led.material.color.set('#aed493');led.material.emissive.set('#a3d080');led.material.emissiveIntensity=1;}
     else{led.material.color.set('#bec9a9');led.material.emissive.set('#9fc977');led.material.emissiveIntensity=.12;}
   });
 }

 // A small notebook, pencil, spare components and desk lamp make it a lived-in bench.
 const notebook=group('about',-.05,3.35,.1);box(notebook,1.7,.09,1.05,M.paper,0,.08,0);words(notebook,['ONE MORE QUESTION.','PN / FIELD NOTES'],1.55,.9,0,.131,0,false,'#e8dfba','#747859');for(let i=0;i<7;i++){const ring=mesh(notebook,new THREE.TorusGeometry(.048,.008,6,14),M.metal,-.73+i*.24,.14,-.51);ring.rotation.y=Math.PI/2}lineCylinder(scene,[.2,.1,4.2],[2.4,.1,3.9],.035,M.orange);lineCylinder(scene,[2.4,.1,3.9],[2.55,.1,3.88],.035,M.black);
 const lamp=new THREE.Group();lamp.position.set(-6.6,0,-3);scene.add(lamp);cyl(lamp,.75,.1,M.black,0,.08,0);lineCylinder(lamp,[0,.14,0],[.4,3.2,-.2],.055,M.metal);lineCylinder(lamp,[.4,3.2,-.2],[2,4.2,.2],.055,M.black);for(const v of [[.4,3.2,-.2],[2,4.2,.2]])cyl(lamp,.16,.13,M.black,...v);const shade=mesh(lamp,new THREE.ConeGeometry(.65,.7,40,1,true),M.black,2,3.9,.2);shade.rotation.z=.35;const bulb=mesh(lamp,new THREE.SphereGeometry(.2,16,12),new THREE.MeshBasicMaterial({color:'#ffe8b1'}),2,3.67,.2);
 // Signature printed directly onto the mat.
 new THREE.TextureLoader().load('./monkey-trademark.png',tex=>{tex.colorSpace=THREE.SRGBColorSpace;const m=new THREE.ShaderMaterial({uniforms:{map:{value:tex}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'uniform sampler2D map;varying vec2 vUv;void main(){vec3 c=texture2D(map,vUv).rgb;float a=1.0-smoothstep(.25,.6,dot(c,vec3(.299,.587,.114)));if(a<.02)discard;gl_FragColor=vec4(.65,.72,.55,a*.65);}',transparent:true,depthWrite:false});const o=mesh(scene,new THREE.PlaneGeometry(.9,.8),m,7.5,.04,2.8);o.rotation.x=-Math.PI/2});
 // Accurate anchors follow the camera. Numbered HTML controls remain keyboard accessible.
 const anchors=[['rover','01','Rover / embedded control',[0,1.5,0]],['phone','02','Phone / mobile + AstroNav',[0,.4,0]],['scope','03','Scope / hardware + validation',[0,2.5,0]],['satellite','04','Satellite / space systems',[0,2.95,0]],['badges','05','Badges / experience',[.1,.4,.3]],['chai','06','Chai / a small break',[0,1.65,0]],['neopixel','07','NeoPixel Defence / wireless LED game',[.1,.65,-.5]],['atomic','08','ATOMIC / concurrent containers',[0,1.8,0]],['deepsleep','09','Deep Sleep / wearable + power',[0,1.1,0]]];
 const annotations=anchors.map(([id,num,title,offset])=>{const b=document.createElement('button');b.className='hotspot';b.setAttribute('aria-label',title);b.innerHTML=`<span class="point">${num}</span><span class="caption">${title}</span>`;b.addEventListener('click',()=>openArtifact(id,b));hotspots.appendChild(b);return {id,b,offset:new THREE.Vector3(...offset)}});
 const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();let start=null,hover=null;function artifactFor(o){while(o){if(o.userData.artifact)return o.userData.artifact;o=o.parent}return null}function pick(e){const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(pickables,false)[0];return hit?artifactFor(hit.object):null}
 renderer.domElement.addEventListener('pointerdown',e=>{if(e.button===0)start={x:e.clientX,y:e.clientY}});renderer.domElement.addEventListener('pointerup',e=>{if(start&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<6){const id=pick(e);if(id)openArtifact(id,document.querySelector('[data-artifact="'+id+'"]'))}start=null});renderer.domElement.addEventListener('pointercancel',()=>start=null);renderer.domElement.addEventListener('pointermove',e=>{if(e.buttons)return;const id=pick(e);if(id!==hover){hover=id;renderer.domElement.style.cursor=id?'pointer':controls.enabled?'grab':'default';document.querySelector('#hover-label').textContent=id?({'rover':'LINUX. ESP32. A SHARED CAN BUS.','scope':'A CIRCUIT BECOMES A MEASUREMENT.','phone':'THE INTERFACE IN YOUR HAND.','satellite':'THE NEXT FRONTIER.','badges':'WHERE I’VE BEEN BUILDING.','chai':'YES, THE CHAI DOES SOMETHING.','about':'ALWAYS ONE MORE QUESTION.','neopixel':'FLIPPER → UART → ESP-NOW → FIFTEEN PIXELS.','atomic':'MANY THREADS. ONE CONSISTENT RESULT.','deepsleep':'A GESTURE BECOMES A GAME.'}[id]):'PICK SOMETHING UP. FIGURATIVELY.';annotations.forEach(a=>a.b.classList.toggle('visible',a.id===id))}});
 let look=false,showLabels=false;document.querySelector('#orbit-toggle').addEventListener('click',e=>{look=!look;controls.enabled=look;renderer.domElement.style.touchAction=look?'none':'pan-y';e.currentTarget.setAttribute('aria-pressed',String(look));e.currentTarget.textContent=look?'ORBIT ENABLED':'LOOK AROUND'});document.querySelector('#hint-toggle').addEventListener('click',e=>{showLabels=!showLabels;e.currentTarget.setAttribute('aria-pressed',String(showLabels));e.currentTarget.textContent=showLabels?'HIDE LABELS':'SHOW LABELS';annotations.forEach(a=>a.b.classList.toggle('visible',showLabels))});
 let width=0,height=0;function reset(){const aspect=width/height;if(aspect<1){camera.position.set(15,23,26);controls.target.set(.2,0,.2)}else{camera.position.set(12,16,19);controls.target.set(-.2,0,.1)}const direction=camera.position.clone().sub(controls.target).normalize();const distance=aspect<1?Math.max(25,8.5/aspect/Math.tan(THREE.MathUtils.degToRad(17))):Math.max(25,8.5/aspect/Math.tan(THREE.MathUtils.degToRad(17)));camera.position.copy(controls.target).addScaledVector(direction,distance);controls.update()}
 function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h||w===width&&h===height)return;width=w;height=h;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();reset()}new ResizeObserver(resize).observe(host);document.querySelector('#reset-view').addEventListener('click',reset);resize();
 window.benchScene={play:playProject,warm(v){lampLight.intensity=v?110:70;sun.color.set(v?'#ffd09b':'#ffe1ac')}};document.body.classList.add('ready');let visible=true;new IntersectionObserver(e=>visible=e[0].isIntersecting).observe(host);const projection=new THREE.Vector3();let lastScope=0;
 renderer.setAnimationLoop(time=>{if(!visible||document.hidden)return;controls.update();animateProjects(time);if(time-lastScope>70){const c=scopeImage.ctx,W=640,H=360;c.fillStyle='#11221c';c.fillRect(0,0,W,H);c.strokeStyle='#829b7433';c.lineWidth=1;for(let x=0;x<W;x+=40){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}for(let y=0;y<H;y+=40){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}c.strokeStyle='#b5db8a';c.lineWidth=3;c.beginPath();for(let x=0;x<W;x++){const y=H*.53+Math.sin(x*.025+(reduced?0:time*.001))*H*.2+Math.sin(x*.065)*10;x?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();c.fillStyle='#b6c7a6';c.font='15px monospace';c.fillText('ILLUSTRATIVE SIGNAL / PN-01',18,29);scopeImage.texture.needsUpdate=true;lastScope=time}neoLeds.forEach((o,i)=>{const hit=reduced?i%4===0:(Math.floor(time/160)%15===i);o.material.emissiveIntensity=hit?2:.25});if(!reduced)steam.forEach((o,i)=>{o.position.x=Math.sin(time*.0008+i)*.035;o.material.opacity=.09+Math.sin(time*.0008+i)*.03});scene.updateMatrixWorld();annotations.forEach(a=>{projection.copy(a.offset);objects[a.id].localToWorld(projection);projection.project(camera);a.b.style.left=((projection.x+1)/2*host.clientWidth+host.offsetLeft)+'px';a.b.style.top=((-projection.y+1)/2*host.clientHeight+host.offsetTop)+'px';a.b.style.display=projection.z<1&&Math.abs(projection.x)<.95&&Math.abs(projection.y)<.95?'flex':'none';if(showLabels)a.b.classList.add('visible')});renderer.render(scene,camera)});
}catch(error){document.querySelector('#hover-label').textContent='3D UNAVAILABLE / USE THE OBJECT INDEX TO EXPLORE';document.querySelectorAll('.scene-tools button').forEach(b=>b.disabled=true);console.error('Workbench renderer:',error)}
