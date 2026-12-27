const words = (s: string) =>
  s.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();

/** True when `phrase` appears word for word in the transcript. Punctuation and case are ignored. */
export function wasSaid(phrase: string, transcript: string): boolean {
  const wanted = words(phrase);
  return wanted !== "" && ` ${words(transcript)} `.includes(` ${wanted} `);
}
