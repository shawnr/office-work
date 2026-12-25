// Plays the current sound item under noise that lifts as it is tuned.

export class Sound {
  private context?: AudioContext;
  private signal?: GainNode;
  private noise?: GainNode;
  private source?: AudioBufferSourceNode;
  private analyser?: AnalyserNode;
  private samples = new Uint8Array(256);
  private wanted?: string;
  private turntable = false;
  private began = 0;
  private clips = new Map<string, Promise<AudioBuffer>>();
  on = true;

  // Browsers only allow sound after a click or key press, so call this from one.
  wake() {
    if (this.context) {
      void this.context.resume();
      return;
    }
    const context = (this.context = new AudioContext());
    const master = context.createGain();
    master.gain.value = 0.5;
    this.analyser = context.createAnalyser();
    this.analyser.fftSize = 512;
    this.signal = context.createGain();
    this.noise = context.createGain();
    this.signal.gain.value = this.noise.gain.value = 0;
    this.signal.connect(this.analyser);
    this.noise.connect(this.analyser);
    this.analyser.connect(master).connect(context.destination);

    const hiss = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
    const data = hiss.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const loop = new AudioBufferSourceNode(context, { buffer: hiss, loop: true });
    loop.connect(this.noise);
    loop.start();
    const wanted = this.wanted;
    this.wanted = undefined;
    if (wanted) void this.play(wanted, this.turntable);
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
      if (this.wanted !== url) return;
      this.source = new AudioBufferSourceNode(context, { buffer, loop: true });
      this.source.connect(this.signal!);
      this.source.start();
      this.began = context.currentTime;
    } catch {
      this.clips.delete(url); // The transcript still carries the item.
    }
  }

  close() {
    void this.context?.close();
    this.context = undefined;
  }

  mix(clarity: number) {
    if (!this.context) return;
    const active = this.on && this.wanted ? 1 : 0;
    const now = this.context.currentTime;
    if (this.turntable) this.source?.playbackRate.setTargetAtTime(clarity === 1 ? 1 : 0.35 + 0.5 * clarity, now, 0.15);
    this.signal!.gain.setTargetAtTime(active * clarity ** 1.5, now, 0.05);
    this.noise!.gain.setTargetAtTime(active * (1 - clarity) * 0.16, now, 0.05);
  }

  // Seconds since the item began playing, or undefined when nothing is.
  at(): number | undefined {
    return this.source && this.context ? this.context.currentTime - this.began : undefined;
  }

  // The live waveform, as values from -1 to 1.
  wave(at: number): number {
    if (at === 0) this.analyser?.getByteTimeDomainData(this.samples);
    if (!this.analyser) return 0;
    return (this.samples[Math.floor(at * 255)] - 128) / 128;
  }
}
