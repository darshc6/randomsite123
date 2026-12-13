(() => {
  let visible = true;
  const player = document.querySelector('.player');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finishes = ['#305be6','#c4c9d0','#555765','#df4570','#72bbeb','#ba62ef'];
  let finish = finishes[0];
  let remaining = finishes.slice(1);
  function shuffleFinish() {
    if (reduced.matches || document.hidden || !visible) return;
    if (!remaining.length) remaining = finishes.slice();
    const choices = remaining.filter(color => color !== finish);
    finish = choices[Math.floor(Math.random() * choices.length)];
    remaining.splice(remaining.indexOf(finish), 1);
    player.style.setProperty('--metal', finish);
  }
  setInterval(shuffleFinish, 3500);

  const canvas = document.getElementById('waves');
  const ctx = canvas.getContext('2d');
  let frame, phase = 0, lastFrame = 0;
  function draw(now=0) {
    const active = !reduced.matches && !document.hidden && visible;
    if (active) frame = requestAnimationFrame(draw);
    if (active && now && now-lastFrame < 40) return;
    if (active) phase += .012;
    lastFrame = now;
    const w=canvas.width, h=canvas.height;
    ctx.clearRect(0,0,w,h);
    ctx.globalCompositeOperation='lighter';
    const gradient = ctx.createLinearGradient(0,0,w,0);
    gradient.addColorStop(0,'#264ddd');
    gradient.addColorStop(.32,'#479dff');
    gradient.addColorStop(.52,'#214cff');
    gradient.addColorStop(.72,'#657aff');
    gradient.addColorStop(1,'#1f45ee');
    ctx.strokeStyle=gradient;
    ctx.lineWidth=Math.max(.9,w/1420);
    for(let j=0;j<58;j++){
      const t=j/57;
      ctx.beginPath();
      ctx.globalAlpha=.25+.36*Math.sin(t*Math.PI);
      for(let i=0;i<=200;i++){
        const x=i/200;
        const amp=.12+.14*Math.sin(3.14*x);
        const wave=Math.sin(x*11+t*4.6+phase)*Math.cos(x*4-t*2+phase*.28);
        const y=.51+amp*wave+.084*Math.sin(19*x-t*4.3-phase*.65)+.16*(t-.5);
        ctx.lineTo(x*w,y*h);
      }
      ctx.stroke();
    }
  }
  function redraw() {
    cancelAnimationFrame(frame);
    draw();
  }
  function resize() {
    const ratio=Math.min(devicePixelRatio,2);
    canvas.width=canvas.clientWidth*ratio;
    canvas.height=canvas.clientHeight*ratio;
    redraw();
  }
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    redraw();
  }).observe(canvas);
  document.addEventListener('visibilitychange', redraw);
  reduced.addEventListener('change', redraw);
})();
