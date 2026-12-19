/**
 * Splits typed or pasted text into items. With two or more lines, each line is
 * one item, so names may contain commas ("The Good, the Bad and the Ugly"); a
 * single line is split on commas. Commas left at the ends of a line are dropped,
 * and repeats are removed ignoring case, keeping the first spelling.
 */
export function parseListInput(input: string): string[] {
  const lines = input.split("\n").filter((line) => line.trim() !== "");
  const parts = lines.length > 1 ? lines : input.split(",");

  const seen = new Set<string>();
  const items: string[] = [];
  for (const part of parts) {
    const item = part.replace(/^[\s,]+|[\s,]+$/g, "");
    const key = item.toLowerCase();
    if (item && !seen.has(key)) {
      seen.add(key);
      items.push(item);
    }
  }
  return items;
}
