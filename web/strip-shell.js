'use strict';

const STRIP_LONGITUDE = 1.8 * Math.PI;
const STRIP_HEIGHT_SCALE = 20;
const STRIP_LAT_RADIUS = 2 / Math.PI;
const STRIP_LON_RADIUS = 2 / STRIP_LONGITUDE;
const STRIP_TAU_BANDS = {
  40:[[40,2]],
  100:[[20,2],[100,5]],
  400:[[20,2],[40,5],[100,10],[400,50]]
};

function stripViewport(data, extent) {
  // Select a bounded mesh from the dense source and keep every known zero.
  // Source heights at negative tau follow conjugation exactly.
  const sigmaStep = extent <= 40 ? 2 : 3;
  const mid = data.sigma.indexOf(.5);
  const cols = data.sigma.map((_,col)=>col)
    .filter(col=>Math.abs(col-mid)%sigmaStep===0 || col===0 || col===data.sigma.length-1);
  const sigma = cols.map(col=>data.sigma[col]);
  const positive = [];
  const roots = new Set(data.zeroRows);
  const bands = STRIP_TAU_BANDS[extent];
  for (const [row,t] of data.tau.entries()){
    if (t>extent) break;
    const root = roots.has(row);
    const [,stride] = bands.find(([limit])=>t<=limit);
    if (root || Math.round(t*10)%stride===0 || t===extent) positive.push({row,t,root});
  }
  const tau = [], heights = [], phases = [], zeroRows = [];
  const width = data.sigma.length;
  function append({row,t,root},sign){
    if (root) zeroRows.push(tau.length);
    tau.push(sign*t);
    for(const col of cols){
      const offset = row*width+col;
      heights.push(data.heights[offset]);
      const phase = data.phases[offset];
      phases.push(Number.isFinite(phase) ? sign*phase : null);
    }
  }
  for(let i=positive.length-1;i>=0;i--) {
    if (positive[i].t!==0) append(positive[i],-1);
  }
  positive.forEach(row=>append(row,1));
  return {sigma,tau,heights,phases,zeroRows,centerCol:sigma.indexOf(.5),start:-extent,end:extent};
}

function bendStripVertex(sigma,tau,H,u,point) {
  const phi = Math.atan(tau/STRIP_HEIGHT_SCALE);
  if(u===0){
    point.x = 2*sigma-1;
    point.y = STRIP_LAT_RADIUS*phi;
    point.z = H-.35;
    return;
  }
  // Increase the curvature and introduce the longitude twist as the sheet rolls.
  const longitude = STRIP_LONGITUDE*(sigma-.5)+u*phi;
  const alpha = u*longitude;
  const beta = u*phi;
  const relief = (1-.45*u)*H;
  const R = (1-u)*STRIP_LAT_RADIUS+u*(COCOON_BASE+relief);
  const P = (1-u)*(STRIP_LON_RADIUS-STRIP_LAT_RADIUS)+R*Math.cos(beta);
  const sinc = a => a===0 ? 1 : Math.sin(a)/a;
  const a = alpha/2;
  const b = beta/2;
  point.x = P*longitude*sinc(alpha);
  point.y = R*phi*sinc(beta);
  point.z = COCOON_BASE*u+relief-.35*(1-u)
    -R*phi*Math.sin(b)*sinc(b)
    -P*longitude*Math.sin(a)*sinc(a);
}
