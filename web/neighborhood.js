(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const fmt = n => n.toLocaleString('en-US');
  const offsets = Array.from({length:11}, (_,i) => i-5);
  let t = 4;
  let h = 0;

  // Smallest prime divisor by trial division, or zero for a prime.
  function factor(n) {
    for(let d=2;d*d<=n;d++) if(n%d===0) return d;
    return 0;
  }
  // With six zeros choose a witness that also works every 20,160 steps.
  const saved = [];
  for(let p=2;p<=577;p++) {
    if(factor(p)) continue;
    let r=1;
    for(let i=0;i<20160;i++) r=(10*r)%p;
    if(r===1 || 10%p===0) saved.push(p);
  }
  function inspect(c) {
    const a=c-1,b=c+1;
    if(t===6) {
      for(const p of saved) {
        if(a%p===0) return [a,p];
        if(b%p===0) return [b,p];
      }
    }
    const p=factor(a);
    return p?[a,p]:[b,factor(b)];
  }
  function button(id,text,action) {
    const el=document.createElement('button');
    el.type='button';
    el.textContent=text;
    el.onclick=action;
    byId(id).append(el);
    return el;
  }
  const powers=Array.from({length:7},(_,i)=>button('powers',i,()=>{t=i;show()}));
  const buttons=offsets.map(v=>button('offsets','',()=>{h=v;show()}));
  function show() {
    const k=106*10**t;
    byId('center').textContent='k = '+fmt(k);
    powers.forEach((b,i)=>b.setAttribute('aria-pressed',i===t));
    const cells=offsets.map(x=>{
      const u=k+x;
      const pairs=[6*u,12*u,12*u+6].map(inspect);
      return {pairs,hits:pairs.filter(([,p])=>!p).length};
    });
    let changes=0;
    cells.forEach(({hits},i)=>{
      const x=offsets[i], flip=hits%2;
      changes+=flip;
      const state=flip?'Flip':'Same';
      const label=x>0?'+'+x:String(x).replace('-','−');
      const b=buttons[i];
      b.replaceChildren(label);
      const mark=document.createElement('small');
      mark.textContent=state;
      b.append(mark);
      b.classList.toggle('flip',Boolean(flip));
      b.setAttribute('aria-pressed',x===h);
      b.setAttribute('aria-label','Offset '+label+', '+state);
    });
    byId('count').textContent=changes===0?'All eleven stay the same.':changes===1?'One flip in eleven chances.':changes+' flips in eleven chances.';
    const current=cells[5+h];
    const rows=byId('pairs');
    rows.replaceChildren();
    current.pairs.forEach(([n,p],i)=>{
      const c=[6,12,12][i]*(k+h)+(i===2?6:0);
      const row=document.createElement('div'), label=document.createElement('span'), answer=document.createElement('strong');
      label.textContent=fmt(c-1)+' and '+fmt(c+1);
      answer.textContent=p?fmt(n)+' = '+fmt(p)+' × '+fmt(n/p):'Twin primes';
      row.classList.toggle('hit',!p);
      row.append(label,answer);
      rows.append(row);
    });
    byId('verdict').textContent='At '+fmt(k+h)+', '+['no pair qualifies. The parity stays the same.','one pair flips the parity.','two pairs cancel. The parity stays the same.','three pairs flip the parity.'][current.hits];
  }
  show();
  byId('neighborhood').hidden=false;
})();
