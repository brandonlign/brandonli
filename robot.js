// Spiky Dinos / 20196A. Components use a common local pitch, with Z pointing up.
function spikyDinos(){
 const points=[],faces=[];
 const palette=['b4bec5','788790','d1dbe0','393e45','191e22','0c1116','cc2027','e82632','8e0e14','ee5922','f8f5e9','4392b1','9b99a3','455563'];
 const [AL,STEEL,EDGE,GUN,BLACK,RUBBER,RED,SCARLET,OXIDE,ORANGE,WHITE,BLUE,GRAY,SLATE]=palette.map((_,i)=>i);
 const PI=Math.PI, tau=PI*2,X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
 const add=(a,b,t=1)=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t], sub=(a,b)=>add(a,b,-1);
 const mul=(a,t)=>[a[0]*t,a[1]*t,a[2]*t],unit=a=>mul(a,1/Math.hypot(...a));
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const quad=(a,b,c,d,m)=>{const h=points.length;points.push(a,b,c,d);faces.push([m,h,h+1,h+2,h+3])};
 function brick(p,ex,ey,ez,m){
  let h=points.length;
  for(let k=0;k<8;k++)points.push(add(add(add(p,ex,k&1?.5:-.5),ey,k&2?.5:-.5),ez,k&4?.5:-.5));
  for(const [a,b,c,d] of [[1,3,7,5],[2,0,4,6],[3,2,6,7],[0,1,5,4],[4,5,7,6],[2,3,1,0]])faces.push([m,h+a,h+b,h+c,h+d]);
 }
 const box=(p,w,d,h,m)=>brick(p,mul(X,w),mul(Y,d),mul(Z,h),m);
 function rod(a,b,r,m,n=10){
  const d=unit(sub(b,a)),u=unit(cross(d,Math.abs(d[2])>.9?Y:Z)),v=cross(d,u),base=points.length;
  points.push(a,b);
  for(let i=0;i<n;i++){
   const t=i*tau/n,s=add(mul(u,r*Math.cos(t)),v,r*Math.sin(t));
   points.push(add(a,s),add(b,s));
   const j=base+2+i*2,k=base+2+(i+1)%n*2;
   faces.push([m,j,k,k+1,j+1],[m,base,k,j],[m,base+1,j+1,k+1]);
  }
 }
 function axle(p,d,l,r,m,n=16){rod(add(p,d,-.5*l),add(p,d,.5*l),r,m,n)}
 function cord(chain,r,m){
  for(let i=1;i<chain.length;i++)rod(chain[i-1],chain[i],r,m,7)
 }
 function cable(a,b,c,d,r=.11,m=RUBBER){
  const path=[];
  for(let i=0;i<=14;i++){
   const t=i/14,u=1-t;
   path.push([0,1,2].map(k=>u*u*u*a[k]+3*u*u*t*b[k]+3*t*t*u*c[k]+t*t*t*d[k]))
  }
  cord(path,r,m);
 }
 // Real openings: flat webs and folded flanges meet along their edges.
 function punch(a,b,n,rows,m=AL){
  const delta=sub(b,a),len=Math.hypot(...delta),u=unit(delta),v=unit(cross(n,u)),N=Math.max(1,Math.round(len)),step=len/N;
  const p=(x,y)=>add(add(a,u,x),v,y-rows*.5);
  const rect=(x,y,w,h)=>quad(p(x,y),p(x+w,y),p(x+w,y+h),p(x,y+h),m);
  for(let j=0;j<=rows;j++)rect(0,j?j-.285:0,len,j===0||j===rows?.285:.57);
  for(let i=0;i<=N;i++)for(let j=0;j<rows;j++){
   const left=i?(i-.285)*step:0, w=step*(i===0||i===N?.285:.57);
   rect(left,j+.285,w,.43);
   if(i<N){
    const x=(i+.285)*step, y=j+.285;
    const q=p(x,y),r=p(x+.43*step,y);
    quad(q,r,add(r,n,-.093),add(q,n,-.093),STEEL)
   }
  }
 }
 function rail(a,b,n,rows=2,m=AL,flange=1){
  punch(a,b,n,rows,m);
  if(!flange)return;
  const u=unit(sub(b,a)),v=unit(cross(n,u));
  for(const s of [-1,1]){
   const e=mul(v,rows*s/2),x=add(a,e),y=add(b,e),h=mul(n,-.45);
   punch(add(x,h),add(y,h),mul(v,s),1,m===AL&&s===1?EDGE:m)
  }
 }
 function bolt(p,d=X){
  axle(add(p,d,.08),d,.15,.37,STEEL,10);
  axle(add(p,d,.24),d,.245,.267,BLACK,6);
  axle(add(p,d,.37),d,.035,.115,SLATE,6)
 }
 function wheel(x,y,z,s){
  const c=[x,y,z],out=[s,0,0];
  axle(c,X,2.35,2.94,RUBBER,32);
  axle(c,X,2.48,2.04,GUN,24);
  axle(c,X,2.58,1.65,STEEL,24);
  axle(c,X,2.64,1.42,BLACK,20);
  axle(c,X,2.96,.72,AL,12);
  for(let i=0;i<12;i++){
   const t=i*tau/12,h=[0,Math.cos(t),Math.sin(t)],perp=cross(X,h);
   const pos=add(c,h,3.15);
   for(const side of [-1,1]){
    axle(add(pos,X,.67*side),perp,1.45,.58,i%2?GUN:SLATE,8);
   }
   if(i%2===0)brick(add(add(c,h,.99),out,1.36),mul(X,.25),mul(h,1.51),mul(perp,.33),STEEL);
  }
  bolt(add(c,out,1.5),out);
 }
 function gear(p,r,m){
  axle(p,X,.6,r-.2,m,26);axle(p,X,.78,r*.46,OXIDE,18);axle(p,X,1.2,.57,EDGE,10);
  for(let i=0;i<24;i++){
   const t=tau*i/24,h=[0,Math.cos(t),Math.sin(t)],tangent=cross(X,h);
   brick(add(p,h,r-.11),mul(X,.66),mul(h,.39),mul(tangent,r*.14),m);
   if(i%4===0)axle(add(p,h,.65*r),X,.68,.175*r,OXIDE,8)
  }
 }
 function motor(p,s){
  const face=[s,0,0];box(p,4.25,4.24,3.4,BLACK);
  for(const j of [-1,1])box(add(p,Y,1.38*j),4.4,.27,3.47,GUN);
  box(add(p,face,2.15),.15,3.6,2.7,GUN);box(add(p,face,2.24),.06,3.14,2.14,BLACK);
  for(let j=0;j<4;j++)box(add(add(p,face,2.28),Z,j*.38-.58),.05,1.8,.105,SLATE);
  box(add(add(p,Z,1.74),Y,-1.06),.9,.35,.12,SCARLET);
 }
 function plate(s){
  const x=14.45*s, y=.5,z=21.35, dir=mul(X,s);
  box([x,y,z],.41,13.15,5.95,OXIDE);
  box([x+.25*s,y,z],.16,12.9,5.74,SCARLET);
  box([x+.34*s,y,z+2.04],.045,12.7,.12,WHITE);
  for(const sy of [-1,1])for(const sz of [-1,1])axle([x+s*.4,y+sy*5.94,z+sz*2.4],X,.14,.155,EDGE,8);
  const shapes={'2':[[0,1.65],[.22,2],[.82,2],[1,1.76],[1,1.3],[0,.32],[0,0],[1,0]],'0':[[.2,0],[0,.24],[0,1.76],[.18,2],[.8,2],[1,1.77],[1,.22],[.8,0],[.2,0]],'1':[[.08,1.62],[.55,2],[.55,0]],'9':[[.96,1],[.16,1],[0,1.24],[0,1.82],[.2,2],[.8,2],[1,1.8],[1,.27],[.79,0],[0,0]],'6':[[.99,2],[.2,2],[0,1.78],[0,.22],[.2,0],[.78,0],[1,.23],[1,.8],[.78,1],[0,1]],'A':[[0,0],[.33,2],[.67,2],[1,0]]};
  for(const [i,ch] of [...'20196A'].entries()){
   const at=([a,b])=>[x+s*.399,y+s*((i-2.5)*1.85+(a-.5)*1.22+(b-1)*.14),z-.29+(b-1)*1.59];
   let offset=0;const stroke=(a,b)=>{const pa=at(a),pb=at(b),u=unit(sub(pb,pa));brick(add(mul(add(pa,pb),.5),dir,.024*(offset++%2)),mul(dir,.095),add(sub(pb,pa),u,.18),mul(cross(dir,u),.36),WHITE)};
   const line=shapes[ch];for(let j=1;j<line.length;j++)stroke(line[j-1],line[j]);
   if(ch==='A')stroke([.13,.75],[.87,.75]);
   if(ch==='1')stroke([.15,0],[.95,0]);
  }
 }
 // Drivetrain and lower frame.
 for(const s of [-1,1]){
  const n=mul(X,s);
  for(const y of [-11.5,0,11.5])wheel(13.08*s,y,3.77,s);
  for(const x of [11,15.25]){
   rail([x*s,-16.6,4.1],[x*s,16.6,4.1],n,2);
   for(const y of [-11.5,0,11.5])bolt([s*x,y,4.1],n);
  }
  rail([s*10,-16.4,5.55],[s*10,16.4,5.55],Z,2);
  box([s*8.3,0,4],3.1,20,2.8,GUN);
  for(const y of [-9,9])motor([s*8,y,5.3],s);
 }
 for(const y of [-16,15.8,4])rail([-15.3,y,4.85],[15.3,y,4.85],Z,2);
 rail([-11,-17.6,2.45],[11,-17.6,2.45],mul(Y,-1),1);
 for(const s of [-1,1])rail([s*10,-17.6,2.35],[s*10,-13.1,6.1],X,1);
 box([0,4,6],12,8.4,2.7,BLACK);
 box([0,4,7.39],11,7.45,.3,GUN);
 box([0,4.4,7.58],6.5,3.55,.1,SLATE);
 for(let i=0;i<7;i++)box([-4.5+1.5*i,1.1,7.64],1.05,.7,.22,RUBBER);
 for(const s of [-1,1]){
  const n=mul(X,s);
  // Rear pivots, front towers, diagonal guides and back braces.
  rail([s*13.4,13,4],[s*13.4,13,24],n,3);
  rail([s*12.5,-8.5,5],[s*12.5,-8.5,31.6],n,2);
  rail([s*11.8,-10.4,5.3],[s*11.8,-10.4,30.5],mul(Y,-1),2);
  rail([s*10.55,-10.6,30.25],[s*10.55,11.6,10.3],n,2);
  rail([s*10.3,0,5.35],[s*10.3,13.7,22.15],n,2);
  rail([s*11.9,0,5.2],[s*11.9,0,14.4],n,1);
  rail([s*11.9,.1,13.55],[s*11.9,13,13.85],n,2);
  for(const row of [16.7,22.5]){
   rail([s*12.88,-14.5,row+3.8],[s*12.88,13.1,row],n,2);
   for(const y of [-8.5,12.5])bolt([s*13.35,y,row+3.8*(13.1-y)/27.6],n)
  }
  gear([s*11.1,13,22.15],2.64,SCARLET);
  gear([s*10.55,13.85,12.4],2.48,RED);
  gear([s*10.6,-8.6,27.3],2.42,RED);
  rod([s*10.9,-8.6,29.7],[s*10.9,13,24.8],.31,RED,8);
  rod([s*10.9,-8.6,24.9],[s*10.9,13,19.7],.22,OXIDE,8);
  axle([s*9.12,-9.9,30.45],X,1.3,2.15,EDGE,20);
  axle([s*8.35,-9.9,30.45],X,.44,1.53,STEEL,16);
  axle([s*9.12,-9.9,30.45],X,1.38,.68,BLACK,10);
  motor([s*14.7,-8.65,27.8],s);
  rail([s*9.25,-10.9,24.7],[s*9.25,-17.25,6.48],n,1);
  for(const f of [-1,1])rod([s*6.8,-10.1+f*1.17,30.6],[s*6.8,-15.1+f*1.17,7.65],.175,ORANGE,8);
  for(const z of [30.6,7.65]){
   const y=z>20?-10.1:-15.1;
   axle([s*6.8,y,z],X,1.4,1.25,STEEL,18);
   axle([s*6.8,y,z],X,1.14,1.31,ORANGE,16);
  }
  for(const [x,y,z] of [[13.45,13,22],[13.4,13,14],[12.9,-8.5,30],[12.9,-8.5,7],[12.9,13,5],[12.09,0,13],[11,-10,30]])bolt([s*x,y,z],n);
  cable([16*s,-7,28],[17.5*s,-4,23],[10*s,-2,29],[10*s,4,21]);
  cable([10*s,4,21],[10*s,13,17],[11*s,11,5],[3*s,2,7.6]);
  cable([8*s,-9,6],[10*s,-14,13],[6*s,0,10],[2*s,1,7.6],.11);
  cable([11*s,9,7],[20*s,14,10],[14*s,20,22],[12*s,13,23],.1);
  plate(s)
 }
 rail([-11.8,-8.42,28.95],[11.8,-8.42,28.95],mul(Y,-1),2);
 rail([-12.5,-10.1,18.2],[12.5,-10.1,18.2],mul(Y,-1),1);
 rail([-12.6,13,20.4],[12.6,13,20.4],Y,2);
 axle([0,-10.1,30.6],X,24,.31,STEEL,12);
 axle([0,-15.1,7.65],X,21,.29,EDGE,12);
 for(const x of [-5.1,-4,-2.9,-1.8,1.8,2.9,4,5.1])axle([x,-15.1,7.65],X,.73,1.78,RED,14);
 for(const x of [-3.4,3.4]){
  rail([x,-13,6.7],[x,-9.3,23],X,1,STEEL,0);
  rail([x,-9.3,23],[x,11,8],X,1,AL,0);
 }
 for(let i=0;i<7;i++){
  const a=add([0,-9.5,12.2],[0,2.75,-.28],i);
  axle(a,X,7.6,.94,BLACK,12);
  for(const t of [-1,1])axle(add(a,X,t*3),X,.85,1.01,STEEL,10)
 }
 cord([[-4.8,14,8],[-4.8,10.6,16],[4.8,10.6,16],[4.8,14,8]],.33,STEEL);
 return {points,faces,palette}
}

