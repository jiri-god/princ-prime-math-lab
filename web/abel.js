'use strict';
(() => {
  const byId = id => document.getElementById(id);
  const chart = byId('chart'), input = byId('position');
  const end = 1.6;
  const psi = x => Math.exp(-x) * -Math.expm1(-x);
  const fmt = x => x.toFixed(6);
  let q, c, selected, X, Y, inverse;
  // The graph uses the same profile at both scale ratios.
  function crossing(ratio) {
    if (ratio === 2) return Math.log((1 + Math.sqrt(5)) / 2);
    let lo = 0, hi = 1;
    for (let i=0; i<56; i++) {
      const t = (lo + hi) / 2;
      if (Math.exp(-t) + Math.exp(-ratio*t) > 1) lo = t;
      else hi = t;
    }
    return (lo + hi) / 2;
  }
  function svg(parent, name, attrs, value) {
    const node = document.createElementNS(chart.namespaceURI, name);
    for (const [k,v] of Object.entries(attrs)) node.setAttribute(k, v);
    if (value) node.textContent = value;
    parent.append(node);
  }
  function draw() {
    const w=chart.clientWidth, h=chart.clientHeight;
    if (!w || !h) return;
    const small=w<500, left=small?34:49, right=w-13, bottom=h-31;
    chart.setAttribute('viewBox', [0,0,w,h].join(' '));
    X=x => left+(right-left)*x/end;
    Y=y => bottom-(bottom-41)*y/.25;
    inverse=px => (px-left)*end/(right-left);
    const axes=byId('axes'), cross=byId('crossing');
    axes.replaceChildren();
    cross.replaceChildren();
    for (let i=0; i<=5; i++) {
      const y=Y(i/20);
      svg(axes,'line',{x1:left,x2:right,y1:y,y2:y,stroke:i?'#31465e':'#64778f'});
      svg(axes,'text',{x:left-6,y:y+4,'text-anchor':'end'},(i/20).toFixed(2));
    }
    for (let i=0; i<=8; i+=small?2:1) {
      const x=X(i/5);
      svg(axes,'line',{x1:x,x2:x,y1:Y(.25),y2:bottom,stroke:'#778fb72b'});
      svg(axes,'text',{x,y:bottom+19,'text-anchor':'middle'},(i/5).toFixed(1));
    }
    for (const [id,m] of [['a',1],['b',q]]) {
      const path=Array.from({length:601},(_,i) => {
        const x=end*i/600;
        return (i?'L':'M')+X(x).toFixed(3)+' '+Y(psi(m*x)).toFixed(3);
      }).join('');
      byId('curve-'+id).setAttribute('d',path);
      byId('area-'+id).setAttribute('d',path+'L'+right+' '+bottom+'L'+left+' '+bottom+'Z');
    }
    const x=X(c), y=Y(psi(c));
    svg(cross,'line',{x1:left,y1:y,x2:right,y2:y,stroke:'#c2d6ec85','stroke-dasharray':'2 4'});
    svg(cross,'line',{x1:x,x2:x,y1:25,y2:bottom,stroke:'#a4bece87','stroke-dasharray':'3 5'});
    svg(cross,'circle',{cx:x,cy:y,r:32,fill:'url(#pin)'});
    svg(cross,'circle',{cx:x,cy:y,r:10,fill:'none',stroke:'#fff','stroke-width':1.4});
    svg(cross,'text',{x,y:18,'text-anchor':'middle',class:'em'},(q===2?'ln φ':'c')+' ≈ '+c.toFixed(4));
    svg(cross,'text',{x:right-1,y:y-8,'text-anchor':'end',class:'em'},fmt(psi(c)));
    mark(selected);
  }
  function mark(value) {
    selected = value;
    input.value = Math.round(value*10000);
    input.setAttribute('aria-valuetext','x equals '+fmt(value));
    const a=psi(value), b=psi(q*value), x=X(value);
    byId('probe').setAttribute('d','M'+x+' '+Y(0)+'V'+Y(Math.max(a,b)));
    for (const [id,v] of [['pin-a',a],['pin-b',b]]) {
      byId(id).setAttribute('cx',x);
      byId(id).setAttribute('cy',Y(v));
    }
    byId('position-value').textContent=fmt(value);
    byId('a-value').textContent=fmt(a);
    byId('b-value').textContent=fmt(b);
    byId('low').textContent=fmt(Math.min(a,b));
  }
  function setRatio(ratio, start) {
    q=ratio;
    c=crossing(q);
    selected=start ?? c;
    byId('double').setAttribute('aria-pressed',String(q===2));
    byId('triple').setAttribute('aria-pressed',String(q===3));
    byId('b-label').textContent='ψ('+q+'x)';
    byId('verdict').textContent='Best band for '+(q===2?'doubling':'tripling')+
      ' · '+c.toFixed(4)+' to '+(q*c).toFixed(4)+'. The smallest weight inside is '+fmt(psi(c))+', rounded.';
    draw();
  }
  byId('windows').hidden=false;
  document.querySelector('.examples').hidden=false;
  byId('double').onclick=()=>setRatio(2);
  byId('triple').onclick=()=>setRatio(3);
  byId('balance').onclick=()=>mark(c);
  input.oninput=()=>mark(input.valueAsNumber/10000);
  for(const button of document.querySelectorAll('[data-center]')) {
    button.onclick=()=>{
      setRatio(2, Number(button.dataset.center)/32);
      byId('balance').focus({preventScroll:true});
      byId('windows').scrollIntoView({block:'center'});
    };
  }
  function move(e) {
    mark(Math.max(0,Math.min(end,inverse(e.clientX-chart.getBoundingClientRect().left))));
  }
  chart.onpointerdown=e=>{ chart.setPointerCapture(e.pointerId); move(e); };
  chart.onpointermove=e=>{ if(chart.hasPointerCapture(e.pointerId)) move(e); };
  setRatio(2);
  new ResizeObserver(draw).observe(chart);
})();
