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

function setupTranscript(showToast) {
    const get = name => document.getElementById(`lesson-${name}`);
    const input = get('input'), source = get('source'), results = get('results');
    const run = get('run'), stop = get('stop'), copy = get('copy'), status = get('status');
    const sample = get('sample'), clear = get('clear');
    let batches = [], completed = [], request;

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
                card.append(heading, element('p', `Nói đơn giản: ${term.replacement}`),
                    element('p', term.example, 'lesson-example'));
                glossary.set(id, card);
            }
            const button = element('button', '', `lesson-highlight ${term.kind}`);
            button.title = `${term.kind} · ${term.meaning}`;
            button.append(element('strong', original.slice(start, end)));
            button.onclick = () => {
                const card = glossary.get(id);
                card.open = true;
                card.firstChild.focus({ preventScroll: true });
                card.scrollIntoView({ block: 'center' });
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
        run.hidden = busy || done;
        run.disabled = !batches.length;
        run.textContent = completed.length ? 'Tiếp tục phân tích' : 'Phân tích với Gemini';
        stop.hidden = !busy;
        copy.hidden = !done;
        sample.disabled = busy || !!input.value.trim();
        clear.disabled = busy || !input.value;
    }

    function reset() {
        batches = transcriptBatches(input.value);
        completed = [];
        results.replaceChildren();
        status.textContent = '';
        status.classList.remove('lesson-error');
        const words = input.value.match(/\S+/g)?.length || 0;
        get('count').textContent = words ? `${words} từ · ${batches.length} phần` : '';
        updateControls();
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
        source.open = false;
        updateControls();
        try {
            while (completed.length < batches.length) {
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
            }
            status.textContent = 'Đã phân tích xong. Mở hội thoại gốc để sửa hoặc nhập bài mới.';
        } catch {
            status.textContent = request.signal.aborted
                ? 'Đã dừng. Các phần đã phân tích vẫn ở bên dưới.'
                : 'Chưa nhận được kết quả. Kiểm tra kết nối hoặc đăng nhập lại rồi thử tiếp.';
            status.classList.toggle('lesson-error', !request.signal.aborted);
        } finally {
            if (!completed.length) source.open = true;
            request = null;
            updateControls();
        }
    };
    reset();
}
