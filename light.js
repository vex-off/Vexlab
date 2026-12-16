// The light trails are drawn once per layout. No render loop or scroll listener.
function drawLight(canvas) {
  const box = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = canvas.width = box.width * dpr;
  const H = canvas.height = box.height * dpr;
  if (!W || !H) return;
  const ctx=canvas.getContext('2d');
  ctx.scale(W/1680,H/900);
  let seed=68;
  function rand() { seed=(seed*16807)%2147483647; return seed/2147483647; }
  ctx.globalCompositeOperation='lighter';
  function bloom(x,y,rx,ry,c,k=0) {
    ctx.save();ctx.translate(x,y);ctx.rotate(k);ctx.scale(rx,ry);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,c);g.addColorStop(1,'rgba(0,3,14,0)');
    ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  }
  bloom(1250,490,697,430,'#072bad4d',-.35);
  bloom(1330,532,595,225,'#002db553',-.36);
  bloom(950,626,335,83,'#004eff4c',-.17);
  bloom(1610,357,390,68,'#1247e872',-.53);
  for(let i=0;i<1800;i++){
    const x=rand()*1740,y=rand()*900;
    const central=(1-Math.abs(500-y)/540)*Math.min(1,x/1110);
    const r=rand()**5*1.65+.24;
    ctx.fillStyle='rgba(137,181,255,'+(.03+rand()**2*.75*central)+')';
    ctx.fillRect(x,y,r,r);
  }
  function line(n,d,w,opacity,color) {
    const grad=ctx.createLinearGradient(375,0,1680,0);
    grad.addColorStop(0,'transparent');
    grad.addColorStop(.31,'rgba(11,54,208,'+opacity*.21+')');
    grad.addColorStop(.53,'rgba('+color+','+opacity+')');
    grad.addColorStop(.67,'rgba(10,62,220,'+opacity*.44+')');
    grad.addColorStop(1,'rgba('+color+','+opacity*.85+')');
    ctx.strokeStyle=grad;ctx.lineWidth=w;ctx.beginPath();
    ctx.moveTo(270,663+n*.63);
    ctx.bezierCurveTo(745,591+n+d,1170,829+n,1770,246+n*2.7+d);
    ctx.stroke();
  }
  for(let i=0;i<155;i++){
    const n=(rand()-.5)*140;line(n,(rand()-.5)*105,.24+rand()*.84,rand()*.44,'18,92,255');
  }
  for (const [offset,d] of [[-5,-16],[28,65],[-47,78]]) {
    for(const [w,o] of [[64,.032],[22,.055],[6,.16],[1.55,.76],[.6,.9]]) line(offset,d,w,o,'19,100,255');
  }
  for(let i=0;i<350;i++){
    const t=rand(),x=750+t*981,y=650-370*t**2.5+(rand()-.5)*135;
    const r=rand()**3*1.9+.3;
    ctx.fillStyle='rgba(95,165,255,'+rand()*.8+')';
    ctx.fillRect(x,y,r,r);
  }
  for (const [x,y,s] of [[903,610,1.3],[1556,397,1],[1440,205,.53],[1038,269,.14],[750,655,.18],[1200,710,.18]]) {
    bloom(x,y,67*s,47*s,'#084cff98');bloom(x,y,6*s,5*s,'#ddf8ff');
    bloom(x,y,65*s,1.2*s,'#58bdff');bloom(x,y,1.1*s,18*s,'#a4ddff');
  }
}
