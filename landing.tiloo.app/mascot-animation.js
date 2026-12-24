/**
 * MascotAnimator — Interactive Landing Page Mascot Controller
 * Zero dependencies, pure Vanilla JS.
 *
 * Features:
 * - Natural periodic blinking (+ occasional double-blink)
 * - Welcome animation on load (hop + wave + wink + greeting bubble)
 * - Smooth 3D cursor tracking (parallax tilt)
 * - Hover & click reactions (coucou, clin d'œil, sautillement, sparkles)
 * - Public API: mascot.wave(), mascot.wink(), mascot.hop(), mascot.welcome(), mascot.say("...")
 */
(function (global) {
  "use strict";

  const DEFAULT_OPTIONS = {
    assetsPath: "./assets",
    frames: {
      idle: "mascot-idle.png",
      blink: "mascot-blink.png",
      wave: "mascot-wave1.png",
      wink: "mascot-wink-wave.png",
    },
    greeting: "Coucou ! 👋",
    welcomeOnLoad: true,
    welcomeDelay: 650,
    cursorTracking: true,
    autoBlink: true,
    autoIdleAction: true,
    particles: ["✨", "💛", "⭐", "🫧"],
  };

  class MascotAnimator {
    constructor(container, userOptions = {}) {
      this.el =
        typeof container === "string"
          ? document.querySelector(container)
          : container;

      if (!this.el) {
        throw new Error("MascotAnimator: container element not found.");
      }

      this.options = {
        ...DEFAULT_OPTIONS,
        ...userOptions,
        frames: { ...DEFAULT_OPTIONS.frames, ...(userOptions.frames || {}) },
      };

      // Allow overriding greeting via HTML attribute data-greeting="..."
      if (this.el.dataset.greeting) {
        this.options.greeting = this.el.dataset.greeting;
      }
      if (this.el.dataset.assetsPath) {
        this.options.assetsPath = this.el.dataset.assetsPath;
      }

      this.reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      this.currentFrame = "idle";
      this.isBusy = false;
      this.lastHoverTime = 0;
      this.timers = [];
      this.rafId = null;

      // Smooth cursor tracking state
      this.targetTilt = { rx: 0, ry: 0, tx: 0, ty: 0 };
      this.currentTilt = { rx: 0, ry: 0, tx: 0, ty: 0 };

      this._buildDOM();
      this._bindEvents();

      if (this.options.autoBlink && !this.reducedMotion) {
        this._scheduleNextBlink();
      }
      if (this.options.autoIdleAction && !this.reducedMotion) {
        this._scheduleIdleGreeting();
      }
      if (this.options.cursorTracking && !this.reducedMotion) {
        this._startTiltLoop();
      }
      if (this.options.welcomeOnLoad && !this.reducedMotion) {
        this._setTimeout(() => this.welcome(), this.options.welcomeDelay);
      }
    }

    _buildDOM() {
      this.el.classList.add("mascot-widget");
      if (!this.el.hasAttribute("role")) {
        this.el.setAttribute("role", "button");
      }
      if (!this.el.hasAttribute("tabindex")) {
        this.el.setAttribute("tabindex", "0");
      }
      if (!this.el.hasAttribute("aria-label")) {
        this.el.setAttribute("aria-label", "Mascotte interactive — cliquer pour animer");
      }

      const base = this.options.assetsPath.replace(/\/+$/, "");
      const f = this.options.frames;

      this.el.innerHTML = `
        <div class="mascot-halo" aria-hidden="true"></div>
        <div class="mascot-ground-shadow" aria-hidden="true"></div>
        <div class="mascot-bubble" aria-live="polite"></div>
        <div class="mascot-particles" aria-hidden="true"></div>
        <div class="mascot-tilt">
          <div class="mascot-body">
            <div class="mascot-action">
              <img class="mascot-frame is-active" data-frame="idle" src="${base}/${f.idle}" alt="Mascotte" draggable="false" />
              <img class="mascot-frame" data-frame="blink" src="${base}/${f.blink}" alt="" aria-hidden="true" draggable="false" />
              <img class="mascot-frame" data-frame="wave" src="${base}/${f.wave}" alt="" aria-hidden="true" draggable="false" />
              <img class="mascot-frame" data-frame="wink" src="${base}/${f.wink}" alt="" aria-hidden="true" draggable="false" />
            </div>
          </div>
        </div>
      `;

      this.tiltEl = this.el.querySelector(".mascot-tilt");
      this.bubbleEl = this.el.querySelector(".mascot-bubble");
      this.particlesEl = this.el.querySelector(".mascot-particles");
      this.frameEls = {};
      this.el.querySelectorAll(".mascot-frame").forEach((img) => {
        this.frameEls[img.dataset.frame] = img;
      });
    }

    _bindEvents() {
      // Hover reaction (with 2.5s cooldown so it feels natural)
      this._onMouseEnter = () => {
        const now = Date.now();
        if (!this.isBusy && now - this.lastHoverTime > 2500) {
          this.lastHoverTime = now;
          this.wave({ showBubble: false, particles: 3 });
        }
      };

      // Click / Tap / Enter key reaction
      this._onClick = () => {
        const messages = [
          this.options.greeting,
          "Bienvenue ! ✨",
          "Prêt à commencer ?",
          "Haha, ça chatouille ! 😊",
        ];
        const msg = messages[Math.floor(Math.random() * messages.length)];
        this.welcome(msg);
      };

      this._onKeyDown = (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this._onClick();
        }
      };

      // Global mouse move for gentle 3D parallax tracking
      this._onMouseMove = (e) => {
        if (!this.options.cursorTracking || this.reducedMotion) return;
        const rect = this.el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        // Normalize distance from mascot center (-1 to 1)
        const dx = Math.max(-1, Math.min(1, (e.clientX - cx) / (window.innerWidth * 0.45)));
        const dy = Math.max(-1, Math.min(1, (e.clientY - cy) / (window.innerHeight * 0.45)));

        this.targetTilt.ry = dx * 9;   // max +/- 9deg horizontal look
        this.targetTilt.rx = -dy * 6;  // max +/- 6deg vertical look
        this.targetTilt.tx = dx * 6;   // subtle parallax shift
        this.targetTilt.ty = dy * 4;
      };

      this._onMouseLeaveWindow = () => {
        this.targetTilt = { rx: 0, ry: 0, tx: 0, ty: 0 };
      };

      this.el.addEventListener("mouseenter", this._onMouseEnter);
      this.el.addEventListener("click", this._onClick);
      this.el.addEventListener("keydown", this._onKeyDown);
      window.addEventListener("mousemove", this._onMouseMove, { passive: true });
      document.addEventListener("mouseleave", this._onMouseLeaveWindow);
    }

    _startTiltLoop() {
      const ease = 0.08;
      const tick = () => {
        this.currentTilt.rx += (this.targetTilt.rx - this.currentTilt.rx) * ease;
        this.currentTilt.ry += (this.targetTilt.ry - this.currentTilt.ry) * ease;
        this.currentTilt.tx += (this.targetTilt.tx - this.currentTilt.tx) * ease;
        this.currentTilt.ty += (this.targetTilt.ty - this.currentTilt.ty) * ease;

        this.tiltEl.style.transform = `translate3d(${this.currentTilt.tx.toFixed(2)}px, ${this.currentTilt.ty.toFixed(2)}px, 0) rotateX(${this.currentTilt.rx.toFixed(2)}deg) rotateY(${this.currentTilt.ry.toFixed(2)}deg)`;
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    _setTimeout(fn, delay) {
      const id = window.setTimeout(fn, delay);
      this.timers.push(id);
      return id;
    }

    setFrame(name) {
      if (!this.frameEls[name] || this.currentFrame === name) return;
      Object.entries(this.frameEls).forEach(([key, img]) => {
        img.classList.toggle("is-active", key === name);
      });
      this.currentFrame = name;
    }

    _scheduleNextBlink() {
      const delay = 2800 + Math.random() * 3200;
      this._setTimeout(() => {
        if (!this.isBusy) {
          this.blink(Math.random() < 0.25); // 25% chance of cute double-blink
        }
        this._scheduleNextBlink();
      }, delay);
    }

    _scheduleIdleGreeting() {
      // Every ~12-18s, if idle, do a subtle friendly wave or wink to keep landing page lively
      const delay = 12000 + Math.random() * 6000;
      this._setTimeout(() => {
        if (!this.isBusy) {
          if (Math.random() < 0.55) {
            this.wave({ showBubble: false, particles: 2 });
          } else {
            this.wink({ particles: 2 });
          }
        }
        this._scheduleIdleGreeting();
      }, delay);
    }

    /** Natural blink */
    blink(doubleBlink = false) {
      if (this.isBusy) return;
      this.setFrame("blink");
      this._setTimeout(() => {
        if (!this.isBusy) this.setFrame("idle");
        if (doubleBlink) {
          this._setTimeout(() => {
            if (!this.isBusy) {
              this.setFrame("blink");
              this._setTimeout(() => {
                if (!this.isBusy) this.setFrame("idle");
              }, 125);
            }
          }, 130);
        }
      }, 135);
    }

    /** Friendly waving hello ("coucou") */
    wave({ showBubble = true, text = null, particles = 4 } = {}) {
      if (this.isBusy) return;
      this.isBusy = true;
      this.el.classList.remove("is-waving");
      void this.el.offsetWidth; // restart CSS animation
      this.el.classList.add("is-waving");

      if (showBubble) this.say(text || this.options.greeting, 2100);
      if (particles > 0) this.spawnParticles(particles);

      // Alternate between open-paw wave and wink-wave for lively waving motion
      this.setFrame("wave");
      this._setTimeout(() => this.setFrame("wink"), 260);
      this._setTimeout(() => this.setFrame("wave"), 540);
      this._setTimeout(() => this.setFrame("wink"), 820);
      this._setTimeout(() => {
        this.setFrame("idle");
        this.el.classList.remove("is-waving");
        this.isBusy = false;
      }, 1150);
    }

    /** Playful wink ("clin d'œil") */
    wink({ particles = 3 } = {}) {
      if (this.isBusy) return;
      this.isBusy = true;
      this.el.classList.remove("is-winking");
      void this.el.offsetWidth;
      this.el.classList.add("is-winking");

      this.setFrame("wink");
      if (particles > 0) this.spawnParticles(particles);

      this._setTimeout(() => {
        this.setFrame("idle");
        this.el.classList.remove("is-winking");
        this.isBusy = false;
      }, 780);
    }

    /** Joyful squash-and-stretch hop ("sautillement") */
    hop({ particles = 5 } = {}) {
      if (this.isBusy) return;
      this.isBusy = true;
      this.el.classList.remove("is-hopping");
      void this.el.offsetWidth;
      this.el.classList.add("is-hopping");

      this.setFrame("wave");
      if (particles > 0) this.spawnParticles(particles);

      this._setTimeout(() => this.setFrame("blink"), 240);
      this._setTimeout(() => this.setFrame("wave"), 460);
      this._setTimeout(() => {
        this.setFrame("idle");
        this.el.classList.remove("is-hopping");
        this.isBusy = false;
      }, 760);
    }

    /** Full welcome sequence: hop + wave + wink + bubble */
    welcome(message = null) {
      if (this.isBusy) return;
      this.isBusy = true;

      this.say(message || this.options.greeting, 2400);
      this.spawnParticles(6);

      // Step 1: Joyful hop
      this.el.classList.remove("is-hopping", "is-waving");
      void this.el.offsetWidth;
      this.el.classList.add("is-hopping");
      this.setFrame("wave");

      this._setTimeout(() => this.setFrame("wink"), 260);
      this._setTimeout(() => this.setFrame("wave"), 520);

      // Step 2: Follow-up friendly wave sway
      this._setTimeout(() => {
        this.el.classList.remove("is-hopping");
        void this.el.offsetWidth;
        this.el.classList.add("is-waving");
        this.setFrame("wink");
      }, 720);

      this._setTimeout(() => this.setFrame("wave"), 1020);
      this._setTimeout(() => {
        this.setFrame("idle");
        this.el.classList.remove("is-waving");
        this.isBusy = false;
      }, 1550);
    }

    /** Show temporary floating speech bubble */
    say(text, duration = 2200) {
      if (!this.bubbleEl) return;
      this.bubbleEl.textContent = text;
      this.bubbleEl.classList.add("is-visible");
      if (this._bubbleTimer) clearTimeout(this._bubbleTimer);
      this._bubbleTimer = this._setTimeout(() => {
        this.bubbleEl.classList.remove("is-visible");
      }, duration);
    }

    /** Spawn cute floating sparkles around the mascot */
    spawnParticles(count = 5) {
      if (this.reducedMotion || !this.particlesEl) return;
      const symbols = this.options.particles;
      for (let i = 0; i < count; i++) {
        const span = document.createElement("span");
        span.className = "mascot-particle";
        span.textContent = symbols[Math.floor(Math.random() * symbols.length)];

        // Spawn around upper-left / top / upper-right perimeter
        const angle = (-150 + Math.random() * 120) * (Math.PI / 180);
        const startX = 50 + Math.cos(angle) * 28;
        const startY = 44 + Math.sin(angle) * 24;
        const dx = Math.cos(angle) * (35 + Math.random() * 45);
        const dy = Math.sin(angle) * (35 + Math.random() * 45) - 18;
        const rot = -35 + Math.random() * 70;
        const dur = 0.8 + Math.random() * 0.45;

        span.style.left = `${startX}%`;
        span.style.top = `${startY}%`;
        span.style.setProperty("--dx", `${dx.toFixed(1)}px`);
        span.style.setProperty("--dy", `${dy.toFixed(1)}px`);
        span.style.setProperty("--rot", `${rot.toFixed(1)}deg`);
        span.style.setProperty("--dur", `${dur.toFixed(2)}s`);

        this.particlesEl.appendChild(span);
        this._setTimeout(() => span.remove(), dur * 1000 + 80);
      }
    }

    /** Clean up timers and event listeners */
    destroy() {
      this.timers.forEach((id) => clearTimeout(id));
      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.el.removeEventListener("mouseenter", this._onMouseEnter);
      this.el.removeEventListener("click", this._onClick);
      this.el.removeEventListener("keydown", this._onKeyDown);
      window.removeEventListener("mousemove", this._onMouseMove);
      document.removeEventListener("mouseleave", this._onMouseLeaveWindow);
    }
  }

  // Auto-init any element with [data-mascot]
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-mascot]").forEach((el) => {
      if (!el._mascotInstance) {
        el._mascotInstance = new MascotAnimator(el);
      }
    });
  });

  global.MascotAnimator = MascotAnimator;
})(window);
