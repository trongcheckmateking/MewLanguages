// Mono 16 kHz. These are signal measurements, not phonetic or fluency scores.
export function signal(samples) {
  const frames = [],
    bars = Array(36).fill(0);
  let clipped = 0,
    peak = 0;
  for (let i = 0; i < samples.length; i += 320) {
    const end = Math.min(i + 320, samples.length);
    let sum = 0;
    for (let j = i; j < end; j++) {
      const s = samples[j];
      if (Math.abs(s) >= 0.995) clipped++;
      sum += s * s;
    }
    const rms = Math.sqrt(sum / (end - i));
    frames.push(rms);
    peak = Math.max(peak, rms);
    const bin = Math.floor((i * 36) / samples.length);
    bars[bin] = Math.max(rms, bars[bin]);
  }
  const threshold = Math.max(0.002, Math.min(0.025, peak * 0.09));
  let audible = 0,
    pauses = 0,
    gap = 0;
  for (const f of frames) {
    if (f >= threshold) {
      if (audible && gap >= 40) pauses++;
      audible++;
      gap = 0;
    } else gap++;
  }
  const issue =
    audible < 6
      ? 'silent'
      : clipped > samples.length * 0.005
        ? 'clipped'
        : peak < 0.025
          ? 'quiet'
          : '';
  return {
    seconds: samples.length / 16000,
    audible: audible * 0.02,
    pauses,
    issue,
    bars: bars.map((v) => Math.min(100, Math.round(Math.sqrt(v) * 140))),
  };
}
export const signalAdvice = {
  silent: 'Chưa nghe rõ tiếng. Kiểm tra micro, rồi thu lại gần hơn.',
  quiet: 'Âm khá nhỏ. Đưa micro lại gần một chút và thử đọc rõ hơn.',
  clipped: 'Tín hiệu có dấu hiệu vỡ tiếng. Để micro xa hơn một chút rồi thu lại.',
};
