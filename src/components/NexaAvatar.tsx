import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Power, Share2 } from "lucide-react";
import { SessionStatus, VoiceState, HologramConfig, EmotiveState } from "../types";

interface NexaAvatarProps {
  status: SessionStatus;
  voiceState: VoiceState;
  volume: number;
  hologram: HologramConfig;
  onClick: () => void;
  emotiveState: EmotiveState;
}

export const NexaAvatar: React.FC<NexaAvatarProps> = ({
  status,
  voiceState,
  volume,
  hologram,
  onClick,
  emotiveState,
}) => {
  const [pulseScale, setPulseScale] = useState(1);

  // Set reactive scale using PCM volume energy
  useEffect(() => {
    if (status !== "connected") {
      setPulseScale(1);
      return;
    }
    const factor = 1 + (volume / 250); 
    setPulseScale(Math.min(1.25, Math.max(1, factor)));
  }, [volume, status]);

  const getStyleClasses = (state: EmotiveState) => {
    switch (state) {
      case "green":
        return {
          glow: "shadow-[0_0_100px_35px_rgba(34,197,94,0.35)] border-green-500/30",
          glowColor: "rgba(34,197,94,",
          hexColor: "#22c55e",
          colorClass: "text-green-400",
          pillBg: "bg-green-950/10",
          pillBorder: "border-green-500/30",
          rippleColor: "rgba(34,197,94,0.6)",
        };
      case "red":
        return {
          glow: "shadow-[0_0_100px_35px_rgba(239,68,68,0.35)] border-red-500/30",
          glowColor: "rgba(239,68,68,",
          hexColor: "#ef4444",
          colorClass: "text-red-400",
          pillBg: "bg-red-950/10",
          pillBorder: "border-red-500/30",
          rippleColor: "rgba(239,68,68,0.6)",
        };
      case "pink":
        return {
          glow: "shadow-[0_0_100px_35px_rgba(244,114,182,0.35)] border-pink-500/30",
          glowColor: "rgba(244,114,182,",
          hexColor: "#f472b6",
          colorClass: "text-pink-400",
          pillBg: "bg-pink-950/10",
          pillBorder: "border-pink-500/30",
          rippleColor: "rgba(244,114,182,0.6)",
        };
      case "yellow":
        return {
          glow: "shadow-[0_0_100px_35px_rgba(234,179,8,0.35)] border-yellow-500/30",
          glowColor: "rgba(234,179,8,",
          hexColor: "#eab308",
          colorClass: "text-yellow-400",
          pillBg: "bg-yellow-950/10",
          pillBorder: "border-yellow-500/30",
          rippleColor: "rgba(234,179,8,0.6)",
        };
      case "cyan":
      default:
        return {
          glow: "shadow-[0_0_100px_35px_rgba(6,182,212,0.35)] border-cyan-500/30",
          glowColor: "rgba(6,182,212,",
          hexColor: "#06b6d4",
          colorClass: "text-cyan-400",
          pillBg: "bg-cyan-950/10",
          pillBorder: "border-cyan-500/30",
          rippleColor: "rgba(6,182,212,0.6)",
        };
    }
  };

  const style = getStyleClasses(emotiveState);

  // Dynamic names matching the image specs
  const getStateName = (state: EmotiveState) => {
    switch (state) {
      case "green": return "NEON GREEN • READY / ACTIVE";
      case "red": return "BLUSHING RED • AGGRESSIVE / SASSY";
      case "pink": return "CHERRY PINK • BLUSH / FLIRT";
      case "yellow": return "SOLAR YELLOW • HUMOR / JOKE";
      case "cyan":
      default:
        return "ELECTRIC CYAN • NEUTRAL / ASLEEP";
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-center py-1 sm:py-2 w-full select-none" id="nexa-avatar-wrapper">
      
      {/* Premium capsule pill indicator as shown exactly in reference images */}
      <motion.div
        initial={{ opacity: 0, y: -5 }}
        animate={{ opacity: 1, y: 0 }}
        className={`mb-4 sm:mb-6 md:mb-8 px-5 py-1 flex items-center gap-2.5 border rounded-full text-[9px] sm:text-[10px] font-mono tracking-widest uppercase backdrop-blur-md transition-all duration-300 ${style.pillBorder} ${style.pillBg} ${style.colorClass} shadow-[0_0_15px_rgba(0,0,0,0.5)]`}
        id="nexa-hologram-indicator"
      >
        <Share2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 animate-pulse" strokeWidth={2} />
        <span>HOLO: {getStateName(emotiveState)}</span>
      </motion.div>

      {/* Main interactive glass orb with exquisite gradients, concentric orbits, and 3D glare reflection */}
      <div 
        onClick={onClick}
        className="relative flex items-center justify-center w-52 h-52 xs:w-60 xs:h-60 sm:w-72 sm:h-72 md:w-80 md:h-80 cursor-pointer group active:scale-[0.97] transition-transform duration-200"
        id="nexa-interactive-orb"
      >
        {/* Outermost Concentric Wireframe Orbital Rings matching the screenshots */}
        <div className="absolute inset-[-12px] rounded-full border pointer-events-none transition-all duration-500" 
             style={{ borderColor: `${style.glowColor}0.07)`, boxShadow: `0 0 12px ${style.glowColor}0.01)` }} />
        <div className="absolute inset-[-30px] rounded-full border pointer-events-none transition-all duration-500 animate-[pulse_4s_ease-in-out_infinite]"
             style={{ borderColor: `${style.glowColor}0.05)`, boxShadow: `0 0 20px ${style.glowColor}0.02)` }} />
        <div className="absolute inset-[-50px] rounded-full border pointer-events-none transition-all duration-500"
             style={{ borderColor: `${style.glowColor}0.03)` }} />
        <div className="absolute inset-[-72px] rounded-full border pointer-events-none transition-all duration-500 animate-[pulse_6s_ease-in-out_infinite]"
             style={{ borderColor: `${style.glowColor}0.02)` }} />
        <div className="absolute inset-[-96px] rounded-full border pointer-events-none transition-all duration-500"
             style={{ borderColor: `${style.glowColor}0.01)` }} />

        {/* Ambient atmospheric backdrop radial bloom matching selected state */}
        <div className={`absolute inset-0 rounded-full blur-[50px] opacity-45 mix-blend-screen transition-all duration-500 ${
          emotiveState === "green" ? "bg-green-500/30" :
          emotiveState === "red" ? "bg-red-500/30" :
          emotiveState === "pink" ? "bg-pink-500/30" :
          emotiveState === "yellow" ? "bg-yellow-500/30" :
          "bg-cyan-500/30"
        }`} />

        <div 
          className={`absolute inset-0 rounded-full border border-white/10 bg-gradient-to-b from-zinc-900 via-zinc-950 to-black flex items-center justify-center overflow-hidden transition-all duration-500 ${style.glow}`}
          style={{ 
            transform: `scale(${status === "connected" ? pulseScale : 1})`,
          }}
        >
          {/* Authentic glassy liquid concentric inner borders */}
          <div className="absolute inset-1 rounded-full border border-white/15 shadow-[inset_0_0_50px_rgba(255,255,255,0.15)] pointer-events-none" />
          <div className="absolute inset-[3px] rounded-full border border-white/5 shadow-[inset_0_0_30px_rgba(0,0,0,0.8)] pointer-events-none" />

          {/* Core Ambient Radial state glow */}
          <div 
            className="absolute inset-[15%] rounded-full blur-[25px] opacity-75 mix-blend-screen pointer-events-none transition-all duration-500"
            style={{
              background: `radial-gradient(circle, ${style.hexColor} 0%, ${style.hexColor}33 70%, transparent 100%)`
            }}
          />

          {/* Rotating Liquid Conic Sweep 1 */}
          <motion.div 
            className="absolute inset-0 opacity-80 mix-blend-screen pointer-events-none"
            style={{
              backgroundImage: `conic-gradient(from 0deg at 50% 50%, ${style.hexColor}00 0deg, ${style.hexColor}33 60deg, ${style.hexColor}bf 180deg, ${style.hexColor}1a 270deg, ${style.hexColor}00 360deg)`
            }}
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 15, ease: "linear" }}
          />

          {/* Backward spinning liquid conic sweep 2 */}
          <motion.div 
            className="absolute inset-[4%] rounded-full opacity-55 mix-blend-color-dodge pointer-events-none"
            style={{
              backgroundImage: `conic-gradient(from 180deg at 50% 50%, #ffffff00 0deg, ${style.hexColor}40 120deg, #ffffff55 180deg, ${style.hexColor}15 280deg, #ffffff00 360deg)`
            }}
            animate={{ rotate: -360 }}
            transition={{ repeat: Infinity, duration: 25, ease: "linear" }}
          />

          {/* Archimedean-like custom spiral path vector curves (glowing tracks inside the vortex) */}
          <motion.div 
            className="absolute inset-[5%] pointer-events-none opacity-45 mix-blend-screen"
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 30, ease: "linear" }}
          >
            <svg viewBox="0 0 200 200" className="w-full h-full fill-none">
              <path 
                d="M 100 100 A 8 8 0 0 1 108 100 A 16 16 0 0 1 84 100 A 24 24 0 0 1 124 100 A 32 32 0 0 1 68 100 A 40 40 0 0 1 140 100 A 48 48 0 0 1 52 100 A 56 56 0 0 1 156 100 A 64 64 0 0 1 36 100 A 72 72 0 0 1 172 100 A 80 80 0 0 1 20 100" 
                stroke={style.hexColor} 
                strokeWidth="1.8" 
                strokeLinecap="round" 
                strokeDasharray="25 8 15 20 30 12"
              />
            </svg>
          </motion.div>

          <motion.div 
            className="absolute inset-[8%] pointer-events-none opacity-35 mix-blend-screen"
            animate={{ rotate: -360 }}
            transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
          >
            <svg viewBox="0 0 200 200" className="w-full h-full fill-none">
              <path 
                d="M 100 100 A 10 10 0 0 0 110 100 A 20 20 0 0 0 80 100 A 30 30 0 0 0 130 100 A 40 40 0 0 0 60 100 A 50 50 0 0 0 150 100 A 60 60 0 0 0 40 100 A 70 70 0 0 0 170 100 A 80 80 0 0 0 20 100" 
                stroke={style.hexColor} 
                strokeWidth="2.2" 
                strokeLinecap="round" 
                strokeDasharray="35 15 15 25"
              />
            </svg>
          </motion.div>

          {/* Sassy real-time kinetic visualizer ripples inside the glass */}
          <AnimatePresence>
            {status === "connected" && voiceState === "speaking" && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.4 }}
                exit={{ opacity: 0 }}
                className="absolute inset-4 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-white via-white/5 to-transparent mix-blend-overlay animate-pulse pointer-events-none"
              />
            )}
          </AnimatePresence>

          {/* Exquisite Double-layer Glass glaze crescent reflection */}
          <div className="absolute top-[3px] left-[15px] right-[15px] h-[42%] bg-gradient-to-b from-white/30 via-white/[0.04] to-transparent rounded-t-[140px] pointer-events-none filter blur-[0.2px] z-10" />
          <div className="absolute top-[10px] left-[25px] right-[25px] h-[33%] bg-gradient-to-b from-white/12 via-transparent to-transparent rounded-t-[120px] pointer-events-none filter blur-[0.4px] z-10" />
          <div className="absolute bottom-[4px] left-[30px] right-[30px] h-[18px] bg-gradient-to-t from-white/10 to-transparent rounded-b-full pointer-events-none filter blur-[0.5px] z-10" />

          {/* Glowing central Power Toggle Button matching the reference images perfectly */}
          <div className="z-20 text-white flex flex-col items-center justify-center pointer-events-none">
            {/* Background circular plates of the button */}
            <div 
              className="w-20 h-20 rounded-full border bg-black/80 backdrop-blur-md flex items-center justify-center transition-all duration-300 pointer-events-none shadow-[0_4px_20px_rgba(0,0,0,0.8),_inset_0_2px_10px_rgba(255,255,255,0.05)]"
              style={{
                borderColor: `${style.hexColor}33`,
                boxShadow: `0 0 25px ${style.hexColor}20, inset 0 0 12px ${style.hexColor}15`
              }}
            >
              {status === "disconnected" ? (
                <Power 
                  className="w-8 h-8 text-zinc-400" 
                  style={{ filter: `drop-shadow(0 0 8px ${style.hexColor}80)` }}
                  strokeWidth={2.5} 
                />
              ) : status === "connecting" ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                >
                  <Power 
                    className="w-8 h-8 text-white" 
                    style={{ filter: `drop-shadow(0 0 10px ${style.hexColor})` }}
                    strokeWidth={2.5} 
                  />
                </motion.div>
              ) : (
                // Connected / Speaking / Thinking
                <AnimatePresence mode="wait">
                  {voiceState === "thinking" ? (
                    <motion.div 
                      key="thinking"
                      animate={{ scale: [1, 1.2, 1], opacity: [0.7, 1, 0.7] }}
                      transition={{ repeat: Infinity, duration: 1 }}
                      className="flex gap-1.5 justify-center items-center"
                    >
                      <span className="w-2.5 h-2.5 rounded-full animate-pulse" style={{ boxShadow: `0 0 8px ${style.hexColor}`, backgroundColor: style.hexColor }} />
                      <span className="w-2.5 h-2.5 rounded-full animate-pulse" style={{ animationDelay: "150ms", boxShadow: `0 0 8px ${style.hexColor}`, backgroundColor: style.hexColor }} />
                      <span className="w-2.5 h-2.5 rounded-full animate-pulse" style={{ animationDelay: "300ms", boxShadow: `0 0 8px ${style.hexColor}`, backgroundColor: style.hexColor }} />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="active"
                      animate={voiceState === "speaking" ? { scale: [1, 1.15, 1] } : {}}
                      transition={{ repeat: Infinity, duration: 1.2 }}
                    >
                      <Power 
                        className="w-8 h-8 text-white" 
                        style={{ filter: `drop-shadow(0 0 12px ${style.hexColor})` }}
                        strokeWidth={2.5} 
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Exquisite Divided Cyberpunk Status Grid exactly matching reference images */}
      <div className="w-full max-w-md mx-auto mt-4 sm:mt-6 md:mt-8 px-4 font-mono select-none" id="nexa-matrix-status">
        
        {/* First clean divider line */}
        <div className="w-full h-[1px] bg-zinc-900" />

        {/* Row 1: STATUS : VALUE | VOICE : VALUE | COGNITION : VALUE */}
        <div className="flex items-center justify-between py-1.5 sm:py-2 text-[8px] sm:text-[10px] tracking-widest text-zinc-500 uppercase whitespace-nowrap px-1">
          <div className="flex items-center gap-1.5">
            <span className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full inline-block ${
              status !== "connected"
                ? (status === "connecting" ? "bg-yellow-400 shadow-[0_0_8px_rgba(234,179,8,0.8)] animate-pulse" : "bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.8)]")
                : (emotiveState === "pink" ? "bg-pink-400 shadow-[0_0_8px_rgba(244,114,182,0.8)] animate-pulse" :
                   emotiveState === "yellow" ? "bg-yellow-400 shadow-[0_0_8px_rgba(234,179,8,0.8)] animate-pulse" :
                   emotiveState === "green" ? "bg-green-400 shadow-[0_0_8px_rgba(34,197,94,0.8)] animate-pulse" :
                   "bg-green-400 shadow-[0_0_8px_rgba(34,197,94,0.8)] animate-pulse")
            }`} />
            <span>[ STATUS: <span className="text-zinc-200 font-bold">{
              status !== "connected"
                ? (status === "connecting" ? "CONNECTING" : "DISCONNECTED")
                : (emotiveState === "pink" ? "CHERRY PINK" :
                   emotiveState === "yellow" ? "JOKE STATE" :
                   emotiveState === "green" ? "CONNECTED" : "CONNECTED")
            }</span> ]</span>
          </div>

          <div>
            <span>[ VOICE: <span className="text-zinc-200 font-bold">{voiceState.toUpperCase()}</span> ]</span>
          </div>

          <div>
            <span>[ COGNITION: <span className="text-zinc-200 font-bold">FLASH-LIVE</span> ]</span>
          </div>
        </div>

        {/* Second clean divider line */}
        <div className="w-full h-[1px] bg-zinc-900" />

        {/* Row 2: SYS_LOC (Left) vs DYN_RATE (Right) */}
        <div className="flex items-center justify-between py-1.5 sm:py-2 text-[8px] sm:text-[9px] tracking-[0.16em] text-zinc-600 uppercase px-1">
          <div>
            <span>SYS_LOC: <span className="text-zinc-500">CLOUD--NEXABOX</span></span>
          </div>
          <div className="text-right">
            <span>DYN_RATE: <span className={status === "connected" ? `${style.colorClass} animate-pulse font-semibold` : "text-zinc-700"}>{status === "connected" ? "32 KBPS" : "OFF"}</span></span>
          </div>
        </div>

        {/* Third clean divider line */}
        <div className="w-full h-[1px] bg-zinc-900" />
      </div>

      {/* Centered Sassy display action instruction */}
      <div className="mt-5 sm:mt-6 md:mt-8 mb-1 text-center" id="text-call-to-action">
        <h2 className={`text-xs sm:text-sm font-semibold tracking-[0.25em] ${style.colorClass} font-sans uppercase drop-shadow-[0_0_8px_rgba(255,255,255,0.1)] select-none animate-pulse`}>
          TAP THE ORB TO INTERACT
        </h2>
      </div>

    </div>
  );
};
