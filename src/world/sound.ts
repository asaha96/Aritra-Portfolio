let context: AudioContext | undefined;
export function chime(notes: number[]) {
  if (!window.AudioContext) return;
  context ??= new AudioContext();
  const audio = context;
  if (audio.state === "suspended") void audio.resume();
  notes.forEach((frequency, i) => {
    const oscillator = audio.createOscillator(),
      gain = audio.createGain();
    const start = audio.currentTime + 0.095 * i;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(0.057, start + 0.017);
    gain.gain.exponentialRampToValueAtTime(0.00001, start + 0.55);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + 0.56);
  });
}
