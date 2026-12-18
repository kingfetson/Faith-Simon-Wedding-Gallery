(function () {
  const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

  const loginSection = document.getElementById("login-section");
  const uploadSection = document.getElementById("upload-section");
  const emailInput = document.getElementById("email-input");
  const btnLogin = document.getElementById("btn-login");
  const loginStatus = document.getElementById("login-status");
  const dropzone = document.getElementById("dropzone");
  const fileInput = document.getElementById("file-input");
  const uploadStatus = document.getElementById("upload-status");
  const photoList = document.getElementById("photo-list");
  const photoCount = document.getElementById("photo-count");
  const btnLogout = document.getElementById("btn-logout");

  // ---------- Compression config ----------
  const COMPRESS_MAX_WIDTH = 1920;   // px on long edge
  const COMPRESS_QUALITY = 0.82;     // JPEG quality (0–1)
  const COMPRESS_MAX_KB = 600;       // target max size per photo

  // ---------- Auth state ----------
  supabase.auth.onAuthStateChange((event, session) => {
    if (session) {
      loginSection.classList.add("hidden");
      uploadSection.classList.remove("hidden");
      if (event === "INITIAL_SESSION" || event === "SIGNED_IN") loadPhotos();
    } else {
      loginSection.classList.remove("hidden");
      uploadSection.classList.add("hidden");
    }
  });

  // ---------- Magic link login ----------
  btnLogin.addEventListener("click", async () => {
    const email = emailInput.value.trim();
    if (!email) return showStatus(loginStatus, "Please enter your email", "err");

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: false,
        emailRedirectTo: window.location.origin + window.location.pathname,
      },
    });

    if (error) showStatus(loginStatus, error.message, "err");
    else showStatus(loginStatus, "Magic link sent, check your email", "ok");
  });

  // ---------- Logout ----------
  btnLogout.addEventListener("click", async () => {
    await supabase.auth.signOut();
    location.reload();
  });

  // ---------- Upload dropzone ----------
  dropzone.addEventListener("click", () => fileInput.click());

  dropzone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropzone.classList.add("dragover");
  });
  dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
  dropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropzone.classList.remove("dragover");
    handleFiles(e.dataTransfer.files);
  });
  fileInput.addEventListener("change", () => handleFiles(fileInput.files));

  // ---------- Image compression (Canvas API) ----------
  async function compressImage(file) {
    // Skip non-images and tiny files
    if (!file.type.startsWith("image/")) return file;
    if (file.size <= COMPRESS_MAX_KB * 1024) return file;

    let bitmap;
    try {
      bitmap = await createImageBitmap(file);
    } catch (e) {
      console.warn("Could not decode image, uploading original:", file.name, e);
      return file;
    }

    const scale = Math.min(1, COMPRESS_MAX_WIDTH / Math.max(bitmap.width, bitmap.height));
    const w = Math.max(1, Math.round(bitmap.width * scale));
    const h = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(bitmap, 0, 0, w, h);

    // Encode as JPEG; keep PNG if the source has transparency
    const isPng = file.type === "image/png";
    const mime = isPng ? "image/png" : "image/jpeg";
    let quality = COMPRESS_QUALITY;

    let blob = await canvasToBlob(canvas, mime, quality);

    // If still too big, lower quality until under target
    while (mime === "image/jpeg" && blob.size > COMPRESS_MAX_KB * 1024 && quality > 0.4) {
      quality -= 0.1;
      blob = await canvasToBlob(canvas, mime, quality);
    }

    // If it's still bigger than original, just use the original
    if (blob.size >= file.size) return file;

    const ext = isPng ? "png" : "jpg";
    const base = file.name.replace(/\.[^.]+$/, "");
    return new File([blob], `${base}.${ext}`, { type: mime });
  }

  function canvasToBlob(canvas, mime, quality) {
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (!blob) return reject(new Error("canvas.toBlob failed"));
        resolve(blob);
      }, mime, quality);
    });
  }

  // ---------- Handle upload ----------
  async function handleFiles(fileList) {
    const files = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
    if (!files.length) return;

    // Spinner while uploading
    uploadStatus.innerHTML = `<span class="spinner"></span>Compressing & uploading…`;
    uploadStatus.classList.remove("ok", "err", "hidden");

    let ok = 0;
    let failed = 0;

    for (const originalFile of files) {
      // Compress first
      let file = originalFile;
      try {
        file = await compressImage(originalFile);
      } catch (e) {
        console.warn("Compression failed, uploading original:", originalFile.name, e);
      }

      const ext = file.name.split(".").pop();
      const path = `photos/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

      // 1) Upload to Storage
      const { error: uploadError } = await supabase.storage
        .from("wedding-photos")
        .upload(path, file, { cacheControl: "3600", upsert: false });

      if (uploadError) {
        failed++;
        console.error(originalFile.name, uploadError);
        continue;
      }

      // 2) Insert metadata
      const { error: dbError } = await supabase.from("photos").insert({
        file_path: path,
        caption: "",
      });

      if (dbError) {
        // Roll back the orphaned file
        await supabase.storage.from("wedding-photos").remove([path]);
        failed++;
        console.error(originalFile.name, dbError);
        continue;
      }

      ok++;
    }

    if (failed === 0) {
      showStatus(uploadStatus, `Uploaded ${ok} photo${ok === 1 ? "" : "s"}`, "ok");
    } else {
      showStatus(uploadStatus, `Uploaded ${ok}, failed ${failed} — see console`, "err");
    }

    fileInput.value = "";
    loadPhotos();
  }

  // ---------- Load and render photo list ----------
  async function loadPhotos() {
    const { data, error } = await supabase
      .from("photos")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      photoList.innerHTML = `<div class="status err">Load failed: ${error.message}</div>`;
      if (photoCount) photoCount.textContent = "—";
      return;
    }

    if (photoCount) photoCount.textContent = String(data.length);

    photoList.innerHTML = "";

    if (!data.length) {
      photoList.innerHTML = `
        <div class="empty-state">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="2"/>
            <circle cx="9" cy="10" r="2"/>
            <path d="m21 15-5-5-4 4-3-3-6 6"/>
          </svg>
          <p>No photos yet — upload your first one above.</p>
        </div>`;
      return;
    }

    for (const photo of data) {
      const { data: urlData } = supabase.storage
        .from("wedding-photos")
        .getPublicUrl(photo.file_path);

      const row = document.createElement("div");
      row.className = "photo-row";
      row.innerHTML = `
        <img class="photo-thumb" src="${urlData.publicUrl}" alt="">
        <div class="photo-meta">
          <div class="photo-path">${photo.file_path}</div>
        </div>
        <button class="btn danger sm">Delete</button>
      `;

      row.querySelector("button").addEventListener("click", async () => {
        if (!confirm("Delete this photo?")) return;
        await supabase.storage.from("wedding-photos").remove([photo.file_path]);
        await supabase.from("photos").delete().eq("id", photo.id);
        loadPhotos();
      });

      photoList.appendChild(row);
    }
  }

  // ---------- Helpers ----------
  function showStatus(el, msg, kind) {
    el.textContent = msg;
    el.classList.remove("ok", "err", "hidden");
    el.classList.add(kind);
  }
})();
