(() => {
  const canvas = document.querySelector('#about-globe');
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion:reduce)');
  const section = document.querySelector('#about');
  // Trim only the unused space below the sticky hero, even after fonts reflow.
  const hero = document.querySelector('.hero-stage');
  const actions = hero.querySelector('.cta-container');
  const spacing = new ResizeObserver(() => {
    const gap = hero.clientHeight - actions.offsetTop - actions.offsetHeight;
    section.style.setProperty('--about-offset', Math.min(0, 48 - gap) + 'px');
  });
  spacing.observe(hero);
  for (const child of hero.children) spacing.observe(child);

  let target = 0, yaw = 0, frame;
  const tau = 2*Math.PI;

  function paint(){
    ctx.clearRect(0,0,840,560);
    ctx.save();
    ctx.scale(2,2);
    ctx.translate(210,140);
    ctx.rotate(-.18);
    ctx.fillStyle = '#0047ff';
    // Project a dotted graticule, with the far side visible through the near side.
    function dot(lat,lon){
      const x = 152*Math.cos(lat)*Math.sin(lon);
      const depth = Math.cos(lat)*Math.cos(lon);
      const y = 106*(Math.sin(lat)*.96+depth*.28);
      ctx.globalAlpha = depth>0 ? .96 : .16;
      const size = depth>0 ? 1.5 : 1.1;
      ctx.fillRect(x-size,y-size,size*2,size*2);
    }
    for(let j=-4;j<=4;j++){
      const lat=j*Math.PI/10;
      const n=Math.round(150*Math.cos(lat));
      for(let i=0;i<n;i++) dot(lat,i*tau/n+yaw);
    }
    for(let j=0;j<18;j++)
      for(let i=-30;i<=30;i++) dot(i*Math.PI/60,j*tau/18+yaw);
    ctx.strokeStyle='#0047ff';
    ctx.globalAlpha=1;
    ctx.lineWidth=1.6;
    ctx.beginPath();
    ctx.ellipse(0,0,152,106,0,0,tau);
    ctx.stroke();
    ctx.rotate(-.16);
    ctx.beginPath();
    ctx.ellipse(0,0,208,40,0,-.78,Math.PI+.78);
    ctx.stroke();
    const angle=.65+yaw*.5;
    ctx.translate(208*Math.cos(angle),40*Math.sin(angle));
    ctx.rotate(.34);
    ctx.beginPath();
    ctx.moveTo(0,-20);
    for(let i=0;i<4;i++){
      ctx.quadraticCurveTo(2,-2,20,0);
      ctx.rotate(Math.PI/2);
    }
    ctx.lineWidth=4;
    ctx.strokeStyle='white';
    ctx.stroke();
    ctx.fill();
    ctx.restore();
  }
  function ease(){
    yaw+=(target-yaw)*.1;
    paint();
    frame=Math.abs(yaw-target)>.001 ? requestAnimationFrame(ease) : 0;
  }
  function move(value){
    target=value;
    if(!frame) frame=requestAnimationFrame(ease);
  }
  section.addEventListener('pointermove',e=>{
    if(reduce.matches || e.pointerType==='touch') return;
    const box=section.getBoundingClientRect();
    move(((e.clientX-box.left)/box.width-.5)*1.8);
  });
  section.addEventListener('pointerleave',()=>move(0));
  paint();
})();
