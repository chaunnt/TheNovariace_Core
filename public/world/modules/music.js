// Village music, synthesised in the browser: no audio files. It plays by itself unless this visitor turned it off.
import { getFireworksPhase } from "./fireworks.js";

const BEATS_PER_BAR = 4;
const SONG_GAP_SECONDS = 4;
const SCHEDULE_CHECK_MS = 500;
const MASTER_VOLUME = .8;
const PREFERENCE_KEY = "novariace-music";
const GESTURES = ["pointerup", "keydown"];

// Notes are [midi pitch, beats]; chords hold one or two bass-first voicings per bar.
const D = [50, 57, 62, 66], BM = [47, 54, 59, 62], G = [43, 50, 59, 62], A = [45, 52, 57, 61];
const F = [41, 48, 57, 60], C = [36, 48, 55, 64], BB = [46, 53, 58, 62];

export const VILLAGE_SONG = {
  id: "village",
  secondsPerBeat: .92,
  pickupBeats: 0,
  chords: [[D], [BM], [G], [A], [D], [G], [A], [D], [BM], [A], [G], [D], [G], [D], [A], [D]],
  melody: [
    [69, 2], [71, 1], [74, 1], [71, 3], [69, 1], [66, 2], [69, 1], [66, 1], [64, 4],
    [66, 1], [69, 1], [74, 2], [76, 1], [74, 1], [71, 2], [69, 1], [66, 1], [64, 2], [62, 4],
    [78, 2], [76, 1], [74, 1], [76, 3], [74, 1], [71, 1], [74, 1], [71, 1], [69, 1], [69, 4],
    [66, 1], [69, 1], [71, 2], [74, 2], [71, 1], [69, 1], [66, 1], [64, 2], [66, 1], [62, 4],
  ],
};

// "Auld Lang Syne", traditional Scottish melody (public domain), arranged as a music box.
export const NEW_YEAR_SONG = {
  id: "new-year",
  secondsPerBeat: .74,
  pickupBeats: 1,
  chords: [[F], [C], [F], [BB], [F], [C], [BB, C], [F], [F], [C], [F], [BB], [F], [C], [BB, C], [F]],
  melody: [
    [72, 1], [77, 1.5], [77, .5], [77, 1], [81, 1], [79, 1.5], [77, .5], [79, 1], [81, 1],
    [77, 1.5], [77, .5], [81, 1], [84, 1], [86, 3], [86, 1],
    [84, 1.5], [81, .5], [81, 1], [77, 1], [79, 1.5], [77, .5], [79, 1], [81, 1],
    [77, 1.5], [74, .5], [74, 1], [72, 1], [77, 3], [86, 1],
    [84, 1.5], [81, .5], [81, 1], [77, 1], [79, 1.5], [77, .5], [79, 1], [86, 1],
    [84, 1.5], [81, .5], [81, 1], [84, 1], [86, 3], [86, 1],
    [84, 1.5], [81, .5], [81, 1], [77, 1], [79, 1.5], [77, .5], [79, 1], [81, 1],
    [77, 1.5], [74, .5], [74, 1], [72, 1], [77, 3],
  ],
};

// On New Year's Eve the two songs take turns, starting with the New Year one.
export function pickSong(timestamp, playedCount) {
  return getFireworksPhase(timestamp) !== "off" && playedCount % 2 === 0 ? NEW_YEAR_SONG : VILLAGE_SONG;
}

function playTone(context, output, { pitch, at, volume, decay, attack = .012 }) {
  const frequency = 440 * 2 ** ((pitch - 69) / 12);
  for (const [multiple, share] of [[1, 1], [2, .22], [3, .07]]) {
    const oscillator = context.createOscillator(), gain = context.createGain();
    const end = at + decay / Math.sqrt(multiple);
    oscillator.frequency.value = frequency * multiple;
    gain.gain.setValueAtTime(.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume * share, at + attack);
    gain.gain.exponentialRampToValueAtTime(.0001, end);
    oscillator.connect(gain).connect(output);
    oscillator.start(at);
    oscillator.stop(end + .05);
  }
}

