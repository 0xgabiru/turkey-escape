// GOBBLE RUN — sound, synthesized with WebAudio.
// One job: every beep and gobble the game makes, from oscillators only.
// No audio files, no network: the game ships no sound assets at all.

export function createAudio() {
  return {
    ctx: null,
    muted: false,
    alarmT: 0,
  };
}

function ensureCtx(audio) {
  if (audio.ctx) return audio.ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  audio.ctx = new AC();
  return audio.ctx;
}

function tone(audio, freq, dur, type, vol, slideTo) {
  if (audio.muted) return;
  const ctx = ensureCtx(audio);
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  gain.gain.setValueAtTime(vol, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + dur);
}

export function playGobble(audio) {
  tone(audio, 320, 0.12, 'square', 0.12, 180);
  setTimeout(() => tone(audio, 260, 0.1, 'square', 0.1, 150), 90);
}

export function playCorn(audio) {
  tone(audio, 880, 0.1, 'sine', 0.14, 1320);
}

export function playFeather(audio) {
  tone(audio, 520, 0.18, 'triangle', 0.14, 1560);
}

export function playHurt(audio) {
  tone(audio, 220, 0.25, 'sawtooth', 0.16, 90);
}

export function playAlarm(audio) {
  if (audio.alarmT > 0) return;
  audio.alarmT = 0.6;
  tone(audio, 660, 0.14, 'square', 0.1, 660);
  setTimeout(() => tone(audio, 520, 0.14, 'square', 0.1, 520), 160);
}

export function playWin(audio) {
  [523, 659, 784, 1047].forEach((f, i) => {
    setTimeout(() => tone(audio, f, 0.22, 'triangle', 0.14), i * 130);
  });
}

export function playLose(audio) {
  [392, 330, 262, 196].forEach((f, i) => {
    setTimeout(() => tone(audio, f, 0.25, 'sawtooth', 0.12), i * 150);
  });
}

export function stepAudio(audio, dt) {
  if (audio.alarmT > 0) audio.alarmT -= dt;
}
