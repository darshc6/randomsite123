(() => {
  const byId = id => document.getElementById(id);
  const wheel = document.querySelector('.wheel');
  const finishes = {Silver:'#c3c6cb',Graphite:'#434549',Crimson:'#c62c41',Bubblegum:'#f48fb6',Sky:'#69adeb',Lime:'#b3d95a'};
  for (const [name,color] of Object.entries(finishes)) {
    const button = document.createElement('button');
    button.setAttribute('aria-label',name);
    button.title = name;
    button.style.setProperty('--metal',color);
    button.setAttribute('aria-pressed',name === 'Silver');
    button.onclick = () => {
      document.querySelector('.player').style.setProperty('--metal',color);
      byId('finish').textContent = name;
      for (const swatch of byId('colors').children) swatch.setAttribute('aria-pressed',swatch === button);
    };
    byId('colors').append(button);
  }
  const tracks = [
    ['Pacific Drive',[50,57,62,66,69,66,62,57], [0,-3,-5,-7]],
    ['Night Shift',[45,52,60,64,67,60,64,52], [0,3,-2,-5]],
    ['Lime Soda',[53,65,60,69,60,65,72,67], [0,2,-5,0]]
  ];
  let index = 0, selected = 0, library = false, playing = false;
  let audio, bus, timer, offset = 0, start = 0, beat = 0;
  // Schedule a short original arpeggio and bass line on the audio clock.
  function tone(note, at, duration, volume, wave) {
    const osc = audio.createOscillator(), envelope = audio.createGain();
    osc.type = wave;
    osc.frequency.value = 440 * 2 ** ((note-69)/12);
    envelope.gain.setValueAtTime(0,at);
    envelope.gain.linearRampToValueAtTime(volume,at+.014);
    envelope.gain.exponentialRampToValueAtTime(.0001,at+duration);
    osc.connect(envelope).connect(bus);
    osc.start(at);
    osc.stop(at+duration);
  }
  function tick() {
    offset = audio.currentTime-start;
    if (offset >= 24) { choose(index+1); return; }
    while (beat < 96 && beat*.25 < offset+.12) {
      const [,notes,changes] = tracks[index];
      const shift = changes[Math.floor(beat/8)%4];
      const at = Math.max(audio.currentTime,start+beat*.25);
      tone(notes[beat%8]+shift,at,.68,.09,index === 1?'triangle':'sine');
      if (beat%4 === 0) tone(notes[0]+shift-12,at,.94,.13,'sine');
      beat++;
    }
    byId('elapsed').textContent = '0:'+String(Math.floor(offset)).padStart(2,'0');
    document.querySelector('progress').value = offset;
  }
  function restart() {
    clearInterval(timer);
    if (bus) bus.gain.setTargetAtTime(0,audio.currentTime,.008);
    if (playing) {
      bus = audio.createGain();
      bus.connect(audio.destination);
      start = audio.currentTime-offset;
      beat = Math.ceil(offset*4);
      tick();
      timer = setInterval(tick,45);
    }
    render();
  }
  function toggle() {
    if (!audio) audio = new AudioContext();
    if (audio.state === 'suspended') audio.resume();
    playing = !playing;
    restart();
  }
  function choose(i) {
    selected = index = (i+tracks.length)%tracks.length;
    library = false;
    offset = 0;
    restart();
  }
  tracks.forEach(([title],i) => {
    const row = document.createElement('button');
    row.textContent = title;
    row.onclick = () => { choose(i); byId('select').focus({preventScroll:true}); };
    byId('library').append(row);
  });
  function render() {
    byId('library').hidden = !library;
    byId('playing').hidden = library;
    byId('menu').setAttribute('aria-expanded',library);
    byId('heading').textContent = library?'Demo tracks':'Now Playing';
    byId('state').textContent = playing?'▶︎':'Ⅱ';
    byId('play').setAttribute('aria-label',playing?'Pause demo':'Play demo');
    byId('track').textContent = tracks[index][0];
    byId('count').textContent = (index+1)+' of '+tracks.length;
    document.querySelector('.cover').dataset.song = index;
    Array.from(byId('library').children).forEach((b,i)=>b.setAttribute('aria-current',i===selected));
    document.querySelector('progress').value = offset;
    byId('elapsed').textContent = '0:'+String(Math.floor(offset)).padStart(2,'0');
    byId('hint').textContent = library?'Spin to browse. Press the center to select.':playing?'Spin to seek. Press Menu for more tracks.':'Press play, then spin the wheel to seek.';
  }
  function turn(step) {
    if (library) {
      selected = (selected+step+tracks.length)%tracks.length;
      render();
    } else {
      offset = Math.min(23.75,Math.max(0,offset+step));
      restart();
    }
  }
  byId('menu').onclick = () => { library = !library; selected=index; render(); };
  byId('play').onclick = toggle;
  byId('select').onclick = () => library?choose(selected):toggle();
  byId('previous').onclick = () => library?turn(-1):choose(index-1);
  byId('next').onclick = () => library?turn(1):choose(index+1);
  wheel.onkeydown = e => {
    if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) {
      e.preventDefault();
      turn(['ArrowUp','ArrowLeft'].includes(e.key)?-1:1);
    }
  };
  let pointer, angle, rotation, dragged;
  function position(e) {
    const r = wheel.getBoundingClientRect();
    return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2);
  }
  wheel.onpointerdown = e => {
    dragged = false;
    if (!e.isPrimary || e.target === byId('select')) return;
    (e.target.closest('button') || wheel).setPointerCapture(e.pointerId);
    pointer = e.pointerId;
    angle = position(e);
    rotation = 0;
  };
  wheel.onpointermove = e => {
    if (pointer !== e.pointerId) return;
    const next = position(e), delta = next-angle;
    rotation += Math.atan2(Math.sin(delta),Math.cos(delta));
    angle = next;
    const threshold = library ? .7 : .32;
    while (Math.abs(rotation)>=threshold) {
      dragged = true;
      const step = Math.sign(rotation);
      turn(step);
      rotation -= step*threshold;
    }
  };
  wheel.onpointerup = wheel.onpointercancel = () => { pointer = null; };
  wheel.addEventListener('click',e => {
    if (dragged && e.detail && e.target !== byId('select')) e.stopPropagation();
    dragged = false;
  },true);
  window.addEventListener('pagehide',()=>{ if (playing) { playing=false; restart(); } });
  render();
})();
