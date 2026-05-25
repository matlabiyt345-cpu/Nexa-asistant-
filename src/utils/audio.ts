/**
 * Utilities for raw PCM audio capturing, float conversion, playback, and visualizer analysis
 */

export class AudioRecorder {
  private audioCtx: AudioContext | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private processorNode: ScriptProcessorNode | null = null;
  private stream: MediaStream | null = null;
  private onAudioChunk: (base64Chunk: string) => void;
  public analyserNode: AnalyserNode | null = null;

  constructor(onAudioChunk: (base64Chunk: string) => void) {
    this.onAudioChunk = onAudioChunk;
  }

  async start() {
    // Standard mic capture, requesting 16kHz
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });

    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    // Request 16000 Hz sample rate specifically for Gemini Live input
    this.audioCtx = new AudioContextClass({ sampleRate: 16000 });
    this.sourceNode = this.audioCtx.createMediaStreamSource(this.stream);

    // Create real-time analyser for user voice visualizer
    this.analyserNode = this.audioCtx.createAnalyser();
    this.analyserNode.fftSize = 256;
    this.sourceNode.connect(this.analyserNode);

    // ScriptProcessor with buffer size of 2048 samples (approx 128ms latency)
    this.processorNode = this.audioCtx.createScriptProcessor(2048, 1, 1);
    
    this.sourceNode.connect(this.processorNode);
    this.processorNode.connect(this.audioCtx.destination);

    this.processorNode.onaudioprocess = (e) => {
      const float32Array = e.inputBuffer.getChannelData(0);
      const pcm16Buffer = this.floatTo16BitPCM(float32Array);
      
      // Convert buffer to base64
      const base64Chunk = this.bufferToBase64(pcm16Buffer);
      this.onAudioChunk(base64Chunk);
    };

    if (this.audioCtx.state === "suspended") {
      await this.audioCtx.resume();
    }
    console.log("[AudioRecorder] Mic stream successfully started at 16kHz.");
  }

  getVolume(): number {
    if (!this.analyserNode) return 0;
    const dataArray = new Uint8Array(this.analyserNode.frequencyBinCount);
    this.analyserNode.getByteFrequencyData(dataArray);
    let values = 0;
    for (let i = 0; i < dataArray.length; i++) {
      values += dataArray[i];
    }
    return values / dataArray.length;
  }

  stop() {
    if (this.processorNode) {
      this.processorNode.disconnect();
      this.processorNode = null;
    }
    if (this.sourceNode) {
      this.sourceNode.disconnect();
      this.sourceNode = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }
    if (this.audioCtx) {
      this.audioCtx.close();
      this.audioCtx = null;
    }
    this.analyserNode = null;
    console.log("[AudioRecorder] Audio capture completely stopped.");
  }

  private floatTo16BitPCM(float32Array: Float32Array): ArrayBuffer {
    const buffer = new ArrayBuffer(float32Array.length * 2);
    const view = new DataView(buffer);
    let offset = 0;
    for (let i = 0; i < float32Array.length; i++, offset += 2) {
      let s = Math.max(-1, Math.min(1, float32Array[i]));
      s = s < 0 ? s * 0x8000 : s * 0x7fff;
      view.setInt16(offset, s, true); // little-endian
    }
    return buffer;
  }

  private bufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = "";
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }
}

export class AudioPlayer {
  private audioCtx: AudioContext | null = null;
  private nextStartTime: number = 0;
  private activeNodes: AudioBufferSourceNode[] = [];
  public analyserNode: AnalyserNode | null = null;

  constructor() {}

  init(sampleRate: number = 24000) {
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      // Audio output from Gemini Live is 24000 Hz by default
      this.audioCtx = new AudioContextClass({ sampleRate });
      
      this.analyserNode = this.audioCtx.createAnalyser();
      this.analyserNode.fftSize = 256;
      this.analyserNode.connect(this.audioCtx.destination);
    }
    if (this.audioCtx.state === "suspended") {
      this.audioCtx.resume();
    }
  }

  playChunk(base64Data: string) {
    if (!this.audioCtx) {
      this.init();
    }
    const ctx = this.audioCtx!;

    // Decode base64 to binary
    const binary = atob(base64Data);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binary.charCodeAt(i);
    }

    // Convert little-endian Int16 to standardFloat32
    const int16Array = new Int16Array(bytes.buffer);
    const float32Array = new Float32Array(int16Array.length);
    for (let i = 0; i < int16Array.length; i++) {
      float32Array[i] = int16Array[i] / 32768.0;
    }

    // Create audio buffer and schedule playback
    const audioBuffer = ctx.createBuffer(1, float32Array.length, ctx.sampleRate);
    audioBuffer.copyToChannel(float32Array, 0);

    const sourceNode = ctx.createBufferSource();
    sourceNode.buffer = audioBuffer;

    if (this.analyserNode) {
      sourceNode.connect(this.analyserNode);
    } else {
      sourceNode.connect(ctx.destination);
    }

    const currentTime = ctx.currentTime;
    if (this.nextStartTime < currentTime) {
      // Small buffer offset to prevent network jitter pop gaps
      this.nextStartTime = currentTime + 0.04;
    }

    sourceNode.start(this.nextStartTime);
    this.activeNodes.push(sourceNode);

    sourceNode.onended = () => {
      this.activeNodes = this.activeNodes.filter((node) => node !== sourceNode);
    };

    this.nextStartTime += audioBuffer.duration;
  }

  getVolume(): number {
    if (!this.analyserNode) return 0;
    const dataArray = new Uint8Array(this.analyserNode.frequencyBinCount);
    this.analyserNode.getByteFrequencyData(dataArray);
    let values = 0;
    for (let i = 0; i < dataArray.length; i++) {
      values += dataArray[i];
    }
    const rawVolume = values / dataArray.length;
    return rawVolume;
  }

  stop() {
    this.activeNodes.forEach((node) => {
      try {
        node.stop();
      } catch (e) {
        // Safe skip
      }
    });
    this.activeNodes = [];
    this.nextStartTime = 0;
    console.log("[AudioPlayer] Playback queue cleared.");
  }

  close() {
    this.stop();
    if (this.audioCtx) {
      this.audioCtx.close();
      this.audioCtx = null;
    }
    this.analyserNode = null;
  }
}
