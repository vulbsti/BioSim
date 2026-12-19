// Match the start of a word, including the last unfinished word while
// typing. "ear" should not find "heart", "red" should not find "lowered".
export function wordMatch(query: string, label: string) {
  const tokens = (s: string) =>
    s
      .toLowerCase()
      .replaceAll("₂", "2")
      .split(/[^a-z0-9]+/)
      .filter(Boolean);
  const words = tokens(label);
  return tokens(query).every((term) =>
    words.some((w) => w.startsWith(term) || (term.length > 3 && term === w + "s")),
  );
}
