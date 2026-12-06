/* ======== PERSONALIZE ======== */
const NAME     = "Moumita Chakraborty";
const BIRTHDAY = "7 December 2026";   // 7/12/2026
const RELATION = "My Love";

const FIRST = NAME.split(" ")[0];
document.title = "Happy Birthday " + FIRST + " ❤️";
document.getElementById("introTitle").textContent = "Hey, " + RELATION;
document.getElementById("introLead").textContent  = "I made something special just for you, " + FIRST + "…";
document.getElementById("bdayName").textContent   = NAME;
document.getElementById("bdayDate").textContent   = "🎂 " + BIRTHDAY;
document.getElementById("signoff").textContent    = "Happy Birthday, " + RELATION + " " + FIRST + "! ❤️";

/* ======== DEVICE / PERFORMANCE PROFILE ======== */
const hasFineHover   = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const isCoarse       = window.matchMedia("(pointer: coarse)").matches;
const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isLowPower     = isCoarse || window.innerWidth < 768 || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);

/* ======== THREE.JS BACKGROUND ======== */
let renderer, scene, camera, world, p1, p2;
const hearts = [];
const moods = [
  { z: 30, rot: 0,   a: 0xff4d8d, b: 0xa855f7 },
  { z: 25, rot: .5,  a: 0xfbbf24, b: 0xff4d8d },
  { z: 32, rot: 1.0, a: 0xa855f7, b: 0xff7eb3 },
  { z: 27, rot: 1.5, a: 0xff7eb3, b: 0xfbbf24 },
  { z: 23, rot: 2.0, a: 0xff4d8d, b: 0xfbbf24 },
];

