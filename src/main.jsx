import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Emulator } from "android-emulator-webrtc";
import "./style.css";

function App() {
  const [gateway, setGateway] = useState(localStorage.getItem("yuri22-gateway") || "http://localhost:8080");
  const [connected, setConnected] = useState(false);
  const [status, setStatus] = useState("Desconectado");
  const [error, setError] = useState("");
  const [muted, setMuted] = useState(true);
  const emulatorRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(e.key)) {
        if (e.target?.tagName === "INPUT") return;
        e.preventDefault();
        const map = { ArrowLeft: "DPAD_LEFT", ArrowRight: "DPAD_RIGHT", ArrowUp: "DPAD_UP", ArrowDown: "DPAD_DOWN", " ": "DPAD_UP" };
        // The WebRTC component forwards keyboard/touch input while focused.
        window.dispatchEvent(new KeyboardEvent("keydown", { key: e.key, bubbles: true }));
      }
    };
    window.addEventListener("keydown", onKeyDown, { passive: false });
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function connect() {
    const value = gateway.trim().replace(/\/+$/, "");
    if (!value) return setError("Coloque o endereço do gateway.");
    localStorage.setItem("yuri22-gateway", value);
    setGateway(value);
    setError("");
    setConnected(true);
    setStatus("Conectando…");
  }

  function disconnect() {
    setConnected(false);
    setStatus("Desconectado");
    setError("");
  }

  function keyPress(key) {
    // Touch controls create keyboard events so the emulator component receives them.
    const keyMap = { left: "ArrowLeft", right: "ArrowRight", up: "ArrowUp", down: "ArrowDown" };
    const eventKey = keyMap[key];
    if (!eventKey) return;
    window.dispatchEvent(new KeyboardEvent("keydown", { key: eventKey, bubbles: true }));
    setTimeout(() => window.dispatchEvent(new KeyboardEvent("keyup", { key: eventKey, bubbles: true })), 90);
  }

  return (
    <main className="app">
      <header className="top">
        <div className="brand"><span className="logo">Y22</span><div><b>YURI22</b><small>SUBWAY SURFERS • EMULADOR</small></div></div>
        <span className={`pill ${connected ? "on" : ""}`}>{status}</span>
      </header>

      <section className="intro">
        <h1>Seu Subway Surfers, <em>no navegador.</em></h1>
        <p>Conecte o emulador Android e jogue pelo Chrome no computador ou celular.</p>
      </section>

      <section className="connect">
        <label htmlFor="gateway">Endereço do servidor de emulação</label>
        <div className="connect-row">
          <input id="gateway" value={gateway} onChange={e => setGateway(e.target.value)} placeholder="https://seu-servidor:8080" />
          {!connected ? <button onClick={connect}>Conectar</button> : <button className="secondary" onClick={disconnect}>Desconectar</button>}
        </div>
        <small>Use o endereço HTTPS do gateway quando o projeto estiver hospedado.</small>
        {error && <p className="error">{error}</p>}
      </section>

      <section className="game-shell">
        <div className="game-head"><b>TELA DO ANDROID</b><span>WEBrTC • LIVE</span></div>
        <div className="screen">
          {connected ? (
            <Emulator
              key={gateway}
              ref={emulatorRef}
              uri={gateway}
              muted={muted}
              width="100%"
              height="100%"
              onStateChange={(s) => { setStatus(s === "connected" ? "Ao vivo" : s === "connecting" ? "Conectando…" : "Desconectado"); }}
              onError={(e) => { setError(String(e?.message || e)); setStatus("Erro de conexão"); }}
            />
          ) : (
            <div className="placeholder">
              <div className="play">▶</div>
              <b>O jogo aparecerá aqui</b>
              <span>Conecte o servidor Android para transmitir a tela real do APK.</span>
            </div>
          )}
        </div>
        <div className="game-foot">
          <span>PC: setas do teclado</span>
          <button className="sound" onClick={() => setMuted(v => !v)}>{muted ? "Ativar som" : "Silenciar"}</button>
          <span>Celular: botões abaixo</span>
        </div>
      </section>

      <section className="touch">
        <div className="touch-label">CONTROLES</div>
        <div className="pad">
          <span></span><button onClick={() => keyPress("up")} aria-label="Pular">↑</button><span></span>
          <button onClick={() => keyPress("left")} aria-label="Esquerda">←</button>
          <button onClick={() => keyPress("down")} aria-label="Deslizar">↓</button>
          <button onClick={() => keyPress("right")} aria-label="Direita">→</button>
        </div>
      </section>

      <footer>Yuri22 • Interface de emulação • O APK roda no servidor Android, não dentro do HTML.</footer>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
