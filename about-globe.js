(() => {
  const canvas = document.querySelector('#about-globe');
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion:reduce)');
  const section = document.querySelector('#about');
  let pointer = 0, yaw = 0, frame = 0, lastTime = 0;
  let visible = false;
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
  // Turn half a revolution while the globe crosses the viewport.
  function scrollAngle(){
    const box = canvas.getBoundingClientRect();
    const progress = (innerHeight - box.top) / (innerHeight + box.height);
    return Math.PI * (Math.max(0, Math.min(1, progress)) - .5);
  }

  function update(time){
    frame = 0;
    const target = scrollAngle() + pointer;
    const elapsed = lastTime ? time - lastTime : 16;
    lastTime = time;
    yaw += (target - yaw) * (1 - Math.exp(-elapsed / 100));
    if(Math.abs(target - yaw) > .001) schedule();
    else {
      yaw = target;
      lastTime = 0;
    }
    paint();
  }

  function schedule(){
    if(visible && !reduce.matches && !frame) frame = requestAnimationFrame(update);
  }

  function sync(){
    cancelAnimationFrame(frame);
    frame = lastTime = pointer = 0;
    yaw = reduce.matches ? 0 : scrollAngle();
    paint();
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }, {rootMargin:'80px'}).observe(canvas);
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule);
  reduce.addEventListener('change', sync);
  section.addEventListener('pointermove', e => {
    if(reduce.matches || e.pointerType === 'touch') return;
    const box = section.getBoundingClientRect();
    pointer = ((e.clientX - box.left) / box.width - .5) * 1.8;
    schedule();
  });
  section.addEventListener('pointerleave', () => {
    pointer = 0;
    schedule();
  });
  sync();
})();
