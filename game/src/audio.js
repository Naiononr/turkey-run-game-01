// audio.js — WebAudio synth: gobbles, thuds, chimes and a cheerful
// plucked melody loop. No audio files; everything is oscillators.

export function createAudio() {
  let ctx = null;
  let master = null;
  let musicTimer = 0;
  let noteIndex = 0;

  // A bouncy little harvest tune (original, public-domain-style folk riff).
  const MELODY = [392, 440, 523, 440, 392, 330, 392, 440, 523, 587, 523, 440, 392, 330, 294, 330];
  const BASS = [196, 147, 196, 262];

  function ensureContext() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    return true;
  }

  function tone(freq, seconds, type, volume, slideTo) {
    if (!ensureContext()) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + seconds);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    osc.connect(gain).connect(master);
    osc.start(now);
    osc.stop(now + seconds + 0.02);
  }

  function noiseBurst(seconds, volume) {
    if (!ensureContext()) return;
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.value = volume;
    source.connect(gain).connect(master);
    source.start();
  }

  return {
    unlock() { ensureContext(); },
    jump() { tone(300, 0.16, 'square', 0.12, 640); },
    doubleJump() { tone(420, 0.18, 'square', 0.12, 880); },
    duck() { tone(220, 0.1, 'sine', 0.1, 140); },
    corn() { tone(880, 0.09, 'triangle', 0.16); setTimeout(() => tone(1320, 0.12, 'triangle', 0.14), 45); },
    pie() { tone(660, 0.1, 'triangle', 0.16); setTimeout(() => tone(990, 0.16, 'triangle', 0.16), 60); },
    hit() { noiseBurst(0.22, 0.3); tone(160, 0.3, 'sawtooth', 0.2, 60); },
    nearMiss() { tone(1180, 0.08, 'sine', 0.1, 1560); },
    farmerTrip() { tone(500, 0.35, 'sawtooth', 0.14, 90); noiseBurst(0.18, 0.16); },
    caught() { tone(392, 0.25, 'triangle', 0.2); setTimeout(() => tone(330, 0.25, 'triangle', 0.2), 200); setTimeout(() => tone(262, 0.5, 'triangle', 0.22), 400); },
    escaped() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.18), i * 110)); },
    gobble() {
      for (let i = 0; i < 5; i++) {
        setTimeout(() => tone(700 + Math.random() * 260, 0.07, 'square', 0.1, 420), i * 75);
      }
    },
    // Called every frame while playing; schedules the melody in 8th notes.
    updateMusic(dt, playing) {
      if (!playing || !ctx) return;
      musicTimer -= dt;
      if (musicTimer <= 0) {
        musicTimer = 0.21;
        const step = noteIndex++;
        tone(MELODY[step % MELODY.length], 0.19, 'triangle', 0.07);
        if (step % 4 === 0) tone(BASS[(step / 4) % BASS.length], 0.4, 'sine', 0.09);
      }
    },
  };
}