(function initThree() {
  if (!window.THREE) return;
  try {
    const bgBox = document.getElementById("bg");
    renderer = new THREE.WebGLRenderer({
      antialias: !isLowPower || (window.devicePixelRatio || 1) <= 1.5,
      alpha: true,
      powerPreference: "default"
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isLowPower ? 1.5 : 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    bgBox.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 200);
    camera.position.z = 30;

    // Heart geometry
    const hs = new THREE.Shape();
    hs.moveTo(5, 5);
    hs.bezierCurveTo(5, 5, 4, 0, 0, 0);
    hs.bezierCurveTo(-6, 0, -6, 7, -6, 7);
    hs.bezierCurveTo(-6, 11, -3, 15.4, 5, 19);
    hs.bezierCurveTo(13, 15.4, 16, 11, 16, 7);
    hs.bezierCurveTo(16, 7, 16, 0, 10, 0);
    hs.bezierCurveTo(7, 0, 5, 5, 5, 5);

    const heartGeo = new THREE.ExtrudeGeometry(hs, {
      depth: 4,
      bevelEnabled: true,
      bevelSegments: isLowPower ? 2 : 3,
      curveSegments: isLowPower ? 6 : 10,
      steps: 1,
      bevelSize: 1.2,
      bevelThickness: 1.2
    });
    heartGeo.center();

    world = new THREE.Group();
    scene.add(world);

    // Share materials across hearts (8 materials instead of 46)
    const palette = [0xff4d8d, 0xff7eb3, 0xff9ec4, 0xf472b6, 0xa855f7, 0xc084fc, 0xfbbf24, 0xff6b6b];
    const materials = palette.map(col => new THREE.MeshStandardMaterial({
      color: col,
      roughness: 0.25,
      metalness: 0.35,
      emissive: col,
      emissiveIntensity: 0.18,
      transparent: true,
      opacity: 0.92
    }));

    const heartCount = prefersReduced ? 14 : (isLowPower ? 24 : 42);
    for (let i = 0; i < heartCount; i++) {
      const m = new THREE.Mesh(heartGeo, materials[i % materials.length]);
      const s = 0.035 + Math.random() * 0.06;
      m.scale.setScalar(s);
      m.position.set(
        (Math.random() - 0.5) * 70,
        (Math.random() - 0.5) * 50,
        (Math.random() - 0.5) * 50 - 5
      );
      m.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      m.userData = {
        baseX: m.position.x,
        baseY: m.position.y,
        s,
        ph: Math.random() * 6.28,
        sp: 0.3 + Math.random() * 0.6,
        amp: 1.5 + Math.random() * 3,
        rx: (Math.random() - 0.5) * 0.6,
        ry: (Math.random() - 0.5) * 0.9
      };
      world.add(m);
      hearts.push(m);
    }

    // Glitter particles
    const N = prefersReduced ? 150 : (isLowPower ? 280 : 620);
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 120;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 90;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 80;
    }
    const pg = new THREE.BufferGeometry();
    pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const dust = new THREE.Points(pg, new THREE.PointsMaterial({
      color: 0xffd6ec,
      size: isLowPower ? 0.42 : 0.35,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }));
    scene.add(dust);

    // Lights
    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const dl = new THREE.DirectionalLight(0xffffff, 0.8);
    dl.position.set(1, 1, 1);
    scene.add(dl);
    p1 = new THREE.PointLight(0xff4d8d, 1.6, 90);
    p1.position.set(-20, 10, 15);
    scene.add(p1);
    p2 = new THREE.PointLight(0xa855f7, 1.6, 90);
    p2.position.set(20, -10, 15);
    scene.add(p2);

    // Parallax input
    const mouse = { x: 0, y: 0 }, look = { x: 0, y: 0 };
    if (hasFineHover) {
      window.addEventListener("mousemove", e => {
        mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
        mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
      }, { passive: true });
    }
    if (isCoarse && "DeviceOrientationEvent" in window) {
      window.addEventListener("deviceorientation", e => {
        if (e.gamma != null && e.beta != null) {
          mouse.x = Math.max(-1, Math.min(1, e.gamma / 30));
          mouse.y = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
        }
      }, { passive: true });
    }

    const clock = new THREE.Clock();
    let elapsed = 0;
    let rafId = 0;

    function renderFrame() {
      const dt = Math.min(clock.getDelta(), 0.05);
      if (!prefersReduced) {
        elapsed += dt;
        for (let i = 0; i < hearts.length; i++) {
          const h = hearts[i];
          const d = h.userData;
          h.position.x = d.baseX + Math.sin(elapsed * d.sp + d.ph) * d.amp;
          h.position.y = d.baseY + Math.cos(elapsed * d.sp * 0.9 + d.ph) * d.amp;
          h.rotation.x += d.rx * dt;
          h.rotation.y += d.ry * dt;
        }
        dust.rotation.y = elapsed * 0.015;
        dust.rotation.x = Math.sin(elapsed * 0.1) * 0.05;
        p1.position.x = -20 + Math.sin(elapsed * 0.6) * 10;
        p2.position.y = -10 + Math.cos(elapsed * 0.5) * 10;
      }

      const ease = 1 - Math.pow(0.05, dt || 0.016);
      look.x += (mouse.x - look.x) * ease;
      look.y += (mouse.y - look.y) * ease;
      camera.position.x = look.x * 4;
      camera.position.y = -look.y * 3;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      if (!prefersReduced && !document.hidden) {
        rafId = requestAnimationFrame(renderFrame);
      }
    }

    function startLoop() {
      if (rafId) cancelAnimationFrame(rafId);
      clock.getDelta();
      renderFrame();
    }

    startLoop();

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (!prefersReduced) {
        startLoop();
      }
    });

    let resizePending = false;
    window.addEventListener("resize", () => {
      if (resizePending) return;
      resizePending = true;
      requestAnimationFrame(() => {
        resizePending = false;
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isLowPower ? 1.5 : 2));
        renderer.setSize(window.innerWidth, window.innerHeight);
        if (prefersReduced || document.hidden) renderer.render(scene, camera);
      });
    }, { passive: true });
  } catch (e) {
    // Graceful fallback to CSS aurora background if WebGL is unavailable
  }
})();

