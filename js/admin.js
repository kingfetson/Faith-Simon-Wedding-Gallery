(function () {
  const dropzone = document.getElementById("dropzone");
  const fileInput = document.getElementById("file-input");
  const titleInput = document.getElementById("title-input");
  const listEl = document.getElementById("list");
  const btnExport = document.getElementById("btn-export");
  const btnClear = document.getElementById("btn-clear");
  const statusEl = document.getElementById("status");
  const checklistEl = document.getElementById("checklist");

  /** @type {{name:string, caption:string, url:string, file:string}[]} */
  let items = [];

  // Drag & drop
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

  function handleFiles(fileList) {
    const files = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
    if (!files.length) return;

    // Sort alphabetically by filename (001, 002, ...)
    files.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

    files.forEach((file) => {
      items.push({
        name: file.name,
        caption: "",
        url: URL.createObjectURL(file),
        file: "photos/" + file.name,
      });
    });

    fileInput.value = "";
    render();
  }

  function render() {
    listEl.innerHTML = "";
    btnExport.disabled = items.length === 0;
    btnClear.disabled = items.length === 0;
    checklistEl.hidden = items.length === 0;

    items.forEach((item, i) => {
      const row = document.createElement("div");
      row.className = "admin-item";

      const thumb = document.createElement("img");
      thumb.src = item.url;
      thumb.alt = item.name;

      const cap = document.createElement("input");
      cap.type = "text";
      cap.placeholder = "Caption (optional)";
      cap.value = item.caption;
      cap.addEventListener("input", () => {
        item.caption = cap.value;
      });

      const up = document.createElement("button");
      up.className = "arrow";
      up.textContent = "↑";
      up.title = "Move up";
      up.disabled = i === 0;
      up.addEventListener("click", () => move(i, -1));

      const down = document.createElement("button");
      down.className = "arrow";
      down.textContent = "↓";
      down.title = "Move down";
      down.disabled = i === items.length - 1;
      down.addEventListener("click", () => move(i, 1));

      const remove = document.createElement("button");
      remove.className = "remove";
      remove.textContent = "×";
      remove.title = "Remove";
      remove.addEventListener("click", () => {
        URL.revokeObjectURL(item.url);
        items.splice(i, 1);
        render();
      });

      row.append(thumb, cap, up, down, remove);
      listEl.appendChild(row);
    });

    renderChecklist();
  }

  function move(i, dir) {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    [items[i], items[j]] = [items[j], items[i]];
    render();
  }

  function renderChecklist() {
    checklistEl.innerHTML = "";
    const total = items.length;
    const lines = [
      `You have ${total} photo${total === 1 ? "" : "s"}.`,
      `Place all ${total} image file${total === 1 ? "" : "s"} inside the <code>photos/</code> folder.`,
      "Filenames must match exactly (case-sensitive).",
      "Download photos.json and put it at the repo root (next to index.html).",
      "Commit &amp; push — the live gallery updates automatically.",
    ];
    lines.forEach((html) => {
      const li = document.createElement("li");
      li.innerHTML = html;
      checklistEl.appendChild(li);
    });
  }

  btnExport.addEventListener("click", () => {
    const payload = {
      title: titleInput.value.trim() || "Our Wedding",
      photos: items.map(({ file, caption }) => ({
        file,
        caption: caption.trim(),
      })),
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "photos.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    showStatus(
      `photos.json downloaded with ${payload.photos.length} photo(s). Now upload the image files to /photos and commit.`,
      "ok"
    );
  });

  btnClear.addEventListener("click", () => {
    if (!confirm("Clear all photos from the list? (Your files on disk are untouched.)")) return;
    items.forEach((it) => URL.revokeObjectURL(it.url));
    items = [];
    render();
    statusEl.hidden = true;
  });

  function showStatus(message, kind) {
    statusEl.textContent = message;
    statusEl.className = "status " + (kind || "ok");
    statusEl.hidden = false;
  }
})();
