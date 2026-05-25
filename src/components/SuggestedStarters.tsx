import React from "react";
import { Youtube, Search, Sparkles, MessageSquare } from "lucide-react";
import { EmotiveState } from "../types";

interface SuggestedStartersProps {
  onTrigger: (key: "yt" | "google" | "customize" | "chat", prompt: string) => void;
  status: "disconnected" | "connecting" | "connected" | "error";
  emotiveState: EmotiveState;
}

export const SuggestedStarters: React.FC<SuggestedStartersProps> = ({
  onTrigger,
  status,
  emotiveState,
}) => {
  const customActions = [
    {
      key: "yt" as const,
      label: "Open YT",
      prompt: "Nexa YouTube kholo mere liye!",
      icon: Youtube,
    },
    {
      key: "google" as const,
      label: "Search Google",
      prompt: "Nexa, Google search kholo na!",
      icon: Search,
    },
    {
      key: "customize" as const,
      label: "Customize Orb",
      prompt: "Nexa, hologram ka color badlo na!",
      icon: Sparkles,
    },
    {
      key: "chat" as const,
      label: "AI Chat",
      prompt: "Nexa, sach batao tum mujhse flirt kar rahi ho kya?",
      icon: MessageSquare,
    },
  ];

  const getButtonStyles = (state: EmotiveState) => {
    switch (state) {
      case "green":
        return "border-green-500/30 bg-green-950/10 shadow-[0_0_18px_rgba(34,197,94,0.22)] group-hover:shadow-[0_0_28px_rgba(34,197,94,0.52)] group-hover:border-green-400 group-hover:bg-green-950/20 text-green-300 group-hover:text-green-200";
      case "red":
        return "border-red-500/30 bg-red-950/10 shadow-[0_0_18px_rgba(239,68,68,0.22)] group-hover:shadow-[0_0_28px_rgba(239,68,68,0.52)] group-hover:border-red-400 group-hover:bg-red-950/20 text-red-300 group-hover:text-red-200";
      case "pink":
        return "border-pink-500/30 bg-pink-950/10 shadow-[0_0_18px_rgba(244,114,182,0.22)] group-hover:shadow-[0_0_28px_rgba(244,114,182,0.52)] group-hover:border-pink-400 group-hover:bg-pink-950/20 text-pink-300 group-hover:text-pink-200";
      case "yellow":
        return "border-yellow-500/30 bg-yellow-950/10 shadow-[0_0_18px_rgba(234,179,8,0.22)] group-hover:shadow-[0_0_28px_rgba(234,179,8,0.52)] group-hover:border-yellow-400 group-hover:bg-yellow-950/20 text-yellow-300 group-hover:text-yellow-200";
      case "cyan":
      default:
        return "border-cyan-500/30 bg-cyan-950/10 shadow-[0_0_18px_rgba(6,182,212,0.22)] group-hover:shadow-[0_0_28px_rgba(6,182,212,0.52)] group-hover:border-cyan-400 group-hover:bg-cyan-950/20 text-cyan-300 group-hover:text-cyan-200";
    }
  };

  const buttonStyle = getButtonStyles(emotiveState);

  return (
    <div className="w-full max-w-md mx-auto px-4 mt-8 mb-6" id="neon-controls-row">
      <div className="flex items-center justify-between gap-4 py-2">
        {customActions.map((action, index) => {
          const Icon = action.icon;
          return (
            <div
              key={index}
              onClick={() => onTrigger(action.key, action.prompt)}
              className="flex flex-col items-center gap-2.5 cursor-pointer group select-none flex-1"
              id={`neon-trigger-${action.key}`}
            >
              {/* Perfect glowing circular glass button ring matching selected state color */}
              <div
                className={`w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-full border flex items-center justify-center transition-all duration-300 transform group-hover:scale-108 active:scale-95 ${buttonStyle}`}
              >
                <Icon className="w-5.5 h-5.5 sm:w-6 sm:h-6 transition-transform duration-300 group-hover:scale-105" strokeWidth={1.5} />
              </div>
              
              {/* Premium clean label */}
              <span className="text-[11px] font-sans font-normal tracking-wide text-zinc-400 group-hover:text-zinc-200 transition-colors select-none text-center">
                {action.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

