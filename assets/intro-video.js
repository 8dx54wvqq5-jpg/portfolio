// Intro videos on case study pages: sound button, analytics events, and muted autoplay while on screen.
// Used by every <video data-io-play data-intro-name="...">.
(function () {
  function init() {
    // ---- intro video events: played, sound on, watched to end (loops, so no "ended") ----
    document.querySelectorAll("video[data-io-play]").forEach((v) => {
      if (v.dataset.tracked) return;
      v.dataset.tracked = "1";
      v.muted = true;
      v.defaultMuted = true;
      const btn = v.parentElement.querySelector("[data-sound-toggle]");
      if (btn) {
        const sync = () => {
          const on = !v.muted && v.volume > 0;
          btn.setAttribute("aria-pressed", on ? "true" : "false");
          btn.setAttribute("aria-label", on ? "Turn sound off" : "Turn sound on");
          btn.querySelector("[data-sound-label]").textContent = on ? "Sound on" : "Sound off";
          btn.querySelector("[data-icon-on]").style.display = on ? "" : "none";
          btn.querySelector("[data-icon-off]").style.display = on ? "none" : "";
        };
        btn.addEventListener("click", () => {
          v.muted = !v.muted;
          if (!v.muted && v.volume === 0) v.volume = 1;
          if (!v.muted && v.paused) v.play().catch(() => {});
        });
        v.addEventListener("volumechange", sync);
        sync();
      }
      const once = {};
      const send = (what) => { if (once[what]) return; once[what] = 1; window.va && window.va("event", { name: v.dataset.introName + " · intro video · " + what }); };
      v.addEventListener("play", () => send("started on screen"));
      v.addEventListener("volumechange", () => { if (!v.muted && v.volume > 0) send("sound on"); });
      v.addEventListener("timeupdate", () => { if (v.duration && v.currentTime >= v.duration - 0.6) send("watched to end"); });
    });

    // ---- intro video: autoplay muted only while on screen, never under reduced motion ----
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.querySelectorAll("video[data-io-play]").forEach((v) => {
        if (v.dataset.bound) return;
        v.dataset.bound = "1";
        // x-dc drops the `muted` attribute when it renders, and browsers block
        // autoplay with sound, so set it as a property before any play()
        v.muted = true;
        v.defaultMuted = true;
        new IntersectionObserver((entries) => {
          entries.forEach((en) => { if (en.isIntersecting) v.play().catch(() => {}); else v.pause(); });
        }, { threshold: 0.25 }).observe(v);
      });
    }
  }
  if (window.__aboutReady) init(); else addEventListener("about:ready", init, { once: true });
})();
