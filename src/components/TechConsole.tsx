import React from "react";
import { Terminal, ShieldCheck, CheckCircle2, AlertTriangle, HelpCircle, Key, Cpu } from "lucide-react";
import { ToolExecution } from "../types";

interface TechConsoleProps {
  toolExecs: ToolExecution[];
  onClearLogs: () => void;
  status: "disconnected" | "connecting" | "connected" | "error";
}

export const TechConsole: React.FC<TechConsoleProps> = ({
  toolExecs,
  onClearLogs,
  status,
}) => {
  return (
    <div className="w-full max-w-md mx-auto px-4 mt-4" id="tech-console-wrapper">
      <div className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-4 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] backdrop-blur-md relative overflow-hidden">
        {/* Decorative Grid Line */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent" />
        
        {/* Header */}
        <div className="flex items-center justify-between pb-2 mb-3 border-b border-zinc-800/60 font-mono">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-cyan-400 animate-pulse" />
            <span className="text-xs font-semibold tracking-wider text-white uppercase">Zoya Cognitive Core</span>
          </div>
          {toolExecs.length > 0 && (
            <button
              onClick={onClearLogs}
              className="text-[10px] text-gray-500 hover:text-cyan-400 cursor-pointer transition-colors"
            >
              CLEAR LOGS
            </button>
          )}
        </div>

        {/* Diagnostic Status Box */}
        <div className="grid grid-cols-2 gap-2.5 mb-3.5">
          <div className="bg-zinc-900/40 p-2 rounded border border-zinc-800/50 flex items-center gap-2">
            <Cpu className="w-3.5 h-3.5 text-zinc-500" />
            <div className="flex flex-col">
              <span className="text-[8px] text-zinc-500 font-mono uppercase font-bold">LIVE MODEL</span>
              <span className="text-[10px] text-zinc-300 font-mono tracking-tight leading-tight">gemini-3.1-flash</span>
            </div>
          </div>
          <div className="bg-zinc-900/40 p-2 rounded border border-zinc-800/50 flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <div className="flex flex-col">
              <span className="text-[8px] text-zinc-500 font-mono uppercase font-bold">API STATUS</span>
              <span className="text-[10px] text-zinc-300 font-mono tracking-tight leading-tight">
                {status === "connected" ? "ENCRYPTED BRIDGE" : "IDLE"}
              </span>
            </div>
          </div>
        </div>

        {/* Tool Live Log Stream Container */}
        <div className="space-y-2 max-h-40 overflow-y-auto pr-1" id="tool-logs-stack">
          {toolExecs.length === 0 ? (
            <div className="text-center py-4 flex flex-col items-center justify-center">
              <Terminal className="w-6 h-6 text-zinc-700 mb-1.5" />
              <p className="text-[10px] uppercase font-mono text-zinc-600 tracking-wide">
                Passive mode. No tools executed.
              </p>
              <p className="text-[9px] text-zinc-700 mt-1 max-w-xs leading-relaxed font-mono">
                Ask Zoya: "Open YouTube" or "Make yourself Pink" to see her trigger functional browser actions here.
              </p>
            </div>
          ) : (
            toolExecs.map((exec) => (
              <div
                key={exec.id}
                className="bg-black/60 border border-zinc-800 p-2.5 rounded-lg flex flex-col gap-1 text-[10px] font-mono leading-normal"
                id={`exec-log-${exec.id}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-1.5">
                    {exec.status === "success" ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 decrease-shrink-0" />
                    ) : exec.status === "pending" ? (
                      <div className="w-3.5 h-3.5 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                    )}
                    <span className="font-semibold text-cyan-400 uppercase">
                      trigger: {exec.name}
                    </span>
                  </div>
                  <span className="text-[8px] text-zinc-500">{exec.executedAt}</span>
                </div>

                <div className="text-zinc-400 pl-5 text-[9px] break-all leading-relaxed">
                  <strong>Arguments:</strong> {JSON.stringify(exec.args)}
                </div>

                {exec.resultMessage && (
                  <div className="bg-zinc-950/60 p-1.5 rounded border border-zinc-900 mt-1 text-[8.5px] text-emerald-400/90 flex items-start gap-1">
                    <span className="font-bold text-emerald-600 uppercase">Rep:</span>
                    <span>{exec.resultMessage}</span>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Compliant Secret/Configuration Help Line */}
        <div className="mt-3.5 pt-3.5 border-t border-zinc-800/80 flex items-start gap-2" id="key-help-area">
          <Key className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
          <p className="text-[9px] leading-relaxed text-zinc-500 font-mono">
            <strong>Key Check:</strong> Uses your secure workspace token. If requests fail, open the <strong>Settings &gt; Secrets</strong> menu on the top-right of your AI Studio dashboard to bind your Google Gemini API Key.
          </p>
        </div>
      </div>
    </div>
  );
};
