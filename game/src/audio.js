// Gobble Dash — all sound is synthesised with WebAudio oscillators.
// No audio files, no network: every effect is a short envelope over one or
// two oscillators, built lazily on the first key press or click so browsers
// never block the page for autoplay.

export function createSoundBank() {
  let ctx = null;
  let muted = false;

  function audio() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
      } catch (err) {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo, delay) {
    if (muted) return;
    const ac = audio();
    if (!ac) return;
    const t0 = ac.currentTime + (delay || 0);
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, vol, delay) {
    if (muted) return;
    const ac = audio();
    if (!ac) return;
    const t0 = ac.currentTime + (delay || 0);
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(vol || 0.1, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(gain).connect(ac.destination);
    src.start(t0);
  }

  return {
    unlock() {
      audio();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    jump() {
      tone(280, 0.16, 'sine', 0.1, 620);
    },
    doubleJump() {
      tone(420, 0.14, 'triangle', 0.1, 880);
    },
    pickup() {
      tone(880, 0.09, 'sine', 0.12, 1320);
      tone(1320, 0.1, 'sine', 0.07, 1760, 0.06);
    },
    pumpkin() {
      tone(660, 0.1, 'triangle', 0.12, 990);
      tone(990, 0.12, 'triangle', 0.1, 1480, 0.08);
      tone(1480, 0.14, 'sine', 0.08, 1980, 0.16);
    },
    hit() {
      noise(0.22, 0.22);
      tone(160, 0.28, 'sawtooth', 0.14, 55);
    },
    lunge() {
      tone(520, 0.18, 'sawtooth', 0.09, 240);
    },
    nearMiss() {
      tone(740, 0.1, 'sine', 0.11, 1180);
      tone(1180, 0.14, 'sine', 0.09, 1560, 0.09);
    },
    spotted() {
      tone(980, 0.12, 'square', 0.07, 980);
      tone(1240, 0.14, 'square', 0.06, 1240, 0.11);
    },
    knife() {
      noise(0.16, 0.08);
      tone(1500, 0.18, 'sine', 0.05, 900);
    },
    hide() {
      tone(500, 0.2, 'sine', 0.08, 340);
    },
    stageClear() {
      tone(523, 0.12, 'triangle', 0.12);
      tone(659, 0.12, 'triangle', 0.12, null, 0.11);
      tone(784, 0.2, 'triangle', 0.12, null, 0.22);
    },
    caught() {
      tone(392, 0.22, 'sawtooth', 0.11, 392);
      tone(311, 0.22, 'sawtooth', 0.11, 311, 0.2);
      tone(233, 0.5, 'sawtooth', 0.12, 175, 0.4);
    },
    escaped() {
      const notes = [523, 659, 784, 1047, 1319];
      notes.forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, null, i * 0.13));
    },
    gobble() {
      tone(300, 0.07, 'square', 0.07, 180);
      tone(300, 0.07, 'square', 0.07, 180, 0.1);
      tone(420, 0.12, 'square', 0.07, 220, 0.2);
    },
  };
}