function applyMood(i) {
  if (!window.gsap || !camera || !world || !p1 || !p2) return;
  const m = moods[i];
  gsap.to(camera.position, { z: m.z, duration: 1.8, ease: "power2.inOut", overwrite: "auto" });
  gsap.to(world.rotation, { y: m.rot, duration: 2.0, ease: "power2.inOut", overwrite: "auto" });
  const ca = new THREE.Color(m.a);
  const cb = new THREE.Color(m.b);
  gsap.to(p1.color, { r: ca.r, g: ca.g, b: ca.b, duration: 1.4 });
  gsap.to(p2.color, { r: cb.r, g: cb.g, b: cb.b, duration: 1.4 });
}

/* ======== ENDING BIRTHDAY SONG ======== */
const song        = document.getElementById("endingSong");
const musicToggle = document.getElementById("musicToggle");
const musicLabel  = document.getElementById("musicLabel");
const miniAudio   = document.getElementById("miniAudio");
const miniText    = miniAudio ? miniAudio.querySelector(".mini-audio-text") : null;

let songPreloaded = false;
let songStartedOnce = false;
let cur = -1;
const steps = [...document.querySelectorAll("[data-step]")];

function preloadEndingSong() {
  if (!song || songPreloaded) return;
  songPreloaded = true;
  song.preload = "auto";
  try { song.load(); } catch (e) {}
}

function updateMusicUI() {
  if (!song) return;
  const playing = !song.paused && !song.ended;
  if (musicToggle) {
    musicToggle.classList.toggle("playing", playing);
    musicToggle.setAttribute("aria-pressed", String(playing));
    musicToggle.setAttribute("aria-label", playing ? "Pause birthday song" : "Play birthday song");
  }
  if (musicLabel) {
    musicLabel.textContent = playing
      ? "Playing Birthday Song • Tap to Pause"
      : "Tap to Play Birthday Song 🎵";
  }
  if (miniAudio) {
    const showMini = songStartedOnce && cur !== steps.length - 1;
    miniAudio.classList.toggle("hidden", !showMini);
    miniAudio.classList.toggle("playing", playing);
    miniAudio.setAttribute("aria-pressed", String(playing));
    if (miniText) miniText.textContent = playing ? "Playing" : "Paused";
  }
}

function startEndingSong() {
  if (!song) return;
  if (!song.paused) {
    updateMusicUI();
    return;
  }
  try {
    song.volume = 0.05;
    if (window.gsap && song.volume < 0.9) {
      gsap.to(song, { volume: 1, duration: 1.4, ease: "power1.out", overwrite: "auto" });
    }
  } catch (e) {}

  const p = song.play();
  if (p && typeof p.then === "function") {
    p.then(() => {
      songStartedOnce = true;
      updateMusicUI();
    }).catch(() => {
      updateMusicUI();
    });
  } else {
    songStartedOnce = true;
    updateMusicUI();
  }
}

function toggleEndingSong() {
  if (!song) return;
  if (song.paused) {
    startEndingSong();
  } else {
    song.pause();
  }
}

if (song) {
  song.addEventListener("play", () => {
    songStartedOnce = true;
    updateMusicUI();
  });
  song.addEventListener("pause", updateMusicUI);
  song.addEventListener("ended", updateMusicUI);
}
if (musicToggle) musicToggle.addEventListener("click", toggleEndingSong);
if (miniAudio)   miniAudio.addEventListener("click", toggleEndingSong);

/* ======== STEPS & TRANSITIONS ======== */
const bar = document.getElementById("bar");
const dotsBox = document.getElementById("dots");
let busy = false;
let autoFinaleTimer = 0;

steps.forEach((_, i) => {
  const b = document.createElement("button");
  b.type = "button";
  b.setAttribute("aria-label", "Go to step " + (i + 1));
  b.addEventListener("click", () => goTo(i));
  dotsBox.appendChild(b);
});

