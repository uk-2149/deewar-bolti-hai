import { mp4ToAdts } from "./mp4-to-adts";

const SAMPLE_RATE = 16000; // plenty for speech, keeps a 30 s clip under 1 MB

/**
 * Decode any audio the browser understands and re-encode it as 16 kHz mono
 * 16-bit WAV, which Sarvam always accepts.
 * Throws if the browser can't decode the file.
 */
export async function toWav(file: Blob): Promise<{ wav: Blob; seconds: number }> {
  // decodeAudioData resamples to the context's sample rate.
  const ctx = new OfflineAudioContext(1, 1, SAMPLE_RATE);
  const buffer = await file.arrayBuffer();
  const audio = await ctx.decodeAudioData(buffer.slice(0)).catch((err) => {
    const adts = mp4ToAdts(buffer);
    if (!adts) throw err;
    return ctx.decodeAudioData(adts.buffer);
  });

  const channels = Array.from({ length: audio.numberOfChannels }, (_, c) =>
    audio.getChannelData(c),
  );
  const dataBytes = audio.length * 2;
  const view = new DataView(new ArrayBuffer(44 + dataBytes));
  const ascii = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
  };

  ascii(0, "RIFF");
  view.setUint32(4, 36 + dataBytes, true);
  ascii(8, "WAVE");
  ascii(12, "fmt ");
  view.setUint32(16, 16, true); // fmt chunk size
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE * 2, true); // bytes per second
  view.setUint16(32, 2, true); // bytes per frame
  view.setUint16(34, 16, true); // bits per sample
  ascii(36, "data");
  view.setUint32(40, dataBytes, true);

  for (let i = 0; i < audio.length; i++) {
    let sum = 0;
    for (const channel of channels) sum += channel[i];
    const sample = Math.max(-1, Math.min(1, sum / channels.length));
    view.setInt16(44 + i * 2, sample * 0x7fff, true);
  }

  return { wav: new Blob([view], { type: "audio/wav" }), seconds: audio.duration };
}
