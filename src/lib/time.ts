/** "1:02:03" | "3:30" -> seconds */
export function toSeconds(t?: string) {
  if (!t) return 0;
  return t.split(':').reduce((acc, p) => acc * 60 + (Number(p) || 0), 0);
}