// Split titles into letters
document.querySelectorAll("[data-split]").forEach(el => {
  const walk = node => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        [...n.textContent].forEach(ch => {
          const s = document.createElement("span");
          s.className = "char";
          s.textContent = ch === " " ? "\u00A0" : ch;
          frag.appendChild(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !n.classList.contains("accent")) {
        walk(n);
      }
    });
  };
  walk(el);
});

let typeRaf = 0;
let typeDelayTimer = 0;
function stopTypewriter() {
  if (typeRaf) { cancelAnimationFrame(typeRaf); typeRaf = 0; }
  if (typeDelayTimer) { clearTimeout(typeDelayTimer); typeDelayTimer = 0; }
}

function typeText(el) {
  stopTypewriter();
  const txt = el.dataset.text || "";
  let idx = 0;
  let lastTick = performance.now();
  el.textContent = "";
  el.classList.add("caret");

  function tick(now) {
    if (now - lastTick >= 26) {
      const charsToAdd = Math.max(1, Math.floor((now - lastTick) / 26));
      idx = Math.min(txt.length, idx + charsToAdd);
      el.textContent = txt.slice(0, idx);
      lastTick = now;
    }
    if (idx < txt.length) {
      typeRaf = requestAnimationFrame(tick);
    } else {
      typeRaf = 0;
      el.classList.remove("caret");
    }
  }
  typeRaf = requestAnimationFrame(tick);
}

function enter(i) {
  const s = steps[i];
  const panel = s.querySelector(".panel");
  s.scrollTop = 0;

  if (!window.gsap || prefersReduced) {
    s.style.visibility = "visible";
    s.style.opacity = "1";
    const tp = s.querySelector("#typed");
    if (tp) tp.textContent = tp.dataset.text || "";
    if (i === steps.length - 1) {
      autoFinaleTimer = setTimeout(() => { balloons(isLowPower ? 10 : 14); burstHearts(); }, 500);
    }
    return;
  }

  gsap.killTweensOf([s, panel]);
  gsap.set(s, { visibility: "visible" });
  const tl = gsap.timeline();
  tl.fromTo(s, { opacity: 0 }, { opacity: 1, duration: 0.4 });
  tl.fromTo(panel, { y: 36, scale: 0.96 }, { y: 0, scale: 1, duration: 0.72, ease: "back.out(1.3)" }, 0);

  const chars = s.querySelectorAll(".char");
  if (chars.length) {
    tl.fromTo(
      chars,
      { y: 32, opacity: 0, rotation: () => gsap.utils.random(-18, 18) },
      { y: 0, opacity: 1, rotation: 0, duration: 0.55, stagger: 0.025, ease: "back.out(1.8)" },
      0.18
    );
  }
  const rs = s.querySelectorAll(".r");
  if (rs.length) {
    tl.fromTo(rs, { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, stagger: 0.09, ease: "power3.out" }, 0.35);
  }

  const tp = s.querySelector("#typed");
  if (tp) {
    typeDelayTimer = setTimeout(() => typeText(tp), 550);
  }
  if (i === steps.length - 1) {
    autoFinaleTimer = setTimeout(() => {
      balloons(isLowPower ? 10 : 14);
      burstHearts();
    }, 800);
  }
}

