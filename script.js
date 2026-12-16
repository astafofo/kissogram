(() => {
  "use strict";
  const page = document.getElementById("letter-page");
  const stampLayer = document.getElementById("stamp-layer");
  const magazine = document.getElementById("magazine");
  const initialState = {
    nickname: "",
    message: "Hey you,\n\nI was just thinking about how lucky I am to know you.\n\nSending a little something your way.",
    color: "#e84d74",
    paper: "pink",
    stamps: []
  };
  let state = copy(initialState);
  let selectedId = null;
  let undoStack = [];
  let redoStack = [];
  let nextId = 1;
  let dragging = null;
  let justAddedId = null;
  const maxHistory = 60;
  const paperClasses = ["pink", "silver", "white", "black"];

  function copy(value) { return JSON.parse(JSON.stringify(value)); }
  function announce(message) { document.getElementById("editor-status").textContent = message; }
  function updateButtons() {
    document.getElementById("undo").disabled = undoStack.length === 0;
    document.getElementById("redo").disabled = redoStack.length === 0;
    document.getElementById("remove-stamp").disabled = selectedId === null;
    ["rotate-stamp", "shrink-stamp", "grow-stamp"].forEach((id) => {
      document.getElementById(id).disabled = selectedId === null;
    });
  }
  function remember() {
    undoStack.push(copy(state));
    if (undoStack.length > maxHistory) undoStack.shift();
    redoStack = [];
  }
  function change(mutator, message) {
    remember();
    mutator();
    render();
    if (message) announce(message);
  }
  function getSelected() { return state.stamps.find((stamp) => stamp.id === selectedId); }

  function render() {
    page.classList.remove(...paperClasses.map((paper) => `paper-${paper}`));
    page.classList.add(`paper-${state.paper}`);
    const nicknameInput = document.getElementById("nickname");
    const letterInput = document.getElementById("letter-text");
    if (nicknameInput.value !== state.nickname) nicknameInput.value = state.nickname;
    if (letterInput.value !== state.message) letterInput.value = state.message;
    document.getElementById("text-counter").textContent = `${state.message.length} / 500`;
    document.getElementById("letter-to").textContent = state.nickname ? `A NOTE FOR ${state.nickname.toLocaleUpperCase()}` : "A NOTE FOR YOU";
    document.getElementById("letter-preview").textContent = state.message;
    document.getElementById("signoff-name").textContent = state.nickname || "your secret admirer";
    document.getElementById("cover-name").textContent = state.nickname ? state.nickname.toLocaleUpperCase() : "SOMEONE SPECIAL";
    document.querySelectorAll(".color-pick").forEach((button) => {
      const active = button.dataset.color === state.color;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    document.querySelectorAll(".paper-pick").forEach((button) => {
      const active = button.dataset.paper === state.paper;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    stampLayer.replaceChildren();
    state.stamps.forEach((stamp) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `stamp${stamp.type === "sticker" ? " sticker" : ""}${stamp.id === selectedId ? " selected" : ""}${stamp.id === justAddedId ? (stamp.type === "sticker" ? " peeling" : " pressing") : ""}`;
      button.style.left = `${stamp.x}%`;
      button.style.top = `${stamp.y}%`;
      button.style.transform = `translate(-50%, -50%) rotate(${stamp.rotation}deg) scale(${stamp.size})`;
      button.setAttribute("aria-pressed", String(stamp.id === selectedId));
      button.setAttribute("aria-label", stamp.type === "sticker" ? `Decorative star sticker${stamp.id === selectedId ? ", selected" : ""}` : `Lipstick kiss stamp${stamp.id === selectedId ? ", selected" : ""}. Drag to move.`);
      if (stamp.type === "kiss") {
        const image = document.createElement("img");
        image.src = "assets/kiss-mark.svg"; image.alt = ""; image.draggable = false;
        image.style.setProperty("--stamp-color", stamp.color);
        button.append(image);
      } else {
        const image = document.createElement("img");
        image.src = "assets/star-mark.svg"; image.alt = ""; image.draggable = false;
        button.append(image);
      }
      button.addEventListener("pointerdown", (event) => beginDrag(event, stamp.id));
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        if (selectedId !== stamp.id) { selectedId = stamp.id; render(); }
      });
      stampLayer.append(button);
    });
    updateButtons();
  }
  function addStamp(type) {
    if (state.stamps.length >= 20) {
      announce("This page is full. Remove a stamp before adding another.");
      return;
    }
    const offset = (state.stamps.length % 4) * 7;
    change(() => {
      const stamp = { id: nextId++, type, color: state.color, x: type === "sticker" ? 77 - offset : 73 - offset, y: type === "sticker" ? 27 + offset : 72 - offset, rotation: Math.round(Math.random() * 22 - 11), size: 1 };
      state.stamps.push(stamp);
      selectedId = stamp.id;
      justAddedId = stamp.id;
    }, type === "sticker" ? "Glossy star added. Drag it to place." : "Kiss stamp added. Drag it to place.");
    window.setTimeout(() => { justAddedId = null; }, 500);
  }
  function beginDrag(event, id) {
    if (event.button !== 0) return;
    const stamp = state.stamps.find((item) => item.id === id);
    if (!stamp) return;
    selectedId = id;
    remember();
    dragging = { id, rect: page.getBoundingClientRect() };
    event.currentTarget.classList.add("selected");
    event.currentTarget.setAttribute("aria-pressed", "true");
    updateButtons();
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  }
  stampLayer.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    const stamp = state.stamps.find((item) => item.id === dragging.id);
    if (!stamp) return;
    stamp.x = Math.min(96, Math.max(4, ((event.clientX - dragging.rect.left) / dragging.rect.width) * 100));
    stamp.y = Math.min(96, Math.max(4, ((event.clientY - dragging.rect.top) / dragging.rect.height) * 100));
    const button = stampLayer.querySelector(".stamp.selected");
    if (button) { button.style.left = `${stamp.x}%`; button.style.top = `${stamp.y}%`; }
  });
  stampLayer.addEventListener("pointerup", () => { dragging = null; });
  stampLayer.addEventListener("pointercancel", () => { dragging = null; });

  document.getElementById("nickname").addEventListener("input", (event) => {
    change(() => { state.nickname = event.target.value.slice(0, 32); });
  });
  document.getElementById("letter-text").addEventListener("input", (event) => {
    change(() => { state.message = event.target.value.slice(0, 500); });
  });
  document.querySelectorAll(".color-pick").forEach((button) => button.addEventListener("click", () => {
    change(() => {
      state.color = button.dataset.color;
      const selected = getSelected();
      if (selected && selected.type === "kiss") selected.color = state.color;
    }, "Lipstick color changed.");
  }));
  document.querySelectorAll(".paper-pick").forEach((button) => button.addEventListener("click", () => {
    change(() => { state.paper = button.dataset.paper; }, "Paper finish changed.");
  }));
  document.getElementById("add-kiss").addEventListener("click", () => addStamp("kiss"));
  document.getElementById("add-sticker").addEventListener("click", () => addStamp("sticker"));
  document.getElementById("rotate-stamp").addEventListener("click", () => change(() => { const item = getSelected(); if (item) item.rotation = (item.rotation + 18) % 360; }, "Stamp rotated."));
  document.getElementById("shrink-stamp").addEventListener("click", () => change(() => { const item = getSelected(); if (item) item.size = Math.max(.6, +(item.size - .15).toFixed(2)); }, "Stamp made smaller."));
  document.getElementById("grow-stamp").addEventListener("click", () => change(() => { const item = getSelected(); if (item) item.size = Math.min(1.7, +(item.size + .15).toFixed(2)); }, "Stamp made larger."));
  document.getElementById("remove-stamp").addEventListener("click", () => {
    if (!getSelected()) return;
    change(() => { state.stamps = state.stamps.filter((stamp) => stamp.id !== selectedId); selectedId = null; }, "Stamp removed.");
  });
  document.getElementById("undo").addEventListener("click", () => {
    if (!undoStack.length) return;
    redoStack.push(copy(state)); state = undoStack.pop(); selectedId = null; render(); announce("Last change undone.");
  });
  document.getElementById("redo").addEventListener("click", () => {
    if (!redoStack.length) return;
    undoStack.push(copy(state)); state = redoStack.pop(); selectedId = null; render(); announce("Change restored.");
  });
  document.getElementById("flip-page").addEventListener("click", () => {
    const flipped = magazine.classList.toggle("flipped");
    document.getElementById("flip-page").textContent = flipped ? "Return to the letter ↻" : "Flip to the back cover ↻";
  });

  function encodeState() {
    const bytes = new TextEncoder().encode(JSON.stringify({ v: 1, ...state }));
    const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join("");
    const token = btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
    const url = new URL(location.href);
    url.hash = `letter=${token}`;
    return url.href;
  }
  function loadSharedLetter() {
    const match = location.hash.match(/(?:^#|&)letter=([^&]+)/);
    if (!match) return;
    try {
      const token = match[1].replace(/-/g, "+").replace(/_/g, "/");
      const binary = atob(token + "=".repeat((4 - token.length % 4) % 4));
      const data = JSON.parse(new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0))));
      const colors = Array.from(document.querySelectorAll(".color-pick"), (button) => button.dataset.color);
      if (!data || data.v !== 1 || typeof data.nickname !== "string" || typeof data.message !== "string" || !colors.includes(data.color) || !paperClasses.includes(data.paper) || !Array.isArray(data.stamps) || data.stamps.length > 20) throw new Error("Invalid letter data.");
      const stamps = data.stamps.filter((stamp) => stamp && ["kiss", "sticker"].includes(stamp.type) && Number.isFinite(stamp.x) && Number.isFinite(stamp.y) && Number.isFinite(stamp.rotation) && Number.isFinite(stamp.size) && colors.includes(stamp.color)).map((stamp) => ({
        id: nextId++, type: stamp.type, color: stamp.color, x: Math.max(4, Math.min(96, stamp.x)), y: Math.max(4, Math.min(96, stamp.y)), rotation: Math.max(-360, Math.min(360, stamp.rotation)), size: Math.max(.6, Math.min(1.7, stamp.size))
      }));
      state = { nickname: data.nickname.slice(0, 32), message: data.message.slice(0, 500), color: data.color, paper: data.paper, stamps };
      render();
      announce("Shared letter loaded. Make it your own.");
    } catch (error) {
      announce("This shared letter couldn't be opened. You can still write a new one.");
    }
  }
  document.getElementById("share-button").addEventListener("click", () => {
    document.getElementById("share-status").textContent = "";
    document.getElementById("share-dialog").showModal();
  });
  document.getElementById("copy-link").addEventListener("click", async () => {
    const url = encodeState();
    const status = document.getElementById("share-status");
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = "Letter link copied. Pass it along with love.";
    } catch (error) {
      status.textContent = `Copy this link to share: ${url}`;
    }
  });

  function drawKiss(ctx, x, y, size, color, rotation) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rotation * Math.PI / 180); ctx.scale(size / 64, size / 64); ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(0, -3); ctx.bezierCurveTo(-15, -22, -36, -22, -32, -5); ctx.bezierCurveTo(-30, 7, -13, 19, 0, 29); ctx.bezierCurveTo(13, 19, 30, 7, 32, -5); ctx.bezierCurveTo(36, -22, 15, -22, 0, -3); ctx.fill();
    ctx.fillStyle = "rgb(255 255 255 / 70%)"; ctx.beginPath(); ctx.moveTo(0, -3); ctx.quadraticCurveTo(-13, -13, -23, -10); ctx.quadraticCurveTo(-16, -2, 0, 1); ctx.quadraticCurveTo(16, -2, 23, -10); ctx.quadraticCurveTo(13, -13, 0, -3); ctx.fill(); ctx.restore();
  }
  document.getElementById("download-letter").addEventListener("click", () => {
    const canvas = document.createElement("canvas"); canvas.width = 1200; canvas.height = 1400;
    const ctx = canvas.getContext("2d");
    const backgrounds = { pink: "#f8d5df", silver: "#dedee4", white: "#ffffff", black: "#26242b" };
    const foreground = state.paper === "black" ? "#fff1f7" : "#34313a";
    ctx.fillStyle = "#d1cdd4"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#fff"; ctx.fillRect(65, 50, 1070, 1300);
    ctx.fillStyle = backgrounds[state.paper]; ctx.fillRect(85, 70, 1030, 1260);
    ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fillRect(85, 70, 1030, 11);
    ctx.fillStyle = "#7b737d"; ctx.font = "bold 18px Arial"; ctx.textAlign = "center"; ctx.fillText("A KISSOGRAM ORIGINAL  ✦", 600, 150);
    ctx.textAlign = "left"; ctx.fillStyle = "#d54b72"; ctx.font = "italic 42px Georgia"; ctx.fillText(state.nickname ? `A NOTE FOR ${state.nickname.toUpperCase()}` : "A NOTE FOR YOU", 145, 245, 900);
    ctx.fillStyle = foreground; ctx.font = "29px Georgia";
    const lines = state.message.split("\n");
    let y = 320;
    lines.forEach((line) => {
      if (!line) { y += 34; return; }
      let rendered = "";
      line.split(/\s+/).forEach((word) => {
        const next = rendered ? `${rendered} ${word}` : word;
        if (rendered && ctx.measureText(next).width > 900) {
          ctx.fillText(rendered, 145, y);
          y += 43;
          rendered = word;
        } else rendered = next;
      });
      if (rendered) { ctx.fillText(rendered, 145, y); y += 43; }
    });
    ctx.textAlign = "right"; ctx.fillStyle = foreground; ctx.font = "italic 31px Georgia"; ctx.fillText(`xoxo, ${state.nickname || "your secret admirer"}`, 1050, 1120);
    state.stamps.forEach((stamp) => {
      const x = 85 + (stamp.x / 100) * 1030, sy = 70 + (stamp.y / 100) * 1260;
      if (stamp.type === "kiss") drawKiss(ctx, x, sy, 75 * stamp.size, stamp.color, stamp.rotation);
      else { ctx.save(); ctx.translate(x, sy); ctx.rotate(stamp.rotation * Math.PI / 180); ctx.fillStyle = "#8c69b4"; ctx.font = `${40 * stamp.size}px Georgia`; ctx.fillText("✦", 0, 0); ctx.restore(); }
    });
    ctx.fillStyle = "#d54b72"; ctx.font = "bold 18px Arial"; ctx.textAlign = "center"; ctx.fillText("KISSOGRAM · A LITTLE NOTE, WITH LOVE", 600, 1285);
    const anchor = document.createElement("a"); anchor.download = "kissogram-letter.png"; anchor.href = canvas.toDataURL("image/png"); anchor.click();
  });
  loadSharedLetter();
  render();
})();
