/**
 * Some Android recorders write the AAC decoder config (2 bytes) as the first
 * audio packet of an MP4. Players skip it, but decodeAudioData and Sarvam both
 * reject the whole file. This pulls the AAC packets out of the MP4, drops the
 * bogus one, and returns a plain ADTS (.aac) stream.
 * Returns null if the file isn't an MP4 with simple AAC audio.
 */
export function mp4ToAdts(buffer: ArrayBuffer): Uint8Array<ArrayBuffer> | null {
  try {
    return extract(new DataView(buffer), new Uint8Array(buffer));
  } catch {
    return null; // truncated or malformed: reads ran past the end
  }
}

type Box = { type: string; start: number; end: number }; // start = first body byte

function boxes(view: DataView, start: number, end: number): Box[] {
  const found: Box[] = [];
  for (let at = start; at + 8 <= end; ) {
    let size = view.getUint32(at);
    let header = 8;
    if (size === 1) {
      size = Number(view.getBigUint64(at + 8));
      header = 16;
    } else if (size === 0) {
      size = end - at; // box runs to the end of its parent
    }
    if (size < header) break;
    const type = String.fromCharCode(...[4, 5, 6, 7].map((i) => view.getUint8(at + i)));
    found.push({ type, start: at + header, end: Math.min(at + size, end) });
    at += size;
  }
  return found;
}

function extract(view: DataView, bytes: Uint8Array): Uint8Array<ArrayBuffer> | null {
  const child = (parent: Box | undefined, type: string) =>
    parent && boxes(view, parent.start, parent.end).find((b) => b.type === type);

  const moov = boxes(view, 0, bytes.length).find((b) => b.type === "moov");
  if (!moov) return null;
  const audio = boxes(view, moov.start, moov.end)
    .filter((b) => b.type === "trak")
    .map((trak) => child(child(trak, "mdia"), "minf"))
    .find((minf) => child(minf, "smhd")); // smhd only exists on sound tracks
  const stbl = child(audio, "stbl");
  const stsd = child(stbl, "stsd");
  const stsz = child(stbl, "stsz");
  const stsc = child(stbl, "stsc");
  const stco = child(stbl, "stco");
  const co64 = child(stbl, "co64");
  const offsets = stco ?? co64;
  if (!stsd || !stsz || !stsc || !offsets) return null;

  const config = decoderConfig(bytes, stsd);
  if (!config) return null;
  const objectType = config[0] >> 3;
  const rateIndex = ((config[0] & 7) << 1) | (config[1] >> 7);
  const channels = (config[1] >> 3) & 15;
  // ADTS can only describe these; anything else needs a real decoder.
  if (objectType < 1 || objectType > 4 || rateIndex > 12 || channels < 1 || channels > 7) {
    return null;
  }

  const fixedSize = view.getUint32(stsz.start + 4);
  const packetCount = view.getUint32(stsz.start + 8);
  const chunkCount = view.getUint32(offsets.start + 4);
  const runCount = view.getUint32(stsc.start + 4);

  const parts: Uint8Array[] = [];
  let packet = 0;
  let run = 0;
  for (let chunk = 1; chunk <= chunkCount && packet < packetCount; chunk++) {
    // stsc is run-length encoded: each entry applies until the next one starts.
    while (run + 1 < runCount && view.getUint32(stsc.start + 8 + (run + 1) * 12) <= chunk) run++;
    const perChunk = view.getUint32(stsc.start + 8 + run * 12 + 4);
    let at = stco
      ? view.getUint32(stco.start + 8 + (chunk - 1) * 4)
      : Number(view.getBigUint64(offsets.start + 8 + (chunk - 1) * 8));

    for (let i = 0; i < perChunk && packet < packetCount; i++, packet++) {
      const size = fixedSize || view.getUint32(stsz.start + 12 + packet * 4);
      const data = bytes.subarray(at, at + size);
      if (data.length !== size) return null;
      at += size;
      const isConfig = size === config.length && data.every((b, j) => b === config[j]);
      if (size === 0 || isConfig) continue;

      const frame = size + 7;
      parts.push(
        new Uint8Array([
          0xff,
          0xf1,
          ((objectType - 1) << 6) | (rateIndex << 2) | (channels >> 2),
          ((channels & 3) << 6) | (frame >> 11),
          (frame >> 3) & 0xff,
          ((frame & 7) << 5) | 0x1f,
          0xfc,
        ]),
        data,
      );
    }
  }
  if (parts.length === 0) return null;

  const out = new Uint8Array(parts.reduce((total, p) => total + p.length, 0));
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

/** AudioSpecificConfig bytes from the esds descriptor inside stsd. */
function decoderConfig(bytes: Uint8Array, stsd: Box): Uint8Array | null {
  let at = stsd.start;
  while (at < stsd.end && String.fromCharCode(...bytes.subarray(at, at + 4)) !== "esds") at++;
  if (at >= stsd.end) return null;
  at += 8; // "esds" + version/flags

  const open = (tag: number) => {
    if (bytes[at++] !== tag) throw new Error("unexpected descriptor");
    let length = 0;
    let byte: number;
    do {
      byte = bytes[at++];
      length = (length << 7) | (byte & 0x7f);
    } while (byte & 0x80);
    return length;
  };
  open(3);
  at += 3; // ES_ID + flags
  open(4);
  at += 13; // object type, stream type, buffer size, bitrates
  const length = open(5);
  return length >= 2 ? bytes.subarray(at, at + length) : null;
}
