import * as T from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

let renderer, scene, camera, frame, observer;
const host = document.getElementById('real3d');

window.drawRoom = e => {
  cancelAnimationFrame(frame);
  observer?.disconnect();

  if (scene) scene.traverse(o => {
    o.geometry?.dispose();
    o.material?.dispose();
  });

  renderer?.dispose();
  host.replaceChildren();

  try {
    renderer = new T.WebGLRenderer({antialias:true});
  } catch(err) {
    host.textContent = 'WebGL indisponibil. Folosește planul 2D.';
    return;
  }

  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  host.append(renderer.domElement);

  scene = new T.Scene();
  scene.background = new T.Color(0xf5e9e4);

  camera = new T.OrthographicCamera(-12,12,12,-12,.1,100);
  camera.position.set(0,22,18);
  camera.lookAt(0,0,0);

  scene.add(new T.HemisphereLight(0xffffff,0x80665a,2));

  let light = new T.DirectionalLight(0xffffff,2);
  light.position.set(5,12,4);
  scene.add(light);

  let floor = new T.Mesh(
    new T.PlaneGeometry(20,20),
    new T.MeshStandardMaterial({color:0xe9d8c8})
  );

  floor.rotation.x = -Math.PI/2;
  scene.add(floor);
  scene.add(new T.GridHelper(20,20,0xc9b3a5,0xdac7bc));

  let roots=[], labels=[], heads=[];

  const mesh = (g,geo,color,x,y,z) => {
    let m = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({color})
    );
    m.position.set(x,y,z);
    g.add(m);
    return m;
  };

  const group = (kind,id,x,z) => {
    let g = new T.Group();
    g.position.set(x,0,z);
    g.userData={kind,id};
    scene.add(g);
    roots.push(g);
    return g;
  };

  const label = (g,name,h) => {
    let n=document.createElement('span');
    n.textContent=name;

    Object.assign(n.style,{
      position:'absolute',
      pointerEvents:'none',
      fontSize:'10px',
      background:'#fffD',
      padding:'2px',
      borderRadius:'4px',
      whiteSpace:'nowrap',
      transform:'translate(-50%,-100%)'
    });

    host.append(n);
    labels.push([g,n,h]);
  };

  for(let t of e.tables){

    let x=(t.x-50)/5;
    let z=(t.y-50)/5;
    let g=group('table',t.id,x,z);

    mesh(
      g,
      t.type==='round'
        ? new T.CylinderGeometry(.95,.95,.16,32)
        : new T.BoxGeometry(t.type==='rect'?2.1:1.6,.16,1.5),
      0xb9788b,0,.8,0
    );

    mesh(g,new T.CylinderGeometry(.15,.25,.8),0xb69a67,0,.4,0);

    label(g,t.name,1);

    let guests=e.guests.filter(a=>a.tableId===t.id);

    for(let i=0;i<t.capacity;i++){

      let a=i*2*Math.PI/t.capacity;
      let xx=x+Math.cos(a)*1.5;
      let zz=z+Math.sin(a)*1.5;

      mesh(scene,new T.BoxGeometry(.32,.12,.32),0xb69a67,xx,.4,zz);

      let q=guests[i];
      if(!q)continue;

      let person=group('guest',q.id,xx,zz);
      person.rotation.y=-a-Math.PI/2;

      let role=q.role||'';
      let bride=role==='Mireasă';
      let female=bride||['Femeie','Nașă'].includes(role);
      let groom=role==='Mire';
      let god=role==='Naș';

      let color=bride?0xfffaf3:
        role==='Nașă'?0x862c50:
        female?0xc7799a:
        groom?0x171820:
        god?0x243b62:0x555d70;

      let skin=0xe6b38d;

      let body=new T.Group();
      person.add(body);
      body.position.y=.48;

      mesh(
        body,
        new T.CylinderGeometry(.20,female?.32:.23,.52,20),
        color,0,.32,0
      );

      mesh(body,new T.BoxGeometry(.36,.16,.42),color,0,.02,.16);

      for(let side of [-1,1]){

        mesh(
          body,
          new T.BoxGeometry(.13,.33,.15),
          female?skin:color,
          side*.11,-.16,.31
        );

        mesh(
          body,
          new T.BoxGeometry(.16,.10,.24),
          0x302a2b,
          side*.11,-.31,.37
        );

        let arm=new T.Group();
        arm.position.set(side*.24,.49,0);
        body.add(arm);

        mesh(
          arm,
          new T.CapsuleGeometry(.075,.22,4,8),
          female?skin:color,
          0,-.13,.04
        ).rotation.x=-.45;

        mesh(
          arm,
          new T.SphereGeometry(.075,10,8),
          skin,0,-.25,.13
        );

        heads.push({
          obj:arm,
          axis:'x',
          amp:.14,
          phase:side
        });
      }

      let head=new T.Group();
      head.position.y=.79;
      body.add(head);

      mesh(head,new T.SphereGeometry(.19,20,16),skin,0,0,0);

      mesh(
        head,
        new T.SphereGeometry(.195,20,12,0,Math.PI*2,0,Math.PI*.52),
        female?0x553326:0x30241f,
        0,.025,0
      );

      if(female){
        mesh(
          head,
          new T.SphereGeometry(.13,12,10),
          0x553326,0,.01,-.15
        );
      }

      for(let side of [-1,1]){
        mesh(
          head,
          new T.SphereGeometry(.022,8,8),
          0x342b29,side*.07,.015,.17
        );
      }

      if(bride){

        mesh(
          head,
          new T.ConeGeometry(.12,.10,12),
          0xe6c87a,0,.23,0
        );

        mesh(
          body,
          new T.BoxGeometry(.40,.64,.035),
          0xfff9ef,0,.49,-.19
        );

        mesh(
          body,
          new T.SphereGeometry(.14,12,10),
          0xe7a1b9,0,.12,.37
        );
      }

      if(!female){

        mesh(
          body,
          new T.BoxGeometry(.14,.28,.035),
          0xffffff,0,.39,.19
        );

        mesh(
          body,
          new T.BoxGeometry(.17,.065,.045),
          groom?0x171820:god?0x9b7351:0x555d70,
          0,.52,.22
        );
      }

      heads.push({
        obj:head,
        axis:'z',
        amp:.12,
        phase:i
      });

      label(person,q.name,1.55);
    }
  }

  for(let d of e.decor){

    let g=group(
      'decor',d.id,
      (d.x-50)/5,
      (d.y-50)/5
    );

    mesh(
      g,
      new T.BoxGeometry(2,.5,1.1),
      0xb69a67,0,.25,0
    );

    label(g,d.label||d.name,.8);
  }

  let ray=new T.Raycaster();
  let plane=new T.Plane(new T.Vector3(0,1,0),0);
  let point=new T.Vector3();
  let picked=null,start;

  function cast(ev){

    let r=renderer.domElement.getBoundingClientRect();

    ray.setFromCamera(
      new T.Vector2(
        (ev.clientX-r.left)/r.width*2-1,
        -(ev.clientY-r.top)/r.height*2+1
      ),
      camera
    );

    return ray.ray.intersectPlane(plane,point);
  }

  renderer.domElement.style.touchAction='none';

  renderer.domElement.onpointerdown=ev=>{

    cast(ev);

    let hit=ray.intersectObjects(roots,true)[0]?.object;

    while(hit&&!hit.userData.kind)hit=hit.parent;

    if(hit){
      picked=hit;
      start=point.clone();
      renderer.domElement.setPointerCapture(ev.pointerId);
    }
  };

  renderer.domElement.onpointermove=ev=>{

    if(picked&&cast(ev)){
      picked.position.x=point.x;
      picked.position.z=point.z;
    }
  };

  renderer.domElement.onpointercancel=()=>{
    picked=null;
    window.drawRoom(e);
  };

  renderer.domElement.onpointerup=ev=>{

    if(!picked)return;

    cast(ev);

    let {kind,id}=picked.userData;
    let moved=start.distanceTo(point)>.2;

    picked=null;

    let target=e.tables.map(t=>[
      t,
      Math.hypot(
        (t.x-50)/5-point.x,
        (t.y-50)/5-point.z
      )
    ]).sort((a,b)=>a[1]-b[1])[0];

    window.roomAction(
      kind,id,
      target?.[1]<2.5?target[0].id:null,
      moved?Math.max(4,Math.min(96,point.x*5+50)):undefined,
      moved?Math.max(4,Math.min(96,point.z*5+50)):undefined
    );
  };

  function resize(){

    let w=host.clientWidth||320;
    let h=host.clientHeight||520;

    renderer.setSize(w,h);

    let a=w/h;

    camera.left=-11;
    camera.right=11;
    camera.top=11/a;
    camera.bottom=-11/a;
    camera.zoom=1.15;
    camera.updateProjectionMatrix();
  }

  observer=new ResizeObserver(resize);
  observer.observe(host);
  resize();

  function tick(ms){

    if(!host.hidden&&host.offsetWidth){

      heads.forEach((h,i)=>{
        h.obj.rotation[h.axis]=
          Math.sin(ms/850+i+h.phase)*h.amp;
      });

      renderer.render(scene,camera);

      for(let [g,n,h] of labels){

        let v=g.position.clone();
        v.y+=h;
        v.project(camera);

        n.style.left=(v.x+1)*host.clientWidth/2+'px';
        n.style.top=(1-v.y)*host.clientHeight/2+'px';
      }
    }

    frame=requestAnimationFrame(tick);
  }

  frame=requestAnimationFrame(tick);
};
