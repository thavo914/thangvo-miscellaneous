// Shared by the study API and browser. Does not modify legacy cards or call AI.
export const requiredCardFields = ['term', 'meaning', 'plain', 'level', 'kind', 'example', 'type', 'source'];
export const cardFieldLabels = {
  term: 'Từ / cụm từ', meaning: 'Nghĩa tiếng Việt', plain: 'Plain English', level: 'Level CEFR',
  kind: 'Loại từ / cách dùng', example: 'Ví dụ', type: 'Nhóm thẻ', source: 'Nguồn', pattern: 'Cấu trúc'
};
export function cardErrors(card) {
  const errors = {};
  for (const key of requiredCardFields) {
    if (typeof card?.[key] !== 'string' || !card[key].trim()) errors[key] = `Thiếu ${cardFieldLabels[key]}.`;
    else if (card[key].length > (key === 'term' ? 180 : 3000)) errors[key] = `${cardFieldLabels[key]} quá dài.`;
  }
  if (card?.level && !['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(card.level)) errors.level = 'Level phải là A1, A2, B1, B2, C1 hoặc C2.';
  if (card?.type && !['vocab', 'grammar', 'structure'].includes(card.type)) errors.type = 'Nhóm thẻ không hợp lệ.';
  if (card?.type === 'structure' && (typeof card.pattern !== 'string' || !card.pattern.trim())) errors.pattern = 'Cấu trúc câu cần một khung pattern.';
  return errors;
}
