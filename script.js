/* ==========================================================================
   Christmas Eve by Candlelight — Motion, Snowfall, Particles & Music Box
   ========================================================================== */

(() => {
  "use strict";

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let prefersReducedMotion = reducedMotionQuery.matches;
  reducedMotionQuery.addEventListener("change", (e) => {
    prefersReducedMotion = e.matches;
  });

  /* ------------------------------------------------------------------------
     DOM References
     ------------------------------------------------------------------------ */
  const pageEnvelope = document.getElementById("pageEnvelope");
  const pageLetter = document.getElementById("pageLetter");
  const envelopeStage = pageEnvelope.querySelector(".envelope-stage");
  const envelopeTrigger = document.getElementById("envelopeTrigger");
  const envelope = document.getElementById("envelope");
  const waxSeal = document.getElementById("waxSeal");
  const tapHint = document.getElementById("tapHint");

  const letterScroll = document.getElementById("letterScroll");
  const parchment = document.getElementById("parchment");
  const confessionBlock = document.getElementById("confessionBlock");
  const confessionText = document.getElementById("confessionText");
  const letterSignature = document.getElementById("letterSignature");
  const skipHint = document.getElementById("skipHint");
  const replayWrap = document.getElementById("replayWrap");
  const replayBtn = document.getElementById("replayBtn");
  const bokehLayer = document.getElementById("bokehLayer");
  const audioToggle = document.getElementById("audioToggle");

  /* ------------------------------------------------------------------------
     Timer Registry (clean cancellation on skip / replay)
     ------------------------------------------------------------------------ */
  const activeTimers = new Set();

  function schedule(fn, ms) {
    const id = window.setTimeout(() => {
      activeTimers.delete(id);
      fn();
    }, ms);
    activeTimers.add(id);
    return id;
  }

  function clearAllTimers() {
    activeTimers.forEach((id) => window.clearTimeout(id));
    activeTimers.clear();
  }

  /* ------------------------------------------------------------------------
     1. AMBIENT FAIRY LIGHT BOKEH
     ------------------------------------------------------------------------ */
  function buildBokeh() {
    const palette = [
      "rgba(246, 212, 128, 0.75)",
      "rgba(255, 226, 158, 0.7)",
      "rgba(235, 162, 112, 0.58)",
      "rgba(244, 186, 192, 0.45)",
      "rgba(218, 175, 72, 0.65)",
    ];
    const count = window.innerWidth < 600 ? 18 : 26;
    const frag = document.createDocumentFragment();

    for (let i = 0; i < count; i++) {
      const orb = document.createElement("span");
      orb.className = "bokeh-orb";

      const size = 14 + Math.random() * 44;
      const color = palette[i % palette.length];
      // Favor edges and upper/lower ambient framing so center stays clear
      let left = Math.random() * 100;
      let top = Math.random() * 100;
      if (left > 28 && left < 72 && top > 25 && top < 75 && Math.random() < 0.65) {
        top = Math.random() < 0.5 ? Math.random() * 24 : 76 + Math.random() * 24;
      }

      orb.style.width = `${size}px`;
      orb.style.height = `${size}px`;
      orb.style.left = `${left}%`;
      orb.style.top = `${top}%`;
      orb.style.background = `radial-gradient(circle, ${color} 0%, transparent 72%)`;
      orb.style.setProperty("--blur", `${Math.round(size * 0.28)}px`);
      orb.style.setProperty("--dur", `${(4.8 + Math.random() * 5.2).toFixed(2)}s`);
      orb.style.setProperty("--delay", `${(-Math.random() * 6).toFixed(2)}s`);
      orb.style.setProperty("--min-o", `${(0.1 + Math.random() * 0.14).toFixed(2)}`);
      orb.style.setProperty("--max-o", `${(0.42 + Math.random() * 0.34).toFixed(2)}`);
      orb.style.setProperty("--dx", `${((Math.random() - 0.5) * 18).toFixed(1)}px`);
      orb.style.setProperty("--dy", `${(-6 - Math.random() * 14).toFixed(1)}px`);

      frag.appendChild(orb);
    }

    bokehLayer.appendChild(frag);
  }

  /* ------------------------------------------------------------------------
     2. CONTINUOUS SNOWFALL CANVAS (60fps, Multi-Depth Parallax)
     ------------------------------------------------------------------------ */
  const snowCanvas = document.getElementById("snowCanvas");
  const snowCtx = snowCanvas.getContext("2d");
  let flakes = [];
  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function createFlake(randomY) {
    const depth = Math.random(); // 0 = far, 1 = close
    const radius = 0.9 + depth * 2.7;
    return {
      x: Math.random() * vw,
      y: randomY ? Math.random() * vh : -radius * 3,
      r: radius,
      speedY: 0.24 + depth * 0.82,
      swayAmp: 0.25 + depth * 0.65,
      swayFreq: 0.0005 + Math.random() * 0.001,
      phase: Math.random() * Math.PI * 2,
      opacity: 0.22 + depth * 0.55,
      warmTint: Math.random() < 0.18,
    };
  }

  function initSnow() {
    const targetCount = prefersReducedMotion
      ? 24
      : Math.min(95, Math.max(46, Math.round((vw * vh) / 14500)));
    flakes = [];
    for (let i = 0; i < targetCount; i++) {
      flakes.push(createFlake(true));
    }
  }

  /* ------------------------------------------------------------------------
     3. CELEBRATION PARTICLES CANVAS (Gold Sparkles & Floating Hearts)
     ------------------------------------------------------------------------ */
  const particleCanvas = document.getElementById("particleCanvas");
  const pCtx = particleCanvas.getContext("2d");
  const particles = [];
  let ambientDriftActive = false;
  let lastAmbientSpawn = 0;

  function spawnSparkleBurst(cx, cy, count = 26, includeHearts = true) {
    if (prefersReducedMotion) return;

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const speed = 1.1 + Math.random() * 3.1;
      const isHeart = includeHearts && i % 4 === 0;

      particles.push({
        type: isHeart ? "heart" : "sparkle",
        x: cx + (Math.random() - 0.5) * 14,
        y: cy + (Math.random() - 0.5) * 14,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (isHeart ? 0.9 : 0.45),
        gravity: isHeart ? -0.015 : 0.028,
        drag: 0.975,
        size: isHeart ? 5.5 + Math.random() * 5 : 2 + Math.random() * 3.2,
        alpha: 1,
        life: 0,
        maxLife: 58 + Math.random() * 48,
        rot: (Math.random() - 0.5) * 0.7,
        rotSpeed: (Math.random() - 0.5) * 0.04,
        color: isHeart
          ? Math.random() < 0.5
            ? "#d94b5b"
            : "#f2a7b0"
          : Math.random() < 0.65
          ? "#f3dc92"
          : "#d4af37",
      });
    }
  }

  function spawnConfessionBloom(rect) {
    if (prefersReducedMotion) return;

    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const spreadX = Math.max(rect.width * 0.62, 110);

    // Gentle radial sparkles + tender rising hearts around "I like you."
    for (let i = 0; i < 34; i++) {
      const isHeart = i % 3 === 0;
      const offsetX = (Math.random() - 0.5) * spreadX * 1.4;
      const offsetY = (Math.random() - 0.5) * 34;

      particles.push({
        type: isHeart ? "heart" : "sparkle",
        x: cx + offsetX,
        y: cy + offsetY,
        vx: (offsetX / spreadX) * 0.65 + (Math.random() - 0.5) * 0.45,
        vy: -(0.45 + Math.random() * 1.15),
        gravity: -0.008,
        drag: 0.99,
        size: isHeart ? 6 + Math.random() * 6 : 2.2 + Math.random() * 3.2,
        alpha: 0.95,
        life: 0,
        maxLife: 88 + Math.random() * 64,
        rot: (Math.random() - 0.5) * 0.5,
        rotSpeed: (Math.random() - 0.5) * 0.025,
        swayPhase: Math.random() * Math.PI * 2,
        color: isHeart
          ? Math.random() < 0.55
            ? "#e46b79"
            : "#f6c1c8"
          : Math.random() < 0.6
          ? "#f5df96"
          : "#e0b748",
      });
    }
  }

  function spawnAmbientHeartOrSparkle() {
    if (prefersReducedMotion) return;
    const isHeart = Math.random() < 0.52;
    particles.push({
      type: isHeart ? "heart" : "sparkle",
      x: vw * (0.1 + Math.random() * 0.8),
      y: vh + 16,
      vx: (Math.random() - 0.5) * 0.28,
      vy: -(0.55 + Math.random() * 0.65),
      gravity: 0,
      drag: 1,
      size: isHeart ? 5.5 + Math.random() * 5.5 : 2 + Math.random() * 2.8,
      alpha: 0.72,
      life: 0,
      maxLife: 240 + Math.random() * 140,
      rot: (Math.random() - 0.5) * 0.35,
      rotSpeed: (Math.random() - 0.5) * 0.015,
      swayPhase: Math.random() * Math.PI * 2,
      color: isHeart
        ? Math.random() < 0.5
          ? "#e3727f"
          : "#f5c2c7"
        : "#f1d78a",
    });
  }

  function drawHeart(ctx, x, y, size, rot, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    const s = size * 0.55;
    ctx.moveTo(0, s * 0.4);
    ctx.bezierCurveTo(-s * 1.15, -s * 0.55, -s * 1.4, s * 0.9, 0, s * 1.65);
    ctx.bezierCurveTo(s * 1.4, s * 0.9, s * 1.15, -s * 0.55, 0, s * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawSparkle(ctx, x, y, size, rot, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    // 4-point star sparkle
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.lineTo(Math.cos(a) * size * 1.6, Math.sin(a) * size * 1.6);
      const a2 = a + Math.PI / 4;
      ctx.lineTo(Math.cos(a2) * size * 0.38, Math.sin(a2) * size * 0.38);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function resizeCanvases() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    [snowCanvas, particleCanvas].forEach((canvas) => {
      canvas.width = Math.floor(vw * dpr);
      canvas.height = Math.floor(vh * dpr);
    });

    snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    initSnow();
  }

  let rafId = null;

  function animateFrame(now) {
    // Snow layer
    snowCtx.clearRect(0, 0, vw, vh);
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      if (!prefersReducedMotion) {
        f.y += f.speedY;
        f.x += Math.sin(now * f.swayFreq + f.phase) * f.swayAmp + 0.08;
      }

      if (f.y > vh + 10) {
        f.y = -8;
        f.x = Math.random() * vw;
      }
      if (f.x > vw + 10) f.x = -8;
      if (f.x < -10) f.x = vw + 8;

      snowCtx.beginPath();
      snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      snowCtx.fillStyle = f.warmTint
        ? `rgba(255, 240, 208, ${f.opacity})`
        : `rgba(246, 250, 255, ${f.opacity})`;
      snowCtx.fill();
    }

    // Ambient hearts & sparkles after signature finishes
    if (ambientDriftActive && !prefersReducedMotion && now - lastAmbientSpawn > 640) {
      lastAmbientSpawn = now;
      if (particles.length < 48) {
        spawnAmbientHeartOrSparkle();
      }
    }

    // Particle layer
    pCtx.clearRect(0, 0, vw, vh);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += 1;
      if (p.life >= p.maxLife) {
        particles.splice(i, 1);
        continue;
      }

      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx + (p.swayPhase ? Math.sin(now * 0.002 + p.swayPhase) * 0.3 : 0);
      p.y += p.vy;
      p.rot += p.rotSpeed;

      const progress = p.life / p.maxLife;
      const fadeIn = Math.min(1, progress * 7);
      const fadeOut = 1 - Math.pow(progress, 1.9);
      const currentAlpha = Math.max(0, p.alpha * fadeIn * fadeOut);

      if (p.type === "heart") {
        drawHeart(pCtx, p.x, p.y, p.size, p.rot, p.color, currentAlpha);
      } else {
        drawSparkle(pCtx, p.x, p.y, p.size, p.rot, p.color, currentAlpha);
      }
    }

    rafId = window.requestAnimationFrame(animateFrame);
  }

  /* ------------------------------------------------------------------------
     4. PAGE 1 -> PAGE 2 CHOREOGRAPHY
     ------------------------------------------------------------------------ */
  let state = "envelope"; // "envelope" | "opening" | "letter-revealing" | "letter-complete"

  function showTapHint() {
    schedule(() => {
      if (state === "envelope") {
        tapHint.classList.add("is-visible");
      }
    }, 1500);
  }

  function openEnvelope() {
    if (state !== "envelope") return;
    state = "opening";

    tapHint.classList.add("is-hidden");
    envelopeStage.classList.add("is-opening");
    envelopeTrigger.classList.add("is-opening");

    if (prefersReducedMotion) {
      transitionToLetter();
      return;
    }

    // Step 1: Red velvet ribbon unties and glides away
    envelope.classList.add("is-ribbon-untied");

    // Step 2: Wax seal cracks, then pops with sparkles & tiny hearts
    schedule(() => {
      envelope.classList.add("is-seal-cracking");
    }, 520);

    schedule(() => {
      const sealRect = waxSeal.getBoundingClientRect();
      envelope.classList.add("is-seal-popped");
      spawnSparkleBurst(
        sealRect.left + sealRect.width / 2,
        sealRect.top + sealRect.height / 2,
        28,
        true
      );
    }, 800);

    // Step 3: Top flap opens smoothly in 3D
    schedule(() => {
      envelope.classList.add("is-flap-open");
    }, 960);

    // Once flap passes 90deg, layer it behind the rising letter
    schedule(() => {
      envelope.classList.add("is-flap-behind");
    }, 1360);

    // Step 4: Letter slides up out of the envelope pocket
    schedule(() => {
      envelope.classList.add("is-letter-rising");
    }, 1480);

    // Step 5: Smooth crossfade + gentle zoom into Page 2
    schedule(() => {
      transitionToLetter();
    }, 2280);
  }

  function transitionToLetter() {
    pageEnvelope.classList.add("is-transitioning-out");
    pageEnvelope.setAttribute("aria-hidden", "true");

    schedule(() => {
      pageEnvelope.classList.remove("is-active", "is-transitioning-out");
      pageLetter.classList.add("is-active");
      pageLetter.setAttribute("aria-hidden", "false");
      letterScroll.scrollTop = 0;

      startLetterReveal();
    }, prefersReducedMotion ? 120 : 520);
  }

  /* ------------------------------------------------------------------------
     5. PAGE 2: LETTER LINE-BY-LINE REVEAL & CONFESSION MOMENT
     ------------------------------------------------------------------------ */
  function getRevealSequence() {
    return Array.from(document.querySelectorAll("#letterBody .reveal-line, #confessionBlock"));
  }

  function triggerConfessionMoment() {
    confessionBlock.classList.add("is-visible");
    document.body.classList.add("confession-glow");

    // Spawn hearts and gold sparkles gently around "I like you."
    schedule(() => {
      const rect = confessionText.getBoundingClientRect();
      spawnConfessionBloom(rect);
    }, 180);

    // Settle fairy lights softly back after ~3.6 seconds
    schedule(() => {
      document.body.classList.remove("confession-glow");
    }, 3600);
  }

  function finishLetterReveal() {
    state = "letter-complete";
    skipHint.classList.add("is-hidden");
    letterSignature.classList.add("is-visible");
    ambientDriftActive = true;

    schedule(() => {
      replayWrap.classList.add("is-visible");
    }, prefersReducedMotion ? 100 : 1200);
  }

  function startLetterReveal() {
    state = "letter-revealing";
    skipHint.classList.remove("is-hidden");

    const items = getRevealSequence();
    if (prefersReducedMotion) {
      revealAllImmediately();
      return;
    }

    let elapsed = 420;

    items.forEach((el) => {
      const delay = parseInt(el.dataset.delay || "1100", 10);
      elapsed += delay;

      if (el === confessionBlock) {
        schedule(() => {
          triggerConfessionMoment();
          // Ensure the confession line stays gently in view on short mobile screens
          const rect = confessionBlock.getBoundingClientRect();
          if (rect.bottom > window.innerHeight - 60) {
            confessionBlock.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        }, elapsed);
      } else {
        schedule(() => {
          el.classList.add("is-visible");
        }, elapsed);
      }
    });

    // Reveal signature after the final line settles
    schedule(() => {
      finishLetterReveal();
    }, elapsed + 1150);
  }

  function revealAllImmediately() {
    if (state !== "letter-revealing") return;
    clearAllTimers();

    const items = getRevealSequence();
    const confessionAlreadyShown = confessionBlock.classList.contains("is-visible");

    items.forEach((el) => {
      el.classList.add("is-visible");
    });

    if (!confessionAlreadyShown) {
      triggerConfessionMoment();
    }

    finishLetterReveal();
  }

  /* ------------------------------------------------------------------------
     6. REPLAY FROM PAGE 1
     ------------------------------------------------------------------------ */
  function replayExperience() {
    clearAllTimers();
    ambientDriftActive = false;
    document.body.classList.remove("confession-glow");

    pageLetter.classList.remove("is-active");
    pageLetter.setAttribute("aria-hidden", "true");

    schedule(() => {
      // Reset Page 2 reveal classes
      getRevealSequence().forEach((el) => el.classList.remove("is-visible"));
      letterSignature.classList.remove("is-visible");
      replayWrap.classList.remove("is-visible");
      skipHint.classList.remove("is-hidden");
      letterScroll.scrollTop = 0;

      // Re-trigger SVG heart stroke animation cleanly on next run
      const heartPath = document.querySelector(".sig-heart-path");
      if (heartPath) {
        heartPath.style.animation = "none";
        void heartPath.getBoundingClientRect();
        heartPath.style.animation = "";
      }

      // Reset Page 1 envelope state
      envelopeStage.classList.remove("is-opening");
      envelopeTrigger.classList.remove("is-opening");
      envelope.classList.remove(
        "is-ribbon-untied",
        "is-seal-cracking",
        "is-seal-popped",
        "is-flap-open",
        "is-flap-behind",
        "is-letter-rising"
      );
      tapHint.classList.remove("is-visible", "is-hidden");

      // Show Page 1
      pageEnvelope.classList.add("is-active");
      pageEnvelope.setAttribute("aria-hidden", "false");
      state = "envelope";
      showTapHint();
    }, 620);
  }

  /* ------------------------------------------------------------------------
     7. WEB AUDIO CHRISTMAS MUSIC BOX ("Silent Night", off by default)
     ------------------------------------------------------------------------ */
  const MusicBox = (() => {
    let ctx = null;
    let masterGain = null;
    let isPlaying = false;
    let loopTimer = null;

    // Frequencies in Hz (warm music-box register)
    const NOTE = {
      C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
      C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0,
    };

    // "Silent Night" arranged tenderly in 6/8 lullaby timing (beats in 8th notes)
    const melody = [
      // Silent night, holy night
      { n: NOTE.G4, b: 1.5, h: NOTE.C4 }, { n: NOTE.A4, b: 0.5 }, { n: NOTE.G4, b: 1 },
      { n: NOTE.E4, b: 3, h: NOTE.C4 },
      { n: NOTE.G4, b: 1.5, h: NOTE.C4 }, { n: NOTE.A4, b: 0.5 }, { n: NOTE.G4, b: 1 },
      { n: NOTE.E4, b: 3, h: NOTE.C4 },
      // All is calm, all is bright
      { n: NOTE.D5, b: 2, h: NOTE.G4 }, { n: NOTE.D5, b: 1 },
      { n: NOTE.B4, b: 3, h: NOTE.G4 },
      { n: NOTE.C5, b: 2, h: NOTE.E4 }, { n: NOTE.C5, b: 1 },
      { n: NOTE.G4, b: 3, h: NOTE.C4 },
      // Round yon virgin, mother and child
      { n: NOTE.A4, b: 2, h: NOTE.F4 }, { n: NOTE.A4, b: 1 },
      { n: NOTE.C5, b: 1.5, h: NOTE.F4 }, { n: NOTE.B4, b: 0.5 }, { n: NOTE.A4, b: 1 },
      { n: NOTE.G4, b: 1.5, h: NOTE.C4 }, { n: NOTE.A4, b: 0.5 }, { n: NOTE.G4, b: 1 },
      { n: NOTE.E4, b: 3, h: NOTE.C4 },
      // Holy infant so tender and mild
      { n: NOTE.A4, b: 2, h: NOTE.F4 }, { n: NOTE.A4, b: 1 },
      { n: NOTE.C5, b: 1.5, h: NOTE.F4 }, { n: NOTE.B4, b: 0.5 }, { n: NOTE.A4, b: 1 },
      { n: NOTE.G4, b: 1.5, h: NOTE.C4 }, { n: NOTE.A4, b: 0.5 }, { n: NOTE.G4, b: 1 },
      { n: NOTE.E4, b: 3, h: NOTE.C4 },
      // Sleep in heavenly peace
      { n: NOTE.D5, b: 2, h: NOTE.G4 }, { n: NOTE.D5, b: 1 },
      { n: NOTE.F5, b: 1.5, h: NOTE.B4 }, { n: NOTE.D5, b: 0.5 }, { n: NOTE.B4, b: 1 },
      { n: NOTE.C5, b: 3, h: NOTE.E4 },
      { n: NOTE.E5, b: 3, h: NOTE.G4 },
      // Sleep in heavenly peace
      { n: NOTE.C5, b: 1.5, h: NOTE.C4 }, { n: NOTE.G4, b: 0.5 }, { n: NOTE.E4, b: 1 },
      { n: NOTE.G4, b: 1.5, h: NOTE.G4 }, { n: NOTE.F4, b: 0.5 }, { n: NOTE.D4, b: 1 },
      { n: NOTE.C4, b: 5, h: NOTE.E4 },
    ];

    const beatSec = 0.58;

    function pluckMusicBoxNote(freq, startTime, volume = 0.24, duration = 2.1) {
      if (!ctx || !masterGain) return;

      // Fundamental sine (celesta / music box tine)
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(freq, startTime);

      gain1.gain.setValueAtTime(0.0001, startTime);
      gain1.gain.linearRampToValueAtTime(volume, startTime + 0.014);
      gain1.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc1.connect(gain1);
      gain1.connect(masterGain);

      // Soft bell harmonic shimmer (2x octave)
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(freq * 2, startTime);

      gain2.gain.setValueAtTime(0.0001, startTime);
      gain2.gain.linearRampToValueAtTime(volume * 0.16, startTime + 0.01);
      gain2.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.45);

      osc2.connect(gain2);
      gain2.connect(masterGain);

      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(startTime + duration + 0.05);
      osc2.stop(startTime + duration * 0.5 + 0.05);
    }

    function schedulePhrase() {
      if (!isPlaying || !ctx) return;

      let cursor = ctx.currentTime + 0.08;
      melody.forEach((step) => {
        pluckMusicBoxNote(step.n, cursor, 0.22, Math.max(1.4, step.b * beatSec + 0.9));
        if (step.h) {
          pluckMusicBoxNote(step.h, cursor + 0.02, 0.09, Math.max(1.8, step.b * beatSec + 1.1));
        }
        cursor += step.b * beatSec;
      });

      const totalMs = (cursor - ctx.currentTime) * 1000;
      loopTimer = window.setTimeout(schedulePhrase, totalMs - 120);
    }

    function start() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      if (!ctx) {
        ctx = new AudioCtx();
        masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
        masterGain.connect(ctx.destination);
      }

      if (ctx.state === "suspended") {
        ctx.resume();
      }

      isPlaying = true;
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(Math.max(masterGain.gain.value, 0.0001), now);
      masterGain.gain.linearRampToValueAtTime(0.52, now + 1.2);

      schedulePhrase();
    }

    function stop() {
      isPlaying = false;
      if (loopTimer) {
        window.clearTimeout(loopTimer);
        loopTimer = null;
      }
      if (ctx && masterGain) {
        const now = ctx.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setValueAtTime(masterGain.gain.value, now);
        masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.55);
      }
    }

    return {
      toggle() {
        if (isPlaying) {
          stop();
        } else {
          start();
        }
        return isPlaying;
      },
    };
  })();

  /* ------------------------------------------------------------------------
     EVENT LISTENERS & INITIALIZATION
     ------------------------------------------------------------------------ */
  envelopeTrigger.addEventListener("click", openEnvelope);
  envelopeTrigger.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openEnvelope();
    }
  });

  parchment.addEventListener("click", () => {
    if (state === "letter-revealing") {
      revealAllImmediately();
    }
  });

  replayBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    replayExperience();
  });

  audioToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    const playing = MusicBox.toggle();
    audioToggle.classList.toggle("is-playing", playing);
    audioToggle.setAttribute("aria-pressed", String(playing));
    audioToggle.setAttribute(
      "aria-label",
      playing ? "Mute Christmas music box melody" : "Play Christmas music box melody"
    );
  });

  let resizeTimer = null;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resizeCanvases, 160);
  });

  // Boot
  buildBokeh();
  resizeCanvases();
  rafId = window.requestAnimationFrame(animateFrame);
  showTapHint();
})();
