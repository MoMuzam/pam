/* eslint-disable */
import { useState, useRef, useEffect, useCallback } from "react";

const OLLAMA_BASE = "http://localhost:11434";
const MODES = {
  general: { label: "GENERAL", model: "llama3.2:latest",  color: "#00cfff" },
  coding:  { label: "CODER",   model: "qwen2.5-coder:7b", color: "#00ffb3" },
};
const FONT_SIZES = { small: 13, medium: 16, large: 20 };

// ── Typewriter ──
function useTypewriter(text, speed = 14, enabled = true) {
  const [displayed, setDisplayed] = useState("");
  useEffect(() => {
    if (!enabled) { setDisplayed(text); return; }
    setDisplayed("");
    if (!text) return;
    let i = 0;
    const iv = setInterval(() => {
      i++;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) clearInterval(iv);
    }, speed);
    return () => clearInterval(iv);
  }, [text]);
  return displayed;
}

// ── System Stats ──
function useSystemStats() {
  const [stats, setStats] = useState({
    cpuLoad: 0, ramUsed: 0, ramUsedGB: "0",
    ramTotalGB: "0", battery: 0, charging: false,
  });
  useEffect(() => {
    const fetchStats = () => {
      fetch("/stats").then(r => r.json()).then(setStats).catch(() => {});
    };
    fetchStats();
    const t = setInterval(fetchStats, 3000);
    return () => clearInterval(t);
  }, []);
  return stats;
}

// ── Arc Reactor ──
function ArcReactor({ color, size = 38 }) {
  const c = size / 2, R = size / 90;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {[38, 30, 22, 14].map((r, i) => (
        <circle key={i} cx={c} cy={c} r={r * R} fill="none" stroke={color}
          strokeWidth={i === 0 ? "0.5" : "0.4"}
          strokeDasharray={i % 2 === 1 ? "4 6" : "none"}
          opacity={0.4 + i * 0.12}
          style={{ animation: `spin ${3 + i * 1.5}s linear ${i % 2 ? "reverse" : ""} infinite`, transformOrigin: `${c}px ${c}px` }} />
      ))}
      {[0, 60, 120, 180, 240, 300].map((a, i) => {
        const r = a * Math.PI / 180;
        return <line key={i}
          x1={c + 14 * R * Math.cos(r)} y1={c + 14 * R * Math.sin(r)}
          x2={c + 28 * R * Math.cos(r)} y2={c + 28 * R * Math.sin(r)}
          stroke={color} strokeWidth="0.6" opacity="0.5" />;
      })}
      <circle cx={c} cy={c} r={size * 0.09} fill={color} opacity="0.9"
        style={{ filter: `drop-shadow(0 0 6px ${color})` }} />
      <circle cx={c} cy={c} r={size * 0.045} fill="#fff" opacity="0.8" />
    </svg>
  );
}

// ── Stat Bar ──
function StatBar({ label, value, color, unit = "" }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
        <span style={{ color: color + "88", fontSize: 9, letterSpacing: 3 }}>{label}</span>
        <span style={{ color, fontSize: 9 }}>{value}{unit}</span>
      </div>
      <div style={{ height: 4, background: color + "22", borderRadius: 2 }}>
        <div style={{
          height: "100%", borderRadius: 2,
          width: `${Math.min(value, 100)}%`,
          background: value > 80 ? "#ff4444" : value > 60 ? "#ffaa00" : color,
          boxShadow: `0 0 6px ${value > 80 ? "#ff4444" : value > 60 ? "#ffaa00" : color}`,
          transition: "width 0.5s ease",
        }} />
      </div>
    </div>
  );
}

