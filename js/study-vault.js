/* ==========================================================================
   Daily Dose — Make Notes Studio & IndexedDB Document Vault
   (js/study-vault.js, opened by js/study-space.js)
   1. Make Notes Studio (localStorage: dd-edu-my-notes-v1)
      - Create, pin, search, subject-tag, auto-save, format toolbar,
        export .md, and Print/Save PDF.
   2. Document Vault (IndexedDB: dd-doc-vault-db, 50 MB in total)
      - Real file upload (PDF/JPG/PNG/WEBP), drag & drop, image thumbnails,
        preview, download, delete, storage meter, and ticks in the
        Exam Application Documents Checklist.
      - Everything stays in this browser: nothing is sent to a server.
   ========================================================================== */

(() => {
  const NOTES_KEY = "dd-edu-my-notes-v1";
  /* Each student profile keeps its own files (js/profile.js picks the database) */
  const DB_NAME = window.DD_PROFILE?.vaultDb?.() || "dd-doc-vault-db";
  const DB_STORE = "files";
  const QUOTA_MB = 50;
  const QUOTA = QUOTA_MB * 1024 * 1024;

  const SUBJECTS = [
    "General", "Polity", "History / TN Heritage", "General Tamil",
    "Economy", "Geography", "Environment", "Current Affairs",
    "Physics", "Chemistry", "Biology", "Mathematics"
  ];
  const TRACKS = { upsc: "UPSC", tnpsc: "TNPSC", entrance: "Entrance" };

  /* The only files the vault takes. The type decides how a file is shown, so it is never guessed. */
  const FILE_TYPES = {
    pdf: "application/pdf",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp"
  };
  const typeOf = (file) =>
    Object.values(FILE_TYPES).includes(file.type) ? file.type : FILE_TYPES[file.name.split(".").pop().toLowerCase()];

  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const fmtBytes = (b = 0) => {
    if (b < 1024) return `${b} B`;
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
    return `${(b / (1024 * 1024)).toFixed(2)} MB`;
  };

  const today = (extra) => new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", ...extra });

  function download(blob, name) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }

  /* -------------------- 1. Make Notes Studio -------------------- */
  function readNotes() {
    try {
      const saved = JSON.parse(localStorage.getItem(NOTES_KEY) || "null");
      if (Array.isArray(saved) && saved.length) return saved;
    } catch (_) {}
    return [
      {
        id: "note-welcome",
        title: "Welcome — Daily Study Notes",
        subject: "General",
        track: "UPSC",
        pinned: true,
        updatedAt: today(),
        body: "• Use this space to write your own UPSC, TNPSC & Entrance revision notes.\n• Everything auto-saves privately inside your browser.\n• Use the toolbar above to format bullets, highlights & timestamps.\n• Export any note as .md or print to PDF for offline revision!"
      }
    ];
  }

  function writeNotes(list) {
    try {
      localStorage.setItem(NOTES_KEY, JSON.stringify(list));
      return true;
    } catch (_) {
      return false; /* storage is full or switched off */
    }
  }

  const blankNote = () => ({
    id: `note-${Date.now()}`,
    title: "Untitled Study Note",
    subject: "General",
    track: TRACKS[window.DD_EDU_HUB?.track?.()] || "UPSC",
    pinned: false,
    updatedAt: today(),
    body: ""
  });

  function mountNotesStudio(target) {
    if (!target || target.dataset.notesMounted) return;
    target.dataset.notesMounted = "1";

    let notes = readNotes();
    let activeId = notes[0].id;
    let query = "";
    let saveTimer = 0;
    const unsaved = new Set(); /* ids of notes changed here and not stored yet */

    target.innerHTML = `
      <div class="notes-studio">
        <aside class="notes-list-pane" aria-label="Your notes">
          <div class="notes-list-head">
            <h3><span class="i3d" data-i3d="mynotes" style="--s:26px">📝</span> My Notes (<span id="mnCount"></span>)</h3>
            <button type="button" class="edu-btn-sm edu-btn-sm--ai" id="mnNewBtn">+ New</button>
          </div>
          <input type="search" class="notes-search" id="mnSearch" placeholder="Search notes or subject…" aria-label="Search notes" />
          <div class="notes-items" id="mnItems"></div>
        </aside>

        <section class="notes-editor-pane" aria-label="Note editor">
          <div class="notes-editor-meta">
            <input type="text" class="notes-title-input" id="mnTitle" placeholder="Note title…" aria-label="Note title" />
            <select class="notes-select" id="mnSubject" aria-label="Subject">
              ${SUBJECTS.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join("")}
            </select>
            <select class="notes-select" id="mnTrack" aria-label="Exam">
              ${Object.values(TRACKS).map((t) => `<option value="${t}">${t}</option>`).join("")}
            </select>
            <button type="button" class="edu-btn-sm" id="mnPinBtn" title="Keep this note at the top of the list"></button>
          </div>

          <div class="notes-toolbar" role="toolbar" aria-label="Note formatting">
            <button type="button" class="notes-tool-btn" data-mn-fmt="bold" aria-label="Bold">B</button>
            <button type="button" class="notes-tool-btn" data-mn-fmt="italic" aria-label="Italic"><em>I</em></button>
            <button type="button" class="notes-tool-btn" data-mn-fmt="h2" aria-label="Heading">H2</button>
            <button type="button" class="notes-tool-btn" data-mn-fmt="bullet">• List</button>
            <button type="button" class="notes-tool-btn" data-mn-fmt="check">☐ Task</button>
            <button type="button" class="notes-tool-btn" data-mn-fmt="key">★ Key Point</button>
            <button type="button" class="notes-tool-btn" data-mn-fmt="date">📅 Date</button>
          </div>

          <textarea class="notes-body-area" id="mnBody" aria-label="Note text" placeholder="Start writing your study notes, formulas, mnemonics, or Mains outlines…"></textarea>

          <div class="notes-editor-foot">
            <div class="notes-foot-group">
              <span class="notes-saved-pill" id="mnSaveState">● Auto-saved</span>
              <span id="mnWordCount"></span>
            </div>
            <div class="notes-foot-group">
              <button type="button" class="edu-btn-sm" id="mnExportBtn">⤓ Export .md</button>
              <button type="button" class="edu-btn-sm edu-btn-sm--pdf" id="mnPrintBtn">🖨 Print / PDF</button>
              <button type="button" class="edu-btn-sm edu-btn-sm--danger" id="mnDeleteBtn">🗑 Delete</button>
            </div>
          </div>
        </section>
      </div>
    `;

    const el = (id) => target.querySelector(`#${id}`);
    const body = el("mnBody");
    const getActive = () => notes.find((n) => n.id === activeId) || notes[0];

    /* ---- Saving ----
       Another browser tab may have saved other notes meanwhile, so the stored list is
       read again each time and only the notes changed here are put into it. */
    const mergedNotes = () => {
      const list = readNotes();
      notes.filter((n) => unsaved.has(n.id)).forEach((n) => {
        const at = list.findIndex((x) => x.id === n.id);
        if (at < 0) list.unshift(n);
        else list[at] = n;
      });
      return list;
    };

    const store = (list) => {
      notes = list;
      const ok = writeNotes(list);
      if (ok) unsaved.clear();
      el("mnSaveState").textContent = ok ? "● Auto-saved" : "⚠ Not saved: storage is full";
      el("mnSaveState").classList.toggle("is-failed", !ok);
    };

    const saveNow = () => {
      clearTimeout(saveTimer);
      if (unsaved.size) store(mergedNotes());
    };

    const noteChanged = () => {
      const n = getActive();
      n.title = el("mnTitle").value;
      n.subject = el("mnSubject").value;
      n.track = el("mnTrack").value;
      n.body = body.value;
      n.updatedAt = today();
      unsaved.add(n.id);
      el("mnSaveState").textContent = "● Saving…";
      el("mnSaveState").classList.remove("is-failed");
      clearTimeout(saveTimer);
      saveTimer = setTimeout(saveNow, 220);
      updateWordCount();
      /* Only this line: redrawing the whole list would swallow a click on another note */
      const line = el("mnItems").querySelector(".is-active");
      if (line) line.innerHTML = noteLine(n);
    };

    /* ---- Drawing ---- */
    const noteLine = (n) => `
      <span class="note-item__title">${n.pinned ? "📌 " : ""}${esc(n.title || "Untitled Note")}</span>
      <span class="note-item__meta"><span>${esc(n.subject)} · ${esc(n.track)}</span><span>${esc(n.updatedAt)}</span></span>`;

    const renderList = () => {
      const q = query.trim().toLowerCase();
      const found = notes
        .filter((n) => `${n.title} ${n.subject} ${n.body}`.toLowerCase().includes(q))
        .sort((a, b) => Boolean(b.pinned) - Boolean(a.pinned));
      el("mnCount").textContent = String(notes.length);
      el("mnItems").innerHTML = found
        .map((n) => `<button type="button" class="note-item${n.id === activeId ? " is-active" : ""}" data-mn-pick="${esc(n.id)}"${n.id === activeId ? ' aria-current="true"' : ""}>${noteLine(n)}</button>`)
        .join("") || `<p class="edu-note notes-none">No matching notes.</p>`;
    };

    const updateWordCount = () => {
      const txt = body.value.trim();
      const words = txt ? txt.split(/\s+/).length : 0;
      el("mnWordCount").textContent = `${words} word${words === 1 ? "" : "s"} · ${txt.length} chars`;
    };

    const loadEditor = () => {
      const n = getActive();
      activeId = n.id;
      /* Setting the same text again would move the cursor and clear the undo history */
      const fill = (field, value) => { if (field.value !== value) field.value = value; };
      fill(el("mnTitle"), n.title || "");
      fill(el("mnSubject"), n.subject || "General");
      fill(el("mnTrack"), n.track || "UPSC");
      fill(body, n.body || "");
      el("mnPinBtn").textContent = n.pinned ? "📌 Pinned" : "☆ Pin";
      el("mnPinBtn").setAttribute("aria-pressed", String(Boolean(n.pinned)));
      updateWordCount();
      renderList();
    };

    /* ---- Formatting toolbar ---- */
    const insertFmt = (kind) => {
      const start = body.selectionStart;
      const picked = body.value.slice(start, body.selectionEnd);
      const text = picked || "text";
      const newLine = start > 0 && body.value[start - 1] !== "\n" ? "\n" : "";
      const everyLine = (mark) => newLine + text.split("\n").map((line) => line && mark + line).join("\n");
      const result = {
        bold: `**${text}**`,
        italic: `*${text}*`,
        h2: `${everyLine("## ")}\n`,
        bullet: everyLine("• "),
        check: everyLine("☐ "),
        key: `${newLine}★ KEY POINT: ${text}`,
        date: `[${today({ year: "numeric" })}] ${picked}`
      }[kind];

      body.focus();
      /* Typing it in this way keeps the browser's own undo (Ctrl+Z) working */
      if (!document.execCommand("insertText", false, result)) {
        body.setRangeText(result, start, body.selectionEnd, "end");
        noteChanged();
      }
      if (!picked && kind !== "date") {
        const at = start + result.lastIndexOf(text);
        body.setSelectionRange(at, at + text.length);
      }
    };

    const printNote = (n) => {
      const win = window.open("", "_blank", "width=820,height=680");
      if (!win) {
        alert("Please allow pop-ups briefly to print this note.");
        return;
      }
      win.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(n.title)}</title><style>body{font-family:Inter,system-ui,sans-serif;max-width:740px;margin:28px auto;padding:0 18px;line-height:1.65;color:#111}pre{white-space:pre-wrap;overflow-wrap:anywhere;font-family:inherit;font-size:14px}</style></head><body><h1>${esc(n.title)}</h1><p style="color:#475569;font-size:12px">${esc(n.subject)} · ${esc(n.track)} · ${esc(n.updatedAt)}</p><hr><pre>${esc(n.body)}</pre><script>window.print();<\/script></body></html>`);
      win.document.close();
    };

    target.addEventListener("click", (e) => {
      const pick = e.target.closest("[data-mn-pick]");
      if (pick) {
        saveNow();
        activeId = pick.dataset.mnPick;
        loadEditor();
        el("mnItems").querySelector(".is-active")?.focus({ preventScroll: true });
        /* Phones: the editor is below the list, so bring it into view */
        if (matchMedia("(max-width: 860px)").matches) {
          target.querySelector(".notes-editor-pane").scrollIntoView({ behavior: "smooth", block: "start" });
        }
        return;
      }

      const fmt = e.target.closest("[data-mn-fmt]");
      if (fmt) {
        insertFmt(fmt.dataset.mnFmt);
        return;
      }

      if (e.target.closest("#mnNewBtn")) {
        const fresh = blankNote();
        notes.unshift(fresh);
        unsaved.add(fresh.id);
        activeId = fresh.id;
        el("mnSearch").value = query = "";
        saveNow();
        loadEditor();
        el("mnTitle").select();
        return;
      }

      const n = getActive();
      if (e.target.closest("#mnPinBtn")) {
        n.pinned = !n.pinned;
        unsaved.add(n.id);
        saveNow();
        loadEditor();
      } else if (e.target.closest("#mnDeleteBtn")) {
        if (!confirm(`Delete "${n.title || "Untitled Note"}"? This can't be undone.`)) return;
        unsaved.delete(n.id);
        const rest = mergedNotes().filter((x) => x.id !== n.id);
        store(rest.length ? rest : [blankNote()]);
        loadEditor();
      } else if (e.target.closest("#mnExportBtn")) {
        const text = `# ${n.title}\nSubject: ${n.subject} | Track: ${n.track} | Updated: ${n.updatedAt}\n\n${n.body}`;
        const name = n.title.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
        download(new Blob([text], { type: "text/markdown;charset=utf-8" }), `${name || "study-note"}.md`);
      } else if (e.target.closest("#mnPrintBtn")) {
        printNote(n);
      }
    });

    el("mnSearch").addEventListener("input", (e) => { query = e.target.value; renderList(); });
    target.querySelector(".notes-editor-pane").addEventListener("input", noteChanged);

    /* Never lose the last words: save at once when the student leaves the note or the page */
    target.addEventListener("focusout", saveNow);
    window.addEventListener("pagehide", saveNow);
    document.addEventListener("visibilitychange", saveNow);
    window.addEventListener("beforeunload", (e) => {
      saveNow();
      if (!unsaved.size) return;
      e.preventDefault();
      e.returnValue = true;
    });

    /* Notes changed in another browser tab */
    window.addEventListener("storage", (e) => {
      if (e.key !== NOTES_KEY && e.key !== null) return;
      notes = mergedNotes();
      loadEditor();
    });

    loadEditor();
  }

  /* -------------------- 2. IndexedDB Document Vault -------------------- */
  let dbPromise = null;
  function openVaultDB() {
    dbPromise ??= new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(DB_STORE)) {
          req.result.createObjectStore(DB_STORE, { keyPath: "id" });
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onclose = () => { dbPromise = null; };
        db.onversionchange = () => { db.close(); dbPromise = null; };
        resolve(db);
      };
      req.onerror = () => reject(req.error);
    });
    return dbPromise;
  }

  /* One database step. It only counts as done when the browser has really stored it.
     A connection the browser has closed itself (site data cleared, long sleep) gets one fresh try. */
  async function withStore(mode, work, retry = true) {
    try {
      const db = await openVaultDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(DB_STORE, mode);
        const req = work(tx.objectStore(DB_STORE));
        tx.oncomplete = () => resolve(req.result);
        tx.onabort = () => reject(tx.error || req.error);
      });
    } catch (err) {
      dbPromise = null;
      if (!retry || err?.name === "QuotaExceededError") throw err;
      return withStore(mode, work, false);
    }
  }

  const vaultPut = (record) => withStore("readwrite", (files) => files.put(record));
  const vaultGetAll = () => withStore("readonly", (files) => files.getAll());
  const vaultGet = (id) => withStore("readonly", (files) => files.get(id));
  const vaultDelete = (id) => withStore("readwrite", (files) => files.delete(id));

  /* ---- Preview window ---- */
  let preview = null;
  function openPreview(rec) {
    if (!preview) {
      preview = document.createElement("dialog");
      preview.className = "dd-dialog vault-dialog";
      preview.setAttribute("aria-labelledby", "vaultPreviewTitle");
      preview.innerHTML = `
        <div class="dialog__head">
          <strong id="vaultPreviewTitle"></strong>
          <button type="button" class="dialog__close" aria-label="Close preview">×</button>
        </div>
        <div class="vault-modal__body"></div>
        <div class="vault-dialog__foot">
          <a class="edu-btn-sm" target="_blank" rel="noopener">Open in new tab ↗</a>
          <a class="edu-btn-sm edu-btn-sm--ai">⤓ Download</a>
        </div>`;
      document.body.appendChild(preview);
      preview.addEventListener("click", (e) => {
        if (e.target === preview || e.target.closest(".dialog__close")) preview.close();
      });
      preview.addEventListener("close", () => {
        preview.querySelector(".vault-modal__body").textContent = "";
        URL.revokeObjectURL(preview.dataset.url);
      });
    }

    /* The stored type again, not the file's own word for it: only pictures and PDFs are ever shown */
    const type = typeOf(rec);
    const url = URL.createObjectURL(new Blob([rec.blob], { type: type || "application/octet-stream" }));
    preview.dataset.url = url;
    preview.querySelector("#vaultPreviewTitle").textContent = `${rec.name} (${fmtBytes(rec.size)})`;
    preview.querySelector(".vault-modal__body").innerHTML = type?.startsWith("image/")
      ? `<img src="${url}" alt="${esc(rec.name)}" />`
      : type && navigator.pdfViewerEnabled !== false
        ? `<iframe src="${url}" title="${esc(rec.name)}"></iframe>`
        : `<p>${type ? "This browser can't show PDFs inside a page." : "This type of file can't be shown here."} Use Download to open it.</p>`;
    const [open, save] = preview.querySelectorAll(".vault-dialog__foot a");
    open.href = save.href = url;
    open.hidden = !type;
    save.download = rec.name;
    preview.showModal();
  }

  /* Adds the vault above the documents checklist. Calling it again brings the file list up to date. */
  let refreshVault = null;
  function enhanceDocsVault(docsPanel) {
    if (refreshVault) {
      refreshVault();
      return;
    }
    const documents = window.DD_EDU_DATA.EXAM_DOCUMENTS;
    const wrap = document.createElement("div");
    wrap.id = "vaultStorageRoot";
    wrap.className = "vault-wrap";
    wrap.innerHTML = `
      <div class="vault-quota-card">
        <div class="vault-quota-top">
          <div>
            <strong style="font-size:0.92rem"><span class="i3d" data-i3d="docs" style="--s:26px">☁️</span> Personal Document Vault</strong>
            <div class="edu-note" id="vaultQuotaText">Loading your files…</div>
          </div>
          <span class="vault-badge"><span class="i3d i3d--glyph" data-i3d="lock">🔒</span> Stored only in this browser</span>
        </div>
        <div class="vault-meter"><span id="vaultQuotaBar" style="width:0%"></span></div>
        <p class="edu-note">Nothing is uploaded to the internet. Clearing browser data deletes these files, and some phones do that on their own when a site is not used for a while, so <strong>always keep your originals</strong>.</p>
      </div>

      <div class="vault-dropzone" id="vaultDropzone">
        <strong>⤒ Drag &amp; drop exam documents here, or click to upload</strong>
        <span>PDF, JPG, PNG or WEBP · ${QUOTA_MB} MB in total</span>
        <div class="vault-dropzone__row">
          <select id="vaultCategorySelect" class="notes-select" aria-label="Which document is it?">
            <option value="general">Tag as: General Exam File</option>
            ${documents.map((d) => `<option value="${esc(d.id)}">Tag as: ${esc(d.name)}</option>`).join("")}
          </select>
          <button type="button" class="edu-btn-sm edu-btn-sm--ai" id="vaultChooseBtn">Choose files</button>
        </div>
      </div>
      <input type="file" id="vaultFileInput" multiple accept=".pdf,.jpg,.jpeg,.png,.webp" hidden />
      <p class="vault-message" id="vaultMessage" role="status" hidden></p>

      <div>
        <div class="vault-files-head">
          <strong>Saved Files (<span id="vaultFileCount">0</span>)</strong>
          <button type="button" class="edu-btn-sm" id="vaultExportListBtn">⤓ Export File Index</button>
        </div>
        <div class="vault-files-grid" id="vaultFilesGrid"></div>
      </div>
    `;
    docsPanel.querySelector(".edu-panel-card").insertBefore(wrap, docsPanel.querySelector("#eduDocsFilterChips"));

    const el = (id) => wrap.querySelector(`#${id}`);
    const input = el("vaultFileInput");

    const showMessage = (text, failed = false) => {
      const box = el("vaultMessage");
      box.textContent = text;
      box.hidden = !text;
      box.classList.toggle("is-failed", failed);
      if (failed) box.scrollIntoView({ behavior: "smooth", block: "nearest" });
    };

    /* ---- File list ---- */
    let thumbUrls = [];
    let latestRefresh = 0;
    refreshVault = async () => {
      const turn = ++latestRefresh;
      let files;
      try {
        files = await vaultGetAll();
      } catch (_) {
        el("vaultQuotaText").textContent = "This browser doesn't let sites keep files (private window?). Uploads won't work here.";
        return;
      }
      if (turn !== latestRefresh) return; /* a newer refresh is already on its way */

      files.sort((a, b) => b.uploadedAt - a.uploadedAt);
      const used = files.reduce((sum, f) => sum + f.size, 0);
      el("vaultQuotaText").textContent = `${fmtBytes(used)} used of ${QUOTA_MB} MB personal vault · ${files.length} file${files.length === 1 ? "" : "s"} saved`;
      el("vaultQuotaBar").style.width = `${files.length ? Math.max(3, Math.min(100, (used / QUOTA) * 100)) : 0}%`;
      el("vaultFileCount").textContent = String(files.length);

      const oldUrls = thumbUrls;
      thumbUrls = [];
      const thumb = (f) => {
        const type = typeOf(f);
        if (!type?.startsWith("image/")) return `<span class="i3d" data-i3d="${type === "application/pdf" ? "pdf" : "doc"}" style="--s:46px">${type ? "📕" : "📄"}</span>`;
        const url = URL.createObjectURL(f.blob);
        thumbUrls.push(url);
        return `<img src="${url}" alt="" />`;
      };
      el("vaultFilesGrid").innerHTML = files
        .map(
          (f) => `<article class="vault-file-card">
            <div class="vault-thumb">${thumb(f)}</div>
            <div class="vault-file-name" title="${esc(f.name)}">${esc(f.name)}</div>
            <div class="vault-file-meta">${esc(documents.find((d) => d.id === f.docId)?.name || "General Upload")} · ${fmtBytes(f.size)} · ${esc(f.dateStr)}</div>
            <div class="vault-file-actions">
              <button type="button" class="edu-btn-sm edu-btn-sm--ai" data-v-prev="${esc(f.id)}">👁 Preview</button>
              <button type="button" class="edu-btn-sm" data-v-dl="${esc(f.id)}">⤓ Download</button>
              <button type="button" class="edu-btn-sm edu-btn-sm--danger" data-v-del="${esc(f.id)}" aria-label="Delete ${esc(f.name)}" title="Delete">🗑</button>
            </div>
          </article>`
        )
        .join("") || `<div class="dash-empty" style="grid-column:1/-1">No files uploaded yet. Add your passport photo, signature or certificates above to keep them handy in this browser.</div>`;
      oldUrls.forEach((url) => URL.revokeObjectURL(url));
    };

    /* ---- Saving files ---- */
    /* Gives back the reason when a file could not be stored, otherwise nothing */
    const storeFile = async (file, docId) => {
      const type = typeOf(file);
      if (!type) return `"${file.name}" was not saved: only PDF, JPG, PNG and WEBP files work here.`;
      try {
        const left = QUOTA - (await vaultGetAll()).reduce((sum, f) => sum + f.size, 0);
        if (file.size > left) {
          return `"${file.name}" (${fmtBytes(file.size)}) was not saved: only ${fmtBytes(Math.max(0, left))} is left in the vault.`;
        }
        await vaultPut({
          id: `vf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          docId,
          name: file.name,
          type,
          size: file.size,
          uploadedAt: Date.now(),
          dateStr: today(),
          /* A real copy: a link to the original would break when that file is moved or changed */
          blob: new Blob([await file.arrayBuffer()], { type })
        });
      } catch (err) {
        return err?.name === "QuotaExceededError"
          ? `"${file.name}" was not saved: this device has no free space left for the browser.`
          : `"${file.name}" was not saved: the browser couldn't store it. Please try again.`;
      }
    };

    const storeFiles = async (files, docId) => {
      showMessage("Saving…");
      const problems = [];
      for (const file of files) {
        const problem = await storeFile(file, docId);
        if (problem) problems.push(problem);
      }
      const saved = files.length - problems.length;
      if (saved) {
        if (docId !== "general") window.DD_EDU_HUB.setDocReady(docId, true);
        /* Asks the browser not to clear these files by itself when the device runs low on space */
        navigator.storage?.persist?.().catch(() => {});
      }
      showMessage([saved ? `✓ ${saved} file${saved === 1 ? "" : "s"} saved.` : "", ...problems].filter(Boolean).join(" "), problems.length > 0);
      refreshVault();
    };

    /* ---- Choosing files: the drop zone uses the "Tag as" list, a checklist card its own document ---- */
    let docForUpload = "general";
    const chooseFiles = (docId) => {
      docForUpload = docId;
      input.click();
    };
    input.addEventListener("change", () => {
      const files = [...input.files];
      input.value = "";
      if (files.length) storeFiles(files, docForUpload);
    });
    el("vaultDropzone").addEventListener("click", (e) => {
      if (!e.target.closest("select")) chooseFiles(el("vaultCategorySelect").value);
    });
    docsPanel.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-quick-upload]");
      if (btn) chooseFiles(btn.dataset.quickUpload);
    });

    /* Files can be dropped anywhere on this view */
    const markDrop = (on) => el("vaultDropzone").classList.toggle("is-drag", on);
    docsPanel.addEventListener("dragover", (e) => markDrop(holdsFiles(e)));
    docsPanel.addEventListener("dragleave", (e) => { if (!docsPanel.contains(e.relatedTarget)) markDrop(false); });
    docsPanel.addEventListener("drop", (e) => {
      markDrop(false);
      if (e.dataTransfer.files.length) storeFiles([...e.dataTransfer.files], el("vaultCategorySelect").value);
    });

    /* ---- Buttons on the saved files ---- */
    wrap.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-v-prev], [data-v-dl], [data-v-del], #vaultExportListBtn");
      if (!btn) return;
      try {
        if (btn.id === "vaultExportListBtn") {
          const list = (await vaultGetAll()).map(({ name, docId, type, size, dateStr }) => ({ name, docId, type, size, dateStr }));
          download(new Blob([JSON.stringify(list, null, 2)], { type: "application/json" }), "daily-dose-vault-index.json");
          return;
        }
        const { vPrev, vDl, vDel } = btn.dataset;
        const rec = await vaultGet(vPrev || vDl || vDel);
        if (!rec) refreshVault(); /* already deleted in another browser tab */
        else if (vPrev) openPreview(rec);
        else if (vDl) download(rec.blob, rec.name);
        else if (confirm(`Delete "${rec.name}" from the vault?`)) {
          await vaultDelete(vDel);
          refreshVault();
        }
      } catch (_) {
        showMessage("The browser couldn't open its file storage. Please reload the page and try again.", true);
      }
    });

    refreshVault();
  }

  /* A file dropped outside the vault would replace the whole page with that file */
  const holdsFiles = (e) => e.dataTransfer?.types.includes("Files");
  window.addEventListener("dragover", (e) => { if (holdsFiles(e)) e.preventDefault(); });
  window.addEventListener("drop", (e) => { if (holdsFiles(e)) e.preventDefault(); });

  window.DD_STUDY_VAULT = { mountNotesStudio, enhanceDocsVault };
})();