// Returns the output node: a soft low-pass with a quiet echo, like sound over water.
export function createOutput(context) {
  const input = context.createBiquadFilter(), master = context.createGain();
  const echo = context.createDelay(1), feedback = context.createGain(), wet = context.createGain();
  input.type = "lowpass"; input.frequency.value = 2600;
  master.gain.value = MASTER_VOLUME;
  echo.delayTime.value = .42; feedback.gain.value = .36; wet.gain.value = .3;
  input.connect(master);
  input.connect(echo).connect(wet).connect(master);
  echo.connect(feedback).connect(echo);
  master.connect(context.destination);
  return input;
}

// Schedules one whole song and returns the time it ends.
export function scheduleSong(context, output, song, startAt) {
  const beat = song.secondsPerBeat;
  let at = startAt;
  for (const [pitch, beats] of song.melody) {
    playTone(context, output, { pitch, at, volume: .34, decay: Math.max(1.8, beats * beat * 1.5) });
    at += beats * beat;
  }
  const firstBar = startAt + song.pickupBeats * beat;
  song.chords.forEach((voicings, bar) => {
    const span = BEATS_PER_BAR / voicings.length;
    voicings.forEach((voicing, part) => voicing.forEach((pitch, index) => {
      const offset = bar * BEATS_PER_BAR + part * span + index * span / voicing.length;
      playTone(context, output, { pitch, at: firstBar + offset * beat, volume: index ? .09 : .16, decay: 3.2, attack: .03 });
    }));
  });
  return Math.max(at, firstBar + song.chords.length * BEATS_PER_BAR * beat);
}

// Storage can be blocked; the music then simply starts on again next time.
function isTurnedOff() {
  try { return localStorage.getItem(PREFERENCE_KEY) === "off"; } catch (error) { return false; }
}
function rememberChoice(on) {
  try { localStorage.setItem(PREFERENCE_KEY, on ? "on" : "off"); } catch (error) { /* preference only */ }
}

export function mountMusic(button) {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) { button.hidden = true; return () => {}; }
  let context = null, output = null, timer = 0, wanted = !isTurnedOff(), playedCount = 0, nextStart = 0;

  function isPlaying() { return wanted && context !== null && context.state === "running"; }
  function showState() {
    button.setAttribute("aria-pressed", String(isPlaying()));
    button.title = isPlaying() ? "Pause the music" : "Play music";
  }
  function fill() {
    if (context.state !== "running" || context.currentTime < nextStart - 1) return;
    const startAt = Math.max(nextStart, context.currentTime + .1);
    nextStart = scheduleSong(context, output, pickSong(Date.now(), playedCount), startAt) + SONG_GAP_SECONDS;
    playedCount++;
  }
  // Suspending keeps the place in the song, so the tune continues where it paused.
  function apply() {
    clearInterval(timer);
    if (wanted && !document.hidden) {
      if (!context) {
        context = new AudioContextClass();
        output = createOutput(context);
        context.addEventListener("statechange", showState);
      }
      context.resume().then(fill, () => {});
      timer = setInterval(fill, SCHEDULE_CHECK_MS);
    } else if (context) {
      context.suspend();
    }
  }
  // Browsers may hold sound back until the first tap or key press, so try again then.
  function handleGesture(event) {
    if (button.contains(event.target)) return;
    if (wanted && !isPlaying()) apply();
    if (!wanted || isPlaying()) stopWaiting();
  }
  function stopWaiting() {
    for (const name of GESTURES) document.removeEventListener(name, handleGesture);
  }
  function handleClick() {
    wanted = !isPlaying();
    rememberChoice(wanted);
    stopWaiting();
    apply();
  }
  button.addEventListener("click", handleClick);
  document.addEventListener("visibilitychange", apply);
  for (const name of GESTURES) document.addEventListener(name, handleGesture);
  apply();
  return () => {
    clearInterval(timer);
    stopWaiting();
    button.removeEventListener("click", handleClick);
    document.removeEventListener("visibilitychange", apply);
    if (context) context.close();
  };
}