function goTo(i) {
  if (busy || i === cur || i < 0 || i >= steps.length) return;
  busy = true;
  const prev = cur;
  cur = i;

  if (autoFinaleTimer) { clearTimeout(autoFinaleTimer); autoFinaleTimer = 0; }
  stopTypewriter();

  [...dotsBox.children].forEach((d, k) => d.classList.toggle("on", k === i));
  bar.style.width = (i / (steps.length - 1)) * 100 + "%";
  applyMood(i);

  // Preload song once approaching the ending
  if (i >= 2) preloadEndingSong();

  // Trigger ending song synchronously inside user gesture on reaching the final step
  if (i === steps.length - 1) {
    startEndingSong();
  } else {
    updateMusicUI();
  }

  if (prev >= 0) {
    const prevStep = steps[prev];
    const prevPanel = prevStep.querySelector(".panel");
    if (!window.gsap || prefersReduced) {
      prevStep.style.opacity = "0";
      prevStep.style.visibility = "hidden";
      enter(i);
      busy = false;
      return;
    }
    gsap.killTweensOf([prevStep, prevPanel]);
    gsap.to(prevStep, {
      opacity: 0,
      duration: 0.34,
      onComplete: () => {
        gsap.set(prevStep, { visibility: "hidden" });
        enter(i);
        busy = false;
      }
    });
    gsap.to(prevPanel, { y: -32, scale: 0.96, duration: 0.34 });
  } else {
    enter(i);
    busy = false;
  }
}

document.querySelectorAll("[data-go=next]").forEach(b => b.addEventListener("click", () => goTo(cur + 1)));

window.addEventListener("keydown", e => {
  if (e.key === "ArrowRight" || e.key === "ArrowDown") goTo(cur + 1);
  if (e.key === "ArrowLeft"  || e.key === "ArrowUp")   goTo(cur - 1);
});

/* Touch swipe navigation (left/right without blocking vertical scroll) */
let touchStartX = 0, touchStartY = 0, touchStartTime = 0;
document.getElementById("stage").addEventListener("touchstart", e => {
  if (e.touches.length !== 1) return;
  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
  touchStartTime = Date.now();
}, { passive: true });

document.getElementById("stage").addEventListener("touchend", e => {
  if (e.changedTouches.length !== 1) return;
  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = e.changedTouches[0].clientY - touchStartY;
  const dt = Date.now() - touchStartTime;
  if (dt < 600 && Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6) {
    if (dx < 0) goTo(cur + 1);
    else goTo(cur - 1);
  }
}, { passive: true });

/* Flip cards on touch & keyboard */
document.querySelectorAll(".flip").forEach(f => {
  const toggle = () => {
    const open = f.classList.toggle("open");
    f.setAttribute("aria-pressed", String(open));
  };
  f.addEventListener("click", toggle);
  f.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggle();
    }
  });
});

/* Photo 3D tilt (desktop fine pointers only so mobile taps don't stick) */
if (hasFineHover) {
  document.querySelectorAll(".photo").forEach(p => {
    let tiltRaf = 0;
    p.addEventListener("mousemove", e => {
      if (tiltRaf) return;
      const clientX = e.clientX, clientY = e.clientY;
      tiltRaf = requestAnimationFrame(() => {
        tiltRaf = 0;
        const r = p.getBoundingClientRect();
        const x = (clientX - r.left) / r.width - 0.5;
        const y = (clientY - r.top) / r.height - 0.5;
        p.style.transform = `perspective(700px) rotateY(${x * 20}deg) rotateX(${-y * 20}deg) scale(1.05)`;
      });
    }, { passive: true });
    p.addEventListener("mouseleave", () => {
      if (tiltRaf) { cancelAnimationFrame(tiltRaf); tiltRaf = 0; }
      p.style.transform = "";
    }, { passive: true });
  });
}

/* Heart burst in 3D background */
function burstHearts() {
  if (!window.gsap || !hearts.length || prefersReduced) return;
  hearts.forEach(h => {
    gsap.fromTo(
      h.scale,
      { x: h.userData.s * 2.1, y: h.userData.s * 2.1, z: h.userData.s * 2.1 },
      { x: h.userData.s, y: h.userData.s, z: h.userData.s, duration: 1.5, ease: "elastic.out(1,.4)", overwrite: "auto" }
    );
  });
}

