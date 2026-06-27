/**
 * app.js
 * Seluruh logika UI: navigasi menu, render hasil, loading state,
 * error handling, drag & drop file, dan sinkronisasi dengan api.js.
 */

(function () {
  'use strict';

  // ------------------------------------------------------------------------
  // Konfigurasi per-view: judul, subtitle, dan label badge untuk hasil
  // ------------------------------------------------------------------------
  const VIEW_META = {
    chat: {
      title: 'Chat',
      subtitle: 'Tanya apa saja — AI Assistant siap membantu.',
      badge: '💬 Chat',
    },
    image: {
      title: 'Analyze Image',
      subtitle: 'Unggah gambar untuk dideskripsikan dan dijelaskan oleh AI.',
      badge: '🖼 Image',
    },
    document: {
      title: 'Analyze Document',
      subtitle: 'Unggah dokumen untuk dirangkum atau ditanyakan isinya.',
      badge: '📄 Document',
    },
    audio: {
      title: 'Analyze Audio',
      subtitle: 'Unggah audio untuk ditranskrip dan dirangkum oleh AI.',
      badge: '🎵 Audio',
    },
  };

  // ------------------------------------------------------------------------
  // Elemen umum
  // ------------------------------------------------------------------------
  const navItems = document.querySelectorAll('.nav-item');
  const viewTitle = document.getElementById('viewTitle');
  const viewSubtitle = document.getElementById('viewSubtitle');

  const sidebar = document.getElementById('sidebar');
  const sidebarOverlay = document.getElementById('sidebarOverlay');
  const menuToggle = document.getElementById('menuToggle');

  const statusDot = document.getElementById('statusDot');
  const statusText = document.getElementById('statusText');

  // ------------------------------------------------------------------------
  // Navigasi antar menu
  // ------------------------------------------------------------------------
  function switchView(viewName) {
    document.querySelectorAll('.view').forEach((el) => el.classList.remove('is-active'));
    document.getElementById(`view-${viewName}`).classList.add('is-active');

    navItems.forEach((item) => {
      item.classList.toggle('is-active', item.dataset.view === viewName);
    });

    const meta = VIEW_META[viewName];
    viewTitle.textContent = meta.title;
    viewSubtitle.textContent = meta.subtitle;

    closeSidebar();
  }

  navItems.forEach((item) => {
    item.addEventListener('click', () => switchView(item.dataset.view));
  });

  // ------------------------------------------------------------------------
  // Sidebar mobile (hamburger menu)
  // ------------------------------------------------------------------------
  function openSidebar() {
    sidebar.classList.add('is-open');
    sidebarOverlay.classList.add('is-visible');
    menuToggle.setAttribute('aria-expanded', 'true');
  }

  function closeSidebar() {
    sidebar.classList.remove('is-open');
    sidebarOverlay.classList.remove('is-visible');
    menuToggle.setAttribute('aria-expanded', 'false');
  }

  menuToggle.addEventListener('click', () => {
    const isOpen = sidebar.classList.contains('is-open');
    isOpen ? closeSidebar() : openSidebar();
  });

  sidebarOverlay.addEventListener('click', closeSidebar);

  // ------------------------------------------------------------------------
  // Status server (health check)
  // ------------------------------------------------------------------------
  async function refreshServerStatus() {
    const isOnline = await window.AssistantAPI.checkServerHealth();
    statusDot.classList.remove('is-online', 'is-offline');
    statusDot.classList.add(isOnline ? 'is-online' : 'is-offline');
    statusText.textContent = isOnline ? 'Server online' : 'Server tidak terhubung';
  }

  // ------------------------------------------------------------------------
  // Render helper — escape HTML dasar agar respons AI aman ditampilkan
  // ------------------------------------------------------------------------
  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  /**
   * Mengubah teks polos menjadi HTML sederhana: blok kode ```...```,
   * inline code `...`, dan **bold**, dengan tetap meng-escape HTML lain.
   */
  function formatResponseText(text) {
    const escaped = escapeHtml(text);

    return escaped
      .replace(/```([\s\S]*?)```/g, (_, code) => `<pre><code>${code.trim()}</code></pre>`)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  }

  function clearPlaceholder(resultEl) {
    const placeholder = resultEl.querySelector('.result__placeholder');
    if (placeholder) placeholder.remove();
    resultEl.classList.remove('result--empty');
  }

  /**
   * Menambahkan satu entri baru (prompt + jawaban / loading / error) ke area hasil.
   * @returns {{entry: HTMLElement, responseEl: HTMLElement}}
   */
  function appendEntry(resultEl, { badge, promptLabel, isLoading, isError, content, fileName }) {
    clearPlaceholder(resultEl);

    const entry = document.createElement('div');
    entry.className = 'result-entry';

    const meta = document.createElement('div');
    meta.className = 'entry__meta';
    const timeLabel = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    meta.innerHTML = `<span class="entry__badge">${badge}</span><span>${timeLabel}</span>`;
    entry.appendChild(meta);

    if (fileName || promptLabel) {
      const promptEl = document.createElement('div');
      promptEl.className = 'entry__prompt';
      if (fileName && promptLabel) {
        promptEl.textContent = `📎 ${fileName} — ${promptLabel}`;
      } else if (fileName) {
        promptEl.textContent = `📎 ${fileName}`;
      } else {
        promptEl.textContent = promptLabel;
      }
      entry.appendChild(promptEl);
    }

    const responseEl = document.createElement('div');
    responseEl.className = 'entry__response';

    if (isLoading) {
      responseEl.innerHTML = `<span class="typing-dots"><span></span><span></span><span></span></span>`;
    } else if (isError) {
      responseEl.innerHTML = `<div class="entry__error-box">⚠️ <span>${escapeHtml(content)}</span></div>`;
    } else {
      responseEl.innerHTML = formatResponseText(content);
    }

    entry.appendChild(responseEl);
    resultEl.appendChild(entry);
    resultEl.scrollTop = resultEl.scrollHeight;

    return { entry, responseEl };
  }

  function setEntryResult(responseEl, { isError, content }) {
    if (isError) {
      responseEl.innerHTML = `<div class="entry__error-box">⚠️ <span>${escapeHtml(content)}</span></div>`;
    } else {
      responseEl.innerHTML = formatResponseText(content);
    }
  }

  // ------------------------------------------------------------------------
  // Loading state pada tombol submit
  // ------------------------------------------------------------------------
  function setButtonLoading(button, isLoading) {
    button.disabled = isLoading;
    button.classList.toggle('is-loading', isLoading);
  }

  // ------------------------------------------------------------------------
  // CHAT
  // ------------------------------------------------------------------------
  const chatForm = document.getElementById('chatForm');
  const chatPrompt = document.getElementById('chatPrompt');
  const chatSubmit = document.getElementById('chatSubmit');
  const chatResult = document.getElementById('chatResult');

  // Auto-resize textarea seiring isi bertambah
  chatPrompt.addEventListener('input', () => {
    chatPrompt.style.height = 'auto';
    chatPrompt.style.height = Math.min(chatPrompt.scrollHeight, 160) + 'px';
  });

  chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const prompt = chatPrompt.value.trim();
    if (!prompt) return;

    setButtonLoading(chatSubmit, true);
    const { responseEl } = appendEntry(chatResult, {
      badge: VIEW_META.chat.badge,
      promptLabel: prompt,
      isLoading: true,
    });

    chatPrompt.value = '';
    chatPrompt.style.height = 'auto';

    try {
      const data = await window.AssistantAPI.generateText(prompt);
      setEntryResult(responseEl, { isError: false, content: data.response });
    } catch (error) {
      setEntryResult(responseEl, { isError: true, content: error.message });
    } finally {
      setButtonLoading(chatSubmit, false);
      chatResult.scrollTop = chatResult.scrollHeight;
    }
  });

  chatPrompt.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      chatForm.requestSubmit();
    }
  });

  // ------------------------------------------------------------------------
  // Helper umum untuk setup dropzone (image / document / audio)
  // ------------------------------------------------------------------------
  function setupDropzone({ dropzoneId, inputId, labelId, defaultLabel }) {
    const dropzone = document.getElementById(dropzoneId);
    const input = document.getElementById(inputId);
    const label = document.getElementById(labelId);

    function updateLabel(file) {
      if (file) {
        dropzone.classList.add('has-file');
        label.textContent = `${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`;
      } else {
        dropzone.classList.remove('has-file');
        label.textContent = defaultLabel;
      }
    }

    input.addEventListener('change', () => {
      updateLabel(input.files[0] || null);
    });

    ['dragenter', 'dragover'].forEach((evt) => {
      dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        dropzone.classList.add('is-dragover');
      });
    });

    ['dragleave', 'drop'].forEach((evt) => {
      dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        dropzone.classList.remove('is-dragover');
      });
    });

    dropzone.addEventListener('drop', (e) => {
      const file = e.dataTransfer.files[0];
      if (!file) return;
      input.files = e.dataTransfer.files;
      updateLabel(file);
    });

    return {
      getFile: () => input.files[0] || null,
      reset: () => {
        input.value = '';
        updateLabel(null);
      },
    };
  }

  // ------------------------------------------------------------------------
  // IMAGE
  // ------------------------------------------------------------------------
  const imageForm = document.getElementById('imageForm');
  const imagePromptInput = document.getElementById('imagePrompt');
  const imageSubmit = document.getElementById('imageSubmit');
  const imageResult = document.getElementById('imageResult');
  const imageDz = setupDropzone({
    dropzoneId: 'imageDropzone',
    inputId: 'imageInput',
    labelId: 'imageFileLabel',
    defaultLabel: 'Klik atau seret gambar ke sini (JPG, PNG, WebP — maks 10MB)',
  });

  imageForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const file = imageDz.getFile();
    if (!file) {
      appendEntry(imageResult, {
        badge: VIEW_META.image.badge,
        isError: true,
        content: 'Pilih file gambar terlebih dahulu sebelum mengirim.',
      });
      return;
    }

    const promptText = imagePromptInput.value.trim();
    setButtonLoading(imageSubmit, true);
    const { responseEl } = appendEntry(imageResult, {
      badge: VIEW_META.image.badge,
      fileName: file.name,
      promptLabel: promptText,
      isLoading: true,
    });

    try {
      const data = await window.AssistantAPI.generateFromImage(file, promptText);
      setEntryResult(responseEl, { isError: false, content: data.response });
    } catch (error) {
      setEntryResult(responseEl, { isError: true, content: error.message });
    } finally {
      setButtonLoading(imageSubmit, false);
      imagePromptInput.value = '';
      imageDz.reset();
      imageResult.scrollTop = imageResult.scrollHeight;
    }
  });

  // ------------------------------------------------------------------------
  // DOCUMENT
  // ------------------------------------------------------------------------
  const documentForm = document.getElementById('documentForm');
  const documentPromptInput = document.getElementById('documentPrompt');
  const documentSubmit = document.getElementById('documentSubmit');
  const documentResult = document.getElementById('documentResult');
  const documentDz = setupDropzone({
    dropzoneId: 'documentDropzone',
    inputId: 'documentInput',
    labelId: 'documentFileLabel',
    defaultLabel: 'Klik atau seret dokumen ke sini (PDF, DOC, DOCX, TXT, CSV — maks 20MB)',
  });

  documentForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const file = documentDz.getFile();
    if (!file) {
      appendEntry(documentResult, {
        badge: VIEW_META.document.badge,
        isError: true,
        content: 'Pilih file dokumen terlebih dahulu sebelum mengirim.',
      });
      return;
    }

    const promptText = documentPromptInput.value.trim();
    setButtonLoading(documentSubmit, true);
    const { responseEl } = appendEntry(documentResult, {
      badge: VIEW_META.document.badge,
      fileName: file.name,
      promptLabel: promptText,
      isLoading: true,
    });

    try {
      const data = await window.AssistantAPI.generateFromDocument(file, promptText);
      setEntryResult(responseEl, { isError: false, content: data.response });
    } catch (error) {
      setEntryResult(responseEl, { isError: true, content: error.message });
    } finally {
      setButtonLoading(documentSubmit, false);
      documentPromptInput.value = '';
      documentDz.reset();
      documentResult.scrollTop = documentResult.scrollHeight;
    }
  });

  // ------------------------------------------------------------------------
  // AUDIO
  // ------------------------------------------------------------------------
  const audioForm = document.getElementById('audioForm');
  const audioPromptInput = document.getElementById('audioPrompt');
  const audioSubmit = document.getElementById('audioSubmit');
  const audioResult = document.getElementById('audioResult');
  const audioDz = setupDropzone({
    dropzoneId: 'audioDropzone',
    inputId: 'audioInput',
    labelId: 'audioFileLabel',
    defaultLabel: 'Klik atau seret audio ke sini (MP3, WAV, M4A — maks 25MB)',
  });

  audioForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const file = audioDz.getFile();
    if (!file) {
      appendEntry(audioResult, {
        badge: VIEW_META.audio.badge,
        isError: true,
        content: 'Pilih file audio terlebih dahulu sebelum mengirim.',
      });
      return;
    }

    const promptText = audioPromptInput.value.trim();
    setButtonLoading(audioSubmit, true);
    const { responseEl } = appendEntry(audioResult, {
      badge: VIEW_META.audio.badge,
      fileName: file.name,
      promptLabel: promptText,
      isLoading: true,
    });

    try {
      const data = await window.AssistantAPI.generateFromAudio(file, promptText);
      setEntryResult(responseEl, { isError: false, content: data.response });
    } catch (error) {
      setEntryResult(responseEl, { isError: true, content: error.message });
    } finally {
      setButtonLoading(audioSubmit, false);
      audioPromptInput.value = '';
      audioDz.reset();
      audioResult.scrollTop = audioResult.scrollHeight;
    }
  });

  // ------------------------------------------------------------------------
  // Init
  // ------------------------------------------------------------------------
  refreshServerStatus();
  setInterval(refreshServerStatus, 30000);
})();
