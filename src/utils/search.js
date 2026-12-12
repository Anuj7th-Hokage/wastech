export function matchesSearch(query, ...fields) {
  if (!query) return true;
  const text = fields.join(' ').toLowerCase();
  return query.toLowerCase().split(/\s+/).every((term) => text.includes(term));
}
