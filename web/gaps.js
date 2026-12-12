'use strict';

function zetaZeroGaps(data) {
  const tau = data.zeroRows.map(row=>data.tau[row]);
  const turn = 2*Math.PI;
  const smoothCount = t => t/turn*(Math.log(t/turn)-1)+7/8;
  return tau.slice(1).map((upper,i)=>{
    const lower = tau[i];
    return {index:i+1, lower, upper, raw:upper-lower,
      unfolded:smoothCount(upper)-smoothCount(lower)};
  });
}

(() => {
  const canvas = document.getElementById('zeta-gap-canvas');
  if (!canvas) return;
  const context = canvas.getContext('2d');
  const gaps = zetaZeroGaps(stripData);
  const range = document.getElementById('zeta-gap-range');
  const seek = document.getElementById('zeta-gap-seek');
  const pairLabel = document.getElementById('zeta-gap-pair-label');
  const ordinates = document.getElementById('zeta-gap-ordinates');
  const rawOutput = document.getElementById('zeta-gap-raw');
  const unfoldedOutput = document.getElementById('zeta-gap-unfolded');
  const means = document.getElementById('zeta-gap-means');
  const jumps = [...document.querySelectorAll('[data-zeta-gap-jump]')];
  const scores = {
    smallest:gap=>gap.unfolded,
    closest:gap=>Math.abs(gap.unfolded-1),
    largest:gap=>-gap.unfolded
  };
  const targets = new Map();
  const rawScale = 2*Math.ceil(Math.max(...gaps.map(gap=>gap.raw))/2);
  const unfoldedScale = Math.ceil(Math.max(...gaps.map(gap=>gap.unfolded)));
  const low = gaps[0].lower;
  const rounded = number=>number.toFixed(5);
  const short = number=>number.toFixed(3);
  const gold = '#ffbf7f';
  const mint = '#9ae5d8';
  const soft = '#b2c2d5';
  let displayed = gaps;
  let selected = gaps[0];
  let horizontal;

  document.getElementById('zeta-gap-central-text').textContent =
    'The reflected first zeros lie at −'+rounded(low)+' and +'+rounded(low)+
    '. The raw gap is '+rounded(2*low)+
    '. We keep this separate because the positive-height unfolding is used only between positive zeros.';

  function updateSelection(index){
    selected = gaps[index-1];
    seek.value = String(index);
    seek.setAttribute('aria-valuetext','Selected gap '+index+' of '+gaps.length);
    pairLabel.textContent = 'Selected gap #'+index+' of '+gaps.length;
    ordinates.textContent = 'τ '+rounded(selected.lower)+' → '+rounded(selected.upper);
    rawOutput.textContent = rounded(selected.raw);
    unfoldedOutput.textContent = rounded(selected.unfolded);
    for (const [button,gap] of targets) {
      if (gap===selected) button.setAttribute('aria-current','true');
      else button.removeAttribute('aria-current');
    }
    draw();
  }

  function updateRange(){
    displayed = range.value==='first' ? gaps.slice(0,12)
      : range.value==='high' ? gaps.filter(gap=>gap.lower>=300) : gaps;
    seek.min = String(displayed[0].index);
    seek.max = String(displayed.at(-1).index);
    const mean = field => displayed.reduce((sum,gap)=>sum+gap[field],0)/displayed.length;
    means.textContent = 'Visible gaps: '+displayed.length+' · Mean raw: '+short(mean('raw'))+
      ' · Mean unfolded: '+short(mean('unfolded'));
    for (const button of jumps) {
      const score = scores[button.dataset.zetaGapJump];
      targets.set(button,displayed.reduce((best,gap)=>score(gap)<score(best)?gap:best));
    }
    updateSelection(displayed.includes(selected) ? selected.index : displayed[0].index);
  }

  function draw(){
    const {width,height} = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const ratio = Math.min(2,window.devicePixelRatio || 1);
    const w = Math.round(width*ratio);
    const h = Math.round(height*ratio);
    if(canvas.width!==w || canvas.height!==h){
      canvas.width = w;
      canvas.height = h;
    }
    context.setTransform(ratio,0,0,ratio,0,0);
    context.clearRect(0,0,width,height);
    const left = width<380 ? 32 : 46;
    const right = width-15;
    const min = displayed[0].lower;
    const max = displayed.at(-1).upper;
    const x = t=>left+2+(right-left-4)*(t-min)/(max-min);
    horizontal = x;
    const panelHeight = (height-49)/2;
    const mono = '11px ui-monospace, monospace';
    const tickStep = range.value==='all' ? (width<400?100:50) : range.value==='first'?10:20;

    function line(x1,y1,x2,y2,color){
      context.beginPath();
      context.moveTo(x1,y1);
      context.lineTo(x2,y2);
      context.strokeStyle = color;
      context.stroke();
    }

    function panel(top,field,label,scale,tick,color,reference){
      const ceil = top+25;
      const floor = top+panelHeight-4;
      const y = number=>floor-(floor-ceil)*number/scale;
      context.font = '600 13px system-ui, sans-serif';
      context.textAlign = 'left';
      context.fillStyle = color;
      context.fillText(label,left,top+14);
      context.font = mono;
      context.textAlign = 'right';
      context.lineWidth = 1;
      for(let value=0;value<=scale;value+=tick){
        const row = y(value);
        context.fillStyle = soft;
        context.fillText(String(value),left-7,row+3);
        if(reference && value===1)context.setLineDash([5,4]);
        line(left,row,right,row,reference&&value===1?'#9ae5d88c':'#ffffff21');
        context.setLineDash([]);
      }
      for(let t=Math.ceil(min/tickStep)*tickStep;t<=max;t+=tickStep) {
        line(x(t),ceil,x(t),floor,'#ffffff0d');
      }
      const guide = x(selected.lower);
      context.fillStyle = '#e6f4ff20';
      context.fillRect(guide-4,ceil,8,floor-ceil);
      line(guide,ceil,guide,floor,'#f2f6ff77');
      for(const gap of displayed){
        const px = x(gap.lower);
        const py = y(gap[field]);
        context.lineWidth = gap===selected ? 2 : displayed.length>100 ? 1 : 1.5;
        line(px,floor,px,py,gap===selected ? color : color+'90');
        if(displayed.length<=32 || gap===selected){
          context.beginPath();
          context.arc(px,py,gap===selected?4.7:2.1,0,2*Math.PI);
          context.fillStyle = color;
          context.fill();
        }
      }
      if(reference){
        context.textAlign = 'right';
        context.fillStyle = mint;
        context.font = '10px system-ui, sans-serif';
        context.fillText('1 expected',right,y(1)-5);
      }
      return floor;
    }

    panel(12,'raw',width<380?'Raw gap':'Raw gap · height units',rawScale,2,gold,false);
    const bottom = panel(14+panelHeight,'unfolded',width<380?'Unfolded gap':'Unfolded gap · expected spacing',unfoldedScale,1,mint,true);
    context.textAlign = 'center';
    context.font = mono;
    context.fillStyle = soft;
    for(let t=Math.ceil(min/tickStep)*tickStep;t<=max;t+=tickStep)context.fillText(String(t),x(t),bottom+16);
    context.font = '12px system-ui, sans-serif';
    context.fillText('Lower zero height (τ)',(left+right)/2,bottom+34);
  }

  range.addEventListener('change',updateRange);
  seek.addEventListener('input',()=>updateSelection(Number(seek.value)));
  for (const button of jumps) {
    button.addEventListener('click',()=>updateSelection(targets.get(button).index));
  }
  canvas.addEventListener('click',event=>{
    const location = event.clientX-canvas.getBoundingClientRect().left;
    const distance = gap => Math.abs(horizontal(gap.lower)-location);
    const closest = displayed.reduce((best,gap)=>distance(gap)<distance(best)?gap:best);
    updateSelection(closest.index);
  });
  canvas.addEventListener('keydown',event=>{
    if(event.key!=='ArrowLeft' && event.key!=='ArrowRight')return;
    event.preventDefault();
    const step = event.key==='ArrowLeft' ? -1 : 1;
    updateSelection(Math.min(displayed.at(-1).index,Math.max(displayed[0].index,selected.index+step)));
  });
  new ResizeObserver(draw).observe(canvas);
  updateRange();
})();
