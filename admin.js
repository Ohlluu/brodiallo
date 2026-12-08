(function () {
  'use strict';

  const sections = {
    'Homepage': {},
    'Shows & episodes': { categories: ['The Bro. Diallo Show', 'The Rational Radicals', 'Live broadcast'], credit: 'Guest or host', link: 'YouTube or broadcast link' },
    'Dispatch': { categories: ['Article', 'Interview', 'Tumblr'], credit: 'Byline' },
    'Reading Room': { categories: ['History', 'Authors', 'Biographies', 'Politics', 'Guerrilla Warfare', 'Book club'], credit: 'Author' },
    'African World Order': { categories: ['Media Apparatus', 'Mass Organization'] },
    'Community': {},
    'Calendar': { categories: ['Online', 'In person'], credit: 'Date and time' },
    'Registered Race Offenders': { categories: ['Companies', 'Individuals', 'Organizations'], link: 'Source link' },
    'SEP': {},
    'Site settings': { categories: ['About / Mission', 'Contact', 'Socials', 'Patreon', 'Apps', 'Gifts / Wishlist', 'Merch'] }
  };

  const examples = [
    {"section": "Homepage", "category": "", "title": "Featured broadcast update", "body": "Feature Diallo’s broadcast and add a short introduction to the question it raises.", "credit": "", "link": "", "current": false},
    {"section": "Shows & episodes", "category": "The Bro. Diallo Show", "title": "Why Does Oppression Continue?", "body": "Add a short episode summary, then include the YouTube link.", "credit": "", "link": "https://www.youtube.com/watch?v=hZIRpJYOtXs", "current": false},
    {"section": "Dispatch", "category": "Article", "title": "Notes from the reading table", "body": "Share a passage and pose one question for the next discussion.", "credit": "", "link": "", "current": false},
    {"section": "Reading Room", "category": "History", "title": "How Europe Underdeveloped Africa", "body": "Prompt for discussion: Who benefits from the economic arrangements Rodney describes?", "credit": "Walter Rodney", "link": "", "current": true, "cover": "assets/books/rodney.jpg"},
    {"section": "African World Order", "category": "Media Apparatus", "title": "Dispatch from the network", "body": "Introduce a contributor and link readers to their broadcast.", "credit": "", "link": "", "current": false},
    {"section": "Community", "category": "", "title": "Sample community partner", "body": "Add a description and the group’s confirmed public contact information.", "credit": "", "link": "", "current": false},
    {"section": "Calendar", "category": "Online", "title": "Online book club discussion", "body": "Add the selected chapters, session time, and meeting link once confirmed.", "credit": "", "link": "", "current": false},
    {"section": "Registered Race Offenders", "category": "Companies", "title": "Fictional company entry", "body": "Example only. A completed entry would identify the documented event, sources, and relevant dates.", "credit": "", "link": "", "current": false},
    {"section": "SEP", "category": "", "title": "Sample SEP overview", "body": "Add Diallo’s description of the project and an example of how it is used.", "credit": "", "link": "", "current": false},
    {"section": "Site settings", "category": "About / Mission", "title": "Pan-African ideology, analysis, and advocacy", "body": "Use this space for the site mission and an introduction to Diallo’s work.", "credit": "", "link": "", "current": false}
  ];

  const storageKey = 'brodiallo.admin.drafts.v1';
  const form = document.getElementById('draft-form');
  const fields = form.elements;
  const list = document.getElementById('draft-list');
  const status = document.getElementById('draft-status');
  const preview = document.getElementById('draft-preview');
  const previewButton = document.getElementById('preview-draft');
  const deleteButton = document.getElementById('delete-draft');
  let drafts = [];
  let activeId = null;
  let initialValues;
  let uploadedCover = '';
  let coverRead = Promise.resolve();
  const coverStatus = document.getElementById('cover-status');
  const removeCover = document.getElementById('remove-cover');

  try {
    drafts = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (!Array.isArray(drafts)) throw new Error('Invalid draft list');
  } catch {
    document.querySelector('.admin-notice').textContent = 'The browser could not load saved drafts.';
    return;
  }

  function saveDrafts(nextDrafts) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(nextDrafts));
      drafts = nextDrafts;
      return true;
    } catch {
      status.textContent = 'The browser could not save this change. Your editor contents are still open.';
      return false;
    }
  }

  function updateFields() {
    const config = sections[fields.section.value];
    fields.category.replaceChildren(...(config.categories || []).map((name) => new Option(name)));
    document.getElementById('category-label').hidden = !config.categories;
    document.getElementById('credit-label').hidden = !config.credit;
    document.getElementById('credit-caption').textContent = config.credit || '';
    document.getElementById('link-caption').textContent = config.link || 'Related link';
    const isBook = fields.section.value === 'Reading Room';
    document.getElementById('current-label').hidden = !isBook;
    document.getElementById('cover-fields').hidden = !isBook;
    document.getElementById('body-caption').textContent = isBook ? 'Why read it?' : 'Content';
    fields.coverUrl.disabled = !isBook;
  }

  function readForm() {
    return {
      section: fields.section.value,
      category: fields.category.value,
      title: fields.title.value.trim(),
      credit: sections[fields.section.value].credit ? fields.credit.value.trim() : '',
      body: fields.body.value.trim(),
      link: fields.link.value.trim(),
      current: fields.section.value === 'Reading Room' && fields.current.checked,
      cover: fields.section.value === 'Reading Room' ? fields.coverUrl.value.trim() || uploadedCover : ''
    };
  }

  function setPreview(open) {
    preview.hidden = !open;
    previewButton.setAttribute('aria-expanded', String(open));
  }

  function renderList() {
    list.replaceChildren();
    if (!drafts.length) {
      const item = document.createElement('li');
      item.textContent = 'No saved drafts.';
      list.append(item);
    }
    drafts.forEach((draft) => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = draft.title;
      if (draft.id === activeId) button.setAttribute('aria-current', 'true');
      button.addEventListener('click', () => openDraft(draft));
      item.append(button);
      list.append(item);
    });
  }

  function openDraft(draft) {
    const values = readForm();
    const edited = Object.keys(values).some((key) => values[key] !== initialValues[key]);
    if (edited && !window.confirm('Leave this draft and discard unsaved changes?')) return;
    showDraft(draft);
  }

  function showDraft(draft) {
    form.reset();
    uploadedCover = '';
    coverStatus.textContent = '';
    activeId = draft?.id ?? null;
    if (draft) fields.section.value = draft.section;
    updateFields();
    if (draft) {
      for (const name of ['category', 'title', 'credit', 'body', 'link']) fields[name].value = draft[name];
      fields.current.checked = draft.current;
      if (safeLink(draft.cover)) fields.coverUrl.value = draft.cover;
      else uploadedCover = draft.cover || '';
    }
    removeCover.hidden = !readForm().cover;
    if (uploadedCover) coverStatus.textContent = 'Cover attached.';
    initialValues = readForm();
    deleteButton.hidden = !activeId;
    status.textContent = '';
    setPreview(false);
    renderList();
    fields.title.focus();
  }

  function safeLink(value) {
    try {
      const url = new URL(value);
      return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
    } catch {
      return '';
    }
  }

  const exampleList = document.getElementById('example-list');
  examples.forEach((example) => {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = example.section;
    button.addEventListener('click', () => openDraft(example));
    item.append(button);
    exampleList.append(item);
  });

  fields.section.replaceChildren(...Object.keys(sections).map((name) => new Option(name)));
  updateFields();
  initialValues = readForm();
  renderList();
  document.getElementById('admin-editor').hidden = false;

  fields.section.addEventListener('change', updateFields);
  form.addEventListener('input', () => {
    setPreview(false);
    status.textContent = '';
  });
  document.getElementById('new-draft').addEventListener('click', () => openDraft(null));

  fields.coverFile.addEventListener('change', () => {
    const file = fields.coverFile.files[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 1_000_000) {
      coverStatus.textContent = 'Choose a JPEG, PNG, or WebP image under 1 MB.';
      fields.coverFile.value = '';
      return;
    }
    const reader = new FileReader();
    coverRead = new Promise((resolve) => {
      reader.addEventListener('loadend', () => {
        if (fields.coverFile.files[0] === file) {
          if (reader.result) {
            uploadedCover = reader.result;
            fields.coverUrl.value = '';
            coverStatus.textContent = 'Cover attached.';
            removeCover.hidden = false;
          } else {
            coverStatus.textContent = 'The cover image could not be read.';
          }
        }
        resolve();
      });
      reader.readAsDataURL(file);
    });
  });
  fields.coverUrl.addEventListener('input', () => {
    fields.coverFile.value = '';
    uploadedCover = '';
    coverStatus.textContent = '';
    removeCover.hidden = !fields.coverUrl.value;
  });
  removeCover.addEventListener('click', () => {
    fields.coverUrl.value = '';
    fields.coverFile.value = '';
    uploadedCover = '';
    coverStatus.textContent = '';
    removeCover.hidden = true;
    setPreview(false);
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    await coverRead;
    const draft = readForm();
    if (!draft.title) {
      status.textContent = 'Enter a title before saving.';
      fields.title.focus();
      return;
    }
    if (draft.link && !safeLink(draft.link)) {
      status.textContent = 'Enter an HTTP or HTTPS link.';
      fields.link.focus();
      return;
    }
    draft.id = activeId || crypto.randomUUID();
    if (!saveDrafts([draft, ...drafts.filter((entry) => entry.id !== draft.id)])) return;
    activeId = draft.id;
    initialValues = readForm();
    deleteButton.hidden = false;
    renderList();
    status.textContent = 'Draft saved in this browser.';
  });

  deleteButton.addEventListener('click', () => {
    if (!window.confirm('Delete this local draft?')) return;
    if (!saveDrafts(drafts.filter((draft) => draft.id !== activeId))) return;
    showDraft(null);
    status.textContent = 'Draft deleted.';
  });

  previewButton.addEventListener('click', async () => {
    await coverRead;
    const draft = readForm();
    const metadata = [draft.section, draft.category, draft.current ? 'Current reading' : ''];
    document.getElementById('preview-meta').textContent = metadata.filter(Boolean).join(' · ');
    const isBook = draft.section === 'Reading Room';
    const image = document.getElementById('preview-cover');
    const cover = safeLink(draft.cover) || (/^(assets\/books\/[a-z-]+\.jpg|data:image\/(jpeg|png|webp);base64,)/.test(draft.cover) ? draft.cover : '');
    image.hidden = !isBook || !cover;
    if (isBook && cover) image.src = cover;
    else image.removeAttribute('src');
    document.getElementById('preview-card').classList.toggle('book-item', isBook && Boolean(cover));
    document.getElementById('preview-reason').hidden = !isBook || !draft.body;
    document.getElementById('preview-title').textContent = draft.title || 'Untitled draft';
    document.getElementById('preview-credit').textContent = draft.credit;
    document.getElementById('preview-body').textContent = draft.body;
    const link = document.getElementById('preview-link');
    const href = safeLink(draft.link);
    link.hidden = !href;
    if (href) link.href = href;
    else link.removeAttribute('href');
    setPreview(preview.hidden);
  });
})();
