const MAX_TRANSCRIPT_WORDS = 3000;
const BATCH_MAX_CHARS = 5500;
const BATCH_MAX_TURNS = 60;
const AUDIO_MAX_BYTES = 15 * 1024 * 1024;

// Keep dialogue turns intact. Adjacent caption lines often form a single sentence.
function transcriptBatches(text) {
    const batches = [];
    const turns = text.trim().split(/\n(?=\s*\n|[ \t]*(?:\d{1,2}:\d\d(?::\d\d)?\s*)?[\p{L}\d ._'’()-]{1,32}[:：]\s)/u);
    let batch = [], length = 0;
    for (let turn of turns) {
        turn = turn.trim();
        while (turn) {
            let end = Math.min(turn.length, BATCH_MAX_CHARS);
            if (end < turn.length) {
                const head = turn.slice(0, end);
                const sentence = Math.max(head.lastIndexOf('. '), head.lastIndexOf('? '), head.lastIndexOf('! '));
                const boundary = Math.max(head.lastIndexOf('\n'), head.lastIndexOf(' '));
                end = sentence > 2000 ? sentence + 1 : boundary > 0 ? boundary : end;
            }
            if (batch.length && (length + end > BATCH_MAX_CHARS || batch.length === BATCH_MAX_TURNS)) {
                batches.push(batch);
                batch = [];
                length = 0;
            }
            batch.push(turn.slice(0, end));
            length += end;
            turn = turn.slice(end).trimStart();
        }
    }
    if (batch.length) batches.push(batch);
    return batches;
}

function normalizeToeicCode(text) {
    if (!text) return '';
    const s = String(text);
    const conv = s.match(/\bconv(?:ersation)?\s*#?(\d{1,3})\b/i);
    if (conv) return `Conversation ${Number(conv[1])}`;
    const st = s.match(/\b(?:short\s*talk|st)\s*#?(\d{1,3})\b/i);
    if (st) return `Short Talk ${Number(st[1])}`;
    return '';
}

function getTodayToeicMap() {
    const map = new Map();
    const list = typeof buildToeicFreeList === 'function' ? buildToeicFreeList() : [];
    if (!list.length) return { map, list, nextIdx: 117 };
    const saved = learningStore.get('toeic:schedule');
    const nextIdx = Number.isInteger(saved?.nextIdx) && saved.nextIdx >= 0 && saved.nextIdx < list.length
        ? saved.nextIdx : 117;
    const add = (idx, role) => { if (idx >= 0 && idx < list.length) map.set(list[idx], role); };
    add(nextIdx, 'Chép mới');
    add(nextIdx + 1, 'Chép mới');
    add(nextIdx - 2, 'Chép lại');
    add(nextIdx - 1, 'Chép lại');
    for (let i = nextIdx - 6; i <= nextIdx - 3; i++) add(i, 'Nghe lại');
    return { map, list, nextIdx };
}

function sortTranscriptHistory(entries, order = 'newest') {
    return [...entries].sort((a, b) => {
        if (order === 'title') {
            return a.title.localeCompare(b.title, 'vi', { numeric: true, sensitivity: 'base' })
                || a.item.id.localeCompare(b.item.id);
        }
        const date = (Number(b.item.updated) || 0) - (Number(a.item.updated) || 0);
        return (order === 'oldest' ? -date : date) || a.item.id.localeCompare(b.item.id);
    });
}

function transcriptReviewPlaylist(entries, codes) {
    const sorted = sortTranscriptHistory(entries);
    const queue = [], missing = [];
    for (const code of codes) {
        // One newest playable transcript per scheduled lesson, never a substitute lesson.
        const entry = sorted.find(e => e.hasAudio && e.meta.cat === 'toeic' &&
            normalizeToeicCode(e.meta.lesson || e.title) === code);
        if (entry && !queue.some(item => item.id === entry.item.id)) queue.push(entry.item);
        else missing.push(code);
    }
    return { queue, missing };
}

function setupTranscript(showToast, study, chat) {
    const get = name => document.getElementById(`lesson-${name}`);
    const input = get('input'), source = get('source'), results = get('results');
    const run = get('run'), stop = get('stop'), copy = get('copy'), status = get('status');
    const sample = get('sample'), clear = get('clear');
    const saved = get('saved'), filter = get('filter');
    const composer = get('composer'), newBtn = get('new-btn'), composerClose = get('composer-close');
    const catTabs = [...document.querySelectorAll('.lesson-cat-tab')];
    const catPicks = [...document.querySelectorAll('.lesson-cat-pick')];
    const toeicPickerWrap = get('toeic-picker'), toeicSelect = get('toeic-select');
    const audioOnlyBtn = get('audio-only'), playlistBtn = get('playlist-btn');
    const sort = get('sort'), playlistMode = get('playlist-mode'), playlistInfo = get('playlist-info');
    const playlistSelect = get('playlist-select'), playlistClear = get('playlist-clear');
    const customTitle = get('custom-title');
    const audioFile = get('audio-file'), audioName = get('audio-name'), audioClear = get('audio-clear');
    const audioBar = get('audio-bar'), audioPlayer = get('audio-player');
    const audioNow = get('audio-now'), audioNextBtn = get('audio-next'), blindToggle = get('blind-toggle');
    const audioBack = get('audio-back'), audioFwd = get('audio-fwd'), audioAb = get('audio-ab');
    const audioRepeat = get('audio-repeat'), audioPlayCount = get('audio-playcount'), audioDelete = get('audio-delete');
    const audioVolume = get('audio-volume'), audioVolLabel = get('audio-vol-label');
    const speedBtns = [...document.querySelectorAll('.lesson-speed-btn')];

    const savedVol = Number(localStorage.getItem('lesson_audio_vol'));
    if (!Number.isNaN(savedVol) && savedVol >= 0 && savedVol <= 1) {
        audioVolume.value = String(savedVol);
        audioVolLabel.textContent = `${Math.round(savedVol * 100)}%`;
        audioPlayer.volume = savedVol;
    }
    try {
        const savedSort = localStorage.getItem('lesson_transcript_sort');
        if (savedSort && sort && [...sort.options].some(o => o.value === savedSort)) {
            sort.value = savedSort;
        }
    } catch { /* ignore */ }

    let batches = [], completed = [], request, recordId, stored = 0, items = [];
    let reanalysisJob;
    let pendingAudio = null, previewUrl = null, overLimit = false, playCount = 1;
    let audioLoadVersion = 0;
    let loopA = null, loopB = null;
    let activeCat = 'toeic';
    let composerCat = 'toeic';
    let audioOnly = false;
    let playingId = null;
    let playlist = [];
    let playlistIdx = -1;
    let playlistVersion = 0;
    const playlistPreference = learningStore.get('playlist:transcript');
    const selectedAudio = new Set(playlistPreference?.ids || []);
    playlistMode.value = playlistPreference?.mode === 'custom' ? 'custom' : 'review';
    let loadedList = false;

    function fmtTime(sec) {
        const s = Math.max(0, Math.floor(sec || 0));
        return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    }

    function element(tag, text, className) {
        const node = document.createElement(tag);
        if (text) node.textContent = text;
        if (className) node.className = className;
        return node;
    }

    function displayTitleOf(item) {
        return learningStore.get(`title:${item.id}`) || item.title;
    }

    function metaOf(item) {
        const storedMeta = learningStore.get(`tmeta:${item.id}`);
        if (storedMeta && (storedMeta.cat === 'toeic' || storedMeta.cat === 'other')) {
            return { cat: storedMeta.cat, lesson: storedMeta.lesson || normalizeToeicCode(displayTitleOf(item)) };
        }
        const title = displayTitleOf(item);
        const lesson = normalizeToeicCode(title);
        const looksToeic = Boolean(lesson) || /\btoeic\b/i.test(title);
        return { cat: looksToeic ? 'toeic' : 'other', lesson };
    }

    function populateToeicSelect(selectedLesson = '') {
        if (!toeicSelect) return;
        const { map, list, nextIdx } = getTodayToeicMap();
        toeicSelect.replaceChildren();
        toeicSelect.append(new Option('— Gắn bài TOEIC (tùy chọn) —', ''));
        if (map.size) {
            const gToday = document.createElement('optgroup');
            gToday.label = '⭐ Lịch TOEIC hôm nay';
            for (const [name, role] of map.entries()) {
                gToday.append(new Option(`${name} (${role})`, name));
            }
            toeicSelect.append(gToday);
        }
        if (list.length) {
            const gNear = document.createElement('optgroup');
            gNear.label = 'Bài TOEIC lân cận';
            const from = Math.max(0, nextIdx - 12);
            const to = Math.min(list.length - 1, nextIdx + 12);
            for (let i = from; i <= to; i++) {
                if (!map.has(list[i])) gNear.append(new Option(list[i], list[i]));
            }
            toeicSelect.append(gNear);
        }
        if (selectedLesson && ![...toeicSelect.options].some(o => o.value === selectedLesson)) {
            toeicSelect.append(new Option(selectedLesson, selectedLesson));
        }
        toeicSelect.value = selectedLesson || '';
    }

    function setComposerCat(cat, lesson = '') {
        composerCat = cat === 'other' ? 'other' : 'toeic';
        catPicks.forEach(b => b.classList.toggle('active', b.dataset.pick === composerCat));
        if (toeicPickerWrap) toeicPickerWrap.hidden = composerCat !== 'toeic';
        if (composerCat === 'toeic') populateToeicSelect(lesson);
    }

    function saveMeta(id) {
        if (!id) return;
        const lesson = composerCat === 'toeic'
            ? (toeicSelect?.value || normalizeToeicCode(customTitle.value.trim()) || '')
            : '';
        learningStore.set(`tmeta:${id}`, { cat: composerCat, ...(lesson ? { lesson } : {}) });
    }

    function saveCustomTitle(id) {
        if (!id) return;
        const val = customTitle.value.trim();
        learningStore.set(`title:${id}`, val || null);
    }

    function resetABLoop() {
        loopA = loopB = null;
        audioAb.textContent = 'A–B';
        audioAb.setAttribute('aria-pressed', 'false');
    }

    function updateRepeatBadge() {
        const target = Number(audioRepeat.value || 1);
        if (target === 0) audioPlayCount.textContent = 'Đang lặp vô hạn';
        else if (target > 1) audioPlayCount.textContent = `Lượt ${playCount}/${target}`;
        else audioPlayCount.textContent = '';
    }

    function stopPlaylist() {
        playlistVersion++;
        audioLoadVersion++;
        playlist = [];
        playlistIdx = -1;
        playlistBtn?.setAttribute('aria-pressed', 'false');
        if (playlistBtn) playlistBtn.textContent = '▶ Phát nối tiếp';
        if (audioNextBtn) audioNextBtn.hidden = true;
        const current = items.find(item => item.id === playingId);
        if (current) updateNowPlayingLabel(displayTitleOf(current));
    }

    function updateNowPlayingLabel(title) {
        if (!audioNow) return;
        if (playlist.length && playlistIdx >= 0) {
            audioNow.textContent = `📻 Playlist (${playlistIdx + 1}/${playlist.length}): ${title}`;
            if (audioNextBtn) audioNextBtn.hidden = playlist.length < 2;
        } else {
            audioNow.textContent = title ? `🎵 ${title}` : '🎵 Audio đính kèm';
            if (audioNextBtn) audioNextBtn.hidden = true;
        }
    }

    function revokePreview() {
        if (previewUrl) { URL.revokeObjectURL(previewUrl); previewUrl = null; }
    }

    function hideAudioPlayer() {
        audioLoadVersion++;
        revokePreview();
        resetABLoop();
        stopPlaylist();
        playingId = null;
        audioPlayer.pause();
        audioPlayer.removeAttribute('src');
        audioPlayer.load();
        audioBar.hidden = true;
        showHistory();
    }

    function showAudioPlayer(src, title = '', id = null) {
        audioLoadVersion++;
        resetABLoop();
        playingId = id;
        audioPlayer.src = src;
        audioPlayer.playbackRate = Number(speedBtns.find(b => b.classList.contains('active'))?.dataset.rate || 1);
        audioPlayer.volume = Number(audioVolume.value ?? 1);
        audioPlayer.loop = Number(audioRepeat.value || 1) === 0;
        playCount = 1;
        updateRepeatBadge();
        updateNowPlayingLabel(title);
        audioBar.hidden = false;
        showHistory();
    }

    async function playItemAudio(item, autoPlay = true, restart = false) {
        const title = displayTitleOf(item);
        if (!restart && playingId === item.id && audioPlayer.src && !audioBar.hidden) {
            if (audioPlayer.paused) audioPlayer.play().catch(() => {});
            else audioPlayer.pause();
            showHistory();
            return true;
        }
        const src = `/api/transcript/audio/${item.id}`;
        const version = ++audioLoadVersion;
        try {
            const probe = await fetch(src, { headers: { Range: 'bytes=0-0' } });
            await probe.body?.cancel();
            if (version !== audioLoadVersion) return false;
            if (!probe.ok && probe.status !== 206) {
                learningStore.set(`has_audio:${item.id}`, null);
                showHistory();
                showToast('File audio này đã hết hạn hoặc bị xóa.');
                return false;
            }
            learningStore.set(`has_audio:${item.id}`, true);
            showAudioPlayer(src, title, item.id);
            if (autoPlay) audioPlayer.play().catch(() => showToast('Trình duyệt đang chặn tự phát. Bấm ▶ trên thanh audio để tiếp tục.'));
            return true;
        } catch {
            if (version === audioLoadVersion) showToast('Không thể phát audio lúc này.');
            return false;
        }
    }

    async function playPlaylistAt(index) {
        const version = ++playlistVersion;
        playlistIdx = index;
        while (playlistIdx < playlist.length) {
            const played = await playItemAudio(playlist[playlistIdx], true, true);
            if (version !== playlistVersion) return;
            if (played) return;
            playlistIdx++;
        }
        audioPlayer.pause();
        stopPlaylist();
        showHistory();
        showToast('Đã hết danh sách phát; các audio không phát được đã bỏ qua.');
    }

    async function uploadAudio(id, file) {
        if (!id || !file) return;
        const type = file.type && file.type.startsWith('audio/') ? file.type : 'audio/mpeg';
        const res = await fetch(`/api/transcript/audio/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': type },
            body: file
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.success) throw new Error(data.error || 'Không tải lên được file âm thanh.');
        learningStore.set(`has_audio:${id}`, true);
        pendingAudio = null;
        audioFile.value = '';
        audioName.textContent = `${file.name} (đã lưu R2 · 90 ngày)`;
        audioClear.hidden = true;
        revokePreview();
        showAudioPlayer(`/api/transcript/audio/${id}?t=${Date.now()}`, customTitle.value.trim() || file.name, id);
        showHistory();
    }

    async function loadSavedAudio(id, title = '') {
        if (!id) return hideAudioPlayer();
        const version = ++audioLoadVersion;
        try {
            const res = await fetch(`/api/transcript/audio/${id}`, { headers: { Range: 'bytes=0-0' } });
            await res.body?.cancel();
            if (version !== audioLoadVersion) return;
            if (res.ok || res.status === 206) {
                learningStore.set(`has_audio:${id}`, true);
                showAudioPlayer(`/api/transcript/audio/${id}`, title, id);
                audioName.textContent = 'Đã đính kèm audio (lưu trên R2 · tự xóa sau 90 ngày)';
                audioClear.hidden = true;
            } else {
                learningStore.set(`has_audio:${id}`, null);
                if (playingId === id) hideAudioPlayer();
            }
        } catch {
            if (version === audioLoadVersion && playingId === id) hideAudioPlayer();
        }
    }

    // Match literal phrases against the user's text; never render HTML from AI.
    function highlight(original, terms, glossary) {
        const paragraph = element('p');
        const normalize = text => text.replace(/[’‘]/g, "'").toLowerCase();
        const key = text => normalize(text.trim()).replace(/\s+/g, ' ');
        const lookup = new Map(terms.map(term => [key(term.quote), term]));
        const phrases = [...lookup.keys()].filter(Boolean).sort((a, b) => b.length - a.length);
        if (!phrases.length) {
            paragraph.textContent = original;
            return paragraph;
        }
        const pattern = phrases.map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replaceAll(' ', '\\s+')).join('|');
        const matches = /[\p{L}\p{N}]/u;
        let offset = 0;
        for (const match of original.replace(/[’‘]/g, "'").matchAll(new RegExp(pattern, 'giu'))) {
            const start = match.index, end = start + match[0].length;
            if (matches.test(original[start - 1] || '') || matches.test(original[end] || '')) continue;
            const term = lookup.get(key(match[0]));
            if (!term) continue;
            const id = `${key(term.quote)}:${term.meaning}`;
            if (!glossary.has(id)) {
                const card = element('details', '', 'lesson-term');
                const heading = element('summary');
                heading.append(element('span', term.kind, `lesson-tag ${term.kind}`),
                    element('strong', original.slice(start, end)), ` — ${term.meaning}`);
                const save = study.transcriptButton(original, start, end, {
                    meaning: term.meaning, plain: term.replacement, example: term.example,
                    type: term.type || 'vocab', level: term.level, kind: term.wordKind, pattern: term.pattern
                });
                card.append(heading, element('p', `Nói đơn giản: ${term.replacement}`),
                    element('p', term.example, 'lesson-example'), save);
                glossary.set(id, card);
            }
            const button = element('button', '', `lesson-highlight ${term.kind}`);
            button.title = `${term.kind} · ${term.meaning}`;
            button.dataset.meaning = term.meaning;
            button.dataset.plain = term.replacement;
            button.dataset.example = term.example;
            for (const [key, value] of Object.entries({ type: term.type, level: term.level, kind: term.wordKind, pattern: term.pattern })) {
                if (value) button.dataset[key] = value;
            }
            button.append(element('strong', original.slice(start, end)));
            const openGlossary = () => {
                if (!window.getSelection().isCollapsed) return;
                const card = glossary.get(id);
                card.open = true;
                card.firstChild.focus({ preventScroll: true });
                card.scrollIntoView({ block: 'center' });
            };
            let clickTimer;
            button.onclick = event => {
                clearTimeout(clickTimer);
                if (!event.detail) openGlossary();
                else if (event.detail === 1) clickTimer = setTimeout(openGlossary, 260);
            };
            paragraph.append(original.slice(offset, start), button);
            offset = end;
        }
        paragraph.append(original.slice(offset));
        return paragraph;
    }

    function formatSimpleLines(simpleText, originalText) {
        const text = String(simpleText || '');
        if (!text || /\n/.test(text) || !/\n/.test(String(originalText || ''))) return text;
        const abbrev = /\b(?:Mr|Mrs|Ms|Dr|Prof|St|Sr|Jr|No|Inc|Ltd|Co|vs|etc|e\.g|i\.e)\.$/i;
        let out = '';
        let i = 0;
        for (const m of text.matchAll(/([.?!]["”’')]?)(\s+)(?=[A-Z0-9"“‘'(])/g)) {
            const end = m.index + m[1].length;
            if (abbrev.test(text.slice(Math.max(0, end - 12), end))) continue;
            out += text.slice(i, end) + '\n';
            i = end + m[2].length;
        }
        return out + text.slice(i);
    }

    function renderPart(lesson, passages, number) {
        const section = element('article', '', 'lesson-part');
        if (batches.length > 1) section.append(element('h2', `Phần ${number} / ${batches.length}`));
        if (lesson.provider) section.append(element('p', aiLabel(lesson), 'subtitle'));
        const glossary = new Map();
        const compare = element('div', '', 'lesson-compare');
        compare.lang = 'en';
        lesson.passages.forEach((part, i) => {
            const original = highlight(passages[i], part.terms, glossary);
            const simple = element('p', formatSimpleLines(part.simple, passages[i]));
            original.prepend(element('span', 'Bản gốc', 'lesson-label'));
            simple.prepend(element('span', 'Plain English · A2–B1', 'lesson-label'));
            compare.append(original, simple);
        });
        section.append(compare);
        if (glossary.size) {
            section.append(element('h3', `Thành ngữ & từ vựng B2+ · ${glossary.size}`),
                element('p', 'Chọn một cụm in đậm để xem cách nói đơn giản và ví dụ.', 'subtitle'),
                ...glossary.values());
        } else {
            section.append(element('p', 'Chưa tìm thấy thành ngữ hoặc từ B2+ trong phần này.', 'subtitle'));
        }
        const practice = element('details', '', 'lesson-practice');
        practice.append(element('summary', '🧱 Chunked Transcript · Luyện nói theo cụm'),
            element('p', lesson.passages.map((part, i) => formatSimpleLines(part.chunked, passages[i])).join('\n'), 'lesson-chunks'));
        if (lesson.phrases.length) {
            const phrases = element('ul');
            for (const phrase of lesson.phrases) phrases.append(element('li', phrase));
            practice.append(phrases);
        }
        practice.append(element('strong', 'Thử trả lời bằng tiếng Anh'), element('p', lesson.question));
        section.append(practice);

        // Storytelling Retell Box (3-4 sentences: Who/Where -> Problem -> Next Step -> My Take)
        const retell = element('details', '', 'lesson-retell');
        retell.append(element('summary', '🎬 Kể lại câu chuyện (3–4 câu · Storytelling)'));
        const retellBody = element('div', '', 'lesson-retell-body');
        retellBody.append(element('p', 'Cảnh 1 (Ai / Ở đâu) ➔ Cảnh 2 (Vấn đề / Nhu cầu) ➔ Cảnh 3 (Cách xử lý) ➔ (+ Câu 4: Cảm nhận của bạn)', 'subtitle'));

        const inputRow = element('div', '', 'lesson-retell-input-row');
        const textarea = element('textarea', '', 'lesson-retell-textarea');
        textarea.rows = 3;
        textarea.placeholder = 'Tự kể lại đoạn vừa nghe trong 3–4 câu tiếng Anh đơn giản (hoặc bấm 🎙️ để nói)...';
        const draftKey = () => recordId ? `retell:${recordId}:${number}` : null;
        const savedDraft = draftKey() ? localStorage.getItem(draftKey()) : '';
        if (savedDraft) textarea.value = savedDraft;
        textarea.oninput = () => {
            const k = draftKey();
            if (k) {
                try { localStorage.setItem(k, textarea.value); } catch { /* ignore */ }
            }
        };
        inputRow.append(textarea);
        if (typeof window.createVoiceInputButton === 'function') {
            inputRow.append(window.createVoiceInputButton(textarea, showToast));
        }

        const passageText = passages.join('\n').slice(0, 2600);
        const phraseHint = lesson.phrases?.length ? `\nUseful phrases from this audio: ${lesson.phrases.join(', ')}` : '';

        const actions = element('div', '', 'lesson-retell-actions');
        const gradeBtn = element('button', '🤖 Chấm bài kể của tôi', 'banner-action-btn');
        gradeBtn.type = 'button';
        gradeBtn.onclick = () => {
            const story = textarea.value.trim();
            if (!story) {
                showToast('Hãy gõ hoặc bấm 🎙️ kể lại 3–4 câu trước khi nhờ AI chấm.');
                textarea.focus();
                return;
            }
            window.recordStudyActivity?.('transcript-retell');
            chat?.(`TOEIC / Audio Storytelling Retell Check (3–4 sentences).\n\nOriginal transcript excerpt:\n"""\n${passageText}\n"""\n\nMy retelling:\n"${story}"\n\nPlease review my retelling concisely:\n1. Story check: Did I capture Who/Where, Problem, and Next Step accurately?\n2. Fix: [Quick grammar/Vietlish fix, or "Natural!"]\n3. Native upgrade: [Rewrite my story into 3–4 short, natural spoken sentences with / breath chunks]`);
        };

        const modelBtn = element('button', '✨ AI tạo bài kể mẫu');
        modelBtn.type = 'button';
        modelBtn.onclick = () => {
            chat?.(`Create a short Storytelling Model (3–4 simple spoken English sentences, B1–B2 Plain English) for the transcript below so I can shadow and practice retelling it like a short movie.\n\nFormat strictly as:\n1. **Scene 1 (Who & Where)**: ...\n2. **Scene 2 (Problem / Need)**: ...\n3. **Scene 3 (Next Step / Fix)**: ...\n4. **My Take (1-sentence personal reaction)**: ...\n\nThen give the full 4-sentence spoken version with \`/\` breath chunks (each sentence <= 16 words).${phraseHint}\n\nTranscript:\n"""\n${passageText}\n"""`);
        };

        actions.append(gradeBtn, modelBtn);
        retellBody.append(inputRow, actions);
        retell.append(retellBody);
        section.append(retell);

        results.append(section);
        if (glossary.size) study.checkTranscript(number === 1);
    }

    function updateControls() {
        const busy = Boolean(request);
        const done = batches.length > 0 && completed.length === batches.length;
        input.readOnly = busy;
        run.hidden = busy || (done && stored === completed.length);
        run.disabled = !batches.length || overLimit;
        run.textContent = stored < completed.length ? 'Thử lưu lại' :
            completed.length ? 'Tiếp tục phân tích' : 'Phân tích với AI';
        stop.hidden = !busy;
        copy.hidden = !done;
        sample.disabled = busy || !!input.value.trim();
        clear.disabled = busy || !input.value;
    }

    function reset() {
        batches = transcriptBatches(input.value);
        recordId = null;
        stored = 0;
        completed = [];
        results.replaceChildren();
        status.textContent = '';
        status.classList.remove('lesson-error');
        const words = input.value.match(/\S+/g)?.length || 0;
        overLimit = words > MAX_TRANSCRIPT_WORDS;
        get('count').textContent = words ? `${words.toLocaleString('vi-VN')} / ${MAX_TRANSCRIPT_WORDS.toLocaleString('vi-VN')} từ · ${batches.length} phần` : '';
        if (overLimit) {
            status.textContent = `Transcript đang có ${words.toLocaleString('vi-VN')} từ (tối đa ${MAX_TRANSCRIPT_WORDS.toLocaleString('vi-VN')} từ/bài). Hãy cắt nhỏ hơn trước khi phân tích.`;
            status.classList.add('lesson-error');
        }
        if (!pendingAudio && !playingId) hideAudioPlayer();
        updateControls();
    }

    function restore(record) {
        input.value = record.source;
        pendingAudio = null;
        audioFile.value = '';
        audioName.textContent = '';
        audioClear.hidden = true;
        reset();
        recordId = record.id;
        for (const { lesson, passages, part } of record.parts) {
            renderPart(lesson, passages, part);
            completed.push(lesson);
        }
        stored = completed.length;
        const savedTitle = learningStore.get(`title:${record.id}`) || '';
        customTitle.value = savedTitle;
        const meta = metaOf({ id: record.id, title: savedTitle || record.source.slice(0, 110) });
        setComposerCat(meta.cat, meta.lesson);
        source.open = false;
        if (composer) composer.hidden = false;
        status.textContent = `Đã mở ${stored}/${record.total} phần đã lưu. Không gọi AI.`;
        loadSavedAudio(record.id, savedTitle || record.source.slice(0, 70));
        updateControls();
        results.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function libraryItems() {
        const { map: todayMap } = getTodayToeicMap();
        return items.map(item => {
            const title = displayTitleOf(item);
            const meta = metaOf(item);
            const hasAudio = !!learningStore.get(`has_audio:${item.id}`);
            const todayRole = meta.cat === 'toeic'
                ? (todayMap.get(meta.lesson) || todayMap.get(normalizeToeicCode(title)) || null)
                : null;
            return { item, title, meta, hasAudio, todayRole };
        });
    }

    function filteredItems() {
        const query = filter.value.trim().toLowerCase();
        const enriched = libraryItems();
        // Update category counts
        const toeicCount = enriched.filter(e => e.meta.cat === 'toeic').length;
        const otherCount = enriched.filter(e => e.meta.cat === 'other').length;
        const cToeic = document.getElementById('cat-count-toeic');
        const cOther = document.getElementById('cat-count-other');
        const cAll = document.getElementById('cat-count-all');
        if (cToeic) cToeic.textContent = String(toeicCount);
        if (cOther) cOther.textContent = String(otherCount);
        if (cAll) cAll.textContent = String(enriched.length);

        const list = enriched.filter(e => {
            if (activeCat !== 'all' && e.meta.cat !== activeCat) return false;
            if (audioOnly && !e.hasAudio) return false;
            if (query && !e.title.toLowerCase().includes(query) &&
                !e.item.title.toLowerCase().includes(query) &&
                !(e.meta.lesson || '').toLowerCase().includes(query)) return false;
            return true;
        });

        return sortTranscriptHistory(list, sort.value);
    }

    function playlistSelection() {
        const entries = libraryItems();
        if (playlistMode.value === 'custom') {
            return { queue: sortTranscriptHistory(entries, sort.value).filter(e => e.hasAudio && selectedAudio.has(e.item.id)).map(e => e.item), missing: [] };
        }
        const codes = [...getTodayToeicMap().map].filter(([, role]) => role === 'Nghe lại').map(([code]) => code);
        return { ...transcriptReviewPlaylist(entries, codes), codes };
    }

    function savePlaylistSelection() {
        learningStore.set('playlist:transcript', { mode: playlistMode.value, ids: [...selectedAudio] });
    }

    function customizeSelection() {
        if (playlistMode.value === 'review') {
            selectedAudio.clear();
            for (const item of playlistSelection().queue) selectedAudio.add(item.id);
            playlistMode.value = 'custom';
        }
    }

    function showHistory() {
        saved.replaceChildren();
        const list = filteredItems();
        const selection = playlistSelection();
        const checkedIds = new Set(selection.queue.map(item => item.id));
        if (playlistMode.value === 'review') {
            playlistInfo.textContent = `Theo mốc Chép mới ở tab Luyện nghe: ${selection.queue.length}/${selection.codes.length} bài nghe lại có audio. ` +
                (selection.missing.length ? `Chưa có audio: ${selection.missing.join(' · ')}. ` : '') +
                'Phát theo thứ tự lịch, không phụ thuộc bộ lọc lịch sử.';
        } else {
            playlistInfo.textContent = `Đã chọn ${selectedAudio.size} bài · ${selection.queue.length} bài có audio để phát, mới → cũ. Lựa chọn giữ nguyên khi đổi tab hoặc lọc.`;
        }
        if (playlist.length) playlistInfo.textContent += ' Danh sách đang phát được giữ nguyên; đổi lựa chọn áp dụng cho lượt phát sau.';
        playlistBtn.disabled = !playlist.length && !selection.queue.length;
        for (const { item, title, meta, hasAudio, todayRole } of list) {
            const row = element('div', '', `lesson-history-row ${recordId === item.id ? 'is-open' : ''} ${playingId === item.id ? 'is-playing' : ''}`);
            row.dataset.transcriptId = item.id;
            const selectLabel = element('label', '', 'lesson-row-select');
            const checkbox = element('input');
            checkbox.type = 'checkbox';
            checkbox.checked = checkedIds.has(item.id);
            checkbox.disabled = !hasAudio;
            checkbox.setAttribute('aria-label', `Chọn audio: ${title}`);
            checkbox.onchange = () => {
                customizeSelection();
                if (checkbox.checked && selectedAudio.size >= 500) {
                    checkbox.checked = false;
                    return showToast('Mỗi danh sách tự chọn tối đa 500 audio.');
                }
                if (checkbox.checked) selectedAudio.add(item.id);
                else selectedAudio.delete(item.id);
                savePlaylistSelection();
                showHistory();
                saved.querySelector(`[data-transcript-id="${item.id}"] input[type="checkbox"]`)?.focus({ preventScroll: true });
            };
            selectLabel.title = hasAudio ? 'Chọn bài cho danh sách phát nối tiếp' : 'Cần đính kèm audio trước khi chọn';
            selectLabel.append(checkbox);

            // 1-Tap Play Audio button right on the row
            const playBtn = element('button', playingId === item.id && !audioPlayer.paused ? '⏸' : '▶', `lesson-row-play ${hasAudio ? '' : 'no-audio'}`);
            playBtn.type = 'button';
            playBtn.disabled = !hasAudio;
            playBtn.title = hasAudio ? 'Nghe nhanh audio bài này' : 'Bài này chưa đính kèm audio';
            playBtn.onclick = event => {
                event.stopPropagation();
                stopPlaylist();
                playItemAudio(item, true);
            };

            const open = element('button', '', 'lesson-row-open');
            open.type = 'button';
            const titleLine = element('span', title, 'lesson-row-title');
            if (todayRole) {
                titleLine.prepend(element('span', `⭐ Hôm nay · ${todayRole}`, 'lesson-today-badge'), ' ');
            } else if (meta.lesson && !title.toLowerCase().includes(meta.lesson.toLowerCase())) {
                titleLine.prepend(element('span', meta.lesson, 'lesson-code-badge'), ' ');
            }
            const sub = element('small', `${new Date(item.updated).toLocaleDateString('vi-VN')} · ${item.saved}/${item.total} phần${hasAudio ? ' · 🎵 Audio' : ''}`);
            open.append(titleLine, sub);
            open.onclick = async () => {
                if (request) return;
                request = new AbortController();
                updateControls();
                try {
                    const record = await savedTranscript(item.id);
                    if (!record.parts.length) return showToast('Transcript không còn trong lịch sử.');
                    if (!request.signal.aborted) restore(record);
                } catch (e) { showToast(e.message); }
                finally { request = null; updateControls(); }
            };

            // Quick category switch chip (TOEIC <-> Nguồn khác)
            const catBtn = element('button', meta.cat === 'toeic' ? '🎯 TOEIC' : '🎙️ Khác', `lesson-row-cat ${meta.cat}`);
            catBtn.type = 'button';
            catBtn.title = 'Bấm để đổi phân loại giữa TOEIC và Nguồn khác';
            catBtn.onclick = event => {
                event.stopPropagation();
                const nextCat = meta.cat === 'toeic' ? 'other' : 'toeic';
                learningStore.set(`tmeta:${item.id}`, {
                    cat: nextCat,
                    ...(nextCat === 'toeic' && meta.lesson ? { lesson: meta.lesson } : {})
                });
                if (recordId === item.id) setComposerCat(nextCat, meta.lesson);
                showHistory();
            };

            const remove = element('button', '✕', 'danger lesson-row-del');
            const reanalyze = element('button', reanalysisJob?.id === item.id ? 'Tiếp tục phân tích lại' : 'Phân tích lại', 'lesson-row-reanalyze');
            reanalyze.type = 'button';
            reanalyze.title = 'AI phân tích lại, bổ sung metadata thẻ. Có thể tính phí theo tài khoản API; giữ bản cũ nếu lỗi.';
            reanalyze.onclick = () => reanalyzeHistory(item.id);
            remove.type = 'button';
            remove.title = 'Xóa bài này khỏi lịch sử';
            remove.onclick = async event => {
                event.stopPropagation();
                if (request || !confirm('Xóa bản phân tích này khỏi lịch sử? Các thẻ từ vựng vẫn được giữ.')) return;
                try {
                    await studyRequest('transcript-delete', { id: item.id });
                    learningStore.set(`title:${item.id}`, null);
                    learningStore.set(`has_audio:${item.id}`, null);
                    learningStore.set(`tmeta:${item.id}`, null);
                    if (selectedAudio.delete(item.id)) savePlaylistSelection();
                    for (let idx = 0; idx < 4; idx++) learningStore.set(`tstep:${item.id}:${idx}`, null);
                    fetch(`/api/transcript/audio/${item.id}`, { method: 'DELETE' }).catch(() => {});
                    if (recordId === item.id) { customTitle.value = ''; reset(); }
                    if (playingId === item.id) hideAudioPlayer();
                    items = items.filter(t => t.id !== item.id);
                    showHistory();
                } catch (e) { showToast(e.message); }
            };

            row.append(selectLabel, playBtn, open, catBtn, reanalyze, remove);
            saved.append(row);
        }

        if (!saved.childElementCount) {
            const msg = !items.length
                ? 'Chưa có bài transcript nào. Bấm "+ Thêm bài mới" để dán bài đầu tiên.'
                : activeCat === 'toeic'
                    ? 'Chưa có bài nào trong kho TOEIC đang học (bạn có thể bấm nhãn 🎙️ Khác ở tab Tất cả để chuyển sang TOEIC).'
                    : 'Không tìm thấy bài phù hợp với bộ lọc hiện tại.';
            saved.append(element('p', msg, 'lesson-empty'));
        }
    }

    async function reanalyzeHistory(id) {
        if (request) return;
        if (reanalysisJob && reanalysisJob.id !== id &&
            !confirm('Đang có lượt phân tích lại chưa xong. Bỏ kết quả chưa lưu của lượt đó để mở bài khác?')) return;
        if ((!reanalysisJob || reanalysisJob.id !== id) &&
            !confirm('Phân tích lại theo Gemini Pay → Free → Groq? Pay có thể tính phí; nội dung có thể gửi sang Groq dự phòng. Bản cũ chỉ được thay sau khi phần mới hợp lệ và lưu thành công; thẻ/lịch ôn không đổi.')) return;
        request = new AbortController();
        updateControls();
        let done = false;
        try {
            if (!reanalysisJob || reanalysisJob.id !== id) {
                const record = await savedTranscript(id);
                if (!record.parts.length) throw Error('Transcript không còn trong lịch sử.');
                reanalysisJob = { id, record, index: 0, pending: null };
            }
            const job = reanalysisJob;
            restore(job.record);
            while (job.index < job.record.parts.length) {
                request.signal.throwIfAborted();
                const part = job.record.parts[job.index];
                if (!job.pending) {
                    status.textContent = `AI đang phân tích lại phần ${part.part}/${job.record.total}… Có thể tự thử lại/chuyển dự phòng.`;
                    const response = await fetch('/api/transcript', {
                        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: request.signal,
                        body: JSON.stringify({
                            passages: part.passages,
                            model: preferredAIModel(),
                            before: job.record.parts[job.index - 1]?.passages.join('\n').slice(-250),
                            after: job.record.parts[job.index + 1]?.passages.join('\n').slice(0, 250)
                        })
                    });
                    const lesson = await response.json();
                    if (!response.ok || !lesson.success) throw Error(lesson.error || 'AI chưa trả đủ nội dung.');
                    job.pending = { id, part: part.part, total: job.record.total, passages: part.passages,
                        lesson, expected: part.revision };
                }
                status.textContent = `Đang lưu phân tích mới phần ${part.part}…`;
                const saved = await studyRequest('transcript-replace', job.pending);
                part.lesson = job.pending.lesson;
                part.revision = saved.revision;
                job.pending = null;
                job.index++;
            }
            restore(job.record);
            reanalysisJob = null;
            done = true;
            status.textContent = 'Đã phân tích lại và lưu kết quả mới. Thẻ đã lưu và lịch FSRS không thay đổi.';
        } catch (error) {
            if (reanalysisJob?.id === id) restore(reanalysisJob.record);
            const reason = typeof friendlyFetchError === 'function' ? friendlyFetchError(error) : error.message;
            status.textContent = request.signal.aborted ? 'Đã dừng phân tích lại; các phần cũ/chưa thay vẫn được giữ.' :
                `${reason} ${reanalysisJob?.pending ? 'Bấm Tiếp tục phân tích lại để thử lưu kết quả vừa nhận, không gọi lại AI cho phần đó.' : 'Các phần chưa thay vẫn giữ bản cũ.'}`;
            status.classList.add('lesson-error');
        } finally {
            request = null;
            updateControls();
            if (done) await refreshLibrary();
            else showHistory();
        }
    }

    async function refreshLibrary() {
        if (!loadedList) saved.textContent = 'Đang tải danh sách…';
        try {
            items = (await studyRequest('transcripts', {})).items || [];
            loadedList = true;
            // Auto-switch to "all" if current category has 0 items but others exist
            if (activeCat === 'toeic' && items.length && !items.some(i => metaOf(i).cat === 'toeic')) {
                setActiveCat('all');
            } else {
                showHistory();
            }
            if (!items.length && composer) composer.hidden = false;
        } catch (e) {
            saved.textContent = e.message;
        }
    }

    function setActiveCat(cat) {
        activeCat = cat;
        catTabs.forEach(btn => {
            const on = btn.dataset.cat === cat;
            btn.classList.toggle('active', on);
            btn.setAttribute('aria-selected', String(on));
        });
        showHistory();
    }

    catTabs.forEach(btn => {
        btn.onclick = () => setActiveCat(btn.dataset.cat);
    });
    catPicks.forEach(btn => {
        btn.onclick = () => {
            setComposerCat(btn.dataset.pick, toeicSelect?.value || '');
            if (recordId) { saveMeta(recordId); showHistory(); }
        };
    });
    if (toeicSelect) {
        toeicSelect.onchange = () => {
            const val = toeicSelect.value;
            if (val && !customTitle.value.trim()) customTitle.value = val;
            if (recordId) {
                saveCustomTitle(recordId);
                saveMeta(recordId);
                showHistory();
            }
        };
    }

    if (newBtn) {
        newBtn.onclick = () => {
            if (!composer) return;
            const opening = composer.hidden;
            composer.hidden = false;
            if (opening || recordId) {
                input.value = '';
                customTitle.value = '';
                pendingAudio = null;
                audioFile.value = '';
                audioName.textContent = '';
                audioClear.hidden = true;
                setComposerCat(activeCat === 'other' ? 'other' : 'toeic', '');
                source.open = true;
                reset();
            }
            composer.scrollIntoView({ behavior: 'smooth', block: 'start' });
            customTitle.focus();
        };
    }
    if (composerClose) {
        composerClose.onclick = () => { if (composer) composer.hidden = true; };
    }
    if (audioOnlyBtn) {
        audioOnlyBtn.onclick = () => {
            audioOnly = !audioOnly;
            audioOnlyBtn.setAttribute('aria-pressed', String(audioOnly));
            showHistory();
        };
    }
    if (playlistBtn) {
        playlistBtn.onclick = () => {
            if (playlist.length) {
                stopPlaylist();
                audioPlayer.pause();
                showHistory();
                return showToast('Đã dừng chế độ phát nối tiếp.');
            }
            const playable = playlistSelection().queue;
            if (!playable.length) return showToast('Chưa chọn bài có audio để phát nối tiếp.');
            playlist = playable;
            playlistBtn.setAttribute('aria-pressed', 'true');
            playlistBtn.textContent = '⏹ Dừng Playlist';
            playPlaylistAt(0);
            showToast(`Đang phát nối tiếp ${playlist.length} bài audio.`);
            showHistory();
        };
    }
    playlistMode.onchange = () => { savePlaylistSelection(); showHistory(); };
    playlistSelect.onclick = () => {
        customizeSelection();
        for (const entry of filteredItems().filter(e => e.hasAudio)) {
            if (selectedAudio.size < 500) selectedAudio.add(entry.item.id);
        }
        savePlaylistSelection();
        showHistory();
    };
    playlistClear.onclick = () => {
        playlistMode.value = 'custom';
        selectedAudio.clear();
        savePlaylistSelection();
        showHistory();
    };
    sort.onchange = () => {
        try { localStorage.setItem('lesson_transcript_sort', sort.value); } catch { /* ignore */ }
        showHistory();
    };
    if (audioNextBtn) {
        audioNextBtn.onclick = () => {
            if (!playlist.length) return;
            playPlaylistAt((playlistIdx + 1) % playlist.length);
        };
    }
    if (blindToggle) {
        blindToggle.onclick = () => {
            const blind = blindToggle.getAttribute('aria-pressed') !== 'true';
            blindToggle.setAttribute('aria-pressed', String(blind));
            blindToggle.textContent = blind ? '👁 Hiện lại chữ' : '🙈 Ẩn chữ';
            results.classList.toggle('is-blind', blind);
        };
    }

    filter.oninput = showHistory;

    async function saveParts() {
        while (stored < completed.length) {
            status.textContent = `Đang lưu phần ${stored + 1}…`;
            await studyRequest('transcript-save', {
                id: recordId, part: stored + 1, total: batches.length, source: stored ? undefined : input.value.trim(),
                passages: batches[stored], lesson: completed[stored]
            });
            stored++;
        }
    }

    input.oninput = reset;
    sample.onclick = () => {
        input.value = `M: Our supplier let us down at the last minute. Can we still meet the deadline?
W: We might have to postpone the launch unless the shipment arrives by noon on Friday.
M: Please keep me in the loop.`;
        reset();
        input.focus();
    };
    audioFile.onchange = async () => {
        const file = audioFile.files?.[0];
        if (!file) return;
        if (file.size > AUDIO_MAX_BYTES) {
            audioFile.value = '';
            return showToast('File âm thanh tối đa 15 MB. Hãy cắt đoạn ngắn hơn.');
        }
        pendingAudio = file;
        audioName.textContent = `${file.name} (${(file.size / (1024 * 1024)).toFixed(1)} MB)`;
        audioClear.hidden = false;
        revokePreview();
        previewUrl = URL.createObjectURL(file);
        showAudioPlayer(previewUrl, customTitle.value.trim() || file.name, recordId);
        if (recordId) {
            try {
                showToast('Đang tải file âm thanh lên R2…');
                await uploadAudio(recordId, file);
                showToast('Đã lưu file âm thanh (tự xóa sau 90 ngày).');
            } catch (e) { showToast(e.message); }
        }
    };
    audioClear.onclick = () => {
        pendingAudio = null;
        audioFile.value = '';
        audioName.textContent = '';
        audioClear.hidden = true;
        if (!recordId) hideAudioPlayer();
    };
    audioBack.onclick = () => {
        audioPlayer.currentTime = Math.max(0, (audioPlayer.currentTime || 0) - 5);
    };
    audioFwd.onclick = () => {
        const dur = Number.isFinite(audioPlayer.duration) ? audioPlayer.duration : Infinity;
        audioPlayer.currentTime = Math.min(dur, (audioPlayer.currentTime || 0) + 5);
    };
    audioAb.onclick = () => {
        if (loopA === null) {
            loopA = audioPlayer.currentTime || 0;
            audioAb.textContent = `A: ${fmtTime(loopA)} → B?`;
            audioAb.setAttribute('aria-pressed', 'true');
        } else if (loopB === null) {
            const now = audioPlayer.currentTime || 0;
            if (Math.abs(now - loopA) < 0.5) return showToast('Hãy phát thêm ít nhất 1 giây rồi bấm đặt điểm B.');
            loopB = Math.max(loopA, now);
            loopA = Math.min(loopA, now);
            audioAb.textContent = `🔁 ${fmtTime(loopA)}–${fmtTime(loopB)}`;
            audioPlayer.currentTime = loopA;
            audioPlayer.play().catch(() => {});
        } else {
            resetABLoop();
        }
    };
    audioPlayer.ontimeupdate = () => {
        if (loopA !== null && loopB !== null && audioPlayer.currentTime >= loopB) {
            audioPlayer.currentTime = loopA;
        }
    };
    audioPlayer.onplay = showHistory;
    audioPlayer.onpause = showHistory;

    document.addEventListener('keydown', event => {
        if (audioBar.hidden || !audioPlayer.src || !event.altKey) return;
        if (event.code === 'Space') {
            event.preventDefault();
            if (audioPlayer.paused) audioPlayer.play().catch(() => {});
            else audioPlayer.pause();
        } else if (event.key === 'ArrowLeft') {
            event.preventDefault();
            audioBack.click();
        } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            audioFwd.click();
        }
    });
    speedBtns.forEach(btn => {
        btn.onclick = () => {
            speedBtns.forEach(b => b.classList.toggle('active', b === btn));
            audioPlayer.playbackRate = Number(btn.dataset.rate || 1);
        };
    });
    customTitle.oninput = () => {
        if (recordId) {
            saveCustomTitle(recordId);
            saveMeta(recordId);
            showHistory();
        }
    };
    audioVolume.oninput = () => {
        const vol = Number(audioVolume.value);
        audioPlayer.volume = vol;
        audioVolLabel.textContent = `${Math.round(vol * 100)}%`;
        try { localStorage.setItem('lesson_audio_vol', String(vol)); } catch { /* ignore */ }
    };
    audioRepeat.onchange = () => {
        const target = Number(audioRepeat.value || 1);
        audioPlayer.loop = target === 0;
        playCount = 1;
        updateRepeatBadge();
    };
    audioPlayer.onended = () => {
        const target = Number(audioRepeat.value || 1);
        if (target === 0) return;
        if (playCount < target) {
            playCount++;
            updateRepeatBadge();
            audioPlayer.currentTime = 0;
            audioPlayer.play().catch(() => {});
        } else if (playlist.length && playlistIdx >= 0) {
            playCount = 1;
            updateRepeatBadge();
            if (playlistIdx + 1 < playlist.length) {
                playPlaylistAt(playlistIdx + 1);
            } else {
                stopPlaylist();
                showToast('🎉 Đã phát xong toàn bộ Playlist!');
                showHistory();
            }
        } else {
            playCount = 1;
            updateRepeatBadge();
            showHistory();
        }
    };
    audioDelete.onclick = async () => {
        const targetId = playingId || recordId;
        if (targetId) {
            if (!confirm('Xóa file âm thanh đính kèm của bài này?')) return;
            await fetch(`/api/transcript/audio/${targetId}`, { method: 'DELETE' }).catch(() => {});
            learningStore.set(`has_audio:${targetId}`, null);
            showToast('Đã xóa file âm thanh.');
        }
        pendingAudio = null;
        audioFile.value = '';
        audioName.textContent = '';
        audioClear.hidden = true;
        hideAudioPlayer();
    };
    clear.onclick = () => {
        input.value = '';
        customTitle.value = '';
        pendingAudio = null;
        audioFile.value = '';
        audioName.textContent = '';
        audioClear.hidden = true;
        hideAudioPlayer();
        reset();
        input.focus();
    };
    copy.onclick = async () => {
        const simple = completed.flatMap(lesson => lesson.passages.map(part => formatSimpleLines(part.simple, input.value))).join('\n');
        try {
            await navigator.clipboard.writeText(simple);
            showToast('Đã sao chép bản đơn giản.');
        } catch {
            window.prompt('Sao chép bản đơn giản:', simple);
        }
    };
    stop.onclick = () => request?.abort();
    run.onclick = async () => {
        if (request || !batches.length) return;
        if (/^https?:\/\/\S+$/i.test(input.value.trim())) {
            status.textContent = 'Hãy dán lời thoại tiếng Anh thay vì đường dẫn video.';
            return;
        }
        request = new AbortController();
        status.classList.remove('lesson-error');
        source.open = false;
        updateControls();
        try {
            if (!recordId) {
                status.textContent = 'Đang kiểm tra lịch sử…';
                const bytes = new TextEncoder().encode(input.value.trim());
                if (bytes.length > 800000) throw Error('Transcript quá dài. Hãy chia thành các bài nhỏ hơn.');
                const digest = await crypto.subtle.digest('SHA-256', bytes);
                const id = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('');
                const existing = await savedTranscript(id);
                if (existing.parts.length) {
                    const queued = pendingAudio;
                    const typedTitle = customTitle.value.trim();
                    const pickedCat = composerCat;
                    const pickedLesson = toeicSelect?.value || '';
                    restore(existing);
                    if (typedTitle) { customTitle.value = typedTitle; saveCustomTitle(id); }
                    setComposerCat(pickedCat, pickedLesson);
                    saveMeta(id);
                    if (queued) {
                        status.textContent = 'Đang tải file âm thanh đính kèm lên R2…';
                        await uploadAudio(id, queued);
                        status.textContent = 'Đã mở bản phân tích và lưu file âm thanh (tự xóa sau 90 ngày).';
                    }
                    refreshLibrary();
                } else {
                    recordId = id;
                    saveCustomTitle(id);
                    saveMeta(id);
                    if (pendingAudio) {
                        status.textContent = 'Đang tải file âm thanh lên R2…';
                        await uploadAudio(id, pendingAudio);
                    }
                }
                if (completed.length === batches.length) return;
            }
            await saveParts();
            while (completed.length < batches.length) {
                request.signal.throwIfAborted();
                const i = completed.length;
                status.textContent = `AI đang phân tích phần ${i + 1} / ${batches.length}… Có thể tự thử lại/chuyển dự phòng.`;
                const response = await fetch('/api/transcript', {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    signal: request.signal,
                    body: JSON.stringify({
                        passages: batches[i],
                        model: preferredAIModel(),
                        before: batches[i - 1]?.join('\n').slice(-250),
                        after: batches[i + 1]?.join('\n').slice(0, 250)
                    })
                });
                const lesson = await response.json();
                if (!response.ok || !lesson.success) {
                    status.textContent = lesson.error || 'Không thể phân tích. Hãy thử lại.';
                    status.classList.add('lesson-error');
                    return;
                }
                renderPart(lesson, batches[i], i + 1);
                completed.push(lesson);
                await saveParts();
            }
            status.textContent = 'Đã phân tích và lưu vào lịch sử. Mở lại bài này không cần gọi AI.';
            refreshLibrary();
        } catch (e) {
            const reason = typeof friendlyFetchError === 'function' ? friendlyFetchError(e) : e.message;
            status.textContent = request.signal.aborted
                ? 'Đã dừng. Các phần đã phân tích vẫn ở bên dưới.'
                : stored < completed.length ? 'Chưa lưu được. Nhấn Thử lưu lại để giữ kết quả mà không gọi lại AI.'
                    : reason || 'Chưa nhận được kết quả. Kiểm tra kết nối hoặc đăng nhập lại rồi thử tiếp.';
            status.classList.toggle('lesson-error', !request.signal.aborted);
        } finally {
            if (!completed.length) source.open = true;
            request = null;
            updateControls();
        }
    };

    populateToeicSelect();
    reset();
    return {
        open() {
            populateToeicSelect(toeicSelect?.value || '');
            refreshLibrary();
        }
    };
}
