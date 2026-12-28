// Preserve the occurrence the learner actually selected, even if the same
// phrase appears earlier in a long transcript.
function listeningSpan(text, start, end) {
    const selected = text.slice(start, end).trim();
    if (!selected) return null;
    start += text.slice(start, end).indexOf(selected);
    end = start + selected.length;
    const clean = s => s.replace(/\s+\/\s+/g, ' ').replace(/\s+/g, ' ').trim();
    const term = clean(selected);
    if (term.length > 180 || !/[a-z]/i.test(term)) return null;
    const segments = new Intl.Segmenter('en', { granularity: 'sentence' }).segment(text);
    const first = segments.containing(start), last = segments.containing(end - 1);
    const before = text.slice(Math.max(first.index, start - 850), start)
        .replace(/^\s*(?:\d{1,2}:\d\d(?::\d\d)?\s*)?(?:[A-Z]|Speaker \d+|Man|Woman):\s*/i, '');
    const after = text.slice(end, Math.min(end + 850, last.index + last.segment.length));
    return { term, sentence: clean(before + selected + after), offset: clean(before + selected).length - term.length };
}

// Prefer a complete sentence. For older analyses without a usable short example,
// show an excerpt around the selected occurrence, not the beginning of the turn.
function transcriptSentence({ sentence, term, offset }, example = '') {
    const limit = 14;
    const words = s => s.trim().split(/\s+/);
    if (words(sentence).length <= limit) return sentence;
    const plain = example.replace(/\s+\/\s+/g, ' ').trim();
    if (words(plain).length <= limit && termRegex(term).test(plain)) return plain;
    const tokens = [...sentence.matchAll(/\S+/g)];
    const first = tokens.findIndex(t => t.index + t[0].length > offset);
    const size = words(term).length;
    const width = Math.max(size, limit);
    const start = Math.max(0, Math.min(first - Math.floor((width - size) / 2), tokens.length - width));
    const excerpt = tokens.slice(start, start + width).map(t => t[0]).join(' ');
    return (start ? '… ' : '') + excerpt + (start + width < tokens.length ? ' …' : '');
}

function termRegex(term) {
    const escaped = term.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[’‘']/g, "['’‘]").replace(/\s+/g, '\\s+');
    return new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'giu');
}

function mergeStudyCards(seeds, changes, states = {}) {
    const byId = new Map(seeds.map(card => [card.id, card]));
    for (const card of changes) byId.set(card.id, { week: byId.get(card.id)?.week, ...card });
    const normalize = text => String(text || '').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();
    const groups = new Map();
    for (const card of byId.values()) {
        if (card.archived) continue;
        // Identical term alone is not a duplicate: retain distinct meanings and contexts.
        const key = JSON.stringify([normalize(card.term), normalize(card.meaning), normalize(card.sentence)]);
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(card);
    }
    const aliases = new Map(), deck = [];
    for (const group of groups.values()) {
        group.sort((a, b) => Number(!!states[b.id]) - Number(!!states[a.id]) || (b.updated || 0) - (a.updated || 0));
        deck.push(group[0]);
        for (const card of group) aliases.set(card.id, group);
    }
    return { deck, aliases };
}

