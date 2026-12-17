(function () {
  const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

  const galleryEl = document.getElementById("gallery");
  const emptyEl = document.getElementById("empty-state");
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lb-img");
  const lbCaption = document.getElementById("lb-caption");
  const btnClose = lightbox.querySelector(".lb-close");
  const btnPrev = lightbox.querySelector(".lb-prev");
  const btnNext = lightbox.querySelector(".lb-next");

  let photos = [];
  let current = 0;

  async function loadPhotos() {
    const { data, error } = await supabase
      .from("photos")
      .select("*")
      .order("created_at", { ascending: true });

    if (error || !data || !data.length) {
      emptyEl.hidden = false;
      return;
    }

    emptyEl.hidden = true;
    photos = data.map((p) => {
      const { data: urlData } = supabase.storage
        .from("wedding-photos")
        .getPublicUrl(p.file_path);
      return { url: urlData.publicUrl, caption: p.caption || "" };
    });

    render();
  }

  function render() {
    galleryEl.innerHTML = "";
    photos.forEach((p, i) => {
      const img = document.createElement("img");
      img.src = p.url;
      img.alt = p.caption || `Wedding photo ${i + 1}`;
      img.loading = "lazy";
      img.addEventListener("click", () => openLightbox(i));
      galleryEl.appendChild(img);
    });
  }

  function openLightbox(index) {
    current = index;
    updateLightbox();
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  function updateLightbox() {
    const p = photos[current];
    if (!p) return;
    lbImg.src = p.url;
    lbCaption.textContent = p.caption;
  }

  btnClose.addEventListener("click", closeLightbox);
  btnNext.addEventListener("click", () => {
    current = (current + 1) % photos.length;
    updateLightbox();
  });
  btnPrev.addEventListener("click", () => {
    current = (current - 1 + photos.length) % photos.length;
    updateLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowRight") btnNext.click();
    if (e.key === "ArrowLeft") btnPrev.click();
  });

  loadPhotos();
})();
