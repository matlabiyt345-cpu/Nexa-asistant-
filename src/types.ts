export type SessionStatus = "disconnected" | "connecting" | "connected" | "error";
export type VoiceState = "idle" | "listening" | "speaking" | "thinking";
export type EmotiveState = "cyan" | "green" | "red" | "pink" | "yellow";

export interface HologramConfig {
  color: string; // descriptive string, mapped to EmotiveState
  scanType: "vortex" | "matrix" | "ripple" | "heartbeat" | "hyperdrive" | string;
}

export interface ToolExecution {
  id: string;
  name: string;
  args: any;
  executedAt: string;
  status: "pending" | "success" | "error";
  resultMessage?: string;
}

export interface TranscriptLine {
  id: string;
  text: string;
  sender: "user" | "nexa";
  timestamp: string;
}
