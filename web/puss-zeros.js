'use strict';

(() => {
  const canvas = document.getElementById('puss-zeros-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const select = document.getElementById('puss-zeros-select');
  const strip = document.getElementById('puss-zeros-strip');
  const output = document.getElementById('puss-zeros-status');
  const maxTauStep = .08;
  let yaw = -.53;
  let pitch = .29;
  let scene;
  let dots = [];
  let pointer;
  let pending = false;
  const ordinate = tau => tau.toFixed(9);

  function invalidate() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      draw();
    });
  }

  function buildScene(data) {
    const previous = select.value;
    const zeros = data.zeroRows.map(row => {
      const tau = data.tau[row];
      return {tau, point:mapping(.5,tau)};
    });
    const steps = Math.ceil((data.end-data.start)/maxTauStep);
    const regular = Array.from({length:steps+1}, (_,i) => data.start+(data.end-data.start)*i/steps);
    const times = [...new Set([...regular,...zeros.map(z => z.tau)])].sort((a,b) => a-b);
    const lowSigma = data.sigma[0];
    const highSigma = data.sigma.at(-1);
    const line = [];
    let radius = 0;
    for (const tau of times) {
      const point = mapping(.5,tau);
      radius = Math.max(radius,Math.hypot(...point.slice(0,3)));
      line.push({point, bottom:mapping(lowSigma,tau)[2], top:mapping(highSigma,tau)[2]});
    }
    const width = data.sigma.length;
    const columns = data.sigma.map((_,i)=>i).filter(i=>i%4===0 || i===width-1);
    const samples = data.tau.map((tau,row) => {
      const points = columns.map(col=>mapping(data.sigma[col],tau));
      const colors = columns.slice(1).map((right,i) => {
        const a = data.phases[row*width+columns[i]];
        const b = data.phases[row*width+right];
        if (a === null && b === null) return null;
        const angles = [a,b].filter(value=>value!==null);
        const x = angles.reduce((sum,value)=>sum+Math.cos(value),0);
        const y = angles.reduce((sum,value)=>sum+Math.sin(value),0);
        return (193+Math.atan2(y,x)*180/Math.PI+360)%360;
      });
      return {points,colors};
    });
    scene = {zeros,line,samples,radius,start:data.start,end:data.end};
    select.replaceChildren(...zeros.map(({tau}) => new Option('τ = '+ordinate(tau),String(tau))));
    select.disabled = !zeros.length;
    if (zeros.some(({tau}) => String(tau)===previous)) select.value = previous;
    updateStatus();
    invalidate();
  }

  function updateStatus() {
    const {zeros,start,end} = scene;
    const value = select.value;
    const chosen = value ? ' · Selected τ = '+ordinate(Number(value)) : '';
    output.textContent = zeros.length+' '+(zeros.length===1?'zero':'zeros')+' · '+start+'–'+end+chosen;
  }

  function draw() {
    const {width,height} = canvas.getBoundingClientRect();
    if (!scene || width===0 || height===0) return;
    const ratio = Math.min(2,window.devicePixelRatio || 1);
    const pixelWidth = Math.round(ratio*width);
    const pixelHeight = Math.round(ratio*height);
    if (canvas.width!==pixelWidth || canvas.height!==pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,width,height);
    const cx = width/2;
    const cy = height*.51;
    const scale = Math.min(width,height)*.40/Math.max(.5,scene.radius+.1);
    const sy = Math.sin(yaw);
    const cyaw = Math.cos(yaw);
    const sp = Math.sin(pitch);
    const cp = Math.cos(pitch);
    function project([x,y,z]) {
      const h = -x*sy+y*cyaw;
      return [cx+scale*(x*cyaw+y*sy),cy-scale*(z*cp+h*sp),z*sp-h*cp];
    }
    ctx.beginPath();
    ctx.arc(cx,cy,Math.min(width,height)*.43,0,2*Math.PI);
    ctx.strokeStyle = '#aac8db22';
    ctx.lineWidth = 1;
    ctx.stroke();

    if (strip.checked) {
      const bands = Array.from({length:6},()=>new Path2D());
      let previous;
      for (const {point,bottom,top} of scene.line) {
        const low = project([point[0],point[1],bottom]);
        const high = project([point[0],point[1],top]);
        if (previous) {
          const z = (low[2]+high[2]+previous[0][2]+previous[1][2])/4;
          const path = bands[Math.max(0,Math.min(bands.length-1,Math.floor((z+1.6)*bands.length/3.2)))];
          path.moveTo(...previous[0].slice(0,2));
          path.lineTo(low[0],low[1]);
          path.lineTo(high[0],high[1]);
          path.lineTo(...previous[1].slice(0,2));
          path.closePath();
        }
        previous = [low,high];
      }
      bands.forEach((path,i) => {
        ctx.fillStyle = 'rgba(77,170,174,'+(.055+i*.018)+')';
        ctx.fill(path);
      });
      const strokes = Array.from({length:24},()=>new Path2D());
      for (const {points,colors} of scene.samples) {
        const positions = points.map(project);
        colors.forEach((hue,i)=>{
          if (hue===null) return;
          const path = strokes[Math.floor(hue/15)];
          path.moveTo(positions[i][0],positions[i][1]);
          path.lineTo(positions[i+1][0],positions[i+1][1]);
        });
      }
      strokes.forEach((path,i)=>{
        ctx.strokeStyle = 'hsla('+(i*15+7.5)+',66%,63%,.30)';
        ctx.lineWidth = 1;
        ctx.stroke(path);
      });
    }

    ctx.beginPath();
    scene.line.forEach(({point},i)=>{
      const [x,y] = project(point);
      if (i===0) ctx.moveTo(x,y);
      else ctx.lineTo(x,y);
    });
    ctx.strokeStyle = scene.end-scene.start>100 ? '#9ae5d891' : '#9ae5d8d1';
    ctx.lineWidth = scene.end-scene.start>100 ? .85 : 1.35;
    ctx.stroke();
    dots = scene.zeros.map(({point,tau})=>({tau,position:project(point)}))
      .sort((a,b)=>a.position[2]-b.position[2]);
    for (const dot of dots) {
      const [x,y] = dot.position;
      ctx.beginPath();
      ctx.arc(x,y,dots.length>50 ? 2.6 : 4.2,0,2*Math.PI);
      ctx.fillStyle = '#ffcb81';
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#151423';
      ctx.stroke();
    }
    const active = dots.find(dot=>String(dot.tau)===select.value);
    if (active) {
      const [x,y] = active.position;
      ctx.beginPath();
      ctx.arc(x,y,7.5,0,2*Math.PI);
      ctx.strokeStyle = '#fff2b5';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  function rotate(dx,dy) {
    yaw -= dx*.012;
    pitch = Math.max(-Math.PI/2,Math.min(Math.PI/2,pitch+dy*.012));
    invalidate();
  }

  canvas.addEventListener('pointerdown',event=>{
    if (pointer || event.button!==0) return;
    canvas.setPointerCapture(event.pointerId);
    pointer = {id:event.pointerId,x:event.clientX,y:event.clientY,moved:false};
  });
  canvas.addEventListener('pointermove',event=>{
    if (pointer?.id!==event.pointerId) return;
    const dx = event.clientX-pointer.x;
    const dy = event.clientY-pointer.y;
    if (!pointer.moved && Math.hypot(dx,dy)<4) return;
    pointer.moved = true;
    rotate(dx,dy);
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  });
  canvas.addEventListener('pointerup',event=>{
    if (pointer?.id!==event.pointerId) return;
    if (!pointer.moved) {
      const rect = canvas.getBoundingClientRect();
      let closest = 15;
      let chosen;
      for (const dot of dots) {
        const [x,y] = dot.position;
        const distance = Math.hypot(event.clientX-rect.left-x,event.clientY-rect.top-y);
        if (distance<closest) {
          closest = distance;
          chosen = dot.tau;
        }
      }
      if (chosen!==undefined) {
        select.value = String(chosen);
        updateStatus();
        invalidate();
      }
    }
    pointer = undefined;
  });
  for (const type of ['pointercancel','lostpointercapture']) {
    canvas.addEventListener(type,event=>{
      if (pointer?.id===event.pointerId) pointer = undefined;
    });
  }
  canvas.addEventListener('keydown',event=>{
    const movements = {ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]};
    if (!Object.hasOwn(movements,event.key)) return;
    event.preventDefault();
    rotate(...movements[event.key]);
  });
  document.getElementById('puss-zeros-reset').addEventListener('click',()=>{
    yaw = -.53;
    pitch = .29;
    invalidate();
  });
  select.addEventListener('change',()=>{
    updateStatus();
    invalidate();
  });
  strip.addEventListener('change',invalidate);
  new ResizeObserver(invalidate).observe(canvas);
  document.addEventListener('zeta-viewport',event=>buildScene(event.detail));
})();
