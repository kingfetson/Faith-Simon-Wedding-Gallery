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
  const btnLogout = document.getElementById("btn-logout");

  // ---------- Auth state ----------
  supabase.auth.onAuthStateChange((event, session) => {
    if (session) {
      loginSection.classList.add("hidden");
      uploadSection.classList.remove("hidden");
      loadPhotos();
    } else {
      loginSection.classList.remove("hidden");
      uploadSection.classList.add("hidden");
    }
  });

  // Check existing session
  supabase.auth.getSession().then(({ data }) => {
    if (data.session) {
      loginSection.classList.add("hidden");
      uploadSection.classList.remove("hidden");
      loadPhotos();
    }
  });

  // ---------- Magic link login ----------
  btnLogin.addEventListener("click", async () => {
    const email = emailInput.value.trim();
    if (!email) return showStatus(loginStatus, "Please enter your email", "err");

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: false, // Do not auto-create account; only existing admin can log in
        emailRedirectTo: window.location.origin + window.location.pathname,
      },
    });

    if (error) {
      showStatus(loginStatus, error.message, "err");
    } else {
      showStatus(loginStatus, "Magic link sent, please check your email", "ok");
    }
  });

  // ---------- Logout ----------
  btnLogout.addEventListener("click", async () => {
    await supabase.auth.signOut();
    location.reload();
  });

  // ---------- Upload ----------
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

  async function handleFiles(fileList) {
    const files = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
    if (!files.length) return;

    for (const file of files) {
      const ext = file.name.split(".").pop();
      const path = `photos/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

      // 1. Upload to Storage
      const { error: uploadError } = await supabase.storage
        .from("wedding-photos")
        .upload(path, file, { cacheControl: "3600", upsert: false });

      if (uploadError) {
        showStatus(uploadStatus, `Upload failed: ${uploadError.message}`, "err");
        continue;
      }

      // 2. Insert metadata record
      const { error: dbError } = await supabase.from("photos").insert({
        file_path: path,
        caption: "",
      });

      if (dbError) {
        showStatus(uploadStatus, `Record failed: ${dbError.message}`, "err");
      }
    }

    showStatus(uploadStatus, "Upload complete", "ok");
    fileInput.value = "";
    loadPhotos();
  }

  // ---------- Load and display photo list ----------
  async function loadPhotos() {
    const { data, error } = await supabase
      .from("photos")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      photoList.innerHTML = `<p class="status err">Load failed: ${error.message}</p>`;
      return;
    }

    photoList.innerHTML = "";
    if (!data.length) {
      photoList.innerHTML = `<p style="color:var(--muted)">No photos yet</p>`;
      return;
    }

    for (const photo of data) {
      const { data: urlData } = supabase.storage
        .from("wedding-photos")
        .getPublicUrl(photo.file_path);

      const row = document.createElement("div");
      row.className = "photo-row";
      row.innerHTML = `
        <img src="${urlData.publicUrl}" alt="">
        <span class="path">${photo.file_path}</span>
        <button class="btn btn-danger" data-id="${photo.id}" data-path="${photo.file_path}">Delete</button>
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

  function showStatus(el, msg, kind) {
    el.textContent = msg;
    el.className = "status " + kind;
    el.classList.remove("hidden");
  }
})();