// A software depth buffer keeps the model available even without WebGL.
// Faces are double-sided: some thin sheets are visible from inside the chassis.
(()=>{
 const {points,faces,palette}=spikyDinos();
 const dialog=document.getElementById('robot-view'),canvas=dialog.querySelector('canvas'),
 ctx=canvas.getContext('2d'),status=dialog.querySelector('[role=status]');
 if(!ctx){status.textContent='This browser can’t display the 3D model.';return}
 const rgb=palette.map(h=>[0,2,4].map(k=>parseInt(h.slice(k,k+2),16)));
 const normals=faces.map(([m,i,j,k])=>{
  const a=points[i],b=points[j],c=points[k],u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],p=c[0]-a[0],q=c[1]-a[1],r=c[2]-a[2];
  const x=v*r-w*q,y=w*p-u*r,z=u*q-v*p,L=Math.hypot(x,y,z)||1;
  return [x/L,y/L,z/L]
 });
 const [X,Y,D]=[0,1,2].map(()=>new Float32Array(points.length));
 const clamp=(n,low,high)=>Math.max(low,Math.min(n,high));
 let width,height,image,pixels,depth,drag,raf,yaw=.92,tilt=.34,zoom=1;
 // Interpolate depth on each triangle's edges, then inside each scanline.
 function triangle(i,j,k,color){
  if(Y[j]<Y[i]){const t=i;i=j;j=t}
  if(Y[k]<Y[j]){const t=j;j=k;k=t}
  if(Y[j]<Y[i]){const t=i;i=j;j=t}
  const yi=Y[i],yj=Y[j],yk=Y[k],end=Math.min(height,Math.ceil(yk));
  if(yk<=yi)return;
  for(let y=Math.max(0,Math.ceil(yi));y<end;y++){
   const u=(y-yi)/(yk-yi),a=y<yj?i:j,b=y<yj?j:k,v=(y-Y[a])/(Y[b]-Y[a]);
   let left=X[i]+(X[k]-X[i])*u,dl=D[i]+(D[k]-D[i])*u,
       right=X[a]+(X[b]-X[a])*v,dr=D[a]+(D[b]-D[a])*v;
   if(right<left){let t=right;right=left;left=t;t=dl;dl=dr;dr=t}
   const start=Math.max(0,Math.ceil(left)),stop=Math.min(width,Math.ceil(right));
   if(stop<=start)continue;
   const step=(dr-dl)/(right-left);
   for(let pos=y*width+start,last=y*width+stop,d=dl+(start-left)*step;pos<last;pos++,d+=step){
    if(d>depth[pos]){depth[pos]=d;pixels[pos]=color}
   }
  }
 }
 function render(){
  raf=0;
  if(!dialog.open||!canvas.clientWidth||!canvas.clientHeight)return;
  const w=canvas.clientWidth,h=canvas.clientHeight,ratio=Math.min(drag?1:2,(drag?720:1480)/Math.max(w,h));
  if(width!==Math.round(w*ratio)||height!==Math.round(h*ratio)){
   canvas.width=width=Math.round(w*ratio);canvas.height=height=Math.round(h*ratio);
   image=ctx.createImageData(width,height);
   pixels=new Uint32Array(image.data.buffer);depth=new Float32Array(width*height)
  }
  pixels.fill(0);depth.fill(-Infinity);
  const a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(tilt),d=Math.sin(tilt);
  const scale=zoom*Math.min(width/49,height/49);
  for(let i=0;i<points.length;i++){
   const p=points[i],x=p[0],y=p[1],z=p[2]-16.2,t=b*x-a*y;
   X[i]=width*.5+scale*(a*x+b*y);Y[i]=height*.5-scale*(c*z-d*t);D[i]=c*t+d*z
  }
  for(let i=0;i<faces.length;i++){
   const f=faces[i],n=normals[i],facing=(b*n[0]-a*n[1])*c+n[2]*d,sign=facing<0?-1:1;
   const x=sign*(a*n[0]+b*n[1]),y=sign*(n[2]*c-(b*n[0]-a*n[1])*d),z=Math.abs(facing);
   const light=.59+.24*y+.40*Math.max(0,-.5*x+.7*y+.51*z)+.25*Math.max(0,.92*x+.33*y-.22*z);
   const glint=32*Math.pow(Math.max(0,-.29*x+.39*y+.87*z),26)+15*(1-z)**3;
   const tone=rgb[f[0]],color=0xff000000|(Math.min(255,tone[2]*light+glint)<<16)|
    (Math.min(255,tone[1]*light+glint)<<8)|Math.min(255,tone[0]*light+glint);
   triangle(f[1],f[2],f[3],color);
   if(f.length===5)triangle(f[1],f[3],f[4],color)
  }
  ctx.putImageData(image,0,0);
  status.hidden=true;canvas.dataset.ready='true';
  dialog.querySelector('[data-move="in"]').disabled=zoom>=1.8;
  dialog.querySelector('[data-move="out"]').disabled=zoom<=.65
 }
 function paint(){if(!raf)raf=requestAnimationFrame(render)}
 function move(action){
  switch(action){
   case 'left':yaw-=Math.PI/9;break;
   case 'right':yaw+=Math.PI/9;break;
   case 'up':tilt=Math.min(1.48,tilt+.15);break;
   case 'down':tilt=Math.max(-.35,tilt-.15);break;
   case 'in':zoom=Math.min(1.8,zoom+.2);break;
   case 'out':zoom=Math.max(.65,zoom-.2);break;
   case 'home':yaw=.92;tilt=.34;zoom=1;break
  }
  paint()
 }
 dialog.querySelectorAll('[data-move]').forEach(el=>el.onclick=()=>move(el.dataset.move));
 dialog.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  const action={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Home:'home','+':'in','=':'in','-':'out'}[e.key];
  if(action){e.preventDefault();move(action)}
 });
 canvas.onpointerdown=e=>{
  if(drag||e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,tilt}
 };
 canvas.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  yaw=drag.yaw-(e.clientX-drag.x)*5/canvas.clientWidth;
  tilt=clamp(drag.tilt+(e.clientY-drag.y)*3/canvas.clientHeight,-.35,1.48);
  paint()
 };
 canvas.onlostpointercapture=()=>{drag=null;paint()};
 dialog.addEventListener('close',()=>{drag=null});
 dialog.addEventListener('modelopen',()=>move('home'));
 new ResizeObserver(paint).observe(canvas);
 paint()
})();

