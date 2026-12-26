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

function setupTranscript(showToast, study) {
    const get = name => document.getElementById(`lesson-${name}`);
    const input = get('input'), source = get('source'), results = get('results');
    const run = get('run'), stop = get('stop'), copy = get('copy'), status = get('status');
    const sample = get('sample'), clear = get('clear');
    const history = get('history'), saved = get('saved'), filter = get('filter');
    const audioFile = get('audio-file'), audioName = get('audio-name'), audioClear = get('audio-clear');
    const audioBar = get('audio-bar'), audioPlayer = get('audio-player');
    const audioBack = get('audio-back'), audioLoop = get('audio-loop'), audioDelete = get('audio-delete');
    const speedBtns = [...document.querySelectorAll('.lesson-speed-btn')];
    let batches = [], completed = [], request, recordId, stored = 0, items = [];
    let pendingAudio = null, previewUrl = null, overLimit = false;

    function revokePreview() {
        if (previewUrl) { URL.revokeObjectURL(previewUrl); previewUrl = null; }
    }

    function hideAudioPlayer() {
        revokePreview();
        audioPlayer.pause();
        audioPlayer.removeAttribute('src');
        audioPlayer.load();
        audioBar.hidden = true;
    }

    function showAudioPlayer(src) {
        audioPlayer.src = src;
        audioPlayer.playbackRate = Number(speedBtns.find(b => b.classList.contains('active'))?.dataset.rate || 1);
        audioPlayer.loop = audioLoop.getAttribute('aria-pressed') === 'true';
        audioBar.hidden = false;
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
        pendingAudio = null;
        audioFile.value = '';
        audioName.textContent = `${file.name} (đã lưu R2 · 30 ngày)`;
        audioClear.hidden = true;
        revokePreview();
        showAudioPlayer(`/api/transcript/audio/${id}?t=${Date.now()}`);
    }

    async function loadSavedAudio(id) {
        if (!id) return hideAudioPlayer();
        try {
            const res = await fetch(`/api/transcript/audio/${id}`, { headers: { Range: 'bytes=0-0' } });
            if (res.ok || res.status === 206) {
                showAudioPlayer(`/api/transcript/audio/${id}`);
                audioName.textContent = 'Đã đính kèm audio (lưu trên R2 · tự xóa sau 30 ngày)';
                audioClear.hidden = true;
            } else {
                hideAudioPlayer();
            }
        } catch {
            hideAudioPlayer();
        }
    }

    function element(tag, text, className) {
        const node = document.createElement(tag);
        if (text) node.textContent = text;
        if (className) node.className = className;
        return node;
    }

    // Match literal phrases against the user's text; never render HTML from Gemini.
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
                    meaning: term.meaning, plain: term.replacement, example: term.example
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
            button.append(element('strong', original.slice(start, end)));
            const openGlossary = () => {
                if (!window.getSelection().isCollapsed) return;
                const card = glossary.get(id);
                card.open = true;
                card.firstChild.focus({ preventScroll: true });
                card.scrollIntoView({ block: 'center' });
            };
            // A double click selects a word, even inside a highlighted phrase.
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

    function renderPart(lesson, passages, number) {
        const section = element('article', '', 'lesson-part');
        if (batches.length > 1) section.append(element('h2', `Phần ${number} / ${batches.length}`));
        const glossary = new Map();
        const compare = element('div', '', 'lesson-compare');
        compare.lang = 'en';
        lesson.passages.forEach((part, i) => {
            const original = highlight(passages[i], part.terms, glossary);
            const simple = element('p', part.simple);
            original.prepend(element('span', 'Bản gốc', 'lesson-label'));
            simple.prepend(element('span', 'Plain English · A2–B1', 'lesson-label'));
            compare.append(original, simple);
        });
        section.append(compare);
        if (glossary.size) {
            section.append(element('h3', `Thành ngữ & từ vựng B2 · ${glossary.size}`),
                element('p', 'Chọn một cụm in đậm để xem cách nói đơn giản và ví dụ.', 'subtitle'),
                ...glossary.values());
        } else {
            section.append(element('p', 'Chưa tìm thấy thành ngữ hoặc từ B2 trong phần này.', 'subtitle'));
        }
        const practice = element('details', '', 'lesson-practice');
        practice.append(element('summary', '🧱 Chunked Transcript · Luyện nói theo cụm'),
            element('p', lesson.passages.map(part => part.chunked).join('\n'), 'lesson-chunks'));
        if (lesson.phrases.length) {
            const phrases = element('ul');
            for (const phrase of lesson.phrases) phrases.append(element('li', phrase));
            practice.append(phrases);
        }
        practice.append(element('strong', 'Thử trả lời bằng tiếng Anh'), element('p', lesson.question));
        section.append(practice);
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
            completed.length ? 'Tiếp tục phân tích' : 'Phân tích với Gemini';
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
        if (!pendingAudio) hideAudioPlayer();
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
        source.open = history.open = false;
        status.textContent = `Đã mở ${stored}/${record.total} phần đã lưu. Không gọi Gemini.`;
        loadSavedAudio(record.id);
        updateControls();
    }
    function showHistory() {
        saved.replaceChildren();
        const query = filter.value.trim().toLowerCase();
        for (const item of items.filter(t => t.title.toLowerCase().includes(query))) {
            const row = element('div');
            const open = element('button', item.title);
            open.append(element('small', `${new Date(item.updated).toLocaleString('vi-VN')} · ${item.saved}/${item.total} phần`));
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
            const remove = element('button', 'Xóa', 'danger');
            remove.onclick = async () => {
                if (request || !confirm('Xóa bản phân tích này khỏi lịch sử? Các thẻ từ vựng vẫn được giữ.')) return;
                try {
                    await studyRequest('transcript-delete', { id: item.id });
                    fetch(`/api/transcript/audio/${item.id}`, { method: 'DELETE' }).catch(() => {});
                    if (recordId === item.id) { reset(); hideAudioPlayer(); source.open = true; }
                    items = items.filter(t => t.id !== item.id);
                    showHistory();
                } catch (e) { showToast(e.message); }
            };
            row.append(open, remove);
            saved.append(row);
        }
        if (!saved.childElementCount) saved.textContent = items.length ? 'Không tìm thấy transcript.' : 'Chưa có bản phân tích nào.';
    }
    history.ontoggle = async () => {
        if (!history.open) return;
        saved.textContent = 'Đang tải…';
        try {
            items = (await studyRequest('transcripts', {})).items;
            showHistory();
        } catch (e) { saved.textContent = e.message; }
    };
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
        showAudioPlayer(previewUrl);
        if (recordId) {
            try {
                showToast('Đang tải file âm thanh lên R2…');
                await uploadAudio(recordId, file);
                showToast('Đã lưu file âm thanh (tự xóa sau 30 ngày).');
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
    speedBtns.forEach(btn => {
        btn.onclick = () => {
            speedBtns.forEach(b => b.classList.toggle('active', b === btn));
            audioPlayer.playbackRate = Number(btn.dataset.rate || 1);
        };
    });
    audioLoop.onclick = () => {
        const next = audioLoop.getAttribute('aria-pressed') !== 'true';
        audioLoop.setAttribute('aria-pressed', String(next));
        audioPlayer.loop = next;
    };
    audioDelete.onclick = async () => {
        if (recordId) {
            if (!confirm('Xóa file âm thanh đính kèm của bài này?')) return;
            await fetch(`/api/transcript/audio/${recordId}`, { method: 'DELETE' }).catch(() => {});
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
        pendingAudio = null;
        audioFile.value = '';
        audioName.textContent = '';
        audioClear.hidden = true;
        hideAudioPlayer();
        reset();
        input.focus();
    };
    copy.onclick = async () => {
        const simple = completed.flatMap(lesson => lesson.passages.map(part => part.simple)).join('\n');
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
        source.open = history.open = false;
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
                    restore(existing);
                    if (queued) {
                        status.textContent = 'Đang tải file âm thanh đính kèm lên R2…';
                        await uploadAudio(id, queued);
                        status.textContent = 'Đã mở bản phân tích và lưu file âm thanh (tự xóa sau 30 ngày).';
                    }
                } else {
                    recordId = id;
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
                status.textContent = `Gemini đang phân tích phần ${i + 1} / ${batches.length}…`;
                const response = await fetch('/api/transcript', {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    signal: request.signal,
                    body: JSON.stringify({
                        passages: batches[i],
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
            status.textContent = 'Đã phân tích và lưu vào lịch sử. Mở lại bài này không cần gọi Gemini.';
        } catch (e) {
            status.textContent = request.signal.aborted
                ? 'Đã dừng. Các phần đã phân tích vẫn ở bên dưới.'
                : stored < completed.length ? 'Chưa lưu được. Nhấn Thử lưu lại để giữ kết quả mà không gọi lại Gemini.'
                    : e.message || 'Chưa nhận được kết quả. Kiểm tra kết nối hoặc đăng nhập lại rồi thử tiếp.';
            status.classList.toggle('lesson-error', !request.signal.aborted);
        } finally {
            if (!completed.length) source.open = true;
            request = null;
            updateControls();
        }
    };
    reset();
}
