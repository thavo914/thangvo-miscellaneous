function friendlyFetchError(err) {
    const msg = String(err?.message || '');
    if (err?.name === 'TypeError' && /failed to fetch|networkerror|load failed/i.test(msg)) {
        return 'Phiên đăng nhập có thể đã hết hạn hoặc mất kết nối. Hãy tải lại trang (F5) để đăng nhập lại rồi thử tiếp.';
    }
    return msg;
}

async function studyRequest(action, body, options = {}) {
    let response;
    try {
        response = await fetch('/api/study' + (action ? `/${action}` : ''), {
            cache: 'no-store', ...options,
            ...(body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
        });
    } catch (err) {
        if (err?.name === 'AbortError') throw err;
        throw Error(friendlyFetchError(err) || 'Không kết nối được. Hãy kiểm tra đăng nhập.');
    }
    const result = await response.json().catch(() => null);
    if (!response.ok || !result) throw Error(result?.error || 'Không kết nối được. Hãy kiểm tra đăng nhập.');
    return result;
}

async function savedTranscript(id) {
    const record = { id, parts: [] };
    let page;
    do {
        page = await studyRequest('transcript-read', { id, after: record.parts.length });
        if (!record.parts.length) {
            record.source = page.source;
            record.total = page.total;
        }
        for (const item of page.parts) {
            if (item.part !== record.parts.length + 1) throw Error('Thiếu một phần của transcript.');
            record.parts.push(item);
        }
    } while (page.parts.length === 10 && record.parts.length < record.total);
    return record;
}

// Import only known learning keys. Browser settings, credentials and unrelated
// storage never go through the sync or export endpoints.
function oldProgress() {
    const rows = new Map();
    const read = key => {
        try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
    };
    const list = value => Array.isArray(value) ? value : [];
    for (const path of list(read('study_hub_reviewed_docs'))) {
        if (/^(english|running)\/.+\.md$/.test(path)) rows.set(`doc:${path}`, true);
    }
    const flow = read('stride:practice');
    if (/^\d{4}-\d\d-\d\d$/.test(flow?.date)) {
        for (const i of list(flow.blocks)) if (/^[0-4]$/.test(i)) rows.set(`flow:${flow.date}:${i}`, true);
    }
    for (const { answer, attempt } of list(read('study-hub:dictation:v1')).filter(Boolean).reverse()) {
        if (typeof answer === 'string' && answer.trim() && answer.length <= 600 &&
            typeof attempt === 'string' && attempt.length <= 600) {
            rows.set(`dict:${answer}`, attempt);
        }
    }
    for (const key of Object.keys(localStorage)) {
        const speaking = key.match(/^miscellaneous:speaking:(\d+:[0-6])$/);
        if (speaking && localStorage.getItem(key) === 'done') rows.set(`speak:${speaking[1]}`, true);
        const path = key.match(/^miscellaneous:practice:(english\/.+\.md)$/)?.[1];
        if (!path) continue;
        const day = read(key);
        if (!Number.isInteger(day?.total) || day.total < 1 || day.total > 30) continue;
        const { index = 0, total, remaining = {}, until = null } = day;
        rows.set(`day:${path}`, { index, total, remaining, until });
        for (const i of list(day.done)) if (Number.isInteger(i) && i >= 0) rows.set(`block:${i}:${path}`, true);
        if (typeof day.notes === 'string' && day.notes) rows.set(`notes:${path}`, day.notes);
    }
    return rows;
}

const learningStore = (() => {
    const items = new Map(), pending = new Map();
    const get = key => items.get(key) ?? null;
    const entries = prefix => [...items].filter(([k, v]) => k.startsWith(prefix) && v != null)
        .map(([k, v]) => [k.slice(prefix.length), v]);
    const el = name => document.getElementById(`data-${name}`);
    const imported = 'miscellaneous:imported:v1';
    let scope, prefix, timer, flushing, ready = false;

    function status(text, state) {
        el('status').textContent = text;
        el('open').dataset.state = state;
        el('open').title = `Dữ liệu học tập · ${text}`;
    }
    function savePending(key, row) {
        pending.set(key, row);
        if (prefix) {
            try { localStorage.setItem(prefix + key, JSON.stringify(row)); }
            catch { status('Không lưu được bản chờ trên máy. Giữ trang mở để đồng bộ.', 'error'); }
        }
    }
    function set(key, value) {
        if (JSON.stringify(get(key)) === JSON.stringify(value)) return;
        items.delete(key);
        items.set(key, value);
        savePending(key, { key, value, id: crypto.randomUUID() });
        status('Có thay đổi đang chờ đồng bộ.', 'pending');
        clearTimeout(timer);
        timer = setTimeout(() => flush().catch(report), 350);
    }
    function report(e) {
        status(e.message || 'Chưa đồng bộ được. Hãy thử lại.', 'error');
    }
    function batch(rows) {
        // Keep unload requests within the browser's keepalive budget.
        const result = [];
        let bytes = 0;
        for (const row of rows) {
            const size = new TextEncoder().encode(JSON.stringify(row)).length;
            if (result.length && (bytes + size > 48000 || result.length >= 180)) break;
            bytes += size;
            result.push(row);
        }
        return result;
    }
    async function drain() {
        if (!ready) throw Error('Chưa tải được tiến độ. Hãy kết nối lại và thử đồng bộ.');
        while (pending.size) {
            const changes = batch(pending.values());
            await studyRequest('sync', { scope, changes }, {
                keepalive: JSON.stringify(changes).length < 20000, signal: AbortSignal.timeout(15000)
            });
            for (const row of changes) {
                if (pending.get(row.key)?.id === row.id) pending.delete(row.key);
                const key = prefix + row.key;
                if (JSON.parse(localStorage.getItem(key))?.id === row.id) localStorage.removeItem(key);
            }
        }
        status('Đã đồng bộ tiến độ và sổ nghe sai.', 'ok');
    }
    function flush() {
        clearTimeout(timer);
        if (!flushing) flushing = drain().finally(() => { flushing = null; });
        return flushing;
    }
    async function start() {
        try {
            const data = await studyRequest('progress', {}, { signal: AbortSignal.timeout(8000) });
            scope = data.scope;
            prefix = `miscellaneous:pending:${scope}:`;
            for (const row of data.rows.reverse()) items.set(row.key, row.value);
            if (!localStorage.getItem(imported)) {
                const add = [];
                for (const [key, value] of oldProgress()) {
                    if (items.has(key)) {
                        // Missing timestamps on legacy notes: preserve both versions.
                        if (key.startsWith('notes:') && get(key) && !get(key).includes(value) && !pending.has(key)) {
                            set(key, `${get(key)}\n${value}`);
                        }
                        continue;
                    }
                    add.push({ key, value });
                    items.set(key, value);
                }
                while (add.length) {
                    const changes = batch(add);
                    await studyRequest('sync', { scope, changes, importOnly: true }, { signal: AbortSignal.timeout(15000) });
                    add.splice(0, changes.length);
                }
                localStorage.setItem(imported, '1');
            }
            for (const name of Object.keys(localStorage).filter(key => key.startsWith(prefix))) {
                const row = JSON.parse(localStorage.getItem(name));
                if (row && !pending.has(row.key)) pending.set(row.key, row);
            }
            for (const row of pending.values()) {
                items.set(row.key, row.value);
                savePending(row.key, row);
            }
            ready = true;
            await flush();
        } catch (e) {
            report(e);
        }
    }
    async function download() {
        if (pending.size || !ready) await flush();
        const [progress, study, notes, history] = await Promise.all([
            studyRequest('progress', {}), studyRequest(), studyRequest('deck'), studyRequest('transcripts', {})
        ]);
        if (progress.scope !== scope) throw Error('Tài khoản đã thay đổi. Hãy tải lại trang.');
        const reviews = [], transcripts = [];
        let after = 0;
        while (true) {
            const { rows } = await studyRequest('review-log', { after });
            for (const { cursor, ...review } of rows) { reviews.push(review); after = cursor; }
            if (rows.length < 500) break;
        }
        for (const item of history.items) {
            const record = await savedTranscript(item.id);
            if (record.parts.length !== item.saved) throw Error('Lịch sử đã thay đổi. Hãy tải lại bản sao.');
            transcripts.push({ ...record, updated: item.updated });
        }
        const active = progress.rows.filter(row => row.value != null);
        const exportedAt = new Date().toISOString();
        const backup = {
            format: 'miscellaneous-learning', version: 1, exportedAt,
            progress: active.filter(row => !row.key.startsWith('dict:')),
            dictation: active.filter(row => row.key.startsWith('dict:')).map(row => ({
                answer: row.key.slice(5), attempt: row.value, updated: row.updated
            })),
            transcripts, vocabulary: {
                original: vocabData, notes: notes.filter(card => card.id.startsWith('note:')), deck: notes,
                cards: study.cards, states: study.states, reviews
            }
        };
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }));
        link.download = `miscellaneous-${exportedAt.slice(0, 10)}.json`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    }
    function setup() {
        const dialog = el('dialog');
        el('open').onclick = () => dialog.showModal();
        el('close').onclick = () => dialog.close();
        el('reload').onclick = async () => {
            if (!confirm('Tải lại trang để nhận tiến độ mới nhất? Nội dung đang soạn chưa lưu sẽ mất.')) return;
            try {
                if (!ready) await start();
                await flush();
                location.reload();
            } catch (e) { report(e); }
        };
        el('export').onclick = async () => {
            el('export').disabled = true;
            el('result').textContent = 'Đang tạo bản sao…';
            try {
                await download();
                el('result').textContent = 'Đã tạo tệp JSON. Kiểm tra thư mục tải xuống.';
            } catch (e) { el('result').textContent = e.message; }
            finally { el('export').disabled = false; }
        };
        const retry = () => { if (pending.size) flush().catch(report); };
        window.addEventListener('online', () => ready ? retry() : start());
        window.addEventListener('pagehide', retry);
        document.addEventListener('visibilitychange', retry);
        return start();
    }
    return { setup, set, get, entries };
})();
