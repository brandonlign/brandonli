/* Study in motion. Original illustration for Brandon Li. */
(() => {
  'use strict';
  const canvas = document.getElementById('orbital-plate');
  if (!canvas || !canvas.getContext) return;
  const screen = canvas.getContext('2d');
  if (!screen) return;
  const paper = '#f6f4ea', ink = '#141826', blue = '#204dcc', red = '#f54b27';
  const tau = 2 * Math.PI, { cos, sin, sqrt, min, max, abs } = Math;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let paused = motion.matches, visible = true, frame = 0, prev = 0;
  let size = 0, globe, clock = 0, angle = 0, pointer = null;
  let tilt = 0, tiltTarget = 0;

  function path(g, points, fill, stroke, w = 1) {
    g.beginPath();
    for (let i = 0; i < points.length; i++) g[i ? 'lineTo' : 'moveTo'](...points[i]);
    if (fill) { g.closePath(); g.fillStyle = fill; g.fill(); }
    if (stroke) { g.lineWidth = w; g.strokeStyle = stroke; g.stroke(); }
  }
  function orb(g, x, y, r, fill, stroke, w = 1) {
    g.beginPath(); g.arc(x,y,r,0,tau);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.lineWidth = w; g.strokeStyle = stroke; g.stroke(); }
  }
  function ring(g, a, b, hue, w, start = 0, end = tau) {
    g.beginPath(); g.ellipse(0,0,a,b,0,start,end);
    g.lineWidth = w; g.strokeStyle = hue; g.stroke();
  }
  function cross(g, x, y, r, color = ink) {
    path(g, [[x-r,y],[x+r,y]], null, color, 1.5);
    path(g, [[x,y-r],[x,y+r]], null, color, 1.5);
  }

  // A two-ink halftone. Lighting is sampled on a sphere, not on the page.
  function makeGlobe() {
    const plate = document.createElement('canvas');
    const px = Math.max(512, Math.round(size * .64));
    plate.width = plate.height = px;
    const g = plate.getContext('2d'), R = 224;
    g.translate(px/2,px/2); g.scale(px / 480, px / 480);
    g.save(); orb(g,0,0,R,blue); g.clip();
    const light = g.createRadialGradient(-110,-121,18,-70,-100,359);
    light.addColorStop(0, '#a2c9ff');
    light.addColorStop(.34, '#426fff');
    light.addColorStop(.59, '#1c4acf');
    light.addColorStop(.86, '#132b76');
    light.addColorStop(1, '#0b1430');
    g.fillStyle = light; g.fillRect(-R,-R,R*2,R*2);
    let seed = 81071;
    const random = () => ((seed=(Math.imul(1664525,seed)+1013904223)>>>0) / 4294967296);
    g.save(); g.rotate(.26);
    const step = 4.25;
    for (let i=-54; i<=54; ++i) {
      const x = i * step;
      for (let j=-54; j<=54; ++j) {
        const y = (j+((i&1) ? .50 : 0))*step;
        if (x*x+y*y>R*R) continue;
        const z = sqrt(R*R-x*x-y*y);
        const d = (-.666*x-.46*y+.587*z)/R;
        const variance = (random()-.5)*.18;
        const intensity = min(1.23,abs(d-.32)*1.19 + .12 + variance);
        orb(g,x,y,step*.46*intensity, d>.32 ? paper : '#08122d');
      }
    }
    g.restore();

    // A tilted graticule in orthographic projection.
    g.rotate(.36);
    const tilt = .39;
    function point(lon,lat) {
      const x = cos(lat)*sin(lon), y = -sin(lat), z = cos(lat)*cos(lon);
      return [R*x, R*(y*cos(tilt)+z*sin(tilt)), z*cos(tilt)-y*sin(tilt)];
    }
    function drawLine(a,b,curve,emphasis) {
      g.beginPath(); let inFront = false;
      for (let u=a;u<=b+.001;u+=.015) {
        const [x,y,z] = curve(u);
        if (z >= 0) g[inFront ? 'lineTo' : 'moveTo'](x,y);
        inFront = z >= 0;
      }
      g.strokeStyle = emphasis ? '#fffef0ce' : '#fffef08a';
      g.lineWidth = emphasis ? 1.9 : 1; g.stroke();
    }
    for (let i=-5;i<=5;i++) drawLine(-Math.PI,Math.PI,lon=>point(lon,i*tau/24), !i);
    for (let i=-12;i<12;i++) drawLine(-Math.PI/2,Math.PI/2,lat=>point(i*tau/24,lat),false);
    g.restore();
    orb(g,0,0,R,null,ink,1.6);
    return plate;
  }

  function instrument(g) {
    g.save(); g.rotate(-.17);
    g.setLineDash([2,6]); ring(g,318,318,'#14182675',1); g.setLineDash([]);
    for (let i=0;i<144;i++) {
      const a=i*tau/144;
      const s=i%12===0 ? 18 : (i%3===0 ? 8 : 3);
      path(g,[[cos(a)*310,sin(a)*310],[cos(a)*(310+s),sin(a)*(310+s)]],null, i%3 ? '#14182680' : ink, i%12 ? 1.2 : 2.2);
    }
    g.restore();
    g.save(); g.rotate(.36);
    g.setLineDash([8,4,1,4]); path(g,[[0,-372],[0,368]],null,ink,1.1); g.setLineDash([]);
    cross(g,0,-372,7); cross(g,0,368,7);
    g.restore();
    g.save(); g.rotate(.92);
    ring(g,348,126,ink,1.45,Math.PI,tau);
    g.restore();
  }
  function band(g,front) {
    g.save();
    g.rotate(-.56+tilt);
    const start=front?0:Math.PI, end=start+Math.PI;
    for (let i=0;i<9;i++) {
      const r=384-i*5.65, b=113+i*4.85;
      ring(g,r,b,red,i===0||i===8?2.5:1.9,start,end);
    }
    for(let i=0;i<54;i++){
      const a=(i/54)*tau;
      if((sin(a)>0)!==front) continue;
      const mark = i%9===0;
      orb(g,384*cos(a),113*sin(a),mark?4.7:2.05,red);
    }
    g.restore();
  }

  function marker(g) {
    g.save();
    g.rotate(-.56+tilt);
    const p = -.58+.14*sin(clock*.24);
    g.translate(365*cos(p),130*sin(p));
    g.rotate(.56-tilt);
    orb(g,0,0,27,red,paper,6);
    orb(g,0,0,27,null,ink,2);
    g.beginPath();g.arc(0,0,27,-.45,2.20);g.quadraticCurveTo(13,12,24.3,-11.7);
    g.fillStyle=ink;g.fill();
    orb(g,-8,-11,4.3,paper);
    g.restore();
  }
  function render() {
    if(!size||!globe) return;
    const g=screen;
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,size,size);
    const ratio=size/800;
    g.setTransform(ratio,0,0,ratio,size/2,size/2);
    g.save(); g.rotate(angle);
    instrument(g);
    band(g,false);
    g.drawImage(globe,-240,-240,480,480);
    band(g,true);
    g.save();g.rotate(.92);
    ring(g,348,126,paper,4.3,0,Math.PI);
    ring(g,348,126,ink,1.75,0,Math.PI);
    g.rotate(-.92);
    const point= (clock*.18+.61)%tau;
    g.rotate(-.17);
    orb(g,318*cos(point),318*sin(point),11,red,ink,2);
    g.restore();
    marker(g);
    g.restore();
  }
  function resize() {
    const b=canvas.getBoundingClientRect();
    const n=min(1800, Math.round(min(b.width, b.height)*min(window.devicePixelRatio || 1, 3)));
    if(!n||n===size) return;
    canvas.width=canvas.height=size=n;
    globe=makeGlobe(); render();
    canvas.dataset.ready='true';
  }
  function tick(now) {
    frame=0;
    if(paused||!visible||document.hidden||pointer!==null) return;
    if (prev && now-prev<31) { frame=requestAnimationFrame(tick);return; }
    const dt=prev ? min(.08,(now-prev)/1000) : 0;
    prev=now; clock+=dt;
    tilt+=(tiltTarget-tilt)*min(1,dt*7);
    render(); frame=requestAnimationFrame(tick);
  }
  function sync() {
    if(frame) cancelAnimationFrame(frame);
    frame=0; prev=0;
    if(!paused&&visible&&!document.hidden&&pointer===null) frame=requestAnimationFrame(tick);
  }
  const api={
    setPaused(value){ paused=!!value;sync(); },
    get paused(){ return paused; }
  };
  window.OrbitPlate=api;
  canvas.style.touchAction='pan-y pinch-zoom';
  canvas.style.cursor='grab';
  function polar(event) {
    const box=canvas.getBoundingClientRect();
    return Math.atan2(event.clientY-box.top-box.height/2,event.clientX-box.left-box.width/2);
  }
  let start=0;
  canvas.addEventListener('pointerdown',event=>{
    if(pointer!==null||!event.isPrimary||event.button!==0) return;
    pointer=event.pointerId; start=polar(event)-angle;canvas.setPointerCapture(pointer);
    canvas.style.cursor='grabbing';sync();
  });
  canvas.addEventListener('pointermove',event=>{
    if(pointer===event.pointerId){ angle=polar(event)-start; render(); }
    else if(!paused && !motion.matches && event.pointerType==='mouse') {
      const box=canvas.getBoundingClientRect();
      tiltTarget=.18*((event.clientY-box.top)/box.height-.5);
    }
  });
  canvas.addEventListener('pointerleave',()=>{tiltTarget=0;});
  function release(event) {
    if(pointer!==event.pointerId) return;
    pointer=null; canvas.style.cursor='grab';sync();
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(name,release);
  if(motion.addEventListener) motion.addEventListener('change',e=>api.setPaused(e.matches));
  document.addEventListener('visibilitychange',sync);
  if('IntersectionObserver' in window) new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(canvas);
  if('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  window.addEventListener('resize',resize);
  resize(); sync();
})();
