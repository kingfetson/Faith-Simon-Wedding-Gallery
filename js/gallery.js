(function () {
  const galleryEl = document.getElementById("gallery");
  const emptyEl = document.getElementById("empty-state");
  const titleEl = document.getElementById("gallery-title");

  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lb-img");
  const lbCaption = document.getElementById("lb-caption");
  const btnClose = lightbox.querySelector(".lb-close");
  const btnPrev = lightbox.querySelector(".lb-prev");
  const btnNext = lightbox.querySelector(".lb-next");

  let photos = [];
  let current = 0;

  fetch("photos.json", { cache: "no-store" })
    .then((r) => {
      if (!r.ok) throw new Error("photos.json not found");
      return r.json();
    })
    .then((data) => {
      if (data.title) titleEl.textContent = data.title;
      photos = Array.isArray(data.photos) ? data.photos : [];
      render();
    })
    .catch((err) => {
      console.warn("Gallery load failed:", err);
      photos = [];
      render();
    });

  function render() {
    galleryEl.innerHTML = "";

    if (!photos.length) {
      emptyEl.hidden = false;
      return;
    }
    emptyEl.hidden = true;

    photos.forEach((p, i) => {
      const img = document.createElement("img");
      img.src = p.file;
      img.alt = p.caption || `Wedding photo ${i + 1}`;
      img.loading = "lazy";
      img.decoding = "async";
      img.addEventListener("click", () => openLightbox(i));
      img.addEventListener("error", () => {
        img.style.background = "#ddd";
        img.alt = "Image not found: " + p.file;
      });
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
    lbImg.src = p.file;
    lbImg.alt = p.caption || `Wedding photo ${current + 1}`;
    lbCaption.textContent = p.caption || "";
  }

  function next() {
    current = (current + 1) % photos.length;
    updateLightbox();
  }

  function prev() {
    current = (current - 1 + photos.length) % photos.length;
    updateLightbox();
  }

  btnClose.addEventListener("click", closeLightbox);
  btnNext.addEventListener("click", next);
  btnPrev.addEventListener("click", prev);

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowRight") next();
    if (e.key === "ArrowLeft") prev();
  });
})();
