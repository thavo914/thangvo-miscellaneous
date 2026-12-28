function aiLabel(result) {
    if (!result?.provider) return '';
    const name = result.provider === 'groq' ? 'Groq' : 'Gemini';
    return `${name}${result.model ? ` · ${result.model}` : ''}${result.fallback ? ' · dự phòng' : ''}` +
        (result.attempts > 1 ? ` · ${result.attempts} lượt gọi` : '');
}
