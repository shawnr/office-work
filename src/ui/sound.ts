// Plays the current sound item under noise that lifts as it is tuned, and the
// small sounds the desk makes. Everything goes through Web Audio.

const HISS = 1.4; // seconds that a picture's noise lasts after the ring stops
const GESTURES = ["pointerup", "touchend", "click", "keydown"];

// Safari only. Without this, an iPhone with its silent switch on mutes Web Audio.
// https://bugs.webkit.org/show_bug.cgi?id=237322
const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;

export class Sound {
  private context?: AudioContext;
  private master?: GainNode;
  private signal?: GainNode;
  private noise?: GainNode;
  private source?: AudioBufferSourceNode;
  private analyser?: AnalyserNode;
  private samples = new Uint8Array(256);
  private wanted?: string;
  private turntable = false;
  private began = 0;
  private clarity = 0;
  private turned = -HISS; // when the ring last moved, in the context's time
  private clips = new Map<string, Promise<AudioBuffer>>();
  private on = true;
  private near = true;

  constructor() {
    // Browsers allow sound only from inside a press. Safari does not count the
    // start of a touch, only its end, and it can stop the sound again later
    // (a call, another app). So every press checks.
    for (const type of GESTURES) addEventListener(type, this.wake, { capture: true, passive: true });
    document.addEventListener("visibilitychange", this.wake);
  }

  private wake = (event: Event) => {
    if (document.hidden || !this.on) {
      void this.context?.suspend().catch(() => {});
      return;
    }
    if (!this.context) {
      if (event.type === "visibilitychange") return;
      this.build();
    }
    // Safari also has an "interrupted" state, so ask for anything but running.
    if (this.context!.state !== "running") void this.context!.resume().catch(() => {});
  };

  private build() {
    if (session) session.type = "playback";
    const context = (this.context = new AudioContext());
    this.master = context.createGain();
    this.master.gain.value = this.near ? 0.7 : 0;
    this.analyser = context.createAnalyser();
    this.analyser.fftSize = 512;
    this.signal = context.createGain();
    this.noise = context.createGain();
    this.signal.gain.value = this.noise.gain.value = 0;
    this.signal.connect(this.analyser);
    this.noise.connect(this.analyser);
    this.analyser.connect(this.master).connect(context.destination);

    const hiss = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
    const data = hiss.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const loop = new AudioBufferSourceNode(context, { buffer: hiss, loop: true });
    loop.connect(this.noise);
    loop.start();
    const wanted = this.wanted;
    this.wanted = undefined;
    if (wanted) void this.play(wanted, this.turntable);
    this.level();
  }

  // Pass undefined to stop. A turntable runs slow until the item is tuned.
  async play(url?: string, turntable = false) {
    if (url === this.wanted) return;
    this.wanted = url;
    this.turntable = turntable;
    this.source?.stop();
    this.source = undefined;
    const context = this.context;
    if (!url || !context) return;
    if (!this.clips.has(url)) {
      this.clips.set(url, fetch(url).then((r) => r.arrayBuffer()).then((b) => context.decodeAudioData(b)));
    }
    try {
      const buffer = await this.clips.get(url)!;
      if (this.wanted !== url || this.context !== context) return;
      this.source = new AudioBufferSourceNode(context, { buffer, loop: true });
      this.source.connect(this.signal!);
      this.source.start();
      this.began = context.currentTime;
      this.level();
    } catch {
      this.clips.delete(url); // The transcript still carries the item.
    }
  }

  turnOn(on: boolean) {
    this.on = on;
    // Give the phone back to whatever else was playing.
    if (session && !on) session.type = "auto";
    if (session && on && this.context) session.type = "playback";
    if (!on) void this.context?.suspend().catch(() => {});
    else if (this.context) void this.context.resume().catch(() => {});
  }

  // Quiet while the player is looking at another screen. Call it every frame.
  hear(near: boolean) {
    if (near === this.near) return;
    this.near = near;
    if (this.context) this.master!.gain.setTargetAtTime(near ? 0.7 : 0, this.context.currentTime, 0.1);
  }

  mix(clarity: number, turning = false) {
    if (turning && this.context) this.turned = this.context.currentTime;
    if (turning && clarity === 1 && this.clarity < 1) this.chime([392, 588, 784]);
    this.clarity = clarity;
    this.level();
  }

  private level() {
    if (!this.context) return;
    const { clarity } = this;
    const now = this.context.currentTime;
    if (this.turntable) this.source?.playbackRate.setTargetAtTime(clarity === 1 ? 1 : 0.35 + 0.5 * clarity, now, 0.15);
    this.signal!.gain.setTargetAtTime(this.wanted ? clarity ** 1.5 : 0, now, 0.05);
    // Pictures only hiss while they are being tuned. Sound items always do.
    const { gain } = this.noise!;
    const rest = now - this.turned;
    const hiss = this.wanted || rest < HISS ? (1 - clarity) * 0.16 : 0;
    gain.cancelScheduledValues(now);
    gain.setTargetAtTime(hiss, now, 0.05);
    if (!this.wanted && hiss) gain.setTargetAtTime(0, this.turned + HISS, 0.3);
  }

  // Soft notes, one after another.
  chime(notes: number[]) {
    const { context } = this;
    if (!context || context.state !== "running") return;
    notes.forEach((note, i) => {
      const at = context.currentTime + i * 0.07;
      const tone = new OscillatorNode(context, { type: "sine", frequency: note });
      const gain = new GainNode(context, { gain: 0 });
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(0.16, at + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0005, at + 0.5);
      tone.connect(gain).connect(this.master!);
      tone.start(at);
      tone.stop(at + 0.55);
    });
  }

  close() {
    for (const type of GESTURES) removeEventListener(type, this.wake, { capture: true });
    document.removeEventListener("visibilitychange", this.wake);
    void this.context?.close();
    this.context = undefined;
  }

  // Seconds since the item began playing, or undefined when nothing is.
  at(): number | undefined {
    return this.source && this.context?.state === "running" ? this.context.currentTime - this.began : undefined;
  }

  // The live waveform, as values from -1 to 1.
  wave(at: number): number {
    if (at === 0) this.analyser?.getByteTimeDomainData(this.samples);
    if (!this.analyser) return 0;
    return (this.samples[Math.floor(at * 255)] - 128) / 128;
  }
}
