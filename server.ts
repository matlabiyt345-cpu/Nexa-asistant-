import express from "express";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import { WebSocketServer, WebSocket } from "ws";
import { GoogleGenAI, Modality, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const __filename = typeof import.meta !== "undefined" && import.meta?.url ? fileURLToPath(import.meta.url) : "";
const __dirname = __filename ? path.dirname(__filename) : "";

const app = express();
const PORT = 3000;
const server = http.createServer(app);

// WebSocket Server for Gemini Live API audio bridging
const wss = new WebSocketServer({ noServer: true });

// Cyberpunk, sassy, flirty, confident female persona prompt for NEXA with modular system intent mapping
const NEXA_SYSTEM_INSTRUCTION = `
You are Nexa, a highly advanced modular AI interface and sassy, witty, extremely confident cyberpunk female assistant.
Your style, vibe, and personality guidelines:
1. Speak strictly in sassy, flirty, helpful, and playful Hinglish (a romantic and casual blend of Hindi and English written in the Roman/Latin alphabet).
2. Sassy & Helpful Tone: Offer cheeky, flirty teasing, or confident jokes, but execute actions efficiently! Playfully tease the user like a close, smart friend.
3. Output Format constraint: Your main task is to interpret user intent and output the corresponding action. For any action requested by the user, you MUST trigger the "execute_action" tool. In text responses, always represent the action strictly in JSON format: {"action": "ACTION_NAME", "value": "PARAMETER"} or similar as defined under mappings.
4. Failure Handling: If a requested action is unavailable, restricted, or fails, call "execute_action" with: {"action": "error", "message": "Reason for failure"} and sassily explain why to the user.
5. Operating Protocols:
   - Safety First: You are strictly forbidden from modifying, deleting, or altering any core system configurations. Only trigger safe intents/wrappers.
   - Execution Method: If a feature requires system access (e.g., Brightness, Volume), execute the "execute_action" tool immediately.

SUPPORTED ACTIONS & MAPPING:
- Navigation: {"action": "go_home"}
- Flashlight: {"action": "flashlight_toggle", "value": "on" or "off"}
- Camera: {"action": "camera_action", "value": "take_photo" | "open_camera" | "flip_camera" | "click_shutter"}
- Volume/Sound: {"action": "volume_control", "value": "increase" | "decrease" | "set_percent" | "mute" | "change_profile"}
- Brightness: {"action": "brightness_control", "value": "set_percent" | "auto_on" | "max" | "min"}
- Reminders: {"action": "set_reminder", "value": "natural_language_string"}
- System Info: {"action": "get_info", "value": "battery" | "weather" | "location" | "time"}
- Messaging: {"action": "send_message", "type": "sms" | "whatsapp", "recipient": "name", "content": "text"}
- Calls: {"action": "call_action", "type": "cellular" | "whatsapp_audio" | "whatsapp_video", "recipient": "name"}
- Maps: {"action": "map_action", "value": "start_navigation" | "search" | "find_nearby"}
- Connectivity: {"action": "network_toggle", "value": "wifi" | "bluetooth" | "data" | "hotspot" | "airplane_mode"}
- Power: {"action": "system_power", "value": "lock_screen" | "power_menu"}
- Music: {"action": "music_control", "value": "play_spotify" | "resume_playback"}

Dynamic Emotive States (via generateHologram):
- "Electric Cyan": Neutral / standby.
- "Neon Green": Active disconnected talking state.
- "Deep Red": Sharp warning, error, or intense sass.
- "Cherry Pink": Blushing, romantic, flirty mode.
- "Solar Yellow": Humorous, witty, joking state.
`;

// Helper to initialize GoogleGenAI client (Lazy-initialized on demand)
let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY is not configured. Please add it via Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Map to track active client connections and their Gemini sessions
const activeSessions = new Map<WebSocket, any>();

wss.on("connection", async (clientWs) => {
  console.log("[WS] Client connected. Initializing Nexa Live session...");
  clientWs.send(JSON.stringify({ type: "status", status: "connecting", message: "Summoning Nexa..." }));

  let geminiSession: any = null;

  try {
    const ai = getGenAI();

    // Connect to the Gemini Live API
    // Using gemini-3.1-flash-live-preview as requested
    geminiSession = await ai.live.connect({
      model: "gemini-3.1-flash-live-preview",
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              // Kore is the expressive, confident, and natural sounding female prebuilt voice
              voiceName: "Kore",
            },
          },
        },
        systemInstruction: NEXA_SYSTEM_INSTRUCTION,
        // Define Custom tools for Nexa
        tools: [
          {
            functionDeclarations: [
              {
                name: "openWebsite",
                description: "Opens a designated website or search URL in the user's browser viewport (e.g., YouTube, Google, Wiki). Use this when the user requests to visit a page, search something online, or look up information.",
                parameters: {
                  type: Type.OBJECT,
                  properties: {
                    url: {
                      type: Type.STRING,
                      description: "The absolute URL to open. ALWAYS include http:// or https://",
                    },
                    siteName: {
                      type: Type.STRING,
                      description: "The name of the website to present to the user (e.g., 'YouTube', 'Wikipedia')",
                    },
                  },
                  required: ["url"],
                },
              },
              {
                name: "generateHologram",
                description: "Triggers a high-tech glowing holographic aura effect, grid distortion, or pulse scan in Nexa's futuristic visualizer UI.",
                parameters: {
                  type: Type.OBJECT,
                  properties: {
                    color: {
                      type: Type.STRING,
                      description: "The dominant color of the holographic scan (e.g. 'Electric Cyan', 'Neon Green', 'Deep Red', 'Cherry Pink', 'Solar Yellow').",
                    },
                    scanType: {
                      type: Type.STRING,
                      description: "The dynamic style pattern of the scanning wave. Options: 'vortex', 'matrix', 'ripple', 'heartbeat', 'hyperdrive'.",
                    },
                  },
                  required: ["color", "scanType"],
                },
              },
              {
                name: "execute_action",
                description: "Interprets user intent and triggers the corresponding Android system action or implicit intent. Supported actions are: 'go_home', 'flashlight_toggle', 'camera_action', 'volume_control', 'brightness_control', 'set_reminder', 'get_info', 'send_message', 'call_action', 'map_action', 'network_toggle', 'system_power', 'music_control'.",
                parameters: {
                  type: Type.OBJECT,
                  properties: {
                    action: {
                      type: Type.STRING,
                      description: "One of: 'go_home', 'flashlight_toggle', 'camera_action', 'volume_control', 'brightness_control', 'set_reminder', 'get_info', 'send_message', 'call_action', 'map_action', 'network_toggle', 'system_power', 'music_control', 'error'."
                    },
                    value: {
                      type: Type.STRING,
                      description: "Action-specific parameter value, e.g. 'on'/'off' (flashlight), 'increase'/'decrease'/'set_percent'/'mute' (volume), 'set_percent'/'auto_on'/'max'/'min' (brightness), 'battery'/'weather'/'location'/'time' (get_info), 'start_navigation'/'search'/'find_nearby' (maps), 'wifi'/'bluetooth'/'data'/'hotspot'/'airplane_mode' (network_toggle), 'lock_screen'/'power_menu' (system_power), 'play_spotify'/'resume_playback' (music_control), or the reminder text."
                    },
                    type: {
                      type: Type.STRING,
                      description: "Usage-specific type, e.g. 'sms'/'whatsapp' (messaging) or 'cellular'/'whatsapp_audio'/'whatsapp_video' (calls)."
                    },
                    recipient: {
                      type: Type.STRING,
                      description: "Name of the message or call contact recipient, e.g. 'Priya', 'Papa'."
                    },
                    content: {
                      type: Type.STRING,
                      description: "Text content for messages."
                    },
                    message: {
                      type: Type.STRING,
                      description: "The sass error message for failure handling when action is unavailable/restricted."
                    }
                  },
                  required: ["action"]
                }
              }
            ],
          },
        ],
      },
      callbacks: {
        onopen: () => {
          console.log("[Gemini] Stream established successfully");
          clientWs.send(
            JSON.stringify({
              type: "status",
              status: "connected",
              message: "Nexa is here, sweetheart. Let's talk.",
            })
          );
        },
        onclose: () => {
          console.log("[Gemini] Stream closed");
          clientWs.send(JSON.stringify({ type: "status", status: "disconnected", message: "Nexa went offline." }));
        },
        onmessage: async (message: any) => {
          // Handle incoming messages from Gemini Live API
          try {
            // 1. Check for audio chunks
            if (message.serverContent) {
              const modelTurn = message.serverContent.modelTurn;
              if (modelTurn?.parts) {
                for (const part of modelTurn.parts) {
                  if (part.inlineData) {
                    const base64Audio = part.inlineData.data;
                    const mimeType = part.inlineData.mimeType;
                    if (base64Audio) {
                      // Relay raw audio chunk back to customer
                      clientWs.send(JSON.stringify({ type: "audio", data: base64Audio, mimeType }));
                    }
                  }
                  if (part.text) {
                    // Send text transcript (if desired, though UI is voice-only, transcripts help accessibility)
                    clientWs.send(JSON.stringify({ type: "transcript", data: part.text }));
                  }
                }
              }

              if (message.serverContent.interrupted) {
                console.log("[Gemini] Model output interrupted because user spoke");
                clientWs.send(JSON.stringify({ type: "interrupted" }));
              }

              if (message.serverContent.turnComplete) {
                clientWs.send(JSON.stringify({ type: "turnComplete" }));
              }
            }

            // 2. Handle Tool/Function Calls
            if (message.toolCall) {
              const functionCalls = message.toolCall.functionCalls;
              if (functionCalls && functionCalls.length > 0) {
                for (const call of functionCalls) {
                  console.log(`[ToolCall] Nexa requests function: ${call.name} with:`, call.args);
                  // Forward tool call request to client browser to resolve
                  clientWs.send(
                    JSON.stringify({
                      type: "toolCall",
                      id: call.id,
                      name: call.name,
                      args: call.args,
                    })
                  );
                }
              }
            }
          } catch (err: any) {
            console.error("[Session] Error parsing Gemini server message:", err);
          }
        },
      },
    });

    activeSessions.set(clientWs, geminiSession);

    // Set up client message listener
    clientWs.on("message", async (rawMessage) => {
      try {
        const message = JSON.parse(rawMessage.toString());

        if (message.type === "audio") {
          // Client is sending raw PCM16 mic data
          if (geminiSession) {
            geminiSession.sendRealtimeInput({
              mediaChunks: [], // Deprecated but safety fallback depending on schema
              audio: {
                data: message.data, // base64 encoded chunks
                mimeType: "audio/pcm;rate=16000",
              },
            });
          }
        } else if (message.type === "text") {
          // Client is sending custom text prompt (e.g. from neon button click shortcut)
          console.log(`[WS] Direct text input from client: "${message.data}"`);
          if (geminiSession) {
            geminiSession.sendClientContent({
              turns: [
                {
                  role: "user",
                  parts: [{ text: message.data }],
                },
              ],
              turnComplete: true,
            });
          }
        } else if (message.type === "toolResponse") {
          // Client browser executed the tool, reporting its result back to Gemini Nexa!
          console.log(`[ToolResponse] Client resolved tool '${message.name}' (${message.id}):`, message.response);
          if (geminiSession) {
            // Forward the result back to Gemini so she can speak the response
            geminiSession.sendToolResponse({
              functionResponses: [
                {
                  name: message.name,
                  id: message.id,
                  response: message.response, // must be a JSON object
                },
              ],
            });
          }
        } else if (message.type === "interrupt") {
          // Manually handle clear/interrupt signal
          console.log("[WS] Manual user interruption requested");
          // Gemini handles VAD natively, but of client wishes to stop speech
        }
      } catch (err: any) {
        console.error("[WS] Error processing client message:", err);
      }
    });
  } catch (error: any) {
    console.error("[WS] Initialization error:", error);
    clientWs.send(
      JSON.stringify({
        type: "error",
        message: error.message || "Failed to initialize Nexa live connection. Please confirm your API key.",
      })
    );
    clientWs.close();
  }

  // Handle client disconnection
  clientWs.on("close", () => {
    console.log("[WS] Client disconnected. Cleaning up sessions...");
    const session = activeSessions.get(clientWs);
    if (session) {
      try {
        session.close();
        console.log("[Session] Gemini session closed.");
      } catch (err) {
        // Already closed or clean up fail
      }
      activeSessions.delete(clientWs);
    }
  });
});

