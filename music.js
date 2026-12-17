// Soft music-box melody made in the browser, so there is no audio file to host.
let ctx, master, timer, step = 0, muted = false;
const notes = [220, 261.6, 329.6, 440, 174.6, 220, 261.6, 349.2, 196, 246.9, 293.7, 392, 164.8, 207.7, 246.9, 329.6];
const button = document.getElementById('mute');

function play() {
  const osc = ctx.createOscillator(), gain = ctx.createGain(), now = ctx.currentTime;
  osc.frequency.value = notes[step++ % notes.length] * 2;
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(.08, now + .05);
  gain.gain.exponentialRampToValueAtTime(.001, now + 2.4);
  osc.connect(gain).connect(master);
  osc.start(now); osc.stop(now + 2.5);
}

// Browsers only allow sound after a click or key press.
export function startMusic() {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 1;
    master.connect(ctx.destination);
  }
  ctx.resume();
  timer ??= setInterval(play, 650);
}
export function stopMusic() { clearInterval(timer); timer = undefined; }

button.addEventListener('click', () => {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 1;
  button.textContent = muted ? '🔇 Unmute' : '🔊 Mute';
});
