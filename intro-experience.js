// =========================================================================
// Cinematic "Hey" Intro + Web Audio / Custom Voice Sound + Timing +
// Interactive Center Profile Reveal & Category Detail Explorer
// =========================================================================

document.addEventListener("DOMContentLoaded", () => {
  const introOverlay = document.getElementById("introOverlay");
  const progressFill = document.getElementById("introProgressFill");
  const playSoundTrigger = document.getElementById("playSoundTrigger");
  const skipIntroBtn = document.getElementById("skipIntroBtn");
  const replayIntroBtn = document.getElementById("replayIntroBtn");
  const soundToggleBtn = document.getElementById("soundToggleBtn");
  const soundStatusIcon = document.getElementById("soundStatusIcon");
  const soundStatusLabel = document.getElementById("soundStatusLabel");
  const customVoiceEl = document.getElementById("customIntroVoice");

  const spotlightStage = document.getElementById("spotlightStage");
  const centerProfileBtn = document.getElementById("centerProfileBtn");
  const profilePromptPill = document.getElementById("profilePromptPill");
  const expandedProfileHub = document.getElementById("expandedProfileHub");
  const categoryDetailStage = document.getElementById("categoryDetailStage");

  let soundEnabled = true;
  let introTimer = null;
  let progressInterval = null;
  const INTRO_DURATION_MS = 2400;

  function playCinematicTone(type = "intro") {
    if (!soundEnabled) return;

    if (type === "intro" && customVoiceEl) {
      customVoiceEl.currentTime = 0;
      const playPromise = customVoiceEl.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          triggerWebAudioSynth(type);
        });
        return;
      }
    }

    triggerWebAudioSynth(type);
  }

  function triggerWebAudioSynth(type) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === "suspended") {
        ctx.resume();
      }

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      if (type === "intro") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.22);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.16, now + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.75);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.78);
      } else if (type === "reveal") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.28);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.14, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.48);
      } else {
        osc.type = "sine";
        osc.frequency.setValueAtTime(600, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.08, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.15);
      }
    } catch {
      // Ignore audio errors
    }
  }

  function finishIntro() {
    if (introTimer) clearTimeout(introTimer);
    if (progressInterval) clearInterval(progressInterval);
    if (introOverlay) {
      introOverlay.classList.add("hidden");
    }
  }

  function startIntroSequence(withSound = true) {
    if (!introOverlay) return;
    if (introTimer) clearTimeout(introTimer);
    if (progressInterval) clearInterval(progressInterval);

    introOverlay.classList.remove("hidden");
    if (progressFill) progressFill.style.width = "0%";

    if (withSound) {
      playCinematicTone("intro");
    }

    const startTime = Date.now();
    progressInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, (elapsed / INTRO_DURATION_MS) * 100);
      if (progressFill) progressFill.style.width = `${pct}%`;
      if (pct >= 100) {
        clearInterval(progressInterval);
      }
    }, 30);

    introTimer = setTimeout(() => {
      finishIntro();
    }, INTRO_DURATION_MS);
  }

  startIntroSequence(true);

  const unlockAudioOnce = () => {
    if (introOverlay && !introOverlay.classList.contains("hidden")) {
      playCinematicTone("intro");
    }
    window.removeEventListener("pointerdown", unlockAudioOnce);
  };
  window.addEventListener("pointerdown", unlockAudioOnce, { once: true });

  if (playSoundTrigger) {
    playSoundTrigger.addEventListener("click", (e) => {
      e.stopPropagation();
      soundEnabled = true;
      updateSoundToggleUI();
      startIntroSequence(true);
    });
  }

  if (skipIntroBtn) {
    skipIntroBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      finishIntro();
    });
  }

  if (replayIntroBtn) {
    replayIntroBtn.addEventListener("click", () => {
      startIntroSequence(true);
    });
  }

  function updateSoundToggleUI() {
    if (!soundStatusIcon || !soundStatusLabel || !soundToggleBtn) return;
    soundToggleBtn.setAttribute("aria-pressed", String(soundEnabled));
    soundStatusIcon.innerHTML = soundEnabled ? "&#128266;" : "&#128263;";
    soundStatusLabel.textContent = soundEnabled ? "Sound: ON" : "Sound: OFF";
  }

  if (soundToggleBtn) {
    soundToggleBtn.addEventListener("click", () => {
      soundEnabled = !soundEnabled;
      updateSoundToggleUI();
      if (soundEnabled) playCinematicTone("click");
    });
  }

  if (centerProfileBtn && spotlightStage && expandedProfileHub) {
    centerProfileBtn.addEventListener("click", () => {
      const alreadyExpanded = spotlightStage.classList.contains("is-expanded");
      if (!alreadyExpanded) {
        playCinematicTone("reveal");
        spotlightStage.classList.add("is-expanded");
        centerProfileBtn.setAttribute("aria-expanded", "true");
        if (profilePromptPill) {
          profilePromptPill.innerHTML =
            '<span class="pulse-dot"></span> Profile Unlocked &bull; Explore Below';
        }
        expandedProfileHub.style.display = "block";
        requestAnimationFrame(() => {
          expandedProfileHub.classList.add("revealed");
        });
        renderCategoryPanel("projects");
      } else {
        playCinematicTone("click");
        expandedProfileHub.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  const categoryPanels = {
    projects: `
    
      <div class="stage-header-bar">
        <div>
          <span class="section-tag">Technical Work</span>
          <h3>Technical Project Concepts</h3>
        </div>
        <a href="projects.html" class="btn btn-primary btn-sm">Open Full Projects Page &rarr;</a>
      </div>
      <div class="cards-grid three-col">
        <article
  class="card project-card"
  style="
    background-image: linear-gradient(135deg, rgba(9, 23, 46, 0.85), rgba(15, 37, 71, 0.72)), url('cloude.png');
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
    border: 1px solid rgba(147, 197, 253, 0.28);
  "
>
  <div class="card-top-meta">
    <span class="status-badge status-concept">Project Concept</span>
    <span class="domain-tag" style="color: #e2e8f0;">Satellite Imagery</span>
  </div>
  <h3 style="color: #ffffff;">CloudClear</h3>
  <p style="color: #e2e8f0;">Generative AI-based cloud removal and reconstruction concept for LISS-IV satellite imagery.</p>
  <div class="card-footer-action">
    <a href="project-details.html?project=cloudclear" class="text-link" style="color: #93c5fd;">Full Concept Details &rarr;</a>
  </div>
</article>
      </div>
    `,
    reels: `
      <div class="stage-header-bar">
        <div>
          <span class="section-tag">@edits.by_bhushan</span>
          <h3>Best Reels &amp; Official Showreels</h3>
        </div>
        <a href="https://www.instagram.com/reel/DgkSeTAubpm/" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Open Instagram Showreels &rarr;</a>
      </div>

      <div class="cards-grid two-col">
        <!-- Card 1: Local MP4 Video Overlay Card -->
        <figure class="gallery-card reel-overlay-card reveal visible" data-type="reels">
          <div class="gallery-media">
            <video class="smart-video" controls playsinline preload="metadata" poster="thumbnail.jpg">
              <source src="my-video.mp4" type="video/mp4">
              Aapka browser video tag support nahi karta.
            </video>
            <span class="media-badge">My Video</span>
            <figcaption class="reel-overlay-text">
              <h3>2K26 Recap</h3>
              <p>My video that contains my whole year experrince, every clips has it's different value and emotions, memorirs with me 🤗.</p>
              <a href="https://www.instagram.com/reel/DgkSeTAubpm/" target="_blank" rel="noopener noreferrer" class="text-link">Watch Showreels on Instagram &rarr;</a>
            </figcaption>
          </div>
        </figure>

        <!-- Card 2: Dusra Video Slot (apna second video yahan lagayein) -->
        <figure class="gallery-card reel-overlay-card reveal visible" data-type="reels">
          <div class="gallery-media">
            <video class="smart-video" controls playsinline preload="metadata" poster="thumbnail-2.jpg">
              <source src="my-video9.mp4" type="video/mp4">
              Aapka browser video tag support nahi karta.
            </video>
            <span class="media-badge">School Life</span>
            <figcaption class="reel-overlay-text">
              <h3>Experince of my school life.</h3>
              <p>A video that contains my emotions of my school life, that memories are unforgatable</p>
              <a href="https://www.instagram.com/reel/DcJW3syOWhy/" target="_blank" rel="noopener noreferrer" class="text-link">Watch Showreels on Instagram &rarr;</a>
            </figcaption>
          </div>
        </figure>
      </div>
    `,
    achievements: `
      <div class="stage-header-bar">
        <div>
          <span class="section-tag">Campus &amp; Competitions</span>
          <h3>Achievements &amp; Club Leadership</h3>
        </div>
        <a href="achievements.html" class="btn btn-primary btn-sm">View All Achievements &rarr;</a>
      </div>
      <div class="cards-grid two-col">
        <article class="card">
          <div class="card-top-meta">
            <span class="status-badge status-primary">1st Rank</span>
            <span class="domain-tag">SRIT Jabalpur</span>
          </div>
          <h3>1st Rank — Code Vortex Club Event</h3>
          <p>Secured 1st Rank at the Code Vortex Club event at Shri Ram Institute of Technology alongside <strong>Team ABCD CODE</strong>.</p>
        </article>
        <article class="card">
          <div class="card-top-meta">
            <span class="status-badge status-primary">Leadership Role</span>
            <span class="domain-tag">Shri Ram Group</span>
          </div>
          <h3>Infosys Springboard Club — Social Media Coordinator</h3>
          <p>Leading digital communication and student outreach for the Infosys Springboard Club at Shri Ram Group, Jabalpur.</p>
        </article>
        <article class="card">
          <div class="card-top-meta">
            <span class="status-badge status-primary">2nd Rank</span>
            <span class="domain-tag">SRIT Jabalpur</span>
          </div>
          <h3>2nd Rank — Make it viral</h3>
          <p>Secured 2nd Rank at Make it viral comaditio, in Tech Fest event at Shri Ram Institute of Technology.</strong>.</p>
        </article>
        <article class="card">
          <div class="card-top-meta">
            <span class="status-badge status-primary">GDGoC 26< Rank</span>
            <span class="domain-tag">SRIT Jabalpur</span>
          </div>
          <h3>GDGoC - Media & Design</h3>
          <p>Core team member, part of GDGoC core team at Shri Ram Institude of Technology, </p>
        </article>
      </div>
    `,
    internships: `
      <div class="stage-header-bar">
        <div>
          <span class="section-tag">Experience &amp; Capabilities</span>
          <h3>Internships &amp; Core Skills</h3>
        </div>
        <a href="about.html" class="btn btn-primary btn-sm">View Full Skills &amp; About &rarr;</a>
      </div>
      <div class="cards-grid two-col">
        
        <article class="card">
          <span class="status-badge status-selected">Selected</span>
          <h3 style="margin-top:0.6rem;">Cisco Virtual Internship — Cyber Security Track</h3>
          <p>Selected under the Cyber Security track.</p>
        </article>
        <article class="card">
          <span class="status-badge status-primary">Skills Stack</span>
          <h3 style="margin-top:0.6rem;">Tech &amp; Creative Toolkit</h3>
          <p><strong>Tech:</strong> HTML, CSS, JavaScript (Learning), Python (Beginner), Firebase (Basic), GitHub, VS Code.<br/><strong>Creative:</strong> Video Editing, Videography, Content Creation, Cinematic Reels, Photography.</p>
        </article>
      </div>
    `
  };

  function renderCategoryPanel(categoryKey) {
    if (!categoryDetailStage) return;
    categoryDetailStage.innerHTML = categoryPanels[categoryKey] || categoryPanels.projects;
  }

  document.querySelectorAll(".category-tab-card").forEach((tab) => {
    tab.addEventListener("click", () => {
      playCinematicTone("click");
      document.querySelectorAll(".category-tab-card").forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      const target = tab.getAttribute("data-category-target");
      renderCategoryPanel(target);
    });
  });
});