/* Balloons (capped to keep DOM light) */
function balloons(n) {
  if (!window.gsap || prefersReduced) return;
  const existing = document.querySelectorAll(".balloon").length;
  const count = Math.min(n, Math.max(0, 22 - existing));
  const cols = ["#ff4d8d", "#a855f7", "#fbbf24", "#ff7eb3", "#60a5fa", "#34d399"];
  for (let i = 0; i < count; i++) {
    const b = document.createElement("div");
    b.className = "balloon";
    b.style.left = Math.random() * 92 + "vw";
    b.style.background = cols[i % cols.length];
    document.body.appendChild(b);
    gsap.to(b, {
      y: -(window.innerHeight + 240),
      x: gsap.utils.random(-55, 55),
      duration: gsap.utils.random(6, 10.5),
      delay: i * 0.22,
      ease: "none",
      onComplete: () => b.remove()
    });
  }
}

/* Confetti */
let heartShape = null;
if (typeof window.confetti === "function") {
  try { heartShape = confetti.shapeFromText({ text: "❤️", scalar: 2 }); } catch (e) {}
}

function fire(origin) {
  if (typeof window.confetti !== "function") return;
  const scale = isLowPower ? 0.55 : 1;
  confetti({
    particleCount: Math.round(85 * scale),
    spread: 78,
    origin,
    colors: ["#ff4d8d", "#fbbf24", "#a855f7", "#ffffff"]
  });
  if (heartShape) {
    confetti({
      particleCount: Math.round(18 * scale),
      spread: 88,
      origin,
      shapes: [heartShape],
      scalar: isLowPower ? 1.6 : 2
    });
  }
}

document.getElementById("celebrate").addEventListener("click", () => {
  // Ensure ending song plays on Celebrate if not already playing
  startEndingSong();

  fire({ x: 0.3, y: 0.6 });
  setTimeout(() => fire({ x: 0.7, y: 0.5 }), 250);
  setTimeout(() => fire({ x: 0.5, y: 0.35 }), 500);

  if (typeof window.confetti === "function" && !prefersReduced) {
    const end = Date.now() + (isLowPower ? 1400 : 2100);
    const streamCount = isLowPower ? 2 : 4;
    (function frame() {
      confetti({ particleCount: streamCount, angle: 60,  spread: 58, origin: { x: 0, y: 0.8 } });
      confetti({ particleCount: streamCount, angle: 120, spread: 58, origin: { x: 1, y: 0.8 } });
      if (Date.now() < end) requestAnimationFrame(frame);
    })();
  }

  balloons(isLowPower ? 12 : 18);
  burstHearts();

  if (window.gsap && camera) {
    const targetZ = moods[cur]?.z ?? 23;
    gsap.fromTo(camera.position, { z: targetZ }, { z: targetZ - 7, duration: 0.55, yoyo: true, repeat: 1, ease: "power2.inOut" });
  }
});

/* Sparkle trail (throttled & capped) */
const sBox = document.getElementById("sparkles");
const sCols = ["#ff4d8d", "#a855f7", "#fbbf24", "#ff9ec4", "#ffffff"];
let lastS = 0;

function sparkle(x, y, minGap) {
  if (prefersReduced || !sBox || sBox.childElementCount >= 18) return;
  const n = Date.now();
  if (n - lastS < minGap) return;
  lastS = n;

  const s = document.createElement("div");
  s.className = "sparkle";
  const c = sCols[Math.floor(Math.random() * sCols.length)];
  const z = 3 + Math.random() * 5;
  s.style.cssText = `left:${x}px;top:${y}px;width:${z}px;height:${z}px;background:${c};box-shadow:0 0 8px ${c}`;
  sBox.appendChild(s);
  setTimeout(() => s.remove(), 860);
}

if (hasFineHover) {
  window.addEventListener("mousemove", e => sparkle(e.clientX, e.clientY, 60), { passive: true });
}
window.addEventListener("touchmove", e => {
  const t = e.touches[0];
  if (t) sparkle(t.clientX, t.clientY, 95);
}, { passive: true });

/* Start */
goTo(0);