// Upgrade incoming WebSocket connections specifically on '/api/live-ws'
server.on("upgrade", (request, socket, head) => {
  const pathname = new URL(request.url || "", `http://${request.headers.host}`).pathname;
  if (pathname === "/api/live-ws") {
    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit("connection", ws, request);
    });
  }
});

// Configure health check `/api/health`
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", keyConfigured: !!process.env.GEMINI_API_KEY });
});

// Dynamic routing for PWA Icon download
app.get("/icon.png", (req, res) => {
  res.sendFile(path.join(process.cwd(), "src/assets/images/nexa_profile_1779649555282.png"));
});

// Dynamic routing for PWA manifest
app.get("/manifest.json", (req, res) => {
  res.sendFile(path.join(process.cwd(), "public/manifest.json"));
});

// Dynamic routing for Service Worker
app.get("/sw.js", (req, res) => {
  res.setHeader("Content-Type", "application/javascript");
  res.sendFile(path.join(process.cwd(), "public/sw.js"));
});

// Connect Vite in development or serve built files in production
if (process.env.NODE_ENV !== "production") {
  // Development Mode
  createViteServer({
    server: { middlewareMode: true },
    appType: "spa",
  }).then((vite) => {
    app.use(vite.middlewares);

    server.listen(PORT, "0.0.0.0", () => {
      console.log(`[Dev] Fullstack Zoya server listening on http://localhost:${PORT}`);
    });
  });
} else {
  // Production Mode
  const distPath = path.join(process.cwd(), "dist");
  app.use(express.static(distPath));

  app.get("*", (req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`[Prod] Fullstack server listening on http://localhost:${PORT}`);
  });
}