function setupStudy({ plan, showToast, openView, source, rememberOrigin = () => null }) {
    const validation = import('/card-validation.js');
    const get = id => document.getElementById(`study-${id}`);
    const view = document.getElementById('view-vocabulary');
    const status = get('status'), exercise = get('exercise'), mode = get('mode');
    const sentence = get('sentence'), input = get('input'), type = get('type');
    const tabs = [...view.querySelectorAll('[data-study]')];
    const fields = {
        meaning: 'Nghĩa / quy tắc tiếng Việt', plain: 'Plain English', kind: 'Loại từ / cách dùng', pattern: 'Cấu trúc',
        level: 'Level · CEFR (ước lượng)', ipa: 'IPA', collocations: 'Cụm từ đi kèm', chunked: 'Câu chia nhịp',
        example: 'Ví dụ ngắn', rewrite: 'Câu tương đương để viết lại', mistake: 'Câu sai để sửa',
        alternatives: 'Cách nói khác', skeleton: 'Ý chính của câu', prompt: 'Thử nói thành tiếng'
    };
    const norm = s => s.trim().toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ');
    const signature = c => JSON.stringify([c.type, norm(c.sentence), norm(c.term)]);
    const types = { vocab: 'Từ vựng', grammar: 'Ngữ pháp', structure: 'Cấu trúc câu' };
    const analysisCache = new Map();
    const vocabulary = new Map();
    let loadingVocabulary;
    const origin = c => c.week ? `Tuần ${c.week}` : c.id.startsWith('old:') ? 'Bộ gốc' : 'Cá nhân';
    const duration = ms => ms < 3600000 ? `${Math.max(1, Math.round(ms / 60000))} phút` :
        ms < 86400000 ? `${Math.round(ms / 3600000)} giờ` : `${Math.round(ms / 86400000)} ngày`;
    let data, seeds, deck = [], currentWeek, lastSentence = '', lastSource = '', page = 'today';
    let editing, drafts = [], draftSource, requestId = 0, turn = 0, pageIndex = 0, pending = false, refreshTimer;
    let sessionDone = 0, freeCard, speech;
    let duplicateAliases = new Map();
    let editorOrigin = null;

    function node(tag, text, className) {
        const n = document.createElement(tag);
        if (text) n.textContent = text;
        if (className) n.className = className;
        return n;
    }
    function button(text, click, style) {
        const b = node('button', text, style);
        b.onclick = click;
        return b;
    }
    const api = studyRequest;
    function message(error) {
        status.textContent = error.message || error;
        status.scrollIntoView({ block: 'nearest' });
    }
    function filterOptions(select) {
        const prev = select.value;
        const weeks = [...new Set(deck.map(c => c.week).filter(Boolean))].sort((a, b) => b - a);
        const labels = ['Cá nhân', ...weeks.map(w => `Tuần ${w}`), 'Bộ gốc'];
        select.replaceChildren(new Option('Tất cả nguồn', ''), ...labels.map(s => new Option(s, s)));
        if (labels.includes(prev)) select.value = prev;
    }
    async function load({ quiet = false } = {}) {
        clearTimeout(refreshTimer);
        const id = ++requestId;
        ++turn;
        if (!quiet && page !== 'editor') {
            status.textContent = 'Đang tải lịch ôn…';
            exercise.replaceChildren();
        }
        try {
            const [result, notes, config] = await Promise.all([api(), seeds || api('deck'), plan.catch(() => null)]);
            if (id !== requestId) return;
            data = result;
            currentWeek = config?.currentWeek;
            if (!seeds) {
                // Prefer notes with a usable example in the active week, then catch up on older weeks.
                seeds = [...notes.sort((a, b) => Number(b.week === currentWeek) - Number(a.week === currentWeek) ||
                    (b.week || 0) - (a.week || 0) || Number(!!b.rewrite) - Number(!!a.rewrite) ||
                    Number(!!b.sentence) - Number(!!a.sentence))];
            }
            for (const c of result.cards) {
                if (!c.archived && Object.keys(fields).every(k => c[k])) analysisCache.set(`|${signature(c)}`, c);
            }
            const merged = mergeStudyCards(seeds, result.cards, data.states);
            duplicateAliases = merged.aliases;
            deck = merged.deck.sort((a, b) => (b.updated || 0) - (a.updated || 0));
            indexVocabulary();
            filterOptions(get('source'));
            filterOptions(get('filter'));
            if (!quiet && page !== 'editor') display(page);
        } catch (e) {
            if (id !== requestId) return;
            if (quiet) throw e;
            message(e);
            status.append(button('Tải lại', load));
        }
    }
    function display(name) {
        clearTimeout(refreshTimer);
        stopSpeech();
        freeCard = null;
        get('source').disabled = false;
        get('metrics').hidden = false;
        page = name;
        ++turn;
        status.textContent = '';
        tabs.forEach(t => t.classList.toggle('active', t.dataset.study === name));
        ['home', 'editor', 'library', 'stats'].forEach(id => {
            get(id).hidden = id !== (['today', 'grammar'].includes(name) ? 'home' : name === 'trash' ? 'library' : name);
        });
        get('library').querySelector('.study-legacy').hidden = name === 'trash';
        view.scrollTop = 0;
        if (name === 'editor') return;
        if (!data) return load();
        if (name === 'library' || name === 'trash') list();
        else if (name === 'stats') stats();
        else review();
    }
    tabs.forEach(t => t.onclick = () => {
        if (pending) return;
        editorOrigin = null;
        get('return').hidden = true;
        if (t.dataset.study === 'trash') {
            get('search').value = get('kind').value = get('filter').value = get('cefr').value = '';
            pageIndex = 0;
        }
        if (t.dataset.study === 'grammar' || t.dataset.study === 'today') {
            get('source').value = '';
            sessionDone = 0;
        }
        display(t.dataset.study);
    });
    const due = c => data.states[c.id] && Date.parse(data.states[c.id].due) <= Date.now();
    const fresh = c => !data.states[c.id];
    const metrics = entries => entries.map(([label, value]) => {
        const box = node('div');
        box.append(node('strong', String(value)), node('span', label));
        return box;
    });
    function stats() {
        const box = get('stats');
        const total = deck.filter(c => !fresh(c)).length;
        const retention = n => {
            const window = data.history.filter(d => Date.parse(data.day) - Date.parse(d.day) < n * 86400000);
            const tests = window.reduce((a, b) => a + b.tested, 0);
            return tests ? `${Math.round(window.reduce((a, b) => a + b.recalled, 0) * 100 / tests)}%` : '—';
        };
        let streak = 0;
        const start = data.history[0]?.day === data.day ? 0 : 1;
        while (data.history[streak] && Date.parse(data.day) - Date.parse(data.history[streak].day) === (start + streak) * 86400000) streak++;
        const grid = node('div', '', 'study-numbers');
        grid.append(...metrics([['Thẻ đã học', `${total}/${deck.length}`], ['Ngày liên tiếp', streak],
            ['Nhớ · 7 ngày', retention(7)], ['Nhớ · 30 ngày', retention(30)]]));
        box.replaceChildren(grid, node('p', 'Tỷ lệ nhớ = lượt ôn không chọn Again, bỏ qua lần đầu học thẻ.', 'subtitle'),
            node('h2', 'Các ngày gần đây'));
        if (!data.history.length) box.append(node('p', 'Chưa có lượt ôn. Bắt đầu ở Hôm nay.'));
        for (const row of data.history.slice(0, 14)) {
            box.append(node('p', `${row.day} · ${row.total} lượt · ${row.fresh} mới · ${row.again} Again`));
        }
    }
    function highlight(text, terms) {
        const p = node('p');
        const matches = terms.flatMap(t => [...text.matchAll(termRegex(t))])
            .sort((a, b) => a.index - b.index || b[0].length - a[0].length);
        let offset = 0;
        for (const m of matches) {
            if (m.index < offset) continue;
            p.append(text.slice(offset, m.index), node('mark', m[0]));
            offset = m.index + m[0].length;
        }
        p.append(text.slice(offset));
        return p;
    }
    function stopSpeech() {
        if (!speech) return;
        speech = null;
        window.speechSynthesis.cancel();
    }
    window.addEventListener('hashchange', stopSpeech);
    function listen(text, label) {
        const play = button(label, () => {
            stopSpeech();
            if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
                return showToast('Trình duyệt này chưa hỗ trợ đọc thành tiếng.');
            }
            const utterance = new SpeechSynthesisUtterance(text.replace(/\s+\/\s+/g, ' '));
            utterance.lang = 'en-US';
            utterance.rate = 0.9;
            const voices = speechSynthesis.getVoices().filter(v => /^en[-_]/i.test(v.lang));
            const voice = voices.find(v => v.localService && v.lang === 'en-US') || voices.find(v => v.localService);
            if (voice) utterance.voice = voice;
            utterance.onend = utterance.onerror = e => {
                if (speech !== utterance) return;
                speech = null;
                if (e.error) showToast('Không đọc được. Hãy kiểm tra giọng tiếng Anh trên thiết bị.');
            };
            speech = utterance;
            speechSynthesis.speak(utterance);
        }, 'study-listen');
        play.insertAdjacentHTML('afterbegin', icon('headphones'));
        return play;
    }
    function answer(card, compact = false) {
        const box = node('div', '', 'study-answer');
        const title = node('div', '', 'practice-actions');
        title.append(node('h3', card.term), listen(card.term, 'Nghe phát âm'));
        const tags = node('div', '', 'study-card-tags');
        tags.append(node('span', types[card.type] || 'Từ vựng'));
        if (card.kind && card.kind !== types[card.type]) tags.append(node('span', card.kind));
        tags.append(node('span', card.level ? `${card.level} · CEFR ước lượng` : 'Level chưa bổ sung'));
        box.append(title, tags, node('p', card.meaning));
        if (card.plain) box.append(node('p', `Plain English: ${card.plain}`));
        const sentence = card.example || (card.sentence !== card.term ? card.sentence : '');
        if (sentence) {
            const line = highlight(sentence, [card.term]);
            line.append(listen(sentence, 'Nghe câu'));
            box.append(line);
        }
        if (card.pattern) box.append(node('p', `Cấu trúc: ${card.pattern}`));
        const more = node('details');
        more.append(node('summary', 'Xem thêm cách dùng'));
        if (card.sentence && card.sentence !== sentence) {
            more.append(node('p', 'Ngữ cảnh gốc'), highlight(card.sentence, [card.term]));
        }
        for (const name of ['ipa', 'alternatives', 'collocations', 'skeleton', 'chunked', 'prompt']) {
            if (!card[name]) continue;
            const line = node('p', `${fields[name]}: ${card[name]}`);
            (compact ? more : box).append(line);
        }
        if (more.childElementCount > 1) box.append(more);
        if (card.source?.startsWith('english/') && card.source.endsWith('.md')) {
            const link = node('a', 'Mở ghi chú gốc →');
            link.href = `#doc=${encodeURIComponent(card.source)}`;
            box.append(link);
        }
        else if (card.source) box.append(node('small', `Nguồn: ${card.source}`));
        return box;
    }
    const vietnamese = text => /[àáâãèéêìíòóôõùúýăđĩũơưạ-ỹ]/iu.test(text);
    function gloss(c) {
        // Older notes sometimes quote the answer inside the Vietnamese explanation.
        return c.meaning.replace(/\([^()]*[a-z][^()]*\)/gi, part => vietnamese(part) ? part : '')
            .replace(termRegex(c.term), '…').replace(/\s+([.,;:])/g, '$1').replace(/\s+/g, ' ').trim();
    }
    function questions(c) {
        const q = { recognize: [c.type !== 'vocab' ? 'Tự nhắc lại cấu trúc và cách dùng.' : 'Bạn có nhớ nghĩa của cụm này không?', c.term] };
        const clue = gloss(c);
        const blank = c.sentence.replace(termRegex(c.term), '_____');
        if (blank !== c.sentence && /[\p{L}\p{N}]/u.test(blank)) q.blank = ['Điền cụm còn thiếu.', blank];
        if (vietnamese(clue)) q.recall = ['Nói cụm tiếng Anh tương ứng, rồi dùng trong một câu.', clue];
        if (c.type === 'vocab') {
            if (vietnamese(clue) && clue.length <= 130 && !clue.includes('…') &&
                !(q.blank && termRegex(c.term).test(c.meaning))) {
                q.choice = ['Chọn nghĩa phù hợp nhất.', c.term, clue];
            } else if (q.blank) q.choice = ['Chọn cụm gốc để hoàn thành câu.', blank, c.term];
            q.speak = ['Nói một câu của riêng bạn với cụm này.', c.term];
        }
        if (c.type === 'structure') q.speak = ['Đặt câu của riêng bạn theo cấu trúc này.', c.term];
        if (c.rewrite) q.rewrite = [`Viết lại câu, dùng “${c.term}”.`, c.rewrite];
        else if (c.sentence && q.blank) q.rewrite = [`Đổi cách diễn đạt để thay “${c.term}”. Tự so sánh với nghĩa gốc.`, c.sentence];
        if (c.mistake && c.sentence) {
            q.fix = ['Sửa lỗi trong câu.', c.mistake];
            if (c.type === 'grammar' && c.sentence === c.term) return { fix: q.fix };
        }
        if (c.kind?.includes('Lỗi cần sửa')) return { fix: ['Sửa cụm sai sau. Không dùng cụm này làm câu mẫu.', c.term] };
        return q;
    }
    function shuffled(items) {
        for (let i = items.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [items[i], items[j]] = [items[j], items[i]];
        }
        return items;
    }
    function multipleChoice(card, correct, byMeaning) {
        const choices = [correct];
        const normalize = text => norm(text).replace(/[.!?…]+$/, '');
        const seen = new Set([normalize(correct)]);
        for (const c of shuffled(deck.filter(c => c.type === 'vocab'))) {
            if (norm(c.term) === norm(card.term) || norm(c.meaning) === norm(card.meaning)) continue;
            const text = byMeaning ? gloss(c) : c.term;
            if (byMeaning && (!vietnamese(text) || text.includes('…') || termRegex(card.term).test(text))) continue;
            if (!byMeaning && (/[\[\]…+]|\.{3}/.test(text) || termRegex(text).test(card.sentence))) continue;
            const key = normalize(text);
            if (!key || text.length > (byMeaning ? 130 : 70) || seen.has(key)) continue;
            seen.add(key);
            choices.push(text);
            if (choices.length === 4) return shuffled(choices);
        }
        return null;
    }
    function smartMode(card, options, stage) {
        if (card.type !== 'vocab') {
            const order = ['fix', 'blank', 'rewrite', 'recall', 'recognize'].filter(k => options[k]);
            return order[stage % order.length];
        }
        const steps = ['recognize', 'choice', 'blank', 'recall', 'speak'];
        // Never skip a due card just because one kind of prompt is unavailable.
        return steps.slice(stage).find(k => options[k]) || 'recognize';
    }
    function progress(remaining) {
        const total = sessionDone + remaining;
        get('session').hidden = !total;
        get('count').textContent = `Buổi ôn · ${sessionDone}/${total} lượt`;
        get('progress').max = total || 1;
        get('progress').value = sessionDone;
    }
    function review() {
        if (!data || pending) return;
        clearTimeout(refreshTimer);
        const selected = deck.filter(c => (page !== 'grammar' || c.type !== 'vocab') &&
            (!get('source').value || origin(c) === get('source').value));
        const history = data.history.find(d => d.day === data.day);
        const slots = Math.max(0, data.limit - (history?.fresh || 0));
        const waiting = selected.filter(due).sort((a, b) => Date.parse(data.states[a.id].due) - Date.parse(data.states[b.id].due));
        const unseen = selected.filter(fresh);
        progress(waiting.length + Math.min(slots, unseen.length));
        get('metrics').replaceChildren(...metrics([['Đến hạn', waiting.length], ['Có thể học mới', Math.min(slots, unseen.length)],
            ['Mới hôm nay', `${history?.fresh || 0}/${data.limit}`], ['Lượt hôm nay', history?.total || 0]]));
        get('policy').textContent = `${page === 'grammar' ? 'Ngữ pháp và cấu trúc câu' : 'Từ vựng, ngữ pháp và cấu trúc câu'} · ${selected.length} thẻ. FSRS 90% · Chung ${data.limit} thẻ mới/ngày (giờ Việt Nam). Ưu tiên thẻ đến hạn.`;
        const queue = waiting.length ? waiting : slots ? unseen : [];
        if (!queue.length) {
            stopSpeech();
            ++turn;
            const upcoming = selected.filter(c => !fresh(c)).map(c => Date.parse(data.states[c.id].due)).sort((a, b) => a - b)[0];
            exercise.replaceChildren(node('h2', !slots && unseen.length ? 'Đã đủ 10 thẻ mới hôm nay' : 'Chưa có thẻ cần ôn'),
                node('p', upcoming ? `Lượt tiếp theo: ${new Date(upcoming).toLocaleString('vi-VN')}` : 'Thử chọn nguồn khác hoặc thêm thẻ mới.'));
            const midnight = Date.parse(`${data.day}T00:00:00+07:00`) + 86400000;
            const wait = Math.min(upcoming || Infinity, midnight) - Date.now();
            if (wait > 0) refreshTimer = setTimeout(load, Math.min(86400000, wait + 500));
            return;
        }
        const available = mode.value === 'mix' ? queue : queue.filter(c => questions(c)[mode.value]);
        let choices = available.length ? available : queue;
        // Distribute new grammar items across a mixed day instead of exhausting
        // the whole budget on the alphabetically first grammar files.
        if (!waiting.length && page === 'today' && mode.value === 'mix' && !choices[0].updated) {
            const preferred = (history?.fresh || 0) % 5 === 4 ? 'grammar' : 'vocab';
            const pool = choices.filter(c => preferred === 'grammar' ? c.type !== 'vocab' : c.type === 'vocab');
            if (pool.length) choices = pool;
        }
        const card = choices.find(c => (!c.sentence || c.sentence !== lastSentence) && (!c.source || c.source !== lastSource)) ||
            choices.find(c => !c.sentence || c.sentence !== lastSentence) || choices[0];
        showQuestion(card, true);
    }
    function showQuestion(card, scheduled) {
        stopSpeech();
        freeCard = scheduled ? null : card;
        get('metrics').hidden = !scheduled;
        get('session').hidden = !scheduled;
        get('source').disabled = !scheduled;
        const token = ++turn;
        const state = data.states[card.id];
        const rep = state?.reps || 0;
        const options = questions(card);
        let key = options[mode.value] ? mode.value : smartMode(card, options, state?.stage || 0);
        let choices;
        if (key === 'choice') {
            const [, prompt, correct] = options.choice;
            choices = multipleChoice(card, correct, prompt === card.term);
            if (!choices) key = options.blank ? 'blank' : 'recognize';
        }
        const [task, question, correct] = options[key];
        const meta = `${origin(card)} · ${types[card.type] || 'Từ vựng'}${card.level ? ` · ${card.level}` : ''} · ${!scheduled ? 'Ôn tự do' : rep ? 'Đến hạn' : 'Thẻ mới'}`;
        const header = node('div', '', 'study-prompt');
        header.append(node('small', meta), node('span', mode.querySelector(`[value="${key}"]`).textContent));
        const management = node('div', '', 'practice-actions study-card-actions');
        management.append(button('Sửa thẻ', () => { if (!pending) editor(card); }),
            button('Xóa thẻ', () => archiveCard(card), 'danger study-delete'));
        header.append(management);
        const heading = node('h2', question);
        const controls = node('div', '', 'practice-actions');
        const entry = node('textarea');
        entry.rows = 2;
        entry.placeholder = 'Nói thành tiếng hoặc nhập câu trả lời…';
        entry.setAttribute('aria-label', 'Câu trả lời');
        const answers = node('div', '', 'study-choices');
        const reveal = button(key === 'recognize' ? 'Lật thẻ' : 'Hiện đáp án', () => revealAnswer(), 'banner-action-btn study-reveal');
        async function revealAnswer(picked) {
            if (token !== turn || !reveal.isConnected) return;
            controls.remove();
            entry.readOnly = true;
            const solution = answer(card, true);
            if (choices) {
                for (const [i, b] of [...answers.children].entries()) {
                    b.disabled = true;
                    if (choices[i] === correct) b.classList.add('correct');
                    else if (choices[i] === picked) b.classList.add('incorrect');
                }
                const letter = 'ABCD'[choices.indexOf(correct)];
                const result = picked === correct ? 'Chính xác!' : picked ? 'Chưa đúng.' : 'Đã xem đáp án.';
                const feedback = node('strong', `${result} Đáp án ${letter}: ${correct}`);
                feedback.setAttribute('role', 'status');
                solution.prepend(feedback);
            }
            if (key === 'blank' && entry.value.trim()) {
                solution.prepend(node('strong', norm(entry.value) === norm(card.term) ? 'Đúng cụm gốc.' : 'So sánh với cụm gốc bên dưới.'));
            }
            if (['recall', 'speak'].includes(key)) solution.prepend(node('p', 'So sánh với câu mẫu. Bạn có thể dùng cách nói khác nếu đúng nghĩa.'));
            if (key === 'rewrite' && !card.rewrite) solution.prepend(node('p', 'Có nhiều đáp án đúng. Kiểm tra xem câu mới có giữ nguyên ý không.'));
            exercise.append(solution);
            if (!scheduled) return;
            const grades = node('div', '', 'study-grades');
            exercise.append(node('p', 'Bạn nhớ đến mức nào? · Phím 1–4', 'study-rating'), grades);
            async function preview() {
                grades.textContent = 'Đang tính lịch ôn…';
                try {
                    const { intervals } = await api('preview', { id: card.id, rep });
                    if (token !== turn) return;
                    grades.replaceChildren();
                    const ratings = [['Again', 'Không nhớ'], ['Hard', 'Phải nghĩ lâu'], ['Good', 'Nhớ ngay'], ['Easy', 'Dùng tự nhiên']];
                    ratings.forEach(([label, meaning], i) => {
                        const b = button(`${i + 1} · ${label}`, async () => {
                            if (pending || token !== turn) return;
                            pending = true;
                            for (const item of grades.children) item.disabled = true;
                            try {
                                const result = await api('rate', { id: card.id, rep, rating: i + 1 });
                                lastSentence = card.sentence;
                                lastSource = card.source;
                                data.states[card.id] = result.state;
                                let row = data.history.find(d => d.day === result.day);
                                if (!row) {
                                    row = { day: result.day, total: 0, fresh: 0, again: 0, tested: 0, recalled: 0 };
                                    data.history.unshift(row);
                                }
                                row.total++;
                                sessionDone++;
                                if (!rep) row.fresh++;
                                else { row.tested++; if (i) row.recalled++; }
                                if (!i) row.again++;
                                pending = false;
                                if (token === turn) {
                                    review();
                                    if (window.matchMedia('(max-width: 650px)').matches) get('session').scrollIntoView({ block: 'start' });
                                    else view.scrollTop = 0;
                                }
                            } catch (e) {
                                pending = false;
                                grades.replaceChildren(button('Tải lại lịch ôn', load));
                                message(e);
                            }
                        });
                        b.dataset.rating = i + 1;
                        b.append(node('span', meaning), node('small', duration(intervals[i])));
                        grades.append(b);
                    });
                    if (view.classList.contains('active')) {
                        if (grades.getBoundingClientRect().bottom - solution.getBoundingClientRect().top > view.clientHeight) {
                            solution.scrollIntoView({ block: 'start' });
                        } else grades.scrollIntoView({ block: 'nearest' });
                    }
                } catch (e) {
                    grades.replaceChildren(button('Thử lại', preview), button('Cập nhật', load));
                    message(e);
                }
            }
            await preview();
        }
        exercise.replaceChildren(header, node('p', task), heading);
        if (document.activeElement.matches('#tab-btn-vocab, [data-study], #study-refresh')) {
            heading.tabIndex = -1;
            heading.focus({ preventScroll: true });
        }
        if (question === card.term) controls.append(listen(card.term, 'Nghe phát âm'));
        if (choices) {
            choices.forEach((choice, i) => {
                const option = button('', () => revealAnswer(choice));
                option.append(node('strong', 'ABCD'[i]), node('span', choice));
                answers.append(option);
            });
            exercise.append(answers);
        } else if (key !== 'recognize') {
            exercise.append(entry);
        }
        controls.append(reveal, node('small', 'Space · Xem đáp án'));
        exercise.append(controls);
        if (!scheduled) exercise.append(button('Về kho thẻ', () => display('library')));
        if (mode.value !== 'mix' && key !== mode.value) exercise.prepend(node('p', 'Thẻ này chưa đủ dữ liệu cho kiểu bài đã chọn. Dùng kiểu bài phù hợp.', 'subtitle'));
    }
    document.addEventListener('keydown', e => {
        if (!view.classList.contains('active') || get('home').hidden || pending || e.defaultPrevented ||
            e.repeat || e.isComposing || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey ||
            document.querySelector('dialog[open]') || e.target.closest('input, textarea, select, [contenteditable]')) return;
        const action = e.key === ' ' && !e.target.closest('button, a, summary') ? exercise.querySelector('.study-reveal') :
            /^[1-4]$/.test(e.key) ? exercise.querySelector(`[data-rating="${e.key}"]`) : null;
        if (!action || action.disabled) return;
        e.preventDefault();
        action.click();
    });
    mode.onchange = () => freeCard ? showQuestion(freeCard, false) : review();
    get('source').onchange = () => { sessionDone = 0; review(); };
    get('refresh').onclick = load;

    function payload(c) {
        return Object.fromEntries(['id', 'term', 'type', 'sentence', 'source', ...Object.keys(fields)]
            .filter(k => typeof c[k] === 'string').map(k => [k, c[k]]));
    }
    async function archiveCard(card) {
        if (pending) return;
        const copies = duplicateAliases.get(card.id) || [card];
        const extra = copies.length > 1 ? `\nCó ${copies.length} bản giống hệt về cụm, nghĩa và câu nguồn; tất cả sẽ được chuyển vào Đã xóa.` : '';
        if (!confirm(`Xóa “${card.term}” khỏi kho thẻ và lịch ôn?${extra}\nLịch sử ôn vẫn được giữ. Bạn có thể khôi phục trong Đã xóa.`)) return;
        pending = true;
        stopSpeech();
        try {
            await api('archive', { cards: copies.map(payload) });
            pending = false;
            await load();
            showToast(`Đã chuyển “${card.term}” vào Đã xóa.`);
        } catch (e) {
            pending = false;
            message(e);
        }
    }
    async function restoreCard(card) {
        if (pending) return;
        pending = true;
        try {
            await api('restore', { id: card.id });
            pending = false;
            await load();
            showToast(`Đã khôi phục “${card.term}”, giữ nguyên lịch ôn.`);
        } catch (e) {
            pending = false;
            message(e);
        }
    }
    function list() {
        const q = foldText(get('search').value.trim());
        const collection = page === 'trash' ? data.cards.filter(c => c.archived) : deck;
        const filtered = collection.filter(c => (!get('kind').value || c.type === get('kind').value) &&
            (!get('cefr').value || c.level === get('cefr').value) &&
            (!get('filter').value || origin(c) === get('filter').value) &&
            (!q || foldText(`${c.term} ${c.meaning} ${c.sentence} ${c.source || ''}`).includes(q)));
        const out = get('list');
        const size = 15;
        pageIndex = Math.min(pageIndex, Math.max(0, Math.ceil(filtered.length / size) - 1));
        out.replaceChildren(node('p', `${page === 'trash' ? 'Đã xóa · ' : ''}${filtered.length} thẻ · Trang ${pageIndex + 1}`, 'subtitle'));
        if (page === 'trash') out.append(node('p', 'Thẻ đã gỡ không xuất hiện trong lượt ôn. Khôi phục sẽ giữ lại lịch sử và lịch FSRS trước đó.', 'subtitle'));
        for (const c of filtered.slice(pageIndex * size, (pageIndex + 1) * size)) {
            const detail = node('details', '', 'study-row');
            detail.dataset.cardId = c.id;
            const heading = node('summary');
            const schedule = fresh(c) ? 'Chưa học' : due(c) ? 'Đến hạn' : new Date(data.states[c.id].due).toLocaleDateString('vi-VN');
            heading.append(node('strong', c.term), node('small', ` · ${types[c.type]} · ${c.level || 'Chưa có Level'} · ${origin(c)} · ${schedule}`));
            const actions = node('div', '', 'practice-actions');
            if (page === 'trash') {
                const restore = button('Khôi phục thẻ', event => {
                    event.preventDefault();
                    event.stopPropagation();
                    restoreCard(c);
                }, 'study-restore');
                heading.append(restore);
            } else {
                const remove = button('Xóa thẻ', event => {
                    event.preventDefault();
                    event.stopPropagation();
                    archiveCard(c);
                }, 'danger study-delete');
                heading.append(remove);
                actions.append(button('Ôn tự do', () => {
                display(c.type !== 'vocab' ? 'grammar' : 'today');
                showQuestion(c, false);
                }), button('Sửa', () => { if (!pending) editor(c); }));
            }
            detail.append(heading, answer(c), actions);
            out.append(detail);
        }
        if (!filtered.length) out.append(node('p', page === 'trash' ? 'Không có thẻ đã xóa phù hợp bộ lọc.' : 'Không có thẻ phù hợp bộ lọc.'));
        if (pageIndex) out.append(button('← Trước', () => { pageIndex--; list(); view.scrollTop = 0; }));
        if ((pageIndex + 1) * size < filtered.length) out.append(button('Tiếp →', () => { pageIndex++; list(); view.scrollTop = 0; }));
    }
    get('search').oninput = get('filter').onchange = get('kind').onchange = get('cefr').onchange = () => { pageIndex = 0; list(); };

    function redraw() {
        get('tags').replaceChildren();
        get('highlight').replaceChildren(highlight(sentence.value, drafts.map(d => d.term)));
        get('fields').replaceChildren();
        for (const draft of drafts) {
            get('tags').append(button(`${draft.term} ×`, () => {
                drafts = drafts.filter(d => d !== draft);
                if (editing) input.value = draft.term;
                redraw();
            }));
            const panel = node('fieldset');
            panel.append(node('legend', draft.term));
            const details = node('details');
            details.append(node('summary', 'Cách dùng, ví dụ và bài tập'));
            const required = node('div', '', 'study-required');
            for (const [field, label] of Object.entries(fields)) {
                const mandatory = ['meaning', 'plain', 'level', 'kind', 'example'].includes(field) ||
                    (field === 'pattern' && type.value === 'structure');
                const line = node('label', mandatory ? `${label} *` : label);
                const ctrl = node(field === 'level' ? 'select' : 'textarea');
                ctrl.dataset.field = field;
                ctrl.required = mandatory;
                if (field === 'level') {
                    for (const level of ['', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2']) ctrl.add(new Option(level || 'Chọn Level', level));
                } else {
                    ctrl.rows = 2;
                    ctrl.maxLength = 3000;
                }
                ctrl.value = draft[field] || '';
                ctrl.oninput = () => { draft[field] = ctrl.value; ctrl.removeAttribute('aria-invalid'); };
                line.append(ctrl);
                (field === 'meaning' ? panel : ['plain', 'level', 'kind', 'example'].includes(field) ? required : details).append(line);
            }
            panel.append(required, details);
            get('fields').append(panel);
        }
    }
    function addTerms(terms) {
        const items = terms.map(s => s.trim()).filter(Boolean);
        const unique = new Map(drafts.map(c => [norm(c.term), c]));
        for (const term of items) {
            if (term.length > 180 || (type.value === 'vocab' && !termRegex(term).test(sentence.value))) {
                message(`Không tìm thấy cụm nguyên vẹn trong câu hoặc cụm quá dài: ${term}`);
                return false;
            }
            if (!unique.has(norm(term))) unique.set(norm(term), { term });
        }
        if (unique.size > (editing ? 1 : 12)) {
            message(editing ? 'Mỗi lượt chỉ sửa một thẻ.' : 'Tối đa 12 cụm mỗi lần lưu.');
            return false;
        }
        drafts = [...unique.values()];
        status.textContent = input.value = '';
        redraw();
        return true;
    }
    input.onkeydown = e => {
        if (e.key === 'Enter' && !e.isComposing) {
            e.preventDefault();
            addTerms(type.value === 'vocab' ? input.value.split(/[,;\n]/) : [input.value]);
        }
    };
    sentence.oninput = () => get('highlight').replaceChildren(highlight(sentence.value, drafts.map(d => d.term)));
    get('select').onclick = () => {
        const term = sentence.value.slice(sentence.selectionStart, sentence.selectionEnd);
        if (!term.trim()) return message('Bôi đen cụm từ trong câu gốc trước.');
        addTerms([term]);
    };
    function editor(card, original = '', seed = null) {
        if (card && !editorOrigin && page !== 'editor') {
            const previous = page, scrollTop = view.scrollTop, scrollLeft = view.scrollLeft;
            const openIds = [...get('list').querySelectorAll('.study-row[open]')].map(row => row.dataset.cardId);
            const scheduled = !freeCard;
            editorOrigin = {
                label: previous === 'library' ? '← Quay lại Kho thẻ' : '← Quay lại phần đang học',
                restore() {
                    display(previous);
                    if (card && ['today', 'grammar'].includes(previous)) {
                        const current = deck.find(c => c.id === card.id);
                        if (current) showQuestion(current, scheduled);
                    }
                    for (const row of get('list').querySelectorAll('.study-row')) row.open = openIds.includes(row.dataset.cardId);
                    requestAnimationFrame(() => { view.scrollTop = scrollTop; view.scrollLeft = scrollLeft; });
                }
            };
        }
        editing = card;
        get('matches').replaceChildren();
        draftSource = card?.source || seed?.source || 'Cá nhân';
        sentence.value = card?.sentence || original;
        type.value = card?.type || seed?.type || (page === 'grammar' ? 'grammar' : 'vocab');
        input.value = '';
        drafts = card ? [{ ...card }] : seed ? [seed] : [];
        get('form-title').textContent = card ? 'Sửa thẻ' : 'Thêm thẻ';
        display('editor');
        redraw();
        get('return').hidden = !editorOrigin;
        get('return').textContent = editorOrigin?.label || '';
    }
    function returnFromEditor() {
        const origin = editorOrigin;
        editorOrigin = null;
        get('return').hidden = true;
        editing = null;
        drafts = [];
        // Do not leave the hidden vocabulary panel in editor mode after returning.
        if (origin) {
            page = 'library';
            origin.restore();
        } else display('library');
    }
    get('return').href = '#';
    get('return').onclick = event => { event.preventDefault(); if (!get('save').disabled) returnFromEditor(); };
    function ready() {
        if (input.value.trim() && !addTerms(type.value === 'vocab' ? input.value.split(/[,;\n]/) : [input.value])) return false;
        if (!drafts.length) { message('Thêm ít nhất một cụm từ.'); return false; }
        if (type.value === 'vocab' && (!editing || editing.id.startsWith('user:')) && drafts.some(d => !termRegex(d.term).test(sentence.value))) {
            message('Hãy chọn đúng cụm từ có trong câu gốc.');
            return false;
        }
        return true;
    }
    get('analyze').onclick = async () => {
        if (!ready()) return;
        const original = sentence.value, current = drafts, category = type.value;
        get('analyze').disabled = true;
        status.textContent = 'AI đang phân tích… Có thể tự thử lại/chuyển dự phòng.';
        try {
            let provider = '';
            const model = preferredAIModel();
            const key = term => `${model}|${signature({ sentence: original, type: category, term })}`;
            const terms = drafts.map(c => c.term).filter(t => !analysisCache.has(key(t)));
            if (terms.length) {
                const result = await api('analyze', { sentence: original, terms, type: category, model });
                provider = aiLabel(result);
                for (const card of result.cards) analysisCache.set(key(card.term), card);
            }
            if (drafts !== current || page !== 'editor' || sentence.value !== original || type.value !== category) return;
            // Fill gaps without discarding personal definitions or supplementary notes.
            drafts = drafts.map(draft => ({ ...analysisCache.get(key(draft.term)), ...Object.fromEntries(
                Object.entries(draft).filter(([, value]) => typeof value === 'string' && value.trim())), term: draft.term }));
            redraw();
            status.textContent = `${provider ? `${provider}. ` : ''}Kiểm tra nghĩa và ví dụ trước khi lưu.`;
        } catch (e) { if (drafts === current) message(e); }
        finally { get('analyze').disabled = false; }
    };
    get('save').onclick = async () => {
        if (!ready()) return;
        if (!data) return message('Hãy tải lại lịch ôn trước khi lưu.');
        const cards = drafts.map(d => payload({ ...d, id: editing?.id || `user:${crypto.randomUUID()}`,
            type: type.value, sentence: sentence.value.trim(), source: draftSource }));
        const { cardErrors } = await validation;
        let invalid = false;
        const problems = [];
        cards.forEach((card, index) => {
            const errors = cardErrors(card);
            if (!Object.keys(errors).length) return;
            invalid = true;
            problems.push(`${card.term}: ${Object.values(errors).join(' ')}`);
            const panel = get('fields').children[index];
            for (const field of Object.keys(errors)) {
                const control = panel?.querySelector(`[data-field="${field}"]`);
                control?.setAttribute('aria-invalid', 'true');
                if (control?.closest('details')) control.closest('details').open = true;
            }
        });
        if (invalid) {
            message(problems.join('\n'));
            get('fields').querySelector('[aria-invalid="true"]')?.focus();
            return;
        }
        const existing = cards.map(c => deck.find(old => old.id !== c.id && signature(old) === signature(c)));
        if (existing.some(Boolean)) {
            if (editing) return message('Cụm này đã có trong câu gốc. Hãy sửa thẻ tương ứng trong kho.');
            const names = existing.filter(Boolean).map(c => c.term).join(', ');
            if (!confirm(`Đã có: ${names}. Cập nhật nội dung các thẻ này và giữ lịch ôn?`)) return;
            existing.forEach((old, i) => {
                if (old) cards[i] = payload({ ...old, ...cards[i], id: old.id, source: old.source || draftSource });
            });
        }
        get('save').disabled = true;
        try {
            await api('save', { cards });
            let refreshed = true;
            try { await load({ quiet: true }); } catch { refreshed = false; }
            returnFromEditor();
            showToast(refreshed ? `Đã lưu ${cards.length} thẻ.` : 'Đã lưu thẻ. Kho thẻ sẽ cập nhật khi tải lại kết nối.');
        } catch (e) { message(e); }
        finally { get('save').disabled = false; }
    };
    get('add').onclick = () => { editorOrigin = null; editor(); };
    get('cancel').onclick = () => { if (!get('save').disabled) returnFromEditor(); };

    function capture(original, term, seed) {
        if (page === 'editor' && (sentence.value || drafts.length) && !confirm('Thay nội dung thẻ đang soạn?')) return;
        editorOrigin = rememberOrigin();
        openView();
        editor(null, original, { ...seed, term });
        type.value = seed?.type || 'vocab';
    }
    function indexVocabulary() {
        vocabulary.clear();
        for (const card of deck) {
            const key = norm(card.term);
            if (!vocabulary.has(key)) vocabulary.set(key, []);
            vocabulary.get(key).push(card);
        }
        updateTranscriptButtons();
    }
    function updateTranscriptButtons(error = false) {
        for (const b of document.querySelectorAll('#lesson-results [data-vocab-term]')) {
            b.disabled = !data && !error;
            b.toggleAttribute('data-retry', error);
            b.textContent = error ? 'Thử kiểm tra kho lại' : !data ? 'Đang kiểm tra kho…' :
                vocabulary.has(b.dataset.vocabTerm) ? '✎ Sửa thẻ' : '＋ Lưu vào kho từ vựng';
        }
    }
    async function ensureVocabulary(refresh = false) {
        if (data && !refresh && !loadingVocabulary) return;
        loadingVocabulary ??= load({ quiet: true }).finally(() => { loadingVocabulary = null; });
        await loadingVocabulary;
        if (!data) throw Error('Chưa tải được kho thẻ. Hãy thử lại.');
    }
    async function checkTranscript(refresh = false) {
        try {
            await ensureVocabulary(refresh);
            updateTranscriptButtons();
        } catch (e) {
            updateTranscriptButtons(true);
            showToast(e.message);
        }
    }
    function editTranscriptCard(matches, span, original, short) {
        if (page === 'editor' && (sentence.value || drafts.length) && !confirm('Thay nội dung thẻ đang soạn?')) return;
        editorOrigin = rememberOrigin();
        const selected = (original && matches.find(c => norm(c.sentence) === norm(original))) ||
            matches.find(c => norm(c.sentence) === norm(span.sentence)) ||
            matches.find(c => norm(c.sentence) === norm(short)) || matches[0];
        function choose(card) {
            editor(card);
            const box = get('matches');
            if (matches.length > 1) {
                const select = node('select');
                select.setAttribute('aria-label', 'Chọn thẻ đã có để sửa');
                for (const c of matches) select.add(new Option(`${origin(c)} · ${c.meaning} — ${c.sentence}`, c.id));
                select.value = card.id;
                select.onchange = () => choose(matches.find(c => c.id === select.value));
                box.append(select);
            }
            if ((card.sentence.split(/\s+/).length > 14 || card.sentence === original) && short.length < card.sentence.length) {
                box.append(button('Dùng câu ngắn từ transcript', () => {
                    sentence.value = short;
                    sentence.oninput();
                }), node('small', short));
            }
        }
        choose(selected);
        openView();
    }
    async function fromTranscript(span, seed = {}, original = '') {
        if (!span || !termRegex(span.term).test(span.sentence)) return showToast('Chọn một từ hoặc cụm đầy đủ.');
        try { await ensureVocabulary(); } catch (e) { return showToast(e.message); }
        const short = transcriptSentence(span, seed.example);
        const matches = vocabulary.get(norm(span.term));
        if (matches) return editTranscriptCard(matches, span, original, short);
        const details = { ...seed, source: 'Transcript' };
        const example = details.example?.replace(/\s+\/\s+/g, ' ').trim();
        if (example && example.split(/\s+/).length > 14) delete details.example;
        if (original) capture(short, span.term, details);
        else quickAdd({ term: span.term, sentence: short }, 'Transcript', details);
    }
    function transcriptButton(original, start, end, seed) {
        const b = button('Đang kiểm tra kho…', () => {
            if (!data || b.hasAttribute('data-retry')) return checkTranscript(true);
            fromTranscript(listeningSpan(original, start, end), seed, original);
        });
        b.disabled = true;
        b.dataset.vocabTerm = norm(original.slice(start, end));
        return b;
    }
    const quick = get('quick'), meaning = get('quick-meaning'), submit = get('quick-submit');
    const cancel = get('quick-cancel'), feedback = get('quick-status');
    const save = document.getElementById('save-selection');
    function quickAdd(span, from, seed = {}) {
        if (!span || !termRegex(span.term).test(span.sentence)) {
            return showToast('Chọn một từ hoặc cụm đầy đủ, tối đa 180 ký tự.');
        }
        save.hidden = true;
        const card = { ...seed, ...span, type: seed.type || 'vocab', source: from, id: `user:${crypto.randomUUID()}` };
        const key = signature(card);
        get('quick-title').textContent = card.term;
        get('quick-source').textContent = `${from} → Kho từ vựng`;
        get('quick-context').replaceChildren(highlight(card.sentence, [card.term]));
        meaning.value = card.meaning || '';
        meaning.oninput = () => {
            const complete = ['plain', 'kind', 'level', 'example'].every(k => card[k]?.trim()) && meaning.value.trim();
            submit.textContent = complete ? 'Lưu vào kho' : 'AI bổ sung & lưu';
            feedback.textContent = '';
        };
        meaning.oninput();
        get('quick-manual').onclick = () => {
            if (submit.disabled) return;
            quick.close();
            capture(card.sentence, card.term, { ...card, meaning: meaning.value.trim() });
        };
        quick.showModal();
        quick.querySelector('form').onsubmit = async event => {
            event.preventDefault();
            if (submit.disabled) return;
            submit.disabled = cancel.disabled = meaning.disabled = true;
            feedback.textContent = 'Đang kiểm tra kho thẻ…';
            try {
                let provider = '';
                await ensureVocabulary();
                if (deck.some(c => signature(c) === key)) {
                    quick.close();
                    showToast('Cụm từ trong câu này đã có trong kho.');
                    return;
                }
                const { cardErrors } = await validation;
                let details = { ...card, meaning: meaning.value.trim() };
                if (Object.keys(cardErrors(details)).length) {
                    const model = preferredAIModel(), cacheKey = `${model}|${key}`;
                    feedback.textContent = 'AI đang phân tích… Có thể tự thử lại/chuyển dự phòng.';
                    if (!analysisCache.has(cacheKey)) {
                        const result = await api('analyze', { sentence: card.sentence, terms: [card.term], type: card.type, model });
                        provider = aiLabel(result);
                        analysisCache.set(cacheKey, result.cards[0]);
                    }
                    details = { ...analysisCache.get(cacheKey), ...Object.fromEntries(
                        Object.entries(details).filter(([, value]) => typeof value === 'string' && value.trim())) };
                }
                const item = payload({ ...card, ...details });
                const errors = cardErrors(item);
                if (Object.keys(errors).length) throw Error(Object.values(errors).join(' '));
                feedback.textContent = 'Đang lưu…';
                await api('save', { cards: [item] });
                deck.unshift(item);
                indexVocabulary();
                quick.close();
                showToast(`Đã lưu “${card.term}” vào kho từ vựng.${provider ? ` ${provider}` : ''}`);
            } catch (e) {
                feedback.textContent = e.message;
            } finally {
                submit.disabled = cancel.disabled = meaning.disabled = false;
            }
        };
    }
    cancel.onclick = () => quick.close();
    quick.oncancel = e => { if (submit.disabled) e.preventDefault(); };
    for (const button of document.querySelectorAll('[data-quick-from]')) {
        const field = document.getElementById(button.dataset.quickFrom);
        const update = () => {
            const term = field.value.slice(field.selectionStart, field.selectionEnd);
            button.disabled = !term.trim();
            if (field.id === 'lesson-input') {
                button.textContent = vocabulary.has(norm(term)) ? '✎ Sửa thẻ' : '＋ Lưu cụm đã chọn';
                if (!button.disabled && !data && !loadingVocabulary) ensureVocabulary().then(update, e => showToast(e.message));
            }
        };
        for (const event of ['select', 'selectionchange', 'input', 'focus', 'keyup', 'pointerup']) {
            field.addEventListener(event, update);
        }
        field.closest('.view-panel').addEventListener('click', update);
        button.onmousedown = e => e.preventDefault();
        button.onclick = () => {
            const span = listeningSpan(field.value, field.selectionStart, field.selectionEnd);
            if (field.id === 'lesson-input') return fromTranscript(span);
            quickAdd(span, 'Luyện nghe');
        };
    }
    const reader = document.getElementById('doc-rendered-body');
    document.addEventListener('selectionchange', () => {
        const selection = window.getSelection();
        save.hidden = true;
        if (quick.open || !selection.rangeCount || selection.isCollapsed) return;
        const range = selection.getRangeAt(0);
        const startNode = range.startContainer.nodeType === Node.TEXT_NODE
            ? range.startContainer.parentElement : range.startContainer;
        const context = startNode.closest?.('p, li, td, blockquote, pre, h2, h3');
        const term = range.toString().trim();
        if (!term || term.length > 180) return;
        save.textContent = '＋ Lưu cụm từ';
        let add;
        if (reader.contains(range.commonAncestorContainer)) {
            const original = context?.textContent.trim() || term;
            if (!original.includes(term) || original.length > 2000) return;
            add = () => capture(original, term, { source: source() });
        } else if (context?.matches('#lesson-results .lesson-compare p, .lesson-chunks, .lesson-example, .lesson-practice li')
            && context.contains(range.endContainer)) {
            // Range offsets count inline highlights and the label, even when
            // the latter is hidden by the two-column desktop layout.
            const prefix = range.cloneRange();
            prefix.selectNodeContents(context);
            prefix.setEnd(range.startContainer, range.startOffset);
            const labelSize = context.querySelector('.lesson-label')?.textContent.length || 0;
            const start = prefix.toString().length - labelSize;
            if (start < 0) return;
            const span = listeningSpan(context.textContent.slice(labelSize), start, start + range.toString().length);
            if (!span) return;
            const hit = [...context.querySelectorAll('.lesson-highlight')].find(el =>
                range.intersectsNode(el) && norm(el.textContent) === norm(span.term));
            if (vocabulary.has(norm(span.term))) save.textContent = '✎ Sửa thẻ';
            add = () => fromTranscript(span, hit?.dataset);
        } else return;
        const rect = range.getBoundingClientRect();
        save.hidden = false;
        save.style.left = `${Math.max(6, Math.min(innerWidth - save.offsetWidth - 6, rect.left))}px`;
        save.style.top = `${Math.max(5, rect.top - save.offsetHeight - 6)}px`;
        save.onmousedown = e => e.preventDefault();
        save.onclick = () => {
            save.hidden = true;
            selection.removeAllRanges();
            add();
        };
    });
    for (const id of ['reader-scroll-area', 'view-transcript']) {
        document.getElementById(id).addEventListener('scroll', () => save.hidden = true, { capture: true });
    }
    window.addEventListener('hashchange', () => save.hidden = true);
    return { open: () => {
        if (page === 'editor') return;
        page = 'today';
        sessionDone = 0;
        get('source').value = '';
        mode.value = 'mix';
        load();
    }, transcriptButton, checkTranscript };
}
