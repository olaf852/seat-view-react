import * as THREE from 'three';

export const ROWS = 20;
export const LET = ['A', 'B', 'C', 'D', 'E', 'F'];
export const PITCH = 0.8;
export const COLX = { A: -1.5, B: -1.05, C: -0.6, D: 0.6, E: 1.05, F: 1.5 };
export const zOf = (r) => (r - 1) * PITCH + (r >= 12 ? 0.4 : 0);

// 3D cabin engine (plain three.js). React talks to it through the returned API.
export function createCabin(stage) {
  var raf, ro;
var renderer,scene,cam,seats={},cur=null,shades=[],pads=[],curRow=5,lastScr=0,hour=10,dayF=1,applySky=function(){};
function toggle(sd){sd.userData.t=sd.userData.t>0.5?0:1;}
var yaw=0,pitch=-0.04,target=new THREE.Vector3(0,1.22,0),first=true;
try{
 renderer=new THREE.WebGLRenderer({antialias:true});
}catch(e){
 stage.innerHTML='<div class="err">متصفحك لا يدعم WebGL، لذلك لا يمكن عرض المقصورة ثلاثية الأبعاد.</div>';
}
if(renderer){
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
 stage.insertBefore(renderer.domElement,stage.firstChild);
 scene=new THREE.Scene();scene.background=new THREE.Color(0x9cc9ee);
 cam=new THREE.PerspectiveCamera(72,1,0.05,100);cam.rotation.order='YXZ';
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;
 scene.fog=new THREE.Fog(0xcfd3d6,7,24);
 var hemi=new THREE.HemisphereLight(0xfff6ea,0x6b7480,0.6);scene.add(hemi);
 var lampA=new THREE.PointLight(0xfff0dc,0.7,8,1.6),lampB=new THREE.PointLight(0xfff0dc,0.5,8,1.6);scene.add(lampA,lampB);
 var sunL=new THREE.DirectionalLight(0xfff1d6,0),sunR=new THREE.DirectionalLight(0xfff1d6,0);sunL.position.set(-4,3,1);sunR.position.set(4,3,1);scene.add(sunL,sunR);
 var sun=new THREE.DirectionalLight(0xffffff,0.15);sun.position.set(2,5,3);scene.add(sun);

 var M=function(c){return new THREE.MeshLambertMaterial({color:c});};
 var mWall=M(0xd8d4cc),mBin=M(0xe9e6e0),mFloor=M(0x39414b),mCarpet=M(0x2d3540),mCeil=M(0xeeebe6),
     mSeat=M(0x3a4f63),mHead=M(0xd2dae0),mLeg=M(0x1b232b),mWing=M(0x8d9aa6),
     scrCv=document.createElement('canvas'),scrTex=new THREE.CanvasTexture(scrCv),mScreen=new THREE.MeshBasicMaterial({map:scrTex}),mLight=new THREE.MeshBasicMaterial({color:0xffffff}),
     mFrame=M(0xd9d4ca),mShade=M(0xf4f1ea),mCurtain=M(0x2e4a6b),mExit=new THREE.MeshBasicMaterial({color:0x3ddc84}),mGlow=new THREE.MeshBasicMaterial({color:0xffd9a0}),mArm=M(0x24323f),mPocket=M(0x16202a);
 var box=function(w,hh,d,m,x,y,z){var o=new THREE.Mesh(new THREE.BoxGeometry(w,hh,d),m);o.position.set(x,y,z);scene.add(o);return o;};

 var seed=7;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647;}
 function rr(p,w,h,r){p.moveTo(-w+r,-h);p.lineTo(w-r,-h);p.quadraticCurveTo(w,-h,w,-h+r);p.lineTo(w,h-r);p.quadraticCurveTo(w,h,w-r,h);p.lineTo(-w+r,h);p.quadraticCurveTo(-w,h,-w,h-r);p.lineTo(-w,-h+r);p.quadraticCurveTo(-w,-h,-w+r,-h);}
 function RB(w,h,d,r){var a=Math.max(w/2-r,0.01),b=Math.max(h/2-r,0.01),dp=Math.max(d-2*r,0.01),s=new THREE.Shape();rr(s,a,b,Math.min(r*0.6,a,b));
  var g=new THREE.ExtrudeGeometry(s,{depth:dp,bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:4,curveSegments:4});g.translate(0,0,-dp/2);return g;}
 function winFrame(){var s=new THREE.Shape(),h=new THREE.Path();rr(s,0.26,0.31,0.1);rr(h,0.155,0.205,0.09);s.holes.push(h);
  var g=new THREE.ExtrudeGeometry(s,{depth:0.05,bevelEnabled:false});g.translate(0,0,-0.025);g.rotateY(Math.PI/2);return g;}
 var gFr=winFrame(),gShd=new THREE.BoxGeometry(0.03,0.46,0.32),gPad=new THREE.PlaneGeometry(0.3,0.4),mPad=new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide});
 function drawScr(t){var c=scrCv,x=c.getContext('2d');if(c.width!==256){c.width=256;c.height=160;}
  var g=x.createLinearGradient(0,0,0,160);g.addColorStop(0,'#1d4e7a');g.addColorStop(1,'#0e2a45');x.fillStyle=g;x.fillRect(0,0,256,160);
  x.fillStyle='rgba(255,255,255,.12)';for(var i=0;i<14;i++)for(var j=0;j<9;j++)x.fillRect(12+i*17,14+j*15,3,3);
  x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=2;x.setLineDash([6,5]);x.beginPath();x.moveTo(30,110);x.quadraticCurveTo(128,10,226,70);x.stroke();x.setLineDash([]);
  var u=(t*0.02)%1,px=(1-u)*(1-u)*30+2*(1-u)*u*128+u*u*226,py=(1-u)*(1-u)*110+2*(1-u)*u*10+u*u*70;
  x.fillStyle='#f2a541';x.beginPath();x.arc(px,py,7,0,6.3);x.fill();
  x.fillStyle='#fff';x.font='700 14px Cairo,sans-serif';x.fillText('Flight 241  –  2h 40m',12,148);scrTex.needsUpdate=true;}
 drawScr(0);
 var F=zOf(1)-1.2,L=zOf(ROWS)+1.1,len=L-F,mid=(F+L)/2;
 box(3.7,0.05,len,mFloor,0,-0.025,mid);box(0.5,0.052,len,mCarpet,0,-0.024,mid);
 var shell=new THREE.Mesh(new THREE.CylinderGeometry(2.35,2.35,len,48,1,true,2.2386,1.806),new THREE.MeshLambertMaterial({color:0xe9e6e0,side:THREE.DoubleSide}));shell.rotation.x=Math.PI/2;shell.position.set(0,-0.05,mid);scene.add(shell);
 box(0.15,0.02,len,mLight,0,2.27,mid);
 box(3.7,2.4,0.1,mWall,0,1.18,F);box(3.7,2.4,0.1,mWall,0,1.18,L);
 box(1.3,1.9,0.06,mCurtain,0,1.0,F+0.08);
 box(0.45,0.12,0.03,mExit,0,2.02,zOf(12)-0.55);
 [-1,1].forEach(function(s){box(0.02,0.012,len,mGlow,s*0.27,0.01,mid);});
 [-1,1].forEach(function(s){
  box(0.1,0.95,len,mWall,s*1.85,0.475,mid);
  
  for(var q=1;q<=ROWS;q++){var qa=q===1?F:(zOf(q-1)+zOf(q))/2,qb=q===ROWS?L:(zOf(q)+zOf(q+1))/2;
   var al=0.52,bn=new THREE.Mesh(RB(0.92,0.34,qb-qa-0.04,0.06),mBin);bn.position.set(s*2.1*Math.sin(al),-0.05+2.1*Math.cos(al),(qa+qb)/2);bn.rotation.z=-s*al;scene.add(bn);
   }
  var edges=[F];for(var i=1;i<=ROWS;i++)edges.push(zOf(i));edges.push(L);
  /* pillars between windows (window width 0.34) */
  var pts=[F];for(var j=1;j<=ROWS;j++){pts.push(zOf(j)-0.17);pts.push(zOf(j)+0.17);}pts.push(L);
  for(var k=0;k<pts.length;k+=2){var a=pts[k],b=pts[k+1];box(0.1,0.45,b-a,mWall,s*1.85,1.175,(a+b)/2);}
  /* window frames and half-drawn shades */
  for(var j2=1;j2<=ROWS;j2++){var zc=zOf(j2),fx=s*1.78;
   var fm=new THREE.Mesh(gFr,mFrame);fm.position.set(fx,1.175,zc);scene.add(fm);
   var pd=new THREE.Mesh(gPad,mPad);pd.rotation.y=Math.PI/2;pd.position.set(s*1.79,1.175,zc);scene.add(pd);pads.push(pd);
   
   var sd=new THREE.Mesh(gShd,mShade),t0=rnd()<0.4?0.5:0;sd.position.set(s*1.77,1.4,zc);sd.userData={side:s,row:j2,top:1.4,f:t0,t:t0};scene.add(sd);shades.push(sd);pd.userData.shade=sd;}
  /* wing outside */
  var z9=zOf(9),z15=zOf(15);
  box(5,0.12,z15-z9+2,mWing,s*4.75,0.15,(z9+z15)/2);
  var en=new THREE.Mesh(new THREE.CylinderGeometry(0.6,0.5,2.4,20),M(0xb7c1ca));en.rotation.x=Math.PI/2;en.position.set(s*4.2,-0.55,z9+0.2);scene.add(en);
 });
 var cloud=new THREE.Mesh(new THREE.PlaneGeometry(300,300),new THREE.MeshBasicMaterial({color:0xeef4fa,fog:false}));
 cloud.rotation.x=-Math.PI/2;cloud.position.y=-12;scene.add(cloud);
 var sp=[];for(var si=0;si<500;si++){var th=rnd()*6.283,ph=Math.acos(2*rnd()-1);sp.push(80*Math.sin(ph)*Math.cos(th),80*Math.cos(ph),80*Math.sin(ph)*Math.sin(th));}
 var sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));
 var stars=new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false}));scene.add(stars);
 var KF=[[0,0x050a18,0],[5,0x0b1530,0],[6.2,0xe9855a,0.35],[7.6,0x8fc4ee,1],[17,0x8fc4ee,1],[18.4,0xf08a54,0.5],[19.6,0x1a2145,0.1],[21,0x070c1c,0],[24,0x050a18,0]];
 var cA=new THREE.Color(),cB=new THREE.Color(),fogD=new THREE.Color(0xcfd3d6),fogN=new THREE.Color(0x1c212a),cloudD=new THREE.Color(0xeef4fa),cloudN=new THREE.Color(0x1b2338);
 applySky=function(){var i=0;while(i<KF.length-2&&hour>KF[i+1][0])i++;var a=KF[i],b=KF[i+1],u=Math.max(0,Math.min(1,(hour-a[0])/(b[0]-a[0])));
  cA.set(a[1]).lerp(cB.set(b[1]),u);dayF=a[2]+(b[2]-a[2])*u;
  scene.background.copy(cA);scene.fog.color.copy(fogN).lerp(fogD,dayF);cloud.material.color.copy(cloudN).lerp(cloudD,dayF);
  hemi.intensity=0.22+0.38*dayF;lampA.intensity=1.0-0.35*dayF;lampB.intensity=0.8-0.3*dayF;
  mLight.color.setScalar(0.45+0.55*dayF);stars.material.opacity=1-dayF;};
 applySky();

 var gC=RB(0.44,0.12,0.46,0.04),gB=RB(0.44,0.6,0.1,0.04),
     gH=RB(0.3,0.16,0.12,0.04),gS=new THREE.PlaneGeometry(0.3,0.19),gL=new THREE.BoxGeometry(0.06,0.4,0.06),gBz=RB(0.34,0.23,0.03,0.012);
 function mk(g,m,x,y,z,grp){var o=new THREE.Mesh(g,m);o.position.set(x,y,z);grp.add(o);}
 var cm=[0x8c3b3b,0x3b5f8c,0x4d7a4d,0x6b5b95,0x2f2f36,0xb8863c,0x5c6b73].map(M),sm=[0xf1c9a5,0xd9a06d,0xa8744f,0x6f4a32].map(M);
 var gTo=RB(0.36,0.5,0.22,0.07),gTh=RB(0.34,0.14,0.4,0.05),gSh=RB(0.3,0.4,0.14,0.05),gHd=new THREE.SphereGeometry(0.105,14,10),gAr=RB(0.06,0.06,0.4,0.02),gPk=RB(0.3,0.12,0.03,0.01);
 for(var r2=1;r2<=ROWS;r2++){LET.forEach(function(l){
  var g=new THREE.Group();
  mk(gC,mSeat,0,0.45,0,g);mk(gB,mSeat,0,0.75,0.2,g);mk(gH,mHead,0,1.12,0.2,g);
  mk(gBz,mArm,0,0.88,0.27,g);mk(gS,mScreen,0,0.88,0.288,g);mk(gL,mLeg,0,0.2,0,g);
  mk(gAr,mArm,-0.235,0.64,0,g);mk(gAr,mArm,0.235,0.64,0,g);mk(gPk,mPocket,0,0.62,0.275,g);
  if(rnd()<0.6){var cc=cm[(rnd()*cm.length)|0];
   mk(gTo,cc,0,0.8,0.05,g);mk(gTh,cc,0,0.58,-0.1,g);mk(gSh,mArm,0,0.3,-0.3,g);mk(gHd,sm[(rnd()*sm.length)|0],0,1.14,0.04,g);}
  g.position.set(COLX[l],0,zOf(r2));scene.add(g);seats[r2+l]=g;
 });}

 function size(){var w=stage.clientWidth,hh=stage.clientHeight;if(!w||!hh)return;renderer.setSize(w,hh,false);cam.aspect=w/hh;cam.updateProjectionMatrix();}
 ro=new ResizeObserver(size);ro.observe(stage);size();

 var drag=null,down=null,cv=renderer.domElement,RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
 cv.addEventListener('pointerdown',function(e){down={x:e.clientX,y:e.clientY};drag={x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing';});
 cv.addEventListener('pointermove',function(e){if(!drag)return;
  yaw=Math.max(-2.3,Math.min(2.3,yaw+(e.clientX-drag.x)*0.005));
  pitch=Math.max(-0.9,Math.min(0.7,pitch+(e.clientY-drag.y)*0.004));
  drag={x:e.clientX,y:e.clientY};});
 function end(){drag=null;cv.style.cursor='grab';}
 cv.addEventListener('pointerup',function(e){var moved=down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>5;end();if(moved)return;
  var bb=cv.getBoundingClientRect(),m=new THREE.Vector2(((e.clientX-bb.left)/bb.width)*2-1,-((e.clientY-bb.top)/bb.height)*2+1),rc=new THREE.Raycaster();rc.setFromCamera(m,cam);
  var hit=rc.intersectObjects(pads);if(hit.length)toggle(hit[0].object.userData.shade);});cv.addEventListener('pointercancel',end);

 (function loop(){
  cam.position.lerp(target,first?1:0.08);first=false;
  var tt=performance.now()/1000;
  lampA.position.set(0,2.0,cam.position.z-1.2);lampB.position.set(0,2.0,cam.position.z+1.4);
  var oL=0,nL=0,oR=0,nR=0;
  shades.forEach(function(d){var u=d.userData,f;u.f+=(u.t-u.f)*0.12;f=Math.max(u.f,0.001);d.scale.y=f;d.position.y=u.top-0.23*f;
   if(Math.abs(u.row-curRow)<=3){if(u.side<0){oL+=1-u.f;nL++;}else{oR+=1-u.f;nR++;}}});
  sunL.intensity=nL?0.9*dayF*oL/nL:0;sunR.intensity=nR?0.9*dayF*oR/nR:0;
  if(tt-lastScr>0.1){lastScr=tt;drawScr(tt);}
  cam.rotation.set(pitch+(RM?0:Math.sin(tt*1.3)*0.004),yaw,RM?0:Math.sin(tt*0.6)*0.006);
  renderer.render(scene,cam);raf=requestAnimationFrame(loop);
 })();
}

  function select(r, l) {
    if (cur && seats[cur]) seats[cur].visible = true;
    cur = r + l;
    if (seats[cur]) seats[cur].visible = false;
    curRow = r;
    target.set(COLX[l], 1.22, zOf(r) + 0.05);
    yaw = 0; pitch = -0.04;
  }
  function windowOf(r, l) {
    var side = l === 'A' ? -1 : 1, found = null;
    shades.forEach(function (x) { if (x.userData.row === r && x.userData.side === side) found = x; });
    return (l === 'A' || l === 'F') ? found : null;
  }
  return {
    select: select,
    setHour: function (h) { hour = h; applySky(); },
    hasWindow: function (r, l) { return !!windowOf(r, l); },
    toggleWindow: function (r, l) { var w = windowOf(r, l); if (w) toggle(w); },
    dispose: function () {
      cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
      if (renderer) { renderer.domElement.remove(); renderer.dispose(); }
    }
  };
}
