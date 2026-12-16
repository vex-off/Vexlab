const soundscape = (() => {
  let context, output, breeze, breezeGain, droplets;
  const scale = [261.63, 293.66, 329.63, 392, 440];

  // Called on a tap or keypress only, including the first memory round.
  function enable() {
    try {
      if (!context) {
        context = new AudioContext();
        output = context.createDynamicsCompressor();
        output.connect(context.destination);
      }
      if (context.state === 'suspended') context.resume().catch(() => {});
      return true;
    } catch {
      return false;
    }
  }

  function note(index, level = 1) {
    if (!enable()) return;
    const base = scale[index];
    const t = context.currentTime;
    // A rising bubble attack, then a sustained tone with a faint high overtone.
    for (const [ratio, bend, volume, duration, offset] of [
      [2, .47, .116, .14, 0],
      [1, .973, .20, 1.36, .012],
      [2.01, .95, .058, .72, .014],
      [3, .99, .015, .35, .02],
      [1, 1, .023, 1.04, .205]
    ]) {
      const osc = context.createOscillator();
      const envelope = context.createGain();
      const start = t + offset;
      osc.frequency.setValueAtTime(base * ratio * bend, start);
      osc.frequency.exponentialRampToValueAtTime(base * ratio, start + .045);
      envelope.gain.setValueAtTime(0, start);
      envelope.gain.linearRampToValueAtTime(volume * level, start + .012);
      envelope.gain.exponentialRampToValueAtTime(.00001, start + duration);
      osc.connect(envelope).connect(output);
      osc.start(start);
      osc.stop(start + duration + .01);
    }
  }

  function ambience(on) {
    clearInterval(droplets);
    if (!on) {
      if (breeze) {
        breezeGain.gain.setTargetAtTime(0, context.currentTime, .14);
        breeze.stop(context.currentTime + 1);
        breeze = null;
      }
      return false;
    }
    if (!enable()) return false;
    const rate = context.sampleRate;
    const buffer = context.createBuffer(2, 8 * rate, rate);
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      let value = 0;
      for (let i = 0; i < data.length; i++) {
        value = value * .96 + .055 * (Math.random() * 2 - 1);
        const phase = i / data.length * Math.PI * 2;
        data[i] = value * (.72 + .16 * Math.sin(phase * 2 + channel) + .1 * Math.sin(phase * 7));
      }
    }
    breeze = context.createBufferSource();
    breeze.buffer = buffer;
    breeze.loop = true;
    breezeGain = context.createGain();
    breezeGain.gain.value = 0;
    breezeGain.gain.setTargetAtTime(.21, context.currentTime, .48);
    breeze.connect(breezeGain).connect(output);
    breeze.start();
    droplets = setInterval(() => {
      if (!document.hidden && document.querySelector('#scene').dataset.view !== 'play') {
        note(Math.floor(Math.random() * scale.length), .12);
      }
    }, 4700);
    return true;
  }
  return {enable, note, ambience};
})();
