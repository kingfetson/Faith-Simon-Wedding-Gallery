<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Gallery Admin</title>

  <!-- Theme before first paint -->
  <script>
    (function () {
      try {
        var saved = localStorage.getItem("wg-theme");
        var prefersDark = window.matchMedia &&
          window.matchMedia("(prefers-color-scheme: dark)").matches;
        document.documentElement.dataset.theme = saved || (prefersDark ? "dark" : "light");
      } catch (e) {
        document.documentElement.dataset.theme = "light";
      }
    })();
  </script>

  <link rel="stylesheet" href="css/style.css" />
  <style>
    /* ---------- Tokens (same as gallery) ---------- */
    :root {
      --bg: #f7f4ef;
      --bg-elevated: #ffffff;
      --ink: #221d19;
      --ink-soft: #6b6259;
      --line: #e6dfd5;
      --accent: #b08968;
      --accent-strong: #8c6a4e;
      --accent-ink: #ffffff;
      --danger: #c62828;
      --danger-ink: #ffffff;
      --ok-bg: #e7f5ea;
      --ok-ink: #1e7b34;
      --err-bg: #fdecec;
      --err-ink: #b3261e;
      --card: rgba(255, 255, 255, 0.72);
      --card-border: rgba(34, 29, 25, 0.08);
      --shadow-sm: 0 1px 2px rgba(20, 16, 12, 0.06);
      --shadow-md: 0 10px 30px rgba(20, 16, 12, 0.10);
      --shadow-lg: 0 24px 60px rgba(20, 16, 12, 0.18);
      --radius: 14px;
      --radius-sm: 10px;
      --ring: 0 0 0 3px rgba(176, 137, 104, 0.35);
      --font-serif: "Cormorant Garamond", "Georgia", "Times New Roman", serif;
      --font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
                   Helvetica, Arial, sans-serif;

      /* Border gradient ring — light */
      --ring-1: rgba(176, 137, 104, 0.55);
      --ring-3: rgba(140, 106, 78, 0.55);

      color-scheme: light;
    }
    [data-theme="dark"] {
      --bg: #14110e;
      --bg-elevated: #1c1814;
      --ink: #f3ede6;
      --ink-soft: #a89f94;
      --line: #2a241e;
      --accent: #d2a679;
      --accent-strong: #e2b98f;
      --accent-ink: #1a130d;
      --danger: #ef5350;
      --danger-ink: #1a0e0e;
      --ok-bg: #16301f;
      --ok-ink: #7fe0a0;
      --err-bg: #331515;
      --err-ink: #ff9b95;
      --card: rgba(28, 24, 20, 0.72);
      --card-border: rgba(243, 237, 230, 0.08);
      --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.4);
      --shadow-md: 0 16px 40px rgba(0, 0, 0, 0.55);
      --shadow-lg: 0 30px 80px rgba(0, 0, 0, 0.75);
      --ring: 0 0 0 3px rgba(210, 166, 121, 0.35);

      --ring-1: rgba(210, 166, 121, 0.65);
      --ring-3: rgba(226, 185, 143, 0.65);

      color-scheme: dark;
    }

    /* ---------- Base ---------- */
    * { box-sizing: border-box; }
    html, body { height: 100%; }

    body {
      margin: 0;
      font-family: var(--font-sans);
      color: var(--ink);
      background:
        radial-gradient(1200px 600px at 100% -10%,
          rgba(176, 137, 104, 0.14), transparent 60%),
        radial-gradient(900px 500px at -10% 110%,
          rgba(176, 137, 104, 0.10), transparent 55%),
        var(--bg);
      line-height: 1.55;
      -webkit-font-smoothing: antialiased;
      transition: background-color 0.3s ease, color 0.3s ease;
    }

    /* ---------- Layout ---------- */
    .admin-shell { max-width: 900px; margin: 0 auto; padding: 0 1.1rem 4rem; }

    .admin-topbar {
      position: sticky;
      top: 0;
      z-index: 50;
      display: flex; align-items: center; justify-content: space-between;
      gap: 1rem;
      padding: 1rem 0;
      margin-bottom: 1rem;
      background: linear-gradient(
        to bottom,
        color-mix(in srgb, var(--bg) 92%, transparent) 0%,
        color-mix(in srgb, var(--bg) 70%, transparent) 70%,
        transparent 100%
      );
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
    }

    .brand { display: flex; align-items: center; gap: 0.7rem; min-width: 0; }

    .brand-mark {
      width: 38px; height: 38px; border-radius: 10px;
      display: grid; place-items: center;
      background: linear-gradient(135deg, var(--accent), var(--accent-strong));
      color: var(--accent-ink);
      font-family: var(--font-serif);
      font-weight: 700; font-size: 1.1rem;
      box-shadow: var(--shadow-sm); flex-shrink: 0;
    }

    .brand-title {
      font-family: var(--font-serif);
      font-size: 1.4rem; line-height: 1.1;
      margin: 0; font-weight: 600; letter-spacing: 0.01em;
    }
    .brand-sub {
      margin: 0.15rem 0 0; font-size: 0.8rem;
      color: var(--ink-soft); letter-spacing: 0.04em;
      text-transform: uppercase;
    }

    .theme-toggle {
      appearance: none;
      border: 1px solid var(--card-border);
      background: var(--card);
      color: var(--ink);
      width: 42px; height: 42px;
      border-radius: 12px;
      display: grid; place-items: center;
      cursor: pointer;
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      box-shadow: var(--shadow-sm);
      transition: transform 0.15s ease, background 0.2s ease,
                  border-color 0.2s ease;
      flex-shrink: 0;
    }
    .theme-toggle:hover { transform: translateY(-1px); border-color: var(--accent); }
    .theme-toggle:active { transform: translateY(0); }
    .theme-toggle:focus-visible { outline: none; box-shadow: var(--ring); }

    .theme-toggle svg {
      width: 20px; height: 20px;
      stroke: currentColor; fill: none;
      stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round;
    }
    .theme-toggle .icon-sun { display: none; }
    [data-theme="dark"] .theme-toggle .icon-sun { display: block; }
    [data-theme="dark"] .theme-toggle .icon-moon { display: none; }

    /* ---------- Editorial hero ---------- */
    .admin-hero {
      text-align: center;
      margin: 2.5rem 0 2.5rem;
      padding: 0 1rem;
    }
    .admin-eyebrow {
      font-family: var(--font-sans);
      font-size: 0.72rem;
      letter-spacing: 0.32em;
      text-transform: uppercase;
      color: var(--accent);
      margin: 0 0 1rem;
      font-weight: 600;
    }
    .admin-hero h1 {
      font-family: var(--font-serif);
      font-size: clamp(1.8rem, 4vw, 2.6rem);
      font-weight: 500;
      margin: 0;
      letter-spacing: 0.005em;
      line-height: 1.05;
    }
    .admin-hero-divider {
      width: 56px;
      height: 1px;
      margin: 1.2rem auto 1rem;
      background: linear-gradient(
        90deg,
        transparent,
        var(--accent) 20%,
        var(--accent) 80%,
        transparent
      );
      opacity: 0.7;
    }
    .admin-hero p {
      margin: 0;
      color: var(--ink-soft);
      font-style: italic;
      font-size: 0.95rem;
    }

    /* ---------- Cards — with gradient border ring ---------- */
    .card {
      position: relative;
      background: var(--card);
      border: 1px solid var(--card-border);
      border-radius: var(--radius);
      padding: 1.6rem;
      margin-bottom: 1.3rem;
      box-shadow: var(--shadow-md);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      transition: background 0.3s ease, border-color 0.3s ease,
                  box-shadow 0.35s ease,
                  transform 0.35s cubic-bezier(.2,.7,.2,1);
    }

    /* the gradient hairline ring that appears on hover */
    .card::before {
      content: "";
      position: absolute;
      inset: -1px;
      border-radius: inherit;
      padding: 1px;
      background: linear-gradient(
        135deg,
        var(--ring-1),
        transparent 40%,
        transparent 60%,
        var(--ring-3)
      );
      -webkit-mask:
        linear-gradient(#000 0 0) content-box,
        linear-gradient(#000 0 0);
      -webkit-mask-composite: xor;
              mask-composite: exclude;
      opacity: 0;
      transition: opacity 0.35s ease;
      pointer-events: none;
    }
    .card:hover::before { opacity: 1; }
    .card:hover {
      box-shadow: var(--shadow-lg);
      transform: translateY(-2px);
    }

    /* ---------- Login form ---------- */
    .login-box label {
      display: block;
      font-size: 0.82rem;
      color: var(--ink-soft);
      margin-bottom: 0.4rem;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      font-weight: 600;
    }

    .login-box input[type="email"] {
      width: 100%;
      padding: 0.7rem 0.85rem;
      font: inherit;
      font-size: 0.98rem;
      color: var(--ink);
      background: var(--bg-elevated);
      border: 1px solid var(--line);
      border-radius: var(--radius-sm);
      margin-bottom: 0.9rem;
      transition: border-color 0.15s ease, box-shadow 0.15s ease,
                  background 0.3s ease;
    }
    .login-box input[type="email"]::placeholder {
      color: var(--ink-soft); opacity: 0.7;
    }
    .login-box input[type="email"]:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: var(--ring);
    }

    .hint {
      color: var(--ink-soft);
      font-size: 0.82rem;
      margin: 0.9rem 0 0;
      font-style: italic;
    }

    /* ---------- Buttons ---------- */
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.45rem;
      padding: 0.62rem 1.05rem;
      font: inherit;
      font-size: 0.93rem;
      font-weight: 600;
      letter-spacing: 0.01em;
      color: var(--accent-ink);
      background: linear-gradient(135deg, var(--accent), var(--accent-strong));
      border: 1px solid transparent;
      border-radius: var(--radius-sm);
      cursor: pointer;
      box-shadow: var(--shadow-sm);
      transition: transform 0.12s ease, filter 0.15s ease,
                  box-shadow 0.15s ease;
    }
    .btn:hover { filter: brightness(1.05); transform: translateY(-1px); }
    .btn:active { transform: translateY(0); }
    .btn:focus-visible { outline: none; box-shadow: var(--ring); }
    .btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }

    .btn.secondary {
      background: transparent;
      color: var(--ink);
      border-color: var(--line);
    }
    .btn.secondary:hover {
      background: var(--bg-elevated);
      filter: none;
    }

    /* Red delete button — supports admin.js emitting class="btn btn-danger" */
    .btn-danger,
    .btn.danger {
      background: var(--danger);
      color: var(--danger-ink);
      border-color: transparent;
    }
    .btn-danger:hover,
    .btn.danger:hover { filter: brightness(1.05); }

    /* ---------- Status ---------- */
    .status {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-top: 0.85rem;
      padding: 0.62rem 0.8rem;
      border-radius: var(--radius-sm);
      font-size: 0.88rem;
      animation: fadeIn 0.2s ease;
    }
    .status.ok { background: var(--ok-bg); color: var(--ok-ink); }
    .status.err { background: var(--err-bg); color: var(--err-ink); }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(-2px); }
      to   { opacity: 1; transform: translateY(0); }
    }

    .hidden { display: none !important; }

    /* ---------- Upload head ---------- */
    .upload-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 1rem;
    }
    .upload-head h2 {
      margin: 0;
      font-family: var(--font-serif);
      font-size: 1.2rem;
      font-weight: 600;
    }

    /* ---------- Dropzone ---------- */
    .dropzone {
      border: 1.5px dashed var(--line);
      border-radius: var(--radius);
      padding: 2.2rem 1rem;
      text-align: center;
      color: var(--ink-soft);
      cursor: pointer;
      background:
        radial-gradient(400px 120px at 50% 0%,
          rgba(176, 137, 104, 0.08), transparent 70%);
      transition: border-color 0.2s ease, background 0.2s ease,
                  transform 0.15s ease;
      user-select: none;
    }
    .dropzone:hover { border-color: var(--accent); transform: translateY(-1px); }
    .dropzone.dragover {
      border-color: var(--accent);
      background: rgba(176, 137, 104, 0.12);
      transform: scale(1.005);
    }
    .dropzone:focus-visible { outline: none; box-shadow: var(--ring); }

    /* ---------- Photo list ---------- */
    .photo-row {
      position: relative;
      display: flex;
      align-items: center;
      gap: 0.8rem;
      padding: 0.55rem;
      background: var(--card);
      border: 1px solid var(--card-border);
      border-radius: var(--radius-sm);
      box-shadow: var(--shadow-sm);
      margin-bottom: 0.6rem;
      transition: transform 0.12s ease, box-shadow 0.15s ease,
                  background 0.3s ease, border-color 0.2s ease;
    }
    .photo-row:hover {
      transform: translateY(-1px);
      box-shadow: var(--shadow-md);
      border-color: var(--ring-1);
    }

    .photo-row img {
      width: 60px; height: 60px;
      object-fit: cover;
      border-radius: 8px;
      background: var(--bg-elevated);
      border: 1px solid var(--line);
      flex-shrink: 0;
    }

    .photo-row .path {
      flex: 1;
      min-width: 0;
      font-size: 0.82rem;
      color: var(--ink-soft);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    /* Spinner */
    .spinner {
      width: 16px; height: 16px;
      border: 2px solid var(--line);
      border-top-color: var(--accent);
      border-radius: 50%;
      display: inline-block;
      animation: spin 0.7s linear infinite;
      vertical-align: -3px;
      margin-right: 0.4rem;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* ---------- Responsive ---------- */
    @media (max-width: 480px) {
      .admin-shell { padding: 0 0.8rem 3rem; }
      .card { padding: 1.1rem; }
      .admin-hero { margin: 1.5rem 0 1.8rem; }
      .brand-title { font-size: 1.25rem; }
      .photo-row { flex-wrap: wrap; }
      .photo-row .path { flex-basis: 100%; order: 3; }
    }

    @media (prefers-reduced-motion: reduce) {
      * { transition: none !important; animation: none !important; }
    }
  </style>
</head>
<body>
  <div class="admin-shell">
    <div class="admin-topbar">
      <div class="brand">
        <div class="brand-mark" aria-hidden="true">F</div>
        <div>
          <h1 class="brand-title">Gallery Admin</h1>
          <p class="brand-sub">Faith &amp; Simon</p>
        </div>
      </div>

      <button id="theme-toggle" class="theme-toggle"
              type="button" aria-label="Toggle dark mode" title="Toggle theme">
        <svg class="icon-moon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>
        </svg>
        <svg class="icon-sun" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="4"/>
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4
                   M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>
        </svg>
      </button>
    </div>

    <header class="admin-hero">
      <p class="admin-eyebrow">Faith &amp; Simon</p>
      <h1>Gallery Admin</h1>
      <div class="admin-hero-divider" aria-hidden="true"></div>
      <p>Sign in to upload photos</p>
    </header>

    <!-- Login section -->
    <section id="login-section" class="card login-box">
      <label for="email-input">Admin email</label>
      <input id="email-input" type="email" placeholder="you@example.com"
             autocomplete="email" inputmode="email">
      <button id="btn-login" class="btn" type="button">Send magic link</button>
      <div id="login-status" class="status hidden" role="status"></div>
      <p class="hint">
        After clicking the link in the email, you will be redirected back here
        and logged in automatically.
      </p>
    </section>

    <!-- Upload section -->
    <section id="upload-section" class="hidden">
      <div class="card">
        <div class="upload-head">
          <h2>Photos</h2>
          <button id="btn-logout" class="btn secondary" type="button">Sign out</button>
        </div>

        <div id="dropzone" class="dropzone" tabindex="0" role="button"
             aria-label="Upload photos">
          Drag photos here, or click to select
        </div>
        <input id="file-input" type="file" accept="image/*" multiple hidden>
        <div id="upload-status" class="status hidden" role="status"></div>
      </div>

      <div id="photo-list"></div>
    </section>
  </div>

  <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
  <script src="config.js"></script>
  <script src="js/admin.js"></script>

  <script>
    (function () {
      var btn = document.getElementById("theme-toggle");
      if (!btn) return;
      btn.addEventListener("click", function () {
        var root = document.documentElement;
        var next = root.dataset.theme === "dark" ? "light" : "dark";
        root.dataset.theme = next;
        try { localStorage.setItem("wg-theme", next); } catch (e) {}
      });
    })();
  </script>
</body>
</html>