// ── Message Bubble ──
function Bubble({ msg, color, fs, tw, isLatest }) {
  const isUser = msg.role === "user";
  const typed  = useTypewriter(msg.content, 12, isLatest && !isUser && tw);
  return (
    <div style={{ display: "flex", flexDirection: isUser ? "row-reverse" : "row", gap: 10, marginBottom: 16, animation: "fu 0.3s ease-out" }}>
      <div style={{
        width: 28, height: 28, flexShrink: 0, borderRadius: 4,
        border: `1px solid ${isUser ? "#ffffff33" : color + "88"}`,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 8, letterSpacing: 1, color: isUser ? "#ffffff55" : color,
        fontFamily: "'Orbitron',monospace",
        boxShadow: isUser ? "none" : `0 0 10px ${color}33`,
      }}>
        {isUser ? "YOU" : "PAM"}
      </div>
      <div style={{
        maxWidth: "75%", padding: "10px 14px",
        borderRadius: isUser ? "10px 2px 10px 10px" : "2px 10px 10px 10px",
        background: isUser ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.5)",
        border: isUser ? "1px solid rgba(255,255,255,0.08)" : `1px solid ${color}22`,
        boxShadow: isUser ? "none" : `0 0 20px ${color}0a`,
      }}>
        <pre style={{
          margin: 0, whiteSpace: "pre-wrap", wordBreak: "break-word",
          fontFamily: isUser ? "-apple-system,sans-serif" : "'Courier New',monospace",
          fontSize: fs, lineHeight: 1.7,
          color: isUser ? "rgba(255,255,255,0.8)" : "#cce8f4",
        }}>
          {isLatest && !isUser && tw ? typed : msg.content}
        </pre>
      </div>
    </div>
  );
}

// ── Settings Panel ──
function Settings({ color, fontSize, setFontSize, tw, setTw, tts, setTts, onClose }) {
  const Row = ({ label, val, set, opt }) => (
    <div style={{ marginBottom: 20 }}>
      <div style={{ color: color + "88", fontSize: 9, letterSpacing: 3, marginBottom: 10 }}>{label}</div>
      <div style={{ display: "flex", gap: 8 }}>
        {opt.map(o => (
          <button key={o.k} onClick={() => set(o.v)} style={{
            flex: 1, padding: "8px 0", fontFamily: "'Orbitron',monospace",
            fontSize: 9, letterSpacing: 2, cursor: "pointer", borderRadius: 3,
            background: val === o.v ? color + "22" : "transparent",
            border: `1px solid ${val === o.v ? color : color + "44"}`,
            color: val === o.v ? color : color + "66",
            boxShadow: val === o.v ? `0 0 10px ${color}33` : "none",
          }}>{o.k}</button>
        ))}
      </div>
    </div>
  );
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 200,
      background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)",
      display: "flex", alignItems: "center", justifyContent: "center",
    }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        background: "#020c14", border: `1px solid ${color}55`,
        borderRadius: 8, padding: 28, minWidth: 320,
        boxShadow: `0 0 40px ${color}33`, fontFamily: "'Orbitron',monospace",
      }}>
        <div style={{ color, fontSize: 14, letterSpacing: 6, marginBottom: 24, textAlign: "center", textShadow: `0 0 15px ${color}` }}>
          ⚙ CONFIG
        </div>
        <Row label="TEXT SIZE" val={fontSize} set={setFontSize}
          opt={[{ k: "SMALL", v: "small" }, { k: "MEDIUM", v: "medium" }, { k: "LARGE", v: "large" }]} />
        <Row label="TYPEWRITER EFFECT" val={tw} set={setTw}
          opt={[{ k: "ON", v: true }, { k: "OFF", v: false }]} />
        <Row label="VOICE RESPONSE" val={tts} set={setTts}
          opt={[{ k: "ON", v: true }, { k: "OFF", v: false }]} />
        <button onClick={onClose} style={{
          width: "100%", padding: "10px 0", background: color,
          color: "#000", border: "none", borderRadius: 3,
          fontFamily: "'Orbitron',monospace", fontSize: 10,
          letterSpacing: 4, fontWeight: 700, cursor: "pointer",
        }}>CLOSE</button>
      </div>
    </div>
  );
}

