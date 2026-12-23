// Keep dialogue turns intact. Adjacent caption lines often form a single sentence.
function transcriptBatches(text) {
    const batches = [];
    const turns = text.trim().split(/\n(?=\s*\n|[ \t]*(?:\d{1,2}:\d\d(?::\d\d)?\s*)?[\p{L}\d ._'’()-]{1,32}[:：]\s)/u);
    let batch = [], length = 0;
    for (let turn of turns) {
        turn = turn.trim();
        while (turn) {
            let end = Math.min(turn.length, 1800);
            if (end < turn.length) {
                const head = turn.slice(0, end);
                const sentence = Math.max(head.lastIndexOf('. '), head.lastIndexOf('? '), head.lastIndexOf('! '));
                const boundary = Math.max(head.lastIndexOf('\n'), head.lastIndexOf(' '));
                end = sentence > 900 ? sentence + 1 : boundary > 0 ? boundary : end;
            }
            if (batch.length && (length + end > 1800 || batch.length === 30)) {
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

function setupTranscript(showToast, capture) {
    const get = name => document.getElementById(`lesson-${name}`);
    const input = get('input'), source = get('source'), results = get('results');
    const run = get('run'), stop = get('stop'), copy = get('copy'), status = get('status');
    const sample = get('sample'), clear = get('clear');
    const history = get('history'), saved = get('saved'), filter = get('filter');
    let batches = [], completed = [], request, recordId, stored = 0, items = [];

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
                const save = element('button', '＋ Lưu vào kho từ vựng');
                save.onclick = () => capture(original, original.slice(start, end), {
                    meaning: term.meaning, plain: term.replacement, example: term.example, source: 'Transcript'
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
    }

    function updateControls() {
        const busy = Boolean(request);
        const done = batches.length > 0 && completed.length === batches.length;
        input.readOnly = busy;
        run.hidden = busy || (done && stored === completed.length);
        run.disabled = !batches.length;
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
        get('count').textContent = words ? `${words} từ · ${batches.length} phần` : '';
        updateControls();
    }
    function restore(record) {
        input.value = record.source;
        reset();
        recordId = record.id;
        for (const { lesson, passages, part } of record.parts) {
            renderPart(lesson, passages, part);
            completed.push(lesson);
        }
        stored = completed.length;
        source.open = history.open = false;
        status.textContent = `Đã mở ${stored}/${record.total} phần đã lưu. Không gọi Gemini.`;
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
                    if (recordId === item.id) { reset(); source.open = true; }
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
    clear.onclick = () => {
        input.value = '';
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
                if (existing.parts.length) restore(existing);
                else recordId = id;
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
