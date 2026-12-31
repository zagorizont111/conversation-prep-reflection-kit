(function () {
  "use strict";
  const core = window.ReflectionCore;
  if (!core) return;
  const $ = id => document.getElementById(id);
  const fields = ["title", "mood", "situation", "thoughts", "needs", "next"];
  const controls = Object.fromEntries(fields.map(key => [key, $(key === "title" ? "note-title" : key)]));
  const dict = {
    en: {
      skip: "Skip to editor", eyebrow: "LOCAL • PRIVATE BY DESIGN",
      title: "Conversation Prep & Reflection Kit", intro: "Make room for what you want to say, before or after a conversation.",
      language: "Language", privacyTitle: "Your notes stay on this device",
      privacy: "No account, external network requests or external services. Saved notes are plain text in browser storage, not encrypted. Anyone with access to this browser profile may read them. Export your own backup; clearing browser data may remove notes.",
      boundary: "A reflection tool, not therapy, diagnosis, medical advice or crisis support. You can leave any prompt blank. If you feel unsafe or need urgent help, contact local emergency services or a trusted person.",
      newEntry: "New note", editEntry: "Edit note", draft: "Unsaved draft", editing: "Editing", promptHelp: "Write only as much as you want. Your draft is not saved until you choose Save.",
      noteTitle: "What is this note about? (required)", mood: "How do you feel? (optional)", notSet: "Prefer not to say",
      calm: "Calm", tense: "Tense", tired: "Tired", uncertain: "Uncertain", hopeful: "Hopeful", other: "Other",
      situation: "What happened, or what is on your mind?", situationHint: "One event or topic is enough.",
      thoughts: "What thoughts or feelings are you carrying?", needs: "What do you need, or want someone to understand?",
      next: "One small next step or question for the conversation",
      bodyHelp: "Add a title and at least one reflection field. Mood is always optional.",
      save: "Save note", cancel: "Clear draft", cancelEdit: "Cancel edit", notes: "Saved notes",
      empty: "No notes yet. Start with one thought.", backup: "Backup and control",
      backupHint: "Export creates an unencrypted JSON file; keep it private. Import merges notes without replacing conflicting IDs.",
      export: "Export JSON", import: "Import JSON", clearAll: "Delete all notes", edit: "Edit", preview: "Text preview", delete: "Delete",
      shareTitle: "Text preview", shareHint: "Review before sharing. Only copy it if you want to; nothing is sent automatically.",
      copy: "Copy text", close: "Close preview", footer: "Keep what helps. Leave the rest. No tracking, remote AI, or account.",
      storeWarning: "Browser storage is unavailable or unreadable. Notes are only in this session; earlier stored data is untouched. Export before closing the page.",
      saved: "Note saved on this browser.", memorySaved: "Updated in this session only; export a backup before closing.",
      discard: "Discard this unsaved draft?", deleted: "Note deleted.", memoryDeleted: "Removed from this session only; older stored data may remain.",
      deleteConfirm: "Delete this note?", clearConfirm: "Delete all notes and the current draft? Export first if you need a backup.",
      allDeleted: "All notes and the draft have been cleared from this browser.",
      clearFailed: "This session is clear, but browser storage could not be verified as deleted. Use browser site-data settings to remove it.",
      exported: "Backup downloaded. It is not encrypted.", imported: "Backup merged successfully.", copied: "Copied to your clipboard.",
      copyFailed: "Clipboard is unavailable. The text is selected so you can copy it manually.",
      titleError: "Add a title.", bodyError: "Add at least one reflection field.", limitError: "The notebook is full (100 notes). Export and remove an existing note before adding more.",
      fieldError: "A field is too long or invalid.", importError: "No notes changed: the backup is invalid or unsupported.",
      conflict: "No notes changed: the backup conflicts with an existing note ID. Export current notes before resolving the conflict.",
      tooLarge: "No notes changed: the file exceeds 4 MB.", fileError: "The backup could not be read.",
      storageRecover: "The previous saved data could not be read. Use Delete all only if you intend to remove the browser's saved copy."
    },
    ru: {
      skip: "К редактору", eyebrow: "ЛОКАЛЬНО • БЕЗ ПЕРЕДАЧИ ДАННЫХ",
      title: "Подготовка к разговору и рефлексия", intro: "Место для мыслей до или после важного разговора.",
      language: "Язык", privacyTitle: "Ваши заметки остаются на устройстве",
      privacy: "Без аккаунтов, внешних сетевых запросов и сторонних сервисов. Заметки сохраняются обычным текстом в браузере, без шифрования. Их может прочитать тот, у кого есть доступ к этому профилю браузера. Делайте собственную резервную копию: очистка данных браузера может удалить заметки.",
      boundary: "Это инструмент для рефлексии, а не психотерапия, диагноз, медицинский совет или кризисная помощь. Любой вопрос можно пропустить. Если вам небезопасно или нужна срочная помощь, обратитесь в местные экстренные службы или к человеку, которому доверяете.",
      newEntry: "Новая заметка", editEntry: "Редактирование", draft: "Несохранённый черновик", editing: "Редактирование", promptHelp: "Пишите столько, сколько хочется. Черновик не сохраняется до нажатия кнопки сохранения.",
      noteTitle: "О чём заметка? (обязательно)", mood: "Как вы себя ощущаете? (по желанию)", notSet: "Не хочу указывать",
      calm: "Спокойно", tense: "Напряжённо", tired: "Усталость", uncertain: "Неуверенность", hopeful: "С надеждой", other: "Другое",
      situation: "Что произошло или что сейчас занимает ваши мысли?", situationHint: "Достаточно одного события или темы.",
      thoughts: "Какие мысли или чувства вы сейчас несёте?", needs: "Что вам нужно или что хочется донести до собеседника?",
      next: "Один небольшой следующий шаг или вопрос для разговора",
      bodyHelp: "Нужны заголовок и хотя бы одно поле размышления. Настроение можно не указывать.",
      save: "Сохранить заметку", cancel: "Очистить черновик", cancelEdit: "Отменить правки", notes: "Сохранённые заметки",
      empty: "Заметок пока нет. Начните с одной мысли.", backup: "Резервная копия и управление",
      backupHint: "Экспорт — незашифрованный JSON-файл; храните его приватно. Импорт объединяет заметки без перезаписи конфликтующих ID.",
      export: "Экспорт JSON", import: "Импорт JSON", clearAll: "Удалить все заметки", edit: "Править", preview: "Текст заметки", delete: "Удалить",
      shareTitle: "Предпросмотр текста", shareHint: "Проверьте текст перед отправкой кому-либо. Ничего не отправляется автоматически.",
      copy: "Копировать", close: "Закрыть", footer: "Оставляйте то, что помогает. Без трекинга, удалённого ИИ и аккаунта.",
      storeWarning: "Хранилище браузера недоступно или не читается. Изменения только в этой сессии, старые данные не тронуты. Экспортируйте заметки перед закрытием.",
      saved: "Заметка сохранена в браузере.", memorySaved: "Изменения только в этой сессии. Экспортируйте копию перед закрытием.",
      discard: "Очистить несохранённый черновик?", deleted: "Заметка удалена.", memoryDeleted: "Удалена только из текущей сессии. Старые данные могут остаться в браузере.",
      deleteConfirm: "Удалить эту заметку?", clearConfirm: "Удалить все заметки и текущий черновик? Сначала экспортируйте, если нужна копия.",
      allDeleted: "Все заметки и черновик удалены из этого браузера.",
      clearFailed: "Сессия очищена, но удаление данных из браузера подтвердить не удалось. Используйте настройки данных сайта в браузере.",
      exported: "Резервная копия скачана. Файл не зашифрован.", imported: "Резервная копия успешно объединена.", copied: "Текст скопирован.",
      copyFailed: "Буфер обмена недоступен. Текст выделен для ручного копирования.",
      titleError: "Добавьте заголовок.", bodyError: "Заполните хотя бы одно поле размышления.", limitError: "Достигнут лимит 100 заметок. Сохраните копию и удалите одну из старых заметок.",
      fieldError: "Некорректное или слишком длинное поле.", importError: "Заметки не изменены: резервная копия некорректна или не поддерживается.",
      conflict: "Заметки не изменены: конфликт ID существующей заметки. Экспортируйте текущие данные перед устранением конфликта.",
      tooLarge: "Заметки не изменены: файл больше 4 МБ.", fileError: "Не удалось прочитать файл.",
      storageRecover: "Прежние данные не удалось прочитать. Используйте удаление всех заметок, только если хотите удалить прежнюю сохранённую копию."
    }
  };
  let lang = navigator.language.toLowerCase().startsWith("ru") ? "ru" : "en";
  const tr = key => dict[lang][key] || key;
  let storage = null;
  try { storage = window.localStorage; } catch { /* use memory-only */ }
  const loaded = core.readStorage(storage);
  let entries = loaded.entries;
  let persistent = loaded.ok;
  let editingId = null, dirty = false, previewSource = null, previewId = null;
  const status = (target, key, error = false) => {
    const node = $(target); node.textContent = key ? tr(key) : "";
    node.classList.toggle("error", error);
    node.dataset.message = key || ""; node.dataset.error = error ? "true" : "false";
  };
  function warning() {
    $("storage-warning").hidden = persistent;
    $("storage-warning").textContent = persistent ? "" : tr("storeWarning");
  }
  function persist(next) {
    entries = core.normalizeEntries(next);
    if (persistent && !core.writeStorage(storage, entries)) persistent = false;
    warning();
    return persistent;
  }
  function updateMode() {
    $("editor-heading").textContent = tr(editingId ? "editEntry" : "newEntry");
    $("mode").textContent = dirty ? tr("draft") : editingId ? tr("editing") : "";
    $("cancel").textContent = tr(editingId ? "cancelEdit" : "cancel");
  }
  function formValues() { return Object.fromEntries(fields.map(key => [key, controls[key].value])); }
  function resetForm(focus = false) {
    $("note-form").reset(); editingId = null; dirty = false;
    updateMode(); if (focus) controls.title.focus();
  }
  function allowDiscard() { return !dirty || window.confirm(tr("discard")); }
  function enterEdit(id) {
    if (!allowDiscard()) return;
    const entry = entries.find(item => item.id === id);
    if (!entry) return;
    for (const key of fields) controls[key].value = entry[key];
    editingId = id; dirty = false; updateMode(); status("editor-status", "");
    controls.title.focus();
  }
  function makeButton(key, action, aria) {
    const node = document.createElement("button");
    node.type = "button"; node.textContent = tr(key); node.addEventListener("click", action);
    if (aria) node.setAttribute("aria-label", tr(key) + ": " + aria);
    return node;
  }
  function closePreview(focus = true) {
    $("share-panel").hidden = true; $("share-text").value = "";
    previewId = null;
    if (focus && previewSource?.isConnected) previewSource.focus();
    previewSource = null;
  }
  function showPreview(entry, source) {
    previewId = entry.id; previewSource = source;
    $("share-text").value = core.toText(entry, dict[lang]);
    $("share-panel").hidden = false; $("share-text").focus();
  }
  function renderEntries() {
    // All user text goes through textContent; imported strings are never HTML.
    const list = $("entries"); list.replaceChildren(); $("count").textContent = entries.length + "/" + core.MAX_ENTRIES;
    $("empty").hidden = entries.length > 0;
    for (const entry of entries) {
      const row = document.createElement("li"); row.className = "entry";
      const title = document.createElement("h3"); title.textContent = entry.title; row.append(title);
      const time = document.createElement("time"); time.dateTime = entry.updatedAt;
      time.textContent = new Intl.DateTimeFormat(lang, { dateStyle: "medium", timeStyle: "short" }).format(new Date(entry.updatedAt)); row.append(time);
      if (entry.mood) {
        const mood = document.createElement("span"); mood.className = "note-mood"; mood.textContent = tr(entry.mood); row.append(mood);
      }
      const text = entry.situation || entry.thoughts || entry.needs || entry.next;
      const preview = document.createElement("p"); preview.textContent = text.length > 180 ? text.slice(0, 180) + "…" : text; row.append(preview);
      const actions = document.createElement("div"); actions.className = "actions";
      const edit = makeButton("edit", () => enterEdit(entry.id), entry.title);
      const share = makeButton("preview", () => showPreview(entry, share), entry.title);
      const remove = makeButton("delete", () => {
        if (!window.confirm(tr("deleteConfirm"))) return;
        if (editingId === entry.id && !allowDiscard()) return;
        const saved = persist(core.removeEntry(entries, entry.id));
        if (editingId === entry.id) resetForm();
        if (previewId === entry.id) closePreview(false);
        renderEntries(); status("history-status", saved ? "deleted" : "memoryDeleted", !saved);
        if (list.firstElementChild) list.querySelector("button")?.focus(); else $("import").focus();
      }, entry.title); remove.className = "danger";
      actions.append(edit, share, remove); row.append(actions); list.append(row);
    }
    $("export").disabled = entries.length === 0;
  }
  function applyLanguage() {
    document.documentElement.lang = lang; document.title = tr("title"); $("language").value = lang;
    for (const node of document.querySelectorAll("[data-i18n]")) node.textContent = tr(node.dataset.i18n);
    for (const target of ["editor-status", "history-status"]) {
      const node = $(target); if (node.dataset.message) status(target, node.dataset.message, node.dataset.error === "true");
    }
    warning(); updateMode(); renderEntries();
    if (previewId) {
      const item = entries.find(entry => entry.id === previewId);
      if (item) $("share-text").value = core.toText(item, dict[lang]); else closePreview(false);
    }
  }
  $("language").addEventListener("change", event => { lang = event.target.value === "ru" ? "ru" : "en"; applyLanguage(); });
  $("note-form").addEventListener("input", () => { dirty = true; updateMode(); });
  $("cancel").addEventListener("click", () => { if (allowDiscard()) { resetForm(true); status("editor-status", ""); } });
  $("note-form").addEventListener("submit", event => {
    event.preventDefault();
    try {
      const existing = entries.find(item => item.id === editingId);
      const updated = existing ? core.editEntry(existing, formValues()) : core.newEntry(formValues());
      const saved = persist(core.upsert(entries, updated));
      resetForm(); if (previewId === updated.id) closePreview(false); renderEntries();
      status("editor-status", saved ? "saved" : "memorySaved", !saved); controls.title.focus();
    } catch (error) {
      const key = error.message === "TITLE_REQUIRED" ? "titleError" : error.message === "BODY_REQUIRED" ? "bodyError" :
        error.message === "LIMIT" ? "limitError" : "fieldError";
      status("editor-status", key, true);
      if (key === "titleError") controls.title.focus(); else if (key === "bodyError") controls.situation.focus();
    }
  });
  $("export").addEventListener("click", () => {
    const blob = new Blob([core.exportBackup(entries)], { type: "application/json" });
    const url = URL.createObjectURL(blob); const link = document.createElement("a");
    link.href = url; link.download = "ReflectionKit-backup-" + new Date().toISOString().slice(0, 10) + ".json";
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000); status("history-status", "exported");
  });
  $("import").addEventListener("click", () => $("import-file").click());
  $("import-file").addEventListener("change", async event => {
    const file = event.target.files?.[0]; event.target.value = "";
    if (!file) return;
    if (file.size > core.MAX_BACKUP_BYTES) { status("history-status", "tooLarge", true); return; }
    try {
      const backup = core.parseBackup(await file.text());
      const merged = core.mergeEntries(entries, backup);
      const saved = persist(merged); renderEntries();
      status("history-status", saved ? "imported" : "memorySaved", !saved);
    } catch (error) {
      status("history-status", error.message === "IMPORT_CONFLICT" ? "conflict" :
        error.message === "BACKUP_TOO_LARGE" ? "tooLarge" :
        error.message === "LIMIT" ? "limitError" : "importError", true);
    }
  });
  $("clear").addEventListener("click", () => {
    if (!window.confirm(tr("clearConfirm"))) return;
    entries = []; persistent = core.clearStorage(storage); warning(); resetForm(); closePreview(false); renderEntries();
    status("history-status", persistent ? "allDeleted" : "clearFailed", !persistent); $("import").focus();
  });
  $("copy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText($("share-text").value); status("history-status", "copied"); }
    catch { $("share-text").focus(); $("share-text").select(); status("history-status", "copyFailed"); }
  });
  $("close-share").addEventListener("click", () => closePreview());
  $("editor-fields").disabled = false;
  applyLanguage();
  if (!persistent) status("history-status", "storageRecover", true);
})();
