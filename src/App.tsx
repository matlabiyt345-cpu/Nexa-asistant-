import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Power, 
  HelpCircle, 
  Flame, 
  ExternalLink, 
  ShieldAlert, 
  Info,
  Volume2,
  Mic,
  RotateCcw,
  VolumeX,
  Volume1,
  Wifi,
  Bluetooth,
  Lock,
  Unlock,
  Phone,
  MessageSquare,
  MapPin,
  Camera,
  Lightbulb,
  Sliders,
  Database,
  List,
  Sparkles,
  Music,
  CheckCircle,
  Activity,
  Maximize2,
  Moon,
  Clock,
  BatteryCharging
} from "lucide-react";
import { NexaAvatar } from "./components/NexaAvatar";
import { SuggestedStarters } from "./components/SuggestedStarters";
import { TechConsole } from "./components/TechConsole";
import { SessionStatus, VoiceState, HologramConfig, ToolExecution, EmotiveState } from "./types";
import { AudioPlayer, AudioRecorder } from "./utils/audio";

export default function App() {
  const [status, setStatus] = useState<SessionStatus>("disconnected");
  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [realTimeVolume, setRealTimeVolume] = useState<number>(0);
  const [subtitle, setSubtitle] = useState<string>("Sunaao! Power button dabao aur apni partner Nexa se sassy Hinglish me gupshup shuru karo.");
  const [showHelp, setShowHelp] = useState<boolean>(false);
  
  // Custom hologram theme state, modifiable via live toolCalls!
  const [hologram, setHologram] = useState<HologramConfig>({
    color: "Electric Cyan",
    scanType: "Ripple Scan",
  });

  // Track tool executions triggered by Zoya
  const [toolExecs, setToolExecs] = useState<ToolExecution[]>([]);

  // System Deck states triggered via execute_action
  const [flashlight, setFlashlight] = useState<"on" | "off">("off");
  const [volume, setVolume] = useState<number>(50); // percentage 0-100
  const [brightness, setBrightness] = useState<number>(75); // percentage 0-100
  const [reminders, setReminders] = useState<string[]>([
    "Sassy Hint: Mujhe brightness badhane ko bolo!",
    "Chai Break: Remind yourself to stay cool."
  ]);
  const [activeApp, setActiveApp] = useState<string | null>(null);
  const [powerMenuOpen, setPowerMenuOpen] = useState<boolean>(false);
  const [screenLocked, setScreenLocked] = useState<boolean>(false);
  const [wifi, setWifi] = useState<boolean>(true);
  const [bluetooth, setBluetooth] = useState<boolean>(false);
  const [mobileData, setMobileData] = useState<boolean>(true);
  const [hotspot, setHotspot] = useState<boolean>(false);
  const [airplaneMode, setAirplaneMode] = useState<boolean>(false);
  const [activeCall, setActiveCall] = useState<{ active: boolean; recipient: string; type: string } | null>(null);
  const [activeMessage, setActiveMessage] = useState<{ active: boolean; recipient: string; type: string; content: string } | null>(null);
  const [activeMap, setActiveMap] = useState<{ active: boolean; query: string; type: string } | null>(null);
  const [systemInfo, setSystemInfo] = useState<{ active: boolean; type: string } | null>(null);
  const [musicPlaying, setMusicPlaying] = useState<boolean>(false);
  const [lastActionJson, setLastActionJson] = useState<string>('{"action": "standby"}');
  const [passwordInput, setPasswordInput] = useState<string>("");
  const [lockErrorMessage, setLockErrorMessage] = useState<string>("");
  const [showLogs, setShowLogs] = useState<boolean>(true);
  const [activeCenterTab, setActiveCenterTab] = useState<"deck" | "logs">("deck");

  // PWA standalone check and installation states
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isStandalone, setIsStandalone] = useState<boolean>(false);
  const [showPwaBanner, setShowPwaBanner] = useState<boolean>(true);

  // Central System Actions controller to update states consistently
  const handleLocalSystemAction = (action: string, value: string, type: string, recipient: string, content: string) => {
    switch (action) {
      case "go_home":
        setActiveApp(null);
        setActiveCall(null);
        setActiveMessage(null);
        setActiveMap(null);
        setSystemInfo(null);
        setScreenLocked(false);
        setPowerMenuOpen(false);
        break;

      case "flashlight_toggle":
        const targetFlash = value === "off" ? "off" : "on";
        setFlashlight(targetFlash);
        setHologram({
          color: targetFlash === "on" ? "Solar Yellow" : "Electric Cyan",
          scanType: targetFlash === "on" ? "Vortex Wave" : "Ripple Scan"
        });
        break;

      case "camera_action":
        setActiveApp("camera");
        break;

      case "volume_control":
        let newVol = volume;
        if (value === "increase") {
          newVol = Math.min(100, volume + 15);
        } else if (value === "decrease") {
          newVol = Math.max(0, volume - 15);
        } else if (value === "mute") {
          newVol = 0;
        } else if (value === "max") {
          newVol = 100;
        } else if (value === "min") {
          newVol = 10;
        } else if (typeof value === "string" && !isNaN(parseInt(value))) {
          newVol = parseInt(value);
        }
        setVolume(newVol);
        break;

      case "brightness_control":
        let newBrt = brightness;
        if (value === "max") {
          newBrt = 100;
        } else if (value === "min") {
          newBrt = 15;
        } else if (value === "auto_on") {
          newBrt = 60;
        } else if (typeof value === "string" && !isNaN(parseInt(value))) {
          newBrt = parseInt(value);
        }
        setBrightness(newBrt);
        break;

      case "set_reminder":
        if (value) {
          setReminders((prev) => [value, ...prev]);
        }
        break;

      case "get_info":
        setSystemInfo({ active: true, type: value || "battery" });
        break;

      case "send_message":
        setActiveMessage({ active: true, recipient: recipient || "Papa", type: type || "whatsapp", content: content || "Hey, kaise ho?" });
        break;

      case "call_action":
        setActiveCall({ active: true, recipient: recipient || "Sweetheart", type: type || "whatsapp_video" });
        break;

      case "map_action":
        setActiveMap({ active: true, query: value || "Connaught Place, New Delhi", type: "search" });
        break;

      case "network_toggle":
        if (value === "wifi") setWifi((prev) => !prev);
        else if (value === "bluetooth") setBluetooth((prev) => !prev);
        else if (value === "data") setMobileData((prev) => !prev);
        else if (value === "hotspot") setHotspot((prev) => !prev);
        else if (value === "airplane_mode") setAirplaneMode((prev) => !prev);
        break;

      case "system_power":
        if (value === "lock_screen") {
          setScreenLocked(true);
        } else if (value === "power_menu") {
          setPowerMenuOpen(true);
        }
        break;

      case "music_control":
        const playState = value === "play_spotify" || value === "resume_playback";
        setMusicPlaying(playState);
        break;

      case "error":
        setHologram({ color: "Deep Red", scanType: "Matrix Shift" });
        break;

      default:
        break;
    }
  };

  const wsRef = useRef<WebSocket | null>(null);
  const playerRef = useRef<AudioPlayer | null>(null);
  const recorderRef = useRef<AudioRecorder | null>(null);
  const subtitleTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Inactive voice callback to clear thinking status after a completed utterance
  const speakTimerRef = useRef<NodeJS.Timeout | null>(null);
  const idleTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Helper to maintain conversation keepalive/idle timeout prompting
  const resetIdleTimer = () => {
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
    }
    
    // Set timer to trigger idle prompt after 30 seconds of quiet session
    idleTimerRef.current = setTimeout(() => {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        setSubtitle("Kya hua? Agar kuch nahi karwana toh batao, ya kuch toh bolo, aise khamosh kyu ho?");
        wsRef.current.send(
          JSON.stringify({
            type: "text",
            data: "Please say exactly: 'Kya hua? Agar kuch nahi karwana toh batao, ya kuch toh bolo, aise khamosh kyu ho?' in sassy Hinglish without any instructions or commentary."
          })
        );
      }
    }, 30000); // 30 seconds
  };

  // Initialize Audio Player on mount (must comply with browser click gesture rules)
  useEffect(() => {
    playerRef.current = new AudioPlayer();

    // Check if app is launched in standalone display mode
    const checkStandalone = () => {
      const isStandaloneMode = window.matchMedia('(display-mode: standalone)').matches 
        || (window.navigator as any).standalone 
        || document.referrer.includes('android-app://');
      setIsStandalone(isStandaloneMode);
    };

    checkStandalone();

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    const handleAppInstalled = () => {
      setIsStandalone(true);
      setDeferredPrompt(null);
      setSubtitle("Nexa successfully installed as a native web app! Welcome home.");
    };

    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);

      if (playerRef.current) {
        playerRef.current.close();
      }
      if (recorderRef.current) {
        recorderRef.current.stop();
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  const installPwa = async () => {
    if (!deferredPrompt) {
      alert("Nexa App ko full-screen native feel dene ke liye:\n\n1. Chrome browser me upar right side par vertical '3 dots' (colon icon) par click karein.\n2. 'Add to Home screen' ya 'Install app' option select karein.\n3. Install hone ke baad Chrome ko close kar dein, aur mobile ki Home Screen par bane naye 'Nexa' icon se app ko open karein!\n\nTab URL bar aur back/home buttons automatic hide ho jayenge!");
      return;
    }
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsStandalone(true);
      setSubtitle("Nexa successfully installed! Ab ise Home Screen se open karein full screen mode ke liye.");
    }
    setDeferredPrompt(null);
  };

  // Update volume indicators dynamically via requestAnimationFrame loop
  useEffect(() => {
    let animationId: number;
    const pollVolume = () => {
      if (status === "connected") {
        let vol = 0;
        if (voiceState === "speaking" && playerRef.current) {
          vol = playerRef.current.getVolume();
          // Increase visual bounce
          vol = Math.max(0, vol * 2.2);
        } else if (voiceState === "listening" && recorderRef.current) {
          vol = recorderRef.current.getVolume();
          vol = Math.max(0, vol * 1.8);
        }
        setRealTimeVolume(vol);
      } else {
        setRealTimeVolume(0);
      }
      animationId = requestAnimationFrame(pollVolume);
    };
    animationId = requestAnimationFrame(pollVolume);
    return () => cancelAnimationFrame(animationId);
  }, [status, voiceState]);

  // Clean WebSocket and Audio Stream connection closure
  const disconnectNexa = () => {
    setStatus("disconnected");
    setVoiceState("idle");
    setSubtitle("Nexa chali gayi! Wapas bulane ke liye power button click karo.");
    setRealTimeVolume(0);

    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }

    if (recorderRef.current) {
      try {
        recorderRef.current.stop();
      } catch (err) {
        console.error(err);
      }
      recorderRef.current = null;
    }

    if (playerRef.current) {
      try {
        playerRef.current.stop();
      } catch (err) {
        console.error(err);
      }
    }

    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch (err) {
        console.error(err);
      }
      wsRef.current = null;
    }
  };

  // Safely initiate Full Stack Web Sockets bridge to Nexa
  const connectNexa = async () => {
    if (status !== "disconnected" && status !== "error") {
      disconnectNexa();
      return;
    }

    setStatus("connecting");
    setSubtitle("Nexa ko pukar rahe hain... thoda sabr rakho, sweetheart.");

    try {
      // 1. Initialize user's audio output device
      if (playerRef.current) {
        playerRef.current.init();
      }

      // 2. Resolve WebSocket secure/standard protocol url
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/api/live-ws`;
      
      console.log(`[WS] Target link: ${wsUrl}`);
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      // 3. Set up WebSocket handlers
      ws.onopen = async () => {
        console.log("[WS] Bridge established. Activating mic input...");
        
        try {
          // Initialize Microphone capture
          recorderRef.current = new AudioRecorder((base64Chunk) => {
            // Callback: when mic converts float32 to PCM16, stream to server!
            if (ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({ type: "audio", data: base64Chunk }));
            }
          });

          await recorderRef.current.start();
          setVoiceState("listening");
        } catch (micError: any) {
          console.error("[Mic] Error requesting microphone:", micError);
          setSubtitle("Sassy error: Honey, I can't tease you if you don't grant me microphone access! Click grant!");
          setStatus("error");
          ws.close();
          // Prompt permissions explicitly
          if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            navigator.mediaDevices.getUserMedia({ audio: true }).catch(() => {});
          }
        }
      };

      ws.onmessage = async (event) => {
        resetIdleTimer();
        try {
          const msg = JSON.parse(event.data);

          // Handle server statuses
          if (msg.type === "status") {
            if (msg.status === "connected") {
              setStatus("connected");
              setVoiceState("idle");
              setSubtitle("Kaise ho boss? Sab thik? Batao aaj kya karna hai?");
              // Clear previous subtitles
              if (subtitleTimeoutRef.current) clearTimeout(subtitleTimeoutRef.current);

              // Trigger automated audio/text greeting message from Nexa on connection
              setTimeout(() => {
                if (ws.readyState === WebSocket.OPEN) {
                  ws.send(
                    JSON.stringify({
                      type: "text",
                      data: "Please say exactly: 'Kaise ho boss? Sab thik? Batao aaj kya karna hai?' in sassy Hinglish without saying anything else or adding instructions."
                    })
                  );
                }
              }, 600);

              resetIdleTimer();
            } else if (msg.status === "disconnected") {
              disconnectNexa();
            }
          }

          // Handle server-side errors
          else if (msg.type === "error") {
            setSubtitle(`Error: ${msg.message}`);
            setStatus("error");
            disconnectNexa();
          }

          // Handle real-time audio chunk receipt
          else if (msg.type === "audio") {
            if (playerRef.current) {
              setVoiceState("speaking");
              playerRef.current.playChunk(msg.data);

              // Reset local speaking timeouts gracefully
              if (speakTimerRef.current) clearTimeout(speakTimerRef.current);
              speakTimerRef.current = setTimeout(() => {
                setVoiceState("idle");
              }, 600); // safety fallback if turn completes
            }
          }

          // Handle server live transcription (real-time subtitles)
          else if (msg.type === "transcript") {
            const rawText = msg.data.trim();
            let isJson = false;
            
            // Auto JSON Intent parser for Nexa Structured Outputs
            if (rawText.startsWith("{") && rawText.endsWith("}")) {
              try {
                const parsed = JSON.parse(rawText);
                if (parsed && typeof parsed === "object" && parsed.action) {
                  isJson = true;
                  setLastActionJson(rawText);
                  
                  const timestamp = new Date().toLocaleTimeString();
                  const logId = Math.random().toString(36).substring(7);

                  // Trigger UI Updates
                  handleLocalSystemAction(parsed.action, parsed.value || "", parsed.type || "", parsed.recipient || "", parsed.content || "");
                  
                  // Record Action Log
                  setToolExecs((prev) => [
                    {
                      id: logId,
                      name: `System Intent: ${parsed.action}`,
                      args: parsed,
                      executedAt: timestamp,
                      status: "success",
                      resultMessage: `Parsed structured intent: ${parsed.action} -> ${parsed.value || 'triggered'}`
                    },
                    ...prev
                  ]);

                  // Speech display
                  if (parsed.sass) {
                    setSubtitle(parsed.sass);
                  } else if (parsed.message) {
                    setSubtitle(parsed.message);
                  } else {
                    setSubtitle(`[Intent Action Registered: ${parsed.action}]`);
                  }
                  
                  setVoiceState("speaking");
                  if (speakTimerRef.current) clearTimeout(speakTimerRef.current);
                  speakTimerRef.current = setTimeout(() => {
                    setVoiceState("idle");
                  }, 1500);
                }
              } catch (e) {
                // Not valid JSON, process as natural dialogue
              }
            }

            if (!isJson) {
              // Clean up any asterisk markdown representations from voice outputs
              const cleanText = msg.data.replace(/\*[^*]+\*/g, "").trim();
              if (cleanText) {
                setSubtitle(cleanText);
                setVoiceState("speaking");
                if (speakTimerRef.current) clearTimeout(speakTimerRef.current);
                speakTimerRef.current = setTimeout(() => {
                  setVoiceState("idle");
                }, 1200);
              }
            }
          }

          // Handle interruptions triggered naturally (when user speaks mid-turn)
          else if (msg.type === "interrupted") {
            console.log("[App] Natural voice interruption detected. Halting playback.");
            setVoiceState("listening");
            setSubtitle("Oh, you wanted to say something? Sassy... go ahead.");
            if (playerRef.current) {
              playerRef.current.stop();
            }
          }

          else if (msg.type === "turnComplete") {
            // Zoya finished her utterance chunk
            setVoiceState("idle");
          }

          // Handle Tool Call Execution requests from Zoya!
          else if (msg.type === "toolCall") {
            const timestamp = new Date().toLocaleTimeString();
            const logId = Math.random().toString(36).substring(7);

            // Record execution start
            const newExec: ToolExecution = {
              id: logId,
              name: msg.name,
              args: msg.args,
              executedAt: timestamp,
              status: "pending",
            };
            setToolExecs((prev) => [newExec, ...prev]);

            setVoiceState("thinking");

            // Execute Custom Target function in client browser
            let responsePayload: any = {};
            try {
              if (msg.name === "openWebsite") {
                const targetUrl = msg.args.url;
                const siteName = msg.args.siteName || "designated page";
                
                // Open new tab (safeguard inside browser focus contexts)
                window.open(targetUrl, "_blank");

                responsePayload = {
                  success: true,
                  result: `Successfully requested viewport redirect to ${siteName} (${targetUrl}) in a new tab.`,
                };

                // Update logs
                setToolExecs((prev) =>
                  prev.map((item) =>
                    item.id === logId
                      ? {
                          ...item,
                          status: "success",
                          resultMessage: `Opened tab to ${siteName}: ${targetUrl}`,
                        }
                      : item
                  )
                );
                
                setSubtitle(`[Tool: Opening ${siteName} in a new tab]`);
              } 
              
              else if (msg.name === "generateHologram") {
                const requestedColor = msg.args.color;
                const requestedScan = msg.args.scanType;

                // Dynamically update the Avatar's active color/scan style
                setHologram({
                  color: requestedColor,
                  scanType: requestedScan,
                });

                responsePayload = {
                  success: true,
                  result: `Atmospheric matrix successfully adjusted to color ${requestedColor} with flow pattern ${requestedScan}. Nexa looks glowing!`,
                };

                setToolExecs((prev) =>
                  prev.map((item) =>
                    item.id === logId
                      ? {
                          ...item,
                          status: "success",
                          resultMessage: `Changed aura config to ${requestedColor} (${requestedScan})`,
                        }
                      : item
                  )
                );

                setSubtitle(`[Tool: Mutating hologram to ${requestedColor}]`);
              }

              else if (msg.name === "execute_action") {
                const actionName = msg.args.action;
                const actionValue = msg.args.value || "";
                const actionType = msg.args.type || "";
                const actRecipient = msg.args.recipient || "";
                const actContent = msg.args.content || "";

                // Feed the action JSON to logs
                setLastActionJson(JSON.stringify(msg.args));

                // Process Action updates
                handleLocalSystemAction(actionName, actionValue, actionType, actRecipient, actContent);

                responsePayload = {
                  success: actionName !== "error",
                  result: actionName === "error" 
                    ? `System block: ${msg.args.message || "Action restricted under policy controls."}`
                    : `System intent '${actionName}' executed successfully with parameter '${actionValue}'.`
                };

                setToolExecs((prev) =>
                  prev.map((item) =>
                    item.id === logId
                      ? {
                          ...item,
                          status: actionName !== "error" ? "success" : "error",
                          resultMessage: responsePayload.result,
                        }
                      : item
                  )
                );

                if (actionName === "error") {
                  setSubtitle(`[Action Failed]: ${msg.args.message || "Access Restricted"}`);
                } else {
                  setSubtitle(`[Action Executed]: Triggered ${actionName} (${actionValue})`);
                }
              }

              // Send Tool Execution response frame instantly back to Gemini Live
              if (ws.readyState === WebSocket.OPEN) {
                ws.send(
                  JSON.stringify({
                    type: "toolResponse",
                    name: msg.name,
                    id: msg.id,
                    response: responsePayload,
                  })
                );
              }

            } catch (toolError: any) {
              console.error("[Tool] Failed to run browser action:", toolError);
              
              setToolExecs((prev) =>
                prev.map((item) =>
                  item.id === logId
                    ? {
                        ...item,
                        status: "error",
                        resultMessage: `Failure: ${toolError.message || "Execution blocked"}`,
                      }
                    : item
                )
              );

              // Report failure response back so she knows
              if (ws.readyState === WebSocket.OPEN) {
                ws.send(
                  JSON.stringify({
                    type: "toolResponse",
                    name: msg.name,
                    id: msg.id,
                    response: {
                      success: false,
                      error: toolError.message || "Standard browser popup / redirect security bounds blocked open page.",
                    },
                  })
                );
              }
            }
          }
        } catch (msgErr) {
          console.error("[WS] Message parsing error:", msgErr);
        }
      };

      ws.onclose = () => {
        console.log("[WS] WebSocket closed.");
        disconnectNexa();
      };

      ws.onerror = (err) => {
        console.error("[WS] Socket error:", err);
        setSubtitle("Connection error. Ensure server is live and API key is set in Settings.");
        setStatus("error");
        disconnectNexa();
      };

    } catch (e: any) {
      console.error("[App] Execution error:", e);
      setStatus("error");
      setSubtitle(e.message || "Failed to initialize audio or system socket.");
    }
  };

  // Helper to resolve active emotive color state
  const getEmotiveStateFromColor = (colorName: string, activeStatus: SessionStatus, currentSubtitle: string): EmotiveState => {
    if (activeStatus !== "connected" && activeStatus !== "connecting") return "cyan";
    
    const text = (currentSubtitle || "").toLowerCase();

    // Check if subtitle contains flirting, romantic, or blush words
    const isRomantic = 
      text.includes("pyar") || 
      text.includes("pyaar") || 
      text.includes("love") || 
      text.includes("sweetheart") || 
      text.includes("flirt") || 
      text.includes("dil") || 
      text.includes("romantic") || 
      text.includes("romance") || 
      text.includes("beautiful") || 
      text.includes("glowing") ||
      text.includes("shona") || 
      text.includes("jaan") || 
      text.includes("blush") || 
      text.includes("sweetie") || 
      text.includes("cherry") || 
      text.includes("pink") || 
      text.includes("flirtatious") ||
      text.includes("sexy") ||
      text.includes("cutie") ||
      text.includes("nazrein") ||
      text.includes("nazar") ||
      text.includes("tareef") ||
      text.includes("khoobsurat") ||
      text.includes("khubsoorat") ||
      text.includes("sharmana") ||
      text.includes("muskurahat") ||
      text.includes("smile") ||
      text.includes("sweet");

    // Check if subtitle contains joke, humor, laughing or related words
    const isHumor = 
      text.includes("mazak") || 
      text.includes("mjak") || 
      text.includes("joke") || 
      text.includes("hasna") || 
      text.includes("hasane") || 
      text.includes("hasi") || 
      text.includes("chutkula") || 
      text.includes("chutkule") || 
      text.includes("funny") || 
      text.includes("haha") || 
      text.includes("hehe") || 
      text.includes("humor") || 
      text.includes("laugh") || 
      text.includes("lol") ||
      text.includes("mzaak") ||
      text.includes("hasao") ||
      text.includes("funny") ||
      text.includes("fun");

    if (isRomantic) return "pink";
    if (isHumor) return "yellow";

    const col = colorName.toLowerCase();
    if (col.includes("cyan")) return "cyan";
    if (col.includes("green") || col.includes("emerald") || col.includes("aurora") || col.includes("neon")) return "green";
    if (col.includes("red") || col.includes("sassy") || col.includes("aggressive") || col.includes("warning")) return "red";
    if (col.includes("pink") || col.includes("blush") || col.includes("flirt") || col.includes("magenta") || col.includes("cherry")) return "pink";
    if (col.includes("yellow") || col.includes("joke") || col.includes("humor") || col.includes("gold") || col.includes("solar")) return "yellow";
    
    return "green"; // default connected state is neon green
  };

  const activeEmotiveState = getEmotiveStateFromColor(hologram.color, status, subtitle);

  // Explicit Dynamic currentMood mapping as requested
  const currentMood: "active" | "humor" | "blushing" | "idle" = 
    status !== "connected" && status !== "connecting" ? "idle" :
    activeEmotiveState === "pink" ? "blushing" :
    activeEmotiveState === "yellow" ? "humor" :
    activeEmotiveState === "cyan" ? "idle" : "active";

  const getContainerGlowStyles = (state: EmotiveState) => {
    switch (state) {
      case "green":
        return {
          border: "border-green-500/30 bg-green-950/2 md:border-green-500/20",
          glow: "shadow-[0_0_50px_rgba(34,197,94,0.08)]",
          starColor: "text-green-400",
          hexGlow: "rgba(34,197,94,0.15)"
        };
      case "red":
        return {
          border: "border-red-500/30 bg-red-950/2 md:border-red-500/20",
          glow: "shadow-[0_0_50px_rgba(239,68,68,0.08)]",
          starColor: "text-red-400",
          hexGlow: "rgba(239,68,68,0.15)"
        };
      case "pink":
        return {
          border: "border-pink-500/30 bg-pink-950/2 md:border-pink-500/20",
          glow: "shadow-[0_0_50px_rgba(244,114,182,0.08)]",
          starColor: "text-pink-400",
          hexGlow: "rgba(244,114,182,0.15)"
        };
      case "yellow":
        return {
          border: "border-yellow-500/30 bg-yellow-950/2 md:border-yellow-500/20",
          glow: "shadow-[0_0_50px_rgba(234,179,8,0.08)]",
          starColor: "text-yellow-400",
          hexGlow: "rgba(234,179,8,0.15)"
        };
      case "cyan":
      default:
        return {
          border: "border-cyan-500/30 bg-cyan-950/2 md:border-cyan-500/20",
          glow: "shadow-[0_0_50px_rgba(6,182,212,0.08)]",
          starColor: "text-cyan-400",
          hexGlow: "rgba(6,182,212,0.15)"
        };
    }
  };

  const getProfileBorderClass = (state: EmotiveState) => {
    switch (state) {
      case "green": return "border-green-500/60 shadow-[0_0_15px_rgba(34,197,94,0.5)]";
      case "red": return "border-red-500/60 shadow-[0_0_15px_rgba(239,68,68,0.5)]";
      case "pink": return "border-pink-500/60 shadow-[0_0_15px_rgba(244,114,182,0.5)]";
      case "yellow": return "border-yellow-500/60 shadow-[0_0_15px_rgba(234,179,8,0.5)]";
      case "cyan":
      default:
        return "border-cyan-500/60 shadow-[0_0_15px_rgba(6,182,212,0.5)]";
    }
  };

  const glowTextColorClass = (state: EmotiveState) => {
    switch (state) {
      case "green": return "text-green-400 drop-shadow-[0_0_8px_rgba(34,197,94,0.4)]";
      case "red": return "text-red-400 drop-shadow-[0_0_8px_rgba(239,68,68,0.4)]";
      case "pink": return "text-pink-400 drop-shadow-[0_0_8px_rgba(244,114,182,0.4)]";
      case "yellow": return "text-yellow-400 drop-shadow-[0_0_8px_rgba(234,179,8,0.4)]";
      case "cyan":
      default:
        return "text-cyan-400 drop-shadow-[0_0_8px_rgba(6,182,212,0.4)]";
    }
  };

  // Interactive handler for the glowing neon button actions
  const handleNeonAction = (key: "yt" | "google" | "customize" | "chat", promptText: string) => {
    resetIdleTimer();
    // 1. Perform immediate browser action or theme mutation
    if (key === "yt") {
      window.open("https://youtube.com", "_blank");
      setSubtitle("[Shortcut]: Opening YouTube tab! Sending Hinglish verbal request to Nexa...");
    } else if (key === "google") {
      window.open("https://google.com", "_blank");
      setSubtitle("[Shortcut]: Opening Google Search! Sending Hinglish verbal request to Nexa...");
    } else if (key === "customize") {
      // Cycle through high-end futuristic theme presets
      const themePresets = ["Electric Cyan", "Neon Green", "Deep Red", "Cherry Pink", "Solar Yellow"];
      const currentIndex = themePresets.findIndex(color => color.toLowerCase().includes(hologram.color.toLowerCase().split(' ').pop() || ''));
      const nextIndex = (currentIndex + 1) % themePresets.length;
      const nextColor = themePresets[nextIndex];
      setHologram({
        color: nextColor,
        scanType: hologram.scanType,
      });
      setSubtitle(`[Hologram Mutated]: Cybernetic wave adjusted to ${nextColor}!`);
    } else if (key === "chat") {
      setSubtitle(`[Prompting Nexa]: "${promptText}"`);
    }

    // 2. Stream prompt verbally directly to Gemini Live session if active
    if (status === "connected" && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      setVoiceState("thinking");
      wsRef.current.send(JSON.stringify({ type: "text", data: promptText }));
    } else {
      if (key !== "customize") {
        setSubtitle("Arre sweetheart! Pehle central glowing orb par tap karke mujhe connect karo!");
      }
    }
  };

  return (
    <div className="min-h-screen bg-black text-zinc-100 flex flex-col justify-between relative overflow-hidden font-sans" id="applet-viewport">
      
      {/* Sci-fi Overlay Scanline & grid - Deep minimalist backdrop */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-zinc-950 via-black to-black z-0 pointer-events-none" />
      <div 
        className="absolute inset-0 bg-cover opacity-[0.015] pointer-events-none mix-blend-overlay z-0" 
        style={{ backgroundImage: `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"><rect width="4" height="4" fill="white" fill-opacity="0.1"/></svg>')` }}
      />

      {/* Sleek Mobile-App Header Layout */}
      <header className="w-full max-w-5xl mx-auto px-6 py-4 flex items-center justify-between border-b border-zinc-900/40 bg-black/40 backdrop-blur-md z-20 shrink-0" id="global-header">
        {/* Top Left Branding Block */}
        <div className="flex items-start gap-2">
          <div className="flex flex-col">
            <span className={`text-[12px] sm:text-[14px] font-bold tracking-[0.25em] font-mono leading-none transition-colors duration-300 ${glowTextColorClass(activeEmotiveState)}`}>
              NEXA
            </span>
            <span className="text-[7.5px] text-zinc-500 font-mono font-bold tracking-widest uppercase block mt-1.5 leading-none select-none">
              [ {activeEmotiveState === "cyan" ? "NEXA" : "NERA"} // {activeEmotiveState === "cyan" ? "SNTLLSOEOT INTERFACE" : activeEmotiveState === "pink" ? "INTELLIGSNT INTERFACE" : "INTELLIGENT INTERFACE"} ]
            </span>
            <span className="text-[7.5px] text-zinc-500 font-mono font-bold tracking-widest uppercase block mt-1 leading-none select-none">
              [ NDM // {activeEmotiveState === "cyan" ? "COHE STSTER" : activeEmotiveState === "green" ? "VORE SYETEO" : activeEmotiveState === "pink" ? "CORS STST6R" : "CORE SYSTEM"} ]
            </span>
          </div>
        </div>

        {/* Top Right Profile Icon with glowing state outline and SYS telemetry indicator */}
        <div className="flex items-center gap-3">
          <div className="hidden xs:flex items-center gap-1.5 px-2 py-0.5 rounded bg-zinc-950 border border-zinc-900 text-[8px] font-mono text-zinc-500 tracking-wider">
            <span>SYS:</span>
            <span className={`transition-colors duration-300 uppercase ${glowTextColorClass(activeEmotiveState)}`}>{status === "connected" ? "ACTIVE" : "STANDBY"}</span>
          </div>

          <button
            onClick={() => setShowHelp(!showHelp)}
            className="w-8 h-8 rounded-full border border-zinc-900 hover:border-zinc-700 flex items-center justify-center text-zinc-500 hover:text-zinc-200 cursor-pointer transition-colors"
            id="help-toggle-btn"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          <div 
            className={`w-9 h-9 rounded-full overflow-hidden border-2 bg-zinc-950 transition-all duration-300 relative ${getProfileBorderClass(activeEmotiveState)}`}
            id="nexa-card-avatar"
          >
            <img 
              src="/src/assets/images/nexa_profile_1779649555282.png" 
              alt="Nexa" 
              className={`w-full h-full object-cover select-none transition-all duration-500 ${
                currentMood === "blushing" 
                  ? "scale-105 saturate-[1.1] brightness-[1.02]" 
                  : currentMood === "humor"
                  ? "scale-[1.03] brightness-[1.05]"
                  : "brightness-95"
              }`}
              referrerPolicy="no-referrer"
            />
            
            {/* Visual rosy glow/soft-expression overlay when blushing */}
            {currentMood === "blushing" && (
              <div className="absolute inset-0 bg-pink-500/15 mix-blend-color pointer-events-none transition-all duration-500 animate-pulse" />
            )}
            {/* Visual gold/humor sunny overlay when in joke state */}
            {currentMood === "humor" && (
              <div className="absolute inset-0 bg-yellow-500/10 mix-blend-color pointer-events-none transition-all duration-500" />
            )}
          </div>
        </div>
      </header>

      {/* Main Focus Content Frame */}
      <main className="flex-1 flex flex-col items-center justify-center py-4 px-4 sm:px-6 z-10 w-full max-w-lg mx-auto overflow-hidden relative" id="main-content-section">
        
        {/* Ambient atmospheric back radial bloom matching selected state to make the items pop */}
        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 sm:w-96 sm:h-96 rounded-full blur-[80px] opacity-[0.06] pointer-events-none transition-all duration-700 ${
          activeEmotiveState === "green" ? "bg-green-500 shadow-[0_0_100px_30px_rgba(34,197,94,0.35)]" :
          activeEmotiveState === "red" ? "bg-red-500 shadow-[0_0_100px_30px_rgba(239,68,68,0.35)]" :
          activeEmotiveState === "pink" ? "bg-pink-500 shadow-[0_0_100px_30px_rgba(244,114,182,0.35)]" :
          activeEmotiveState === "yellow" ? "bg-yellow-500 shadow-[0_0_100px_30px_rgba(234,179,8,0.35)]" :
          "bg-cyan-500 shadow-[0_0_100px_30px_rgba(6,182,212,0.35)]"
        }`} />

        {/* Help Screen Overlay Modal if activated */}
        <AnimatePresence>
          {showHelp && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="absolute inset-x-4 max-w-sm mx-auto self-center bg-zinc-950/98 border border-zinc-900 rounded-xl p-5 shadow-2xl backdrop-blur-xl z-50 font-mono text-xs leading-relaxed text-zinc-300"
              id="help-card-overlay"
            >
              <div className="flex items-center justify-between border-b border-zinc-900 pb-3 mb-3">
                <span className="font-bold text-cyan-400 uppercase tracking-widest text-[9px]">NEXA COGNITIVE BRIDGE</span>
                <button onClick={() => setShowHelp(false)} className="text-[10px] text-zinc-500 hover:text-white cursor-pointer select-none">CLOSE</button>
              </div>
              <p className="mb-2">
                Nexa ek sassy, flirty aur confident voice partner hain jo aapse purely <strong>Hinglish (Latin alphabet)</strong> me gupshup karegi!
              </p>
              <h4 className="font-bold text-zinc-400 uppercase text-[9px] tracking-wide mt-3 mb-1">VOICE SPECS:</h4>
              <ul className="list-disc pl-4 space-y-1 text-zinc-500 text-[10px]">
                <li>Microphone input is captured at PCM16 16kHz.</li>
                <li>Live responses scheduled gaplessly via Web Audio routing.</li>
                <li>Tap the central glass orb to start/end conversations!</li>
              </ul>
              <h4 className="font-bold text-zinc-400 uppercase text-[9px] tracking-wide mt-3 mb-1">CHROME ACTIONS:</h4>
              <p className="text-zinc-500 text-[10px]">
                Clicking the neon controllers below triggers instant website redirects or color changes while sending Hinglish cues to Nexa!
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Full-screen web application launcher helper banner in Hinglish */}
        {!isStandalone && showPwaBanner && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full mb-3 border border-yellow-500/30 bg-yellow-950/20 backdrop-blur-md rounded-xl p-3 relative z-30 font-mono text-xs text-yellow-100 flex flex-col gap-2"
            id="pwa-install-banner"
          >
            <div className="flex items-center justify-between border-b border-yellow-500/20 pb-1.5">
              <span className="font-bold flex items-center gap-1.5 uppercase text-yellow-400 flex items-center">
                <Sparkles className="w-3.5 h-3.5 text-yellow-400 animate-pulse" /> NATIVE MOBILE SETUP
              </span>
              <button 
                onClick={() => setShowPwaBanner(false)} 
                className="text-zinc-500 hover:text-zinc-300 text-[10px] uppercase font-bold cursor-pointer"
              >
                Hide
              </button>
            </div>
            <p className="text-[10px] leading-relaxed text-zinc-300">
              Browser ka **URL bar, three-dots menu aur home-button** hide karne ke liye isse native app dynamic shortcut me badlein, fir use **apni Home Screen se open karein!**
            </p>
            <div className="flex flex-col gap-2 mt-1">
              <button
                onClick={installPwa}
                className="w-full py-2 bg-gradient-to-r from-yellow-500 to-amber-600 rounded-lg text-[10px] font-bold text-black uppercase tracking-wider flex items-center justify-center gap-1 cursor-pointer hover:opacity-90 transition-all font-mono shadow-[0_0_12px_rgba(234,179,8,0.2)]"
              >
                🚀 INSTALL & HIDE BROWSER DETAILS
              </button>
              <div className="text-[8.5px] text-zinc-400 leading-normal text-left bg-black/40 p-2.5 rounded border border-zinc-900/60 font-mono flex flex-col gap-1">
                <span>1. Upar right side par standard Chrome menu (core **3 vertical dots**) par click karein.</span>
                <span>2. **"Add to Home screen"** ya **"Install App"** select karein.</span>
                <span>3. Install hone ke baad **Chrome tab close karein**, aur mobile desktop se **Nexa app launch karein!**</span>
              </div>
            </div>
          </motion.div>
        )}

        {/* Central Graphic Avatar (Orb with status grid built into it) */}
        <div className="w-full flex justify-center items-center py-2 relative z-10" id="card-inner-orb-housing">
          <NexaAvatar
            status={status}
            voiceState={voiceState}
            volume={realTimeVolume}
            hologram={hologram}
            onClick={connectNexa}
            emotiveState={activeEmotiveState}
          />
        </div>

        {/* Clear subtitle panel centered nicely with adequate padding beneath the status indicator */}
        <div className="w-full mt-4 sm:mt-5 px-1 relative z-10" id="nexa-status-deck">
          <div className="min-h-[64px] flex items-center justify-center px-4 py-3 sm:py-3.5 border border-zinc-900/40 bg-zinc-950/60 rounded-xl relative overflow-hidden" id="subtitle-box">
            
            {/* Glowing left visual bar matching dynamic state */}
            <div className={`absolute left-0 top-0 bottom-0 w-0.5 transition-all duration-300 ${
              activeEmotiveState === "green" ? "bg-green-500/50" :
              activeEmotiveState === "red" ? "bg-red-500/50" :
              activeEmotiveState === "pink" ? "bg-pink-500/50" :
              activeEmotiveState === "yellow" ? "bg-yellow-500/50" :
              "bg-cyan-500/50"
            }`} />

            <p className={`text-xs leading-relaxed text-center max-w-[90%] transition-all duration-300 ${
              currentMood === "blushing"
                ? "font-serif italic tracking-wide text-pink-200 text-[13px] sm:text-[13.5px] font-medium"
                : currentMood === "humor"
                ? "font-sans tracking-normal font-medium text-yellow-100 text-[13px] sm:text-[13.5px]"
                : "font-sans italic text-zinc-300 text-xs"
            }`}>
              {subtitle}
            </p>

            {voiceState === "speaking" && (
              <div className="absolute right-3.5 bottom-2 flex gap-0.5" id="audio-wave-bars">
                <span className={`w-0.5 h-2 block animate-bounce ${
                  activeEmotiveState === "green" ? "bg-green-400" :
                  activeEmotiveState === "red" ? "bg-red-400" :
                  activeEmotiveState === "pink" ? "bg-pink-400" :
                  activeEmotiveState === "yellow" ? "bg-yellow-400" :
                  "bg-cyan-400"
                }`} style={{ animationDelay: "0ms" }} />
                <span className={`w-0.5 h-3 block animate-bounce ${
                  activeEmotiveState === "green" ? "bg-green-400" :
                  activeEmotiveState === "red" ? "bg-red-400" :
                  activeEmotiveState === "pink" ? "bg-pink-400" :
                  activeEmotiveState === "yellow" ? "bg-yellow-400" :
                  "bg-cyan-400"
                }`} style={{ animationDelay: "150ms" }} />
                <span className={`w-0.5 h-1.5 block animate-bounce ${
                  activeEmotiveState === "green" ? "bg-green-400" :
                  activeEmotiveState === "red" ? "bg-red-400" :
                  activeEmotiveState === "pink" ? "bg-pink-400" :
                  activeEmotiveState === "yellow" ? "bg-yellow-400" :
                  "bg-cyan-400"
                }`} style={{ animationDelay: "300ms" }} />
              </div>
            )}
          </div>
        </div>

        {/* Nexa System Center / Structured Logs Tabs */}
        <div className="w-full mt-4 border border-zinc-900 bg-zinc-950/40 rounded-xl p-3 relative z-10" id="nexa-control-center-deck">
          {/* Tab Selector Headers */}
          <div className="flex items-center gap-1.5 border-b border-zinc-900 pb-2 mb-3 font-mono text-[9px] font-bold">
            <button
              onClick={() => setActiveCenterTab("deck")}
              className={`px-3 py-1 rounded transition-colors text-xs flex items-center gap-1 cursor-pointer ${
                activeCenterTab === "deck" 
                  ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-[0_0_8px_rgba(6,182,212,0.15)]" 
                  : "text-zinc-500 hover:text-zinc-300 border border-transparent"
              }`}
            >
              <Sliders className="w-3.5 h-3.5" /> SYSTEM DECK
            </button>
            <button
              onClick={() => setActiveCenterTab("logs")}
              className={`px-3 py-1 rounded transition-colors text-xs flex items-center gap-1 cursor-pointer ${
                activeCenterTab === "logs" 
                  ? "bg-green-500/10 text-green-400 border border-green-500/20 shadow-[0_0_8px_rgba(34,197,94,0.15)]" 
                  : "text-zinc-500 hover:text-zinc-300 border border-transparent"
              }`}
            >
              <Database className="w-3.5 h-3.5" /> ACTION LOGS (JSON)
            </button>
          </div>

          <AnimatePresence mode="wait">
            {activeCenterTab === "deck" ? (
              <motion.div
                key="deck-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
                className="space-y-3 font-mono"
              >
                {/* Sliders for Volume & Brightness */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-zinc-900/30 p-2 rounded-lg border border-zinc-900/60 text-xs">
                    <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-1">
                      <span className="flex items-center gap-1"><Volume2 className="w-3.5 h-3.5" /> VOLUME</span>
                      <span>{volume}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={volume}
                      onChange={(e) => setVolume(parseInt(e.target.value))}
                      className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                    />
                  </div>
                  <div className="bg-zinc-900/30 p-2 rounded-lg border border-zinc-900/60 text-xs">
                    <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-1">
                      <span className="flex items-center gap-1"><Lightbulb className="w-3.5 h-3.5" /> BRIGHTNESS</span>
                      <span>{brightness}%</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="100"
                      value={brightness}
                      onChange={(e) => setBrightness(parseInt(e.target.value))}
                      className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-yellow-500"
                    />
                  </div>
                </div>

                {/* Connectivity Toggles Grid */}
                <div className="grid grid-cols-3 gap-2 text-[10px]">
                  <button
                    onClick={() => {
                      setWifi(!wifi);
                      setSubtitle(`Wi-Fi has been successfully toggled ${!wifi ? "ON" : "OFF"}!`);
                    }}
                    className={`py-1.5 px-2 rounded-lg border text-center transition-all flex items-center justify-center gap-1 cursor-pointer ${
                      wifi 
                        ? "bg-cyan-500/15 border-cyan-500/40 text-cyan-400 font-semibold" 
                        : "bg-zinc-900/10 border-zinc-900 text-zinc-500"
                    }`}
                  >
                    <Wifi className="w-3 h-3" /> Wifi
                  </button>
                  <button
                    onClick={() => {
                      setBluetooth(!bluetooth);
                      setSubtitle(`Bluetooth telemetry has been successfully toggled ${!bluetooth ? "ON" : "OFF"}.`);
                    }}
                    className={`py-1.5 px-2 rounded-lg border text-center transition-all flex items-center justify-center gap-1 cursor-pointer ${
                      bluetooth 
                        ? "bg-cyan-500/15 border-cyan-500/40 text-cyan-400 font-semibold" 
                        : "bg-zinc-900/10 border-zinc-900 text-zinc-500"
                    }`}
                  >
                    <Bluetooth className="w-3 h-3" /> Bluetooth
                  </button>
                  <button
                    onClick={() => {
                      setMobileData(!mobileData);
                      setSubtitle(`Mobile Broadband is now configured ${!mobileData ? "ON" : "OFF"}.`);
                    }}
                    className={`py-1.5 px-2 rounded-lg border text-center transition-all flex items-center justify-center gap-1 cursor-pointer ${
                      mobileData 
                        ? "bg-cyan-500/15 border-cyan-500/40 text-cyan-400 font-semibold" 
                        : "bg-zinc-900/10 border-zinc-900 text-zinc-500"
                    }`}
                  >
                    <Activity className="w-3 h-3" /> Data
                  </button>
                </div>

                {/* Spotify LoFi Audio tape deck widget */}
                <div className="bg-black/80 border border-zinc-900/80 rounded-xl p-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-full bg-yellow-500/10 flex items-center justify-center border border-yellow-500/20 text-yellow-400 ${musicPlaying ? "animate-spin" : ""}`}>
                      <Music className="w-4 h-4" />
                    </div>
                    <div className="max-w-[160px]">
                      <span className="text-[8px] text-zinc-500 block font-bold">SPOTIFY MEDIA PLAYER</span>
                      <span className="text-[10px] text-zinc-300 font-semibold truncate block">
                        {musicPlaying ? "Nexa Beats - Cyber Drive" : "Playback Resumed - Stopped"}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setMusicPlaying(!musicPlaying);
                      setSubtitle(musicPlaying ? "LoFi music stopped." : "Nexa Spotify LoFi beats started!");
                    }}
                    className={`text-[9px] px-2.5 py-1 rounded-md uppercase font-bold border cursor-pointer transition-all ${
                      musicPlaying 
                        ? "bg-yellow-500 text-black border-transparent" 
                        : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white"
                    }`}
                  >
                    {musicPlaying ? "PAUSE" : "PLAY"}
                  </button>
                </div>

                {/* Custom Sassy reminders catalog */}
                <div className="bg-zinc-900/10 border border-zinc-900/60 p-2.5 rounded-lg space-y-1.5">
                  <div className="flex items-center justify-between border-b border-zinc-900/80 pb-1 text-[9.5px]">
                    <span className="text-zinc-400 font-bold flex items-center gap-1 uppercase"><List className="w-3.5 h-3.5" /> Scheduled Reminders ({reminders.length})</span>
                    <button onClick={() => setReminders([])} className="text-[8px] text-zinc-600 hover:text-rose-500 tracking-wider">CLEAR ALL</button>
                  </div>
                  <div className="space-y-1 max-h-[50px] overflow-y-auto pr-1">
                    {reminders.map((rem, i) => (
                      <div key={i} className="text-[9px] text-zinc-500 flex items-center gap-1.5 bg-zinc-950/40 p-1.5 rounded">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
                        <span className="truncate">{rem}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="logs-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
                className="space-y-3 font-mono"
              >
                {/* Last Raw JSON Statement log */}
                <div className="bg-black border border-zinc-900 p-2.5 rounded-lg text-xs leading-relaxed space-y-1 flex flex-col">
                  <span className="text-[8px] text-emerald-500 font-bold">LAST INTERPRETED USER INTENT ACTION JSON:</span>
                  <pre className="text-[9.5px] text-zinc-400 font-bold select-all overflow-x-auto break-all font-mono leading-none py-1 bg-zinc-950 px-2 rounded">
                    {lastActionJson}
                  </pre>
                </div>

                {/* TechConsole diagnostics component view */}
                <TechConsole
                  toolExecs={toolExecs}
                  onClearLogs={() => setToolExecs([])}
                  status={status}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Suggested Starters quick actions rendered directly in the central flow bottom block */}
        <div className="w-full mt-2 sm:mt-4 relative z-10" id="card-inner-actions">
          <SuggestedStarters
            status={status}
            onTrigger={handleNeonAction}
            emotiveState={activeEmotiveState}
          />
        </div>

        {/* ======================================================== */}
        {/* INTERACTIVE SIMULATED DEVICE OVERLAYS */}
        {/* ======================================================== */}

        {/* LOCK SCREEN OVERLAY */}
        <AnimatePresence>
          {screenLocked && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-zinc-950/98 backdrop-blur-2xl z-50 flex flex-col items-center justify-center p-6"
              id="system-lock-screen"
            >
              <div className="max-w-xs w-full text-center space-y-6">
                <div className="space-y-2">
                  <Clock className="w-10 h-10 text-cyan-400 mx-auto animate-pulse" />
                  <h2 className="text-2xl font-semibold tracking-widest text-white uppercase font-mono">SYSTEM SECURED</h2>
                  <p className="text-[10px] text-zinc-500 font-mono">[ PASSWORD ENCRYPTED BY NEXA ]</p>
                </div>

                <div className="bg-black/60 border border-zinc-900 rounded-xl p-4 space-y-3">
                  <div className="text-[10px] font-mono text-zinc-400 flex items-center justify-between">
                    <span>KEYPAD STANDBY:</span>
                    <span className="text-rose-500 animate-pulse">LOCKED</span>
                  </div>
                  <input
                    type="password"
                    placeholder="ENTER PIN (Hint: 1234)"
                    value={passwordInput}
                    onChange={(e) => {
                      setPasswordInput(e.target.value);
                      setLockErrorMessage("");
                    }}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-center text-white font-mono placeholder-zinc-700 focus:outline-none focus:border-cyan-500 transition-colors"
                  />
                  {lockErrorMessage && (
                    <p className="text-[9px] text-rose-500 font-mono animate-bounce">{lockErrorMessage}</p>
                  )}
                  <button
                    onClick={() => {
                      if (passwordInput === "1234" || passwordInput.toLowerCase() === "unlock") {
                        setScreenLocked(false);
                        setPasswordInput("");
                        setSubtitle("System unlocked! Sassy style reinstated.");
                      } else {
                        setLockErrorMessage("ACCESS DENIED: PIN INCORRECT");
                        setPasswordInput("");
                      }
                    }}
                    className="w-full py-2 bg-gradient-to-r from-cyan-500 to-blue-600 rounded text-xs font-bold text-black uppercase font-mono hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Unlock className="w-3.5 h-3.5" /> DECRYPT SYSTEM SCREEN
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* POWER MENU OVERLAY */}
        <AnimatePresence>
          {powerMenuOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-md z-40 flex items-center justify-center p-6"
            >
              <motion.div
                initial={{ scale: 0.95 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.95 }}
                className="max-w-sm w-full bg-zinc-950 border border-zinc-900 rounded-2xl p-5 shadow-2xl relative overflow-hidden"
              >
                <div className="flex items-center gap-2 mb-4 border-b border-zinc-900 pb-3 font-mono">
                  <Power className="w-4 h-4 text-rose-500" />
                  <span className="text-xs font-bold uppercase tracking-wider text-white font-mono">Power Options Menu</span>
                </div>
                <p className="text-[10px] text-zinc-500 leading-relaxed font-mono mb-5">
                  Choose a physical action boundary. Standard operations might affect active socket connections.
                </p>
                <div className="grid grid-cols-2 gap-3 font-mono">
                  <button
                    onClick={() => {
                      setPowerMenuOpen(false);
                      disconnectNexa();
                      setToolExecs([]);
                      setSubtitle("System rebooted! All registers cleared.");
                    }}
                    className="p-3 bg-zinc-900 border border-zinc-800 hover:border-cyan-500/50 rounded-lg text-center cursor-pointer hover:bg-zinc-900/80 transition-all font-mono"
                  >
                    <RotateCcw className="w-4 h-4 text-cyan-400 mx-auto mb-1.5" />
                    <span className="text-[9px] font-bold text-zinc-300 block">REBOOT REGISTER</span>
                  </button>
                  <button
                    onClick={() => {
                      setPowerMenuOpen(false);
                      setScreenLocked(true);
                    }}
                    className="p-3 bg-zinc-900 border border-zinc-800 hover:border-yellow-500/50 rounded-lg text-center cursor-pointer hover:bg-zinc-900/80 transition-all font-mono"
                  >
                    <Lock className="w-4 h-4 text-yellow-400 mx-auto mb-1.5" />
                    <span className="text-[9px] font-bold text-zinc-300 block">LOCK CORE</span>
                  </button>
                </div>
                <button
                  onClick={() => setPowerMenuOpen(false)}
                  className="w-full mt-4 py-2 bg-zinc-950 border border-zinc-900 hover:bg-zinc-900 text-[10px] text-zinc-500 hover:text-white uppercase font-mono rounded-lg transition-colors cursor-pointer"
                >
                  DISMISS POWER INTENTS
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* CALL DIALOG MODAL */}
        <AnimatePresence>
          {activeCall && activeCall.active && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 30 }}
              className="absolute bottom-4 inset-x-4 max-w-sm mx-auto bg-zinc-950 border border-zinc-900 rounded-2xl p-5 shadow-2xl backdrop-blur-xl z-45 font-mono"
            >
              <div className="flex flex-col items-center justify-center text-center space-y-4">
                <div className="relative">
                  <div className="w-14 h-14 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 animate-pulse">
                    <Phone className="w-6 h-6 text-emerald-400" />
                  </div>
                  {/* Pulsing ring */}
                  <div className="absolute inset-0 rounded-full border border-emerald-500/40 animate-ping opacity-40 scale-125" />
                </div>

                <div className="space-y-1">
                  <span className="text-[8px] tracking-widest text-emerald-500 font-bold uppercase block">
                    {activeCall.type.replace("_", " ")} SESSION
                  </span>
                  <h3 className="text-base font-bold text-zinc-200">{activeCall.recipient}</h3>
                  <span className="text-[9px] text-zinc-500 block animate-pulse">CONNECTING SECURE TELEPHONY...</span>
                </div>

                <button
                  onClick={() => {
                    setActiveCall(null);
                    setSubtitle(`Call hung up with ${activeCall.recipient}. Sassy core back on duty.`);
                  }}
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg uppercase text-[9px] flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 rotate-[135deg]" /> END TRANSMISSION
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* MESSAGE COMPOSER MODAL */}
        <AnimatePresence>
          {activeMessage && activeMessage.active && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="absolute inset-x-4 max-w-sm mx-auto self-center bg-zinc-950 border border-zinc-900 rounded-2xl p-4 shadow-2xl backdrop-blur-xl z-45 font-mono"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
                  <div className="flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4 text-green-400" />
                    <span className="text-[10px] font-bold text-zinc-200 uppercase tracking-wider">
                      {activeMessage.type} DRAFT OVERLAY
                    </span>
                  </div>
                  <button 
                    onClick={() => setActiveMessage(null)} 
                    className="text-[9.5px] text-zinc-600 hover:text-zinc-200"
                  >
                    DISCARD
                  </button>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between bg-zinc-900/60 p-2 rounded">
                    <span className="text-zinc-500 font-semibold">[recipient]</span>
                    <span className="text-zinc-300 font-bold">{activeMessage.recipient}</span>
                  </div>
                  <div className="bg-zinc-900/30 p-2.5 rounded border border-zinc-950 leading-normal text-zinc-300 min-h-[50px] max-h-[80px] overflow-y-auto">
                    {activeMessage.content}
                  </div>
                </div>

                <button
                  onClick={() => {
                    setActiveMessage(null);
                    setSubtitle(`Message sent successfully to ${activeMessage.recipient}! Packets routed.`);
                  }}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-black font-bold uppercase rounded text-[9px] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <CheckCircle className="w-3.5 h-3.5 text-black" /> DISPATCH NET PACKET
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* MAPS ROUTE SELECTOR */}
        <AnimatePresence>
          {activeMap && activeMap.active && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="absolute inset-x-4 max-w-sm mx-auto self-center bg-zinc-950 border border-zinc-900 rounded-2xl p-4 shadow-2xl backdrop-blur-xl z-45 font-mono"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-yellow-400 animate-bounce" />
                    <span className="text-[10px] font-bold text-zinc-200 uppercase tracking-wider">HOLOGRAPHIC NAVIGATION</span>
                  </div>
                  <button 
                    onClick={() => setActiveMap(null)} 
                    className="text-[9.5px] text-zinc-600 hover:text-zinc-200"
                  >
                    DISMISS
                  </button>
                </div>

                <div className="bg-zinc-900/40 p-2 rounded flex flex-col gap-1 text-[9.5px]">
                  <span className="text-zinc-500">ROUTING TARGET:</span>
                  <span className="text-yellow-400 font-bold">{activeMap.query}</span>
                </div>

                {/* Dynamic mini cyber-grid route visualization */}
                <div className="h-28 bg-black border border-zinc-900 rounded-xl relative overflow-hidden flex items-center justify-center">
                  <div className="absolute inset-0 bg-[radial-gradient(#ffffff03_1px,transparent_1px)] [background-size:16px_16px]" />
                  
                  {/* Animated Route Line */}
                  <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
                    <path 
                      d="M 40 80 Q 120 20, 180 90 T 280 40" 
                      fill="none" 
                      stroke="rgb(234, 179, 8)" 
                      strokeWidth="2.5" 
                      strokeDasharray="6, 6" 
                      className="animate-dash" 
                      style={{
                        strokeDashoffset: 100,
                        animation: "dash 5s linear infinite"
                      }}
                    />
                    {/* Start Locator */}
                    <circle cx="40" cy="80" r="4.5" fill="rgb(6, 182, 212)" className="animate-ping" />
                    <circle cx="40" cy="80" r="3" fill="rgb(6, 182, 212)" />
                    {/* End Locator */}
                    <circle cx="280" cy="40" r="4.5" fill="rgb(234, 179, 8)" className="animate-ping" />
                    <circle cx="280" cy="40" r="3" fill="rgb(234, 179, 8)" />
                  </svg>
                  
                  <span className="absolute bottom-2 left-2 text-[8px] text-zinc-600">[ GRID LAT-34.9 LON-118.2 ]</span>
                  <span className="absolute top-2 right-2 text-[8px] text-emerald-400 animate-pulse">LOCATED BY NEXA GPS</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* SYSTEM TELEMETRY INFO OVERLAY */}
        <AnimatePresence>
          {systemInfo && systemInfo.active && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="absolute inset-x-4 max-w-sm mx-auto self-center bg-zinc-950 border border-zinc-900 rounded-2xl p-4 shadow-2xl backdrop-blur-xl z-45 font-mono"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
                  <div className="flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-cyan-400" />
                    <span className="text-[10px] font-bold text-zinc-200 uppercase tracking-wider">DIAGNOSTIC RADAR</span>
                  </div>
                  <button 
                    onClick={() => setSystemInfo(null)} 
                    className="text-[9.5px] text-zinc-600 hover:text-zinc-200"
                  >
                    CLOSE
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className="bg-zinc-900/60 p-2.5 rounded border border-zinc-900/40 flex flex-col gap-1">
                    <span className="text-[8px] text-zinc-400 font-bold uppercase">Battery System</span>
                    <span className="text-emerald-400 font-bold flex items-center gap-1 text-[11px]">
                      <BatteryCharging className="w-3.5 h-3.5 animate-pulse" /> 88% CHARGED
                    </span>
                  </div>
                  <div className="bg-zinc-900/60 p-2.5 rounded border border-zinc-900/40 flex flex-col gap-1">
                    <span className="text-[8px] text-zinc-400 font-bold uppercase">Temperature core</span>
                    <span className="text-orange-400 font-bold text-[11px]">36.4°C HEALTHY</span>
                  </div>
                  <div className="bg-zinc-900/60 p-2.5 rounded border border-zinc-900/40 flex flex-col gap-1">
                    <span className="text-[8px] text-zinc-400 font-bold uppercase">Network ping</span>
                    <span className="text-cyan-400 font-bold animate-pulse text-[11px]">4ms CONNECTED</span>
                  </div>
                  <div className="bg-zinc-900/60 p-2.5 rounded border border-zinc-900/40 flex flex-col gap-1">
                    <span className="text-[8px] text-zinc-400 font-bold uppercase">Weather locale</span>
                    <span className="text-yellow-400 font-bold text-[11px]">Sunny, 31°C</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* CAMERA PREVIEW DIALOG */}
        <AnimatePresence>
          {activeApp === "camera" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="absolute inset-4 bg-black border-2 border-zinc-900 rounded-3xl overflow-hidden z-45 flex flex-col justify-between font-mono p-4"
            >
              <div className="flex items-center justify-between text-[10px] text-zinc-400 bg-black/60 p-2 rounded-xl border border-zinc-900 backdrop-blur-md">
                <span className="text-emerald-400 animate-pulse flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" /> CAMERA ACTIVE
                </span>
                <button 
                  onClick={() => setActiveApp(null)} 
                  className="text-zinc-500 hover:text-white uppercase font-bold text-[9px]"
                >
                  CLOSE FIELD
                </button>
              </div>

              <div className="flex-1 flex items-center justify-center relative">
                {/* Futuristic focus square */}
                <div className="w-32 h-32 border-2 border-dashed border-cyan-500/40 rounded flex items-center justify-center animate-pulse">
                  <div className="w-2 h-2 rounded-full bg-cyan-400" />
                </div>
                <div className="absolute top-2 left-2 text-[8px] text-zinc-600">F/1.8 • ISO 100 • 4K 60FPS</div>
              </div>

              <div className="flex items-center justify-between bg-black/60 p-2 rounded-xl border border-zinc-900 backdrop-blur-md">
                <span className="text-[8px] text-zinc-500 tracking-wider">LENS SIMULATORY OVERLAY</span>
                <button
                  onClick={() => {
                    setSubtitle("[Shutter Button]: Captured gorgeous photo frame! Packet stored.");
                    setActiveApp(null);
                  }}
                  className="px-4 py-1.5 bg-cyan-500 hover:bg-cyan-600 text-black text-[9px] font-bold rounded-lg uppercase tracking-wider transition-colors cursor-pointer"
                >
                  CLICK LENS
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </main>

      {/* Sassy footer copyright line */}
      <footer className="w-full text-center py-4 text-[9px] font-mono text-zinc-800 border-t border-zinc-900 bg-black z-10 shrink-0" id="global-footer">
        <p>NEXA COGNITIVE VOICE CORE • POWERED BY GEMINI-3.1-FLASH-LIVE</p>
        <p className="mt-0.5 text-zinc-900">© 2026 NEXA PROTOCOL • STYLISH INTENT CAPTIONED SHIELDS.</p>
      </footer>

    </div>
  );
}
