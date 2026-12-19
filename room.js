import * as T from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
let renderer,scene,camera,frame,observer;const host=document.getElementById('real3d');
window.drawRoom=e=>{cancelAnimationFrame(frame);observer?.disconnect();if(scene)scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});renderer?.dispose();host.replaceChildren();try{renderer=new T.WebGLRenderer({antialias:true})}catch(err){host.textContent='WebGL indisponibil. Folosește planul 2D.';return}renderer.setPixelRatio(Math.min(devicePixelRatio,2));host.append(renderer.domElement);scene=new T.Scene();scene.background=new T.Color(0xf5e9e4);const dim=(n,lo,hi,d)=>Number.isFinite(+n)?Math.max(lo,Math.min(hi,+n)):d,W=dim(e.roomConfig?.width,5,100,20),L=dim(e.roomConfig?.length,5,100,20),span=Math.max(W,L),posX=p=>(p-50)*W/100,posZ=p=>(p-50)*L/100;camera=new T.OrthographicCamera(-12,12,12,-12,.1,1000);camera.position.set(0,span*1.1,span*.9);camera.lookAt(0,0,0);scene.add(new T.HemisphereLight(0xffffff,0x80665a,2));let light=new T.DirectionalLight(0xffffff,2);light.position.set(5,12,4);scene.add(light);let floor=new T.Mesh(new T.PlaneGeometry(W,L),new T.MeshStandardMaterial({color:0xe9d8c8}));floor.rotation.x=-Math.PI/2;scene.add(floor);let grid=new T.GridHelper(span,Math.round(span),0xc9b3a5,0xdac7bc);grid.scale.set(W/span,1,L/span);scene.add(grid);let roots=[],labels=[],heads=[];const mesh=(g,geo,color,x,y,z)=>{let m=new T.Mesh(geo,new T.MeshStandardMaterial({color}));m.position.set(x,y,z);g.add(m);return m};const group=(kind,id,x,z)=>{let g=new T.Group();g.position.set(x,0,z);g.userData={kind,id};scene.add(g);roots.push(g);return g};const label=(g,name,h)=>{let n=document.createElement('span');n.textContent=name;Object.assign(n.style,{position:'absolute',pointerEvents:'none',fontSize:'10px',background:'#fffD',padding:'2px',borderRadius:'4px',whiteSpace:'nowrap',transform:'translate(-50%,-100%)'});host.append(n);labels.push([g,n,h])};for(let t of e.tables){let x=posX(t.x),z=posZ(t.y),tw=dim(t.width,.5,12,t.type==='rect'?2.1:1.9),td=dim(t.depth,.5,12,t.type==='round'?tw:1.5),g=group('table',t.id,x,z);let top=mesh(g,t.type==='round'?new T.CylinderGeometry(tw/2,tw/2,.16,32):new T.BoxGeometry(tw,.16,td),0xb9788b,0,.8,0);if(t.type==='round')top.scale.z=td/tw;mesh(g,new T.CylinderGeometry(.15,.25,.8),0xb69a67,0,.4,0);label(g,t.name,1);let guests=e.guests.filter(a=>a.tableId===t.id);for(let i=0;i<t.capacity;i++){let a=i*2*Math.PI/t.capacity,xx=x+Math.cos(a)*(tw/2+.48),zz=z+Math.sin(a)*(td/2+.48);mesh(scene,new T.BoxGeometry(.32,.12,.32),0xb69a67,xx,.4,zz);let q=guests[i];if(!q)continue;let person=group('guest',q.id,xx,zz);person.rotation.y=-a-Math.PI/2;let role=q.role||'',bride=role==='Mireasă',female=bride||['Femeie','Nașă'].includes(role),groom=role==='Mire',god=role==='Naș',color=bride?0xfffaf3:role==='Nașă'?0x862c50:female?0xc7799a:groom?0x171820:god?0x243b62:0x555d70,skin=0xe6b38d;
let body=new T.Group();person.add(body);body.position.y=.48;
mesh(body,new T.CylinderGeometry(.20,female?.32:.23,.52,20),color,0,.32,0);
mesh(body,new T.BoxGeometry(.36,.16,.42),color,0,.02,.16);
for(let side of [-1,1]){mesh(body,new T.BoxGeometry(.13,.33,.15),female?skin:color,side*.11,-.16,.31);mesh(body,new T.BoxGeometry(.16,.10,.24),0x302a2b,side*.11,-.31,.37);let arm=new T.Group();arm.position.set(side*.24,.49,0);body.add(arm);mesh(arm,new T.CapsuleGeometry(.075,.22,4,8),female?skin:color,0,-.13,.04).rotation.x=-.45;mesh(arm,new T.SphereGeometry(.075,10,8),skin,0,-.25,.13);heads.push({obj:arm,axis:'x',amp:.14,phase:side});}
let head=new T.Group();head.position.y=.79;body.add(head);
mesh(head,new T.SphereGeometry(.19,20,16),skin,0,0,0);
const hairColor=bride?0x4a291c:female?0x654130:0x30241f;
const hair=(rx,ry,rz,x,y,z)=>{let h=mesh(head,new T.SphereGeometry(1,20,14),hairColor,x,y,z);h.scale.set(rx,ry,rz);return h};
if(female){
  hair(.219,.145,.213,0,.115,-.02);
  hair(.213,.193,.151,0,-.008,-.105);
  if(bride){
    // Par lung, desfacut, ondulat pe spate si peste umeri; fara coc.
    hair(.205,.285,.113,0,-.168,-.158);
    for(let side of [-1,1]){
      for(let j=0;j<4;j++){
        const points=[];
        for(let k=0;k<=9;k++){
          let t=k/9;
          let x=side*(.142+.066*Math.sin(t*Math.PI/2)+j*.014+.025*Math.sin(t*Math.PI*4+j*.65));
          let y=.122-(.65+j*.018)*t;
          let z=-.103+j*.054+.032*Math.sin(t*Math.PI*3+j*.6)+.06*t;
          points.push(new T.Vector3(x,y,z));
        }
        let lock=new T.CatmullRomCurve3(points);
        mesh(head,new T.TubeGeometry(lock,26,.046-j*.003,8,false),j%2?0x603824:hairColor,0,0,0);
        let tip=points[points.length-1];
        mesh(head,new T.SphereGeometry(.036-j*.002,10,8),hairColor,tip.x,tip.y,tip.z);
      }
    }
    hair(.134,.070,.081,-.088,.125,.133).rotation.z=-.22;
    hair(.108,.060,.074,.108,.13,.125).rotation.z=.22;
  }else{
    for(let side of [-1,1])hair(.076,.153,.127,side*.174,-.008,-.047);
    hair(.126,.119,.110,0,.075,-.222);
    hair(.127,.070,.080,-.088,.125,.133).rotation.z=-.22;
  }
}else{
  hair(.201,.112,.200,0,.111,-.018);
  hair(.195,.126,.133,0,.018,-.097);
}
for(let side of [-1,1])mesh(head,new T.SphereGeometry(.022,8,8),0x342b29,side*.07,.015,.17);
if(bride){
  // Diadema pe coafura si voal semitransparent, prins la spate.
  const crown=mesh(head,new T.TorusGeometry(.153,.012,8,32),0xe6c87a,0,.224,0);
  crown.rotation.x=Math.PI/2;
  for(let i=-2;i<=2;i++)mesh(head,new T.SphereGeometry(.022,10,8),0xfff0cc,i*.062,.246+.025*(2-Math.abs(i)),.115);
  let vg=new T.PlaneGeometry(1,1,16,16),vp=vg.attributes.position;
  for(let i=0;i<vp.count;i++){
    let u=vp.getX(i),v=.5-vp.getY(i);
    vp.setXYZ(i,u*(.19+.35*v),.16-.66*v,-.337-.075*v+.022*Math.sin(u*19)*v);
  }
  vp.needsUpdate=true;vg.computeVertexNormals();
  head.add(new T.Mesh(vg,new T.MeshStandardMaterial({color:0xfff9ef,transparent:true,opacity:.27,side:T.DoubleSide,depthWrite:false})));
  mesh(body,new T.SphereGeometry(.14,12,10),0xe7a1b9,0,.12,.37);
}if(!female){mesh(body,new T.BoxGeometry(.14,.28,.035),0xffffff,0,.39,.19);mesh(body,new T.BoxGeometry(.17,.065,.045),groom?0x171820:god?0x9b7351:0x555d70,0,.52,.22);}heads.push({obj:head,axis:'z',amp:.12,phase:i});label(person,q.name,bride?1.77:1.62)}}for(let d of e.decor){let g=group('decor',d.id,posX(d.x),posZ(d.y));mesh(g,new T.BoxGeometry(dim(d.width,.4,25,2),.5,dim(d.depth,.4,25,1.1)),0xb69a67,0,.25,0);label(g,d.label||d.name,.8)}let ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0),point=new T.Vector3(),picked=null,start;function cast(ev){let r=renderer.domElement.getBoundingClientRect();ray.setFromCamera(new T.Vector2((ev.clientX-r.left)/r.width*2-1,-(ev.clientY-r.top)/r.height*2+1),camera);return ray.ray.intersectPlane(plane,point)}renderer.domElement.style.touchAction='none';renderer.domElement.onpointerdown=ev=>{cast(ev);let hit=ray.intersectObjects(roots,true)[0]?.object;while(hit&&!hit.userData.kind)hit=hit.parent;if(hit){picked=hit;start=point.clone();renderer.domElement.setPointerCapture(ev.pointerId)}};renderer.domElement.onpointermove=ev=>{if(picked&&cast(ev)){picked.position.x=point.x;picked.position.z=point.z}};renderer.domElement.onpointercancel=()=>{picked=null;window.drawRoom(e)};renderer.domElement.onpointerup=ev=>{if(!picked)return;cast(ev);let {kind,id}=picked.userData;let moved=start.distanceTo(point)>.2;picked=null;let target=e.tables.map(t=>[t,Math.hypot(posX(t.x)-point.x,posZ(t.y)-point.z)]).sort((a,b)=>a[1]-b[1])[0];window.roomAction(kind,id,target?.[1]<Math.max(1.5,dim(target?.[0]?.width,.5,12,2)/2+1)?target[0].id:null,moved?Math.max(4,Math.min(96,point.x/W*100+50)):undefined,moved?Math.max(4,Math.min(96,point.z/L*100+50)):undefined)};function resize(){let w=host.clientWidth||320,h=host.clientHeight||520;renderer.setSize(w,h);let a=w/h;let fit=span*.66;camera.left=-fit*Math.max(1,a);camera.right=fit*Math.max(1,a);camera.top=fit*Math.max(1,1/a);camera.bottom=-fit*Math.max(1,1/a);camera.zoom=1;camera.updateProjectionMatrix()}observer=new ResizeObserver(resize);observer.observe(host);resize();function tick(ms){if(!host.hidden&&host.offsetWidth){heads.forEach((h,i)=>h.obj.rotation[h.axis]=Math.sin(ms/850+i+h.phase)*h.amp);renderer.render(scene,camera);for(let [g,n,h] of labels){let v=g.position.clone();v.y+=h;v.project(camera);n.style.left=(v.x+1)*host.clientWidth/2+'px';n.style.top=(1-v.y)*host.clientHeight/2+'px'}}frame=requestAnimationFrame(tick)}frame=requestAnimationFrame(tick)};