// ── Main PAM Component ──
export default function PAM() {
  const [msgs, setMsgs]           = useState([{
    role: "assistant", mode: "general",
    content: "PAM ONLINE — Polymathic Artificial Model v2.0\n\nAll systems nominal. Neural cores initialized.\nType your command or use the MIC button to speak.",
  }]);
  const [input, setInput]         = useState("");
  const [mode, setMode]           = useState("general");
  const [loading, setLoading]     = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking]   = useState(false);
  const [paused, setPaused]       = useState(false);
  const [ollamaUp, setOllama]     = useState(false);
  const [clock, setClock]         = useState(new Date());
  const [hasMic, setHasMic]       = useState(false);
  const [showCfg, setShowCfg]     = useState(false);
  const [fontSize, setFontSize]   = useState("medium");
  const [tw, setTw]               = useState(true);
  const [tts, setTts]             = useState(true);

  const bottomRef  = useRef(null);
  const histRef    = useRef([]);
  const recRef     = useRef(null);
  const wordsRef   = useRef([]);
  const indexRef   = useRef(0);
  const activeRef  = useRef(false);
  const pausedRef  = useRef(false);

  const m  = MODES[mode];
  const fs = FONT_SIZES[fontSize];
  const stats = useSystemStats();

  useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    fetch(`${OLLAMA_BASE}/api/tags`)
      .then(r => { if (r.ok) setOllama(true); })
      .catch(() => setOllama(false));
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, loading]);

  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    setHasMic(true);
    const rec = new SR();
    rec.continuous = false; rec.interimResults = false; rec.lang = "en-US";
    rec.onresult = e => { setInput(e.results[0][0].transcript); setListening(false); };
    rec.onerror  = () => setListening(false);
    rec.onend    = () => setListening(false);
    recRef.current = rec;
  }, []);

  // ── Mac TTS via server, chunked so it speaks full response ──
  const speakChunk = useCallback(() => {
    if (!activeRef.current || pausedRef.current) return;
    const words = wordsRef.current;
    if (indexRef.current >= words.length) {
      activeRef.current = false;
      setSpeaking(false);
      setPaused(false);
      return;
    }
    const chunk = words.slice(indexRef.current, indexRef.current + 30).join(" ");
    indexRef.current += 30;
    fetch("/speak", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: chunk }),
    })
      .then(() => { if (activeRef.current && !pausedRef.current) speakChunk(); })
      .catch(() => {});
  }, []);

  const stopSpeaking = useCallback(() => {
    activeRef.current = false;
    pausedRef.current = false;
    wordsRef.current  = [];
    indexRef.current  = 0;
    setSpeaking(false);
    setPaused(false);
    // kill any ongoing say process via server
    fetch("/stop", { method: "POST" }).catch(() => {});
  }, []);

  const handleSpeak = useCallback((text) => {
    if (!tts || !text) return;
    stopSpeaking();
    wordsRef.current = text.trim().split(/\s+/);
    indexRef.current = 0;
    activeRef.current = true;
    pausedRef.current = false;
    setSpeaking(true);
    setPaused(false);
    speakChunk();
  }, [tts, stopSpeaking, speakChunk]);

  const togglePause = useCallback(() => {
    if (!activeRef.current) return;
    if (pausedRef.current) {
      pausedRef.current = false;
      setPaused(false);
      speakChunk();
    } else {
      pausedRef.current = true;
      setPaused(true);
      fetch("/stop", { method: "POST" }).catch(() => {});
    }
  }, [speakChunk]);

  const toggleMic = () => {
    if (!recRef.current) return;
    if (listening) { recRef.current.stop(); setListening(false); }
    else { recRef.current.start(); setListening(true); }
  };

  const send = useCallback(async () => {
    if (!input.trim() || loading) return;
    const text = input.trim();
    setInput("");
    setMsgs(p => [...p, { role: "user", mode, content: text }]);
    histRef.current = [...histRef.current, { role: "user", content: text }];
    setLoading(true);
    stopSpeaking();
    try {
      const res = await fetch(`${OLLAMA_BASE}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: m.model,
          stream: true,
          messages: [
            {
              role: "system",
              content: mode === "coding"
                ? "You are PAM, an expert coding AI. Be precise and concise."
                : "You are PAM (Polymathic Artificial Model). Sharp, intelligent, occasionally witty. Keep responses clear and concise.",
            },
            ...histRef.current.slice(-12),
          ],
        }),
      });

      if (!res.ok) throw new Error(`Ollama returned ${res.status}`);

      const msgId = Date.now();
      setMsgs(p => [...p, { id: msgId, role: "assistant", mode, content: "" }]);
      const reader = res.body.getReader();
      const dec    = new TextDecoder();
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const lines = dec.decode(value).split("\n").filter(Boolean);
        for (const line of lines) {
          try {
            const j = JSON.parse(line);
            if (j.message && j.message.content) {
              fullText += j.message.content;
              const captured = fullText;
              setMsgs(p => p.map(msg => msg.id === msgId ? { ...msg, content: captured } : msg));
            }
          } catch (e) {}
        }
      }
      histRef.current = [...histRef.current, { role: "assistant", content: fullText }];
      handleSpeak(fullText);
    } catch (e) {
      const errText = ollamaUp
        ? `ERROR: ${e.message}`
        : "ERROR: Ollama is offline.\n\nOpen a new terminal and run:\n  ollama serve";
      setMsgs(p => [...p, { role: "assistant", mode, content: errText }]);
    } finally {
      setLoading(false);
    }
  }, [input, mode, loading, m, ollamaUp, handleSpeak, stopSpeaking]);

  const handleKey = e => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  };

  const date = clock.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  const time = clock.toLocaleTimeString("en-US", { hour12: false });

  return (
    <div style={{
      height: "100vh", background: "#020c14",
      fontFamily: "'Courier New',monospace",
      display: "grid",
      gridTemplateColumns: "200px 1fr 200px",
      gridTemplateRows: "56px 1fr 130px",
      gridTemplateAreas: `"header header header" "left main right" "footer footer footer"`,
      position: "relative", overflow: "hidden", color: m.color,
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&display=swap');
        @keyframes spin  { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes fu    { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes scan  { 0%{top:-1px} 100%{top:100%} }
        @keyframes pulse { 0%,100%{opacity:0.4} 50%{opacity:1} }
        @keyframes wb    { from{transform:scaleY(0.3)} to{transform:scaleY(1)} }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: ${m.color}44; }
        textarea:focus { outline: none; }
        textarea { resize: none; }
        .btn {
          background: transparent; border: 1px solid currentColor; color: inherit;
          font-family: 'Orbitron',monospace; font-size: 9px; letter-spacing: 2px;
          padding: 5px 12px; cursor: pointer; border-radius: 2px; transition: all 0.2s;
        }
        .btn:hover { background: rgba(255,255,255,0.08); }
        .panel { border: 1px solid; border-radius: 4px; padding: 12px; margin-bottom: 10px; position: relative; }
        .plabel { position: absolute; top: -1px; left: 10px; font-size: 8px; letter-spacing: 3px; padding: 0 4px; background: #020c14; }
      `}</style>

      {/* Scanline */}
      <div style={{
        position: "fixed", left: 0, right: 0, height: 1,
        background: `linear-gradient(90deg,transparent,${m.color}88,transparent)`,
        animation: "scan 6s linear infinite", pointerEvents: "none", zIndex: 100, opacity: 0.4,
      }} />

      {/* Grid BG */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none",
        backgroundImage: `linear-gradient(${m.color}08 1px,transparent 1px),linear-gradient(90deg,${m.color}08 1px,transparent 1px)`,
        backgroundSize: "40px 40px",
      }} />

      {showCfg && (
        <Settings color={m.color} fontSize={fontSize} setFontSize={setFontSize}
          tw={tw} setTw={setTw} tts={tts} setTts={setTts} onClose={() => setShowCfg(false)} />
      )}

      {/* ── HEADER ── */}
      <div style={{
        gridArea: "header", borderBottom: `1px solid ${m.color}33`,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 20px", background: "rgba(0,5,10,0.95)",
        backdropFilter: "blur(10px)", zIndex: 10,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <ArcReactor color={m.color} size={38} />
          <div>
            <div style={{
              fontFamily: "'Orbitron',monospace", fontSize: 16, fontWeight: 900,
              letterSpacing: 8, color: m.color,
              textShadow: `0 0 20px ${m.color},0 0 40px ${m.color}66`,
            }}>P.A.M</div>
            <div style={{ fontSize: 8, letterSpacing: 4, color: m.color + "66", marginTop: 1 }}>
              POLYMATHIC · ARTIFICIAL · MODEL
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {Object.entries(MODES).map(([k, v]) => (
            <button key={k} className="btn" onClick={() => setMode(k)} style={{
              color: v.color,
              borderColor: mode === k ? v.color : v.color + "44",
              background: mode === k ? v.color + "18" : "transparent",
              boxShadow: mode === k ? `0 0 12px ${v.color}44` : "none",
            }}>{v.label}</button>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button className="btn" onClick={() => setShowCfg(true)}
            style={{ color: m.color + "99", borderColor: m.color + "44" }}>⚙ CONFIG</button>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontFamily: "'Orbitron',monospace", fontSize: 14, color: m.color, letterSpacing: 2 }}>{time}</div>
            <div style={{ fontSize: 9, color: m.color + "66", letterSpacing: 2, marginTop: 2 }}>{date}</div>
          </div>
        </div>
      </div>

      {/* ── LEFT PANEL ── */}
      <div style={{
        gridArea: "left", borderRight: `1px solid ${m.color}22`,
        padding: 14, background: "rgba(0,4,10,0.8)",
        overflowY: "auto", zIndex: 5,
      }}>
        <div className="panel" style={{ borderColor: m.color + "44" }}>
          <div className="plabel" style={{ color: m.color + "88" }}>CPU</div>
          <StatBar label="LOAD" value={stats.cpuLoad} color={m.color} unit="%" />
        </div>

        <div className="panel" style={{ borderColor: m.color + "44" }}>
          <div className="plabel" style={{ color: m.color + "88" }}>MEMORY</div>
          <StatBar label="USAGE" value={stats.ramUsed} color={m.color} unit="%" />
          <div style={{ color: m.color + "66", fontSize: 9, letterSpacing: 2, marginTop: 4 }}>
            {stats.ramUsedGB} GB / {stats.ramTotalGB} GB
          </div>
        </div>

        <div className="panel" style={{ borderColor: m.color + "44" }}>
          <div className="plabel" style={{ color: m.color + "88" }}>BATTERY</div>
          <StatBar label="CHARGE" value={stats.battery} color={m.color} unit="%" />
          <div style={{ fontSize: 9, letterSpacing: 2, marginTop: 4, color: stats.charging ? "#00ff88" : m.color + "66" }}>
            {stats.charging ? "⚡ CHARGING" : "🔋 ON BATTERY"}
          </div>
        </div>

        <div className="panel" style={{ borderColor: m.color + "44" }}>
          <div className="plabel" style={{ color: m.color + "88" }}>SYSTEMS</div>
          {[
            { l: "OLLAMA",     ok: ollamaUp },
            { l: "MIC",        ok: hasMic },
            { l: "TTS",        ok: tts },
            { l: "TYPEWRITER", ok: tw },
          ].map(s => (
            <div key={s.l} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <span style={{ fontSize: 9, letterSpacing: 2, color: m.color + "88" }}>{s.l}</span>
              <span style={{
                fontSize: 8, letterSpacing: 2,
                color: s.ok ? "#00ff88" : "#ff4444",
                textShadow: `0 0 8px ${s.ok ? "#00ff88" : "#ff4444"}`,
                animation: "pulse 2s infinite",
              }}>{s.ok ? "ON" : "OFF"}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── MAIN CHAT ── */}
      <div style={{
        gridArea: "main", display: "flex", flexDirection: "column",
        background: "rgba(0,8,16,0.85)", position: "relative", overflow: "hidden",
      }}>
        {[
          { top: 0,    left: 0,  borderTop:    `2px solid ${m.color}`, borderLeft:  `2px solid ${m.color}` },
          { top: 0,    right: 0, borderTop:    `2px solid ${m.color}`, borderRight: `2px solid ${m.color}` },
          { bottom: 0, left: 0,  borderBottom: `2px solid ${m.color}`, borderLeft:  `2px solid ${m.color}` },
          { bottom: 0, right: 0, borderBottom: `2px solid ${m.color}`, borderRight: `2px solid ${m.color}` },
        ].map((s, i) => (
          <div key={i} style={{ position: "absolute", width: 16, height: 16, zIndex: 2, pointerEvents: "none", ...s }} />
        ))}

        <div style={{ flex: 1, overflowY: "auto", padding: "20px 24px 10px", zIndex: 1 }}>
          {msgs.map((msg, i) => (
            <Bubble key={i} msg={msg} color={MODES[msg.mode]?.color ?? m.color}
              fs={fs} tw={tw} isLatest={i === msgs.length - 1} />
          ))}
          {loading && (
            <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 16 }}>
              <div style={{
                width: 28, height: 28, border: `1px solid ${m.color}88`, borderRadius: 4,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 8, color: m.color, fontFamily: "'Orbitron',monospace",
              }}>PAM</div>
              <div style={{ display: "flex", gap: 4 }}>
                {[0, 1, 2].map(i => (
                  <div key={i} style={{
                    width: 6, height: 6, borderRadius: "50%", background: m.color,
                    animation: `pulse 1s ease-in-out ${i * 0.2}s infinite`,
                    boxShadow: `0 0 6px ${m.color}`,
                  }} />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* ── RIGHT PANEL ── */}
      <div style={{
        gridArea: "right", borderLeft: `1px solid ${m.color}22`,
        padding: 14, background: "rgba(0,4,10,0.8)",
        overflowY: "auto", zIndex: 5,
      }}>
        <div className="panel" style={{ borderColor: m.color + "44" }}>
          <div className="plabel" style={{ color: m.color + "88" }}>ACTIVE MODEL</div>
          <div style={{ fontSize: 9, letterSpacing: 2, color: m.color + "66", marginTop: 4 }}>NAME</div>
          <div style={{ fontSize: 11, color: m.color, lineHeight: 1.6, marginBottom: 8 }}>{m.model}</div>
          <div style={{ fontSize: 9, letterSpacing: 2, color: m.color + "66" }}>MODE</div>
          <div style={{ fontSize: 11, color: m.color, marginBottom: 8 }}>{m.label}</div>
          <div style={{ fontSize: 9, letterSpacing: 2, color: m.color + "66" }}>TEXT SIZE</div>
          <div style={{ fontSize: 11, color: m.color, textTransform: "uppercase" }}>{fontSize}</div>
        </div>

        <div className="panel" style={{ borderColor: m.color + "44" }}>
          <div className="plabel" style={{ color: m.color + "88" }}>MAC HEALTH</div>
          <StatBar label="BATTERY" value={stats.battery} color={m.color} unit="%" />
          <StatBar label="RAM"     value={stats.ramUsed}  color={m.color} unit="%" />
          <StatBar label="CPU"     value={stats.cpuLoad}  color={m.color} unit="%" />
          <div style={{ marginTop: 4, fontSize: 9, letterSpacing: 2, color: stats.charging ? "#00ff88" : m.color + "66" }}>
            {stats.charging ? "⚡ CHARGING" : "🔋 ON BATTERY"}
          </div>
        </div>

        {/* Voice panel */}
        <div className="panel" style={{ borderColor: m.color + "44" }}>
          <div className="plabel" style={{ color: m.color + "88" }}>VOICE</div>
          <div style={{ display: "flex", alignItems: "center", gap: 3, height: 36, marginTop: 6 }}>
            {[10, 22, 16, 30, 12, 28, 18, 24, 14, 20, 26, 10].map((h, i) => (
              <div key={i} style={{
                width: 3, borderRadius: 2, background: m.color,
                height: (listening || speaking) ? `${h}px` : "4px",
                opacity: (listening || speaking) ? 0.8 : 0.3,
                animation: (listening || (speaking && !paused)) ? `wb 0.8s ease-in-out ${i * 0.07}s infinite alternate` : "none",
                boxShadow: (listening || speaking) ? `0 0 4px ${m.color}` : "none",
                transition: "height 0.3s",
              }} />
            ))}
          </div>
          <div style={{
            marginTop: 8, fontSize: 8, letterSpacing: 2, textAlign: "center",
            color: (speaking || listening) ? m.color : m.color + "44",
            animation: (speaking && !paused) || listening ? "pulse 1s infinite" : "none",
          }}>
            {listening ? "LISTENING..." : speaking ? (paused ? "PAUSED" : "SPEAKING...") : "STANDBY"}
          </div>
          {speaking && (
            <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
              <button className="btn" onClick={togglePause} style={{
                flex: 1, color: m.color, borderColor: m.color + "66",
                background: paused ? m.color + "22" : "transparent",
              }}>
                {paused ? "▶ PLAY" : "⏸ PAUSE"}
              </button>
              <button className="btn" onClick={stopSpeaking} style={{
                flex: 1, color: "#ff4444", borderColor: "#ff444466",
              }}>■ STOP</button>
            </div>
          )}
        </div>

        <div className="panel" style={{ borderColor: m.color + "44" }}>
          <div className="plabel" style={{ color: m.color + "88" }}>QUICK</div>
          {["Write me code", "Explain this", "Summarize", "Debug this"].map(cmd => (
            <button key={cmd} className="btn" onClick={() => setInput(cmd)} style={{
              color: m.color + "99", borderColor: m.color + "33",
              display: "block", width: "100%", marginBottom: 6, textAlign: "left",
            }}>› {cmd.toUpperCase()}</button>
          ))}
        </div>
      </div>

      {/* ── FOOTER ── */}
      <div style={{
        gridArea: "footer", borderTop: `1px solid ${m.color}33`,
        background: "rgba(0,4,10,0.97)", padding: "14px 20px",
        display: "flex", flexDirection: "column", gap: 8,
        zIndex: 10, backdropFilter: "blur(10px)",
      }}>
        <div style={{
          display: "flex", gap: 10, alignItems: "flex-end",
          border: `1px solid ${m.color}55`, borderRadius: 4,
          padding: "10px 14px", background: "rgba(0,0,0,0.6)",
          boxShadow: `0 0 20px ${m.color}11,inset 0 0 30px rgba(0,0,0,0.4)`,
        }}>
          <span style={{ color: m.color, fontSize: 14, paddingBottom: 1 }}>›</span>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            rows={1}
            placeholder={listening ? "LISTENING — SPEAK NOW..." : "TYPE YOUR COMMAND  //  OR USE MIC BUTTON..."}
            style={{
              flex: 1, background: "transparent", border: "none",
              color: "#cce8f4", fontFamily: "'Courier New',monospace",
              fontSize: fs, lineHeight: 1.5, maxHeight: 80,
              overflowY: "auto", caretColor: m.color,
            }}
            onInput={e => {
              e.target.style.height = "auto";
              e.target.style.height = Math.min(e.target.scrollHeight, 80) + "px";
            }}
          />
          <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
            {hasMic && (
              <button className="btn" onClick={toggleMic} style={{
                color: listening ? "#ff4444" : m.color,
                borderColor: listening ? "#ff4444" : m.color + "66",
                background: listening ? "#ff444422" : "transparent",
                animation: listening ? "pulse 1s infinite" : "none",
              }}>{listening ? "■ STOP" : "● MIC"}</button>
            )}
            <button className="btn" onClick={() => setTts(p => !p)} style={{
              color: tts ? m.color : m.color + "44",
              borderColor: tts ? m.color : m.color + "33",
            }}>{tts ? "🔊" : "🔇"}</button>
            <button className="btn" onClick={send}
              disabled={loading || !input.trim()} style={{
                color: loading || !input.trim() ? m.color + "44" : "#000",
                background: loading || !input.trim() ? "transparent" : m.color,
                borderColor: m.color, fontWeight: 700,
              }}>{loading ? "···" : "SEND"}</button>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: 20, fontSize: 8, letterSpacing: 2, color: m.color + "44" }}>
          <span>ENTER TO SEND</span><span>·</span>
          <span>SHIFT+ENTER NEW LINE</span><span>·</span>
          <span>⚙ CONFIG FOR SETTINGS</span><span>·</span>
          <span>ALL AI RUNS LOCALLY</span>
        </div>
      </div>
    </div>
  );
}