// =============================================
// A LITTLE SECRET | FOR AE
// Easy settings: edit the values in this section.
// =============================================

const CONFIG = {
  loginCode: "Rahelkecil",       // Ganti kode rahasia di sini.
  transitionDelay: 5500,     // Jeda pesan sukses: 4.5–7 detik.
  wrongAnswerHintDelay: 1600,
  musicVolume: 0.13,
  musicLoop: true
};

// =============================================
// ORIGINAL TREASURE HUNT DATA
// Teks, jawaban, dan urutan tiga teka-teki lama
// dipertahankan persis seperti BASE CODE.
// =============================================

const puzzles = [
  {
    label: "FIRST CLUE",
    icon: "🔎",
    title: "Who is it?",
    text: "Seseorang yang mungkin lebih tua dari ae. Dia punya hubungan keluarga dengan ae, dan ini malam dia sedang menyimpan sebuah rahasia. Siapakah dia?",
    answers: ["kakak", "kakaknya", "kakakmu","eka","kaka","kaka eka"],
    hint: "Petunjuk: Dia adalah saudara yang lebih tua darimu, dan dia satu rumah deng aee."
  },
  {
    label: "SECOND CLUE",
    icon: "🚪",
    title: "Find the place.",
    text: "okk nice adik! Sekarang temukan tempat di mana orang yang tadi ae tebak biasanya beristirahat. itu Tempat punya pintu, tempat tidur, dan mungkin banyak rahasia kecil di dalam nya.",
    answers: [
      "kamar",
      "kamar kakak",
      "kamar kakaknya",
      "kamar kakakmu",
      "kamarnya kakak",
      "kamar kak"
    ],
    hint: "Petunjuk: Tempat seseorang tidur dan beristirahat."
  },
  {
    label: "FINAL CLUE",
    icon: "🎀",
    title: "Almost there!",
    text: "terkahir!,Aku adalah tempat di mana pakaian disimpan. Pintuku bisa dibuka dan ditutup. Tapi malam ini, mungkin ada sesuatu yang bukan sekadar pakaian di dalamku.",
    answers: ["lemari", "lemari pakaian", "almari"],
    hint: "Petunjuk: Tempat menyimpan baju."
  }
];

// Two additional riddles. They run BEFORE the original three.
const lovePuzzles = [
  {
    label: "SEBUAH RENUNGAN KECIL · 01",
    icon: "♡",
    title: "Bahasa Yang Sunyi",
    text: "Aku tidak selalu terdengar, tetapi bisa membuat seseorang merasa berarti. Aku hadir saat seseorang sungguh mendengarkan, mencoba memahami perasaan, dan benar-benar menghargai kehadiran orang lain. Aku bukan sekadar ucapan. Apakah aku?",
    answers: ["menghargai", "rasa menghargai", "penghargaan", "apresiasi","kasih sayang","perhatian","empati","peduli","kepedulian","sayang","mendengarkan","pendengar yang baik","pendengar","ketulusan","perasaan","kehadiran","hormat","peka","kepekaan"],
    hint: "Petunjuk: Sikap yang membuat seseorang merasa dilihat, didengar, dan dianggap berharga, atau anak kecill  butuh kasih apa? kasih ***** "
  },
  {
    label: "SEDIKIT PEMIKIRAN . 02",
    icon: "✧",
    title: "Lebih dari sekadar kata-kata",
    text: "Aku tumbuh bukan dari janji yang paling indah, melainkan dari hal kecil yang dilakukan dengan tulus. Aku tahu bahwa sabar bukan berarti memaksa, dan dekat bukan berarti mengabaikan batas. Aku memberi ruang, menjaga sikap, dan membuktikan niat lewat tindakan. Apakah aku?",
    answers: ["ketulusan", "cinta yang tulus", "ketulusan hati", "cinta sehat", "kasih yang tulus","cinta","cintah"],
    hint: "Petunjuk: Perasaan yang jujur, terlihat lewat tindakan, dan tetap menghormati pilihan serta batas seseorang, atau ke orang yang pacaran tuh dong saling apa?"
  }
];

const transitionMessages = [
  "Terkadang, hal-hal terkecil menyimpan rahasia yang paling bermakna..",
  "Belajar untuk memahami seseorang adalah salah satu hal terindah dalam cinta.",
  "Hati yang penuh perhatian memahami bahwa hal-hal kecil bisa sangat berarti.",
  "Setiap petunjuk kecil membawa Aee lebih dekat pada sesuatu yang istimewa.",
  "Beberapa kejutan layak untuk diluangkan sedikit waktu."
];

let currentPuzzle = 0;
let currentLovePuzzle = 0;
let answerLocked = false;
let transitionTimer = null;
let musicStarted = false;
let musicInitializing = false;
let musicMuted = false;
let audioContext = null;
let masterGain = null;
let musicLoopTimer = null;
let nextMusicSequenceTime = 0;
let musicSchedulerRunning = false;

const $ = id => document.getElementById(id);
const loginScreen = $("login");
const welcomeScreen = $("welcome");
const lovePuzzleScreen = $("lovePuzzle");
const puzzleScreen = $("puzzle");
const transitionScreen = $("transition");
const birthdayScreen = $("birthday");
const answerInput = $("answerInput");
const feedback = $("feedback");
const loveAnswerInput = $("loveAnswerInput");
const loveFeedback = $("loveFeedback");

// =============================================
// SCREEN TRANSITIONS
// =============================================

function showScreen(screen) {
  document.querySelectorAll(".screen").forEach(item => {
    item.classList.remove("active", "leaving");
  });
  screen.classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showWithFade(screen) {
  const current = document.querySelector(".screen.active");
  if (current && current !== screen) {
    current.classList.add("leaving");
    setTimeout(() => showScreen(screen), 420);
  } else {
    showScreen(screen);
  }
}

// =============================================
// SECRET LOGIN
// =============================================

$("loginForm").addEventListener("submit", event => {
  event.preventDefault();
  const enteredCode = $("loginInput").value.trim();

  if (enteredCode === CONFIG.loginCode) {
    $("loginFeedback").textContent = "A little secret is opening... ♡";
    $("loginFeedback").style.color = "#a9d5bd";

    setTimeout(() => {
      showWithFade(welcomeScreen);
      $("loginInput").value = "";
    }, 650);
  } else {
    $("loginFeedback").textContent = "Hmm... that isn't the right little key. Try again. ♡";
    $("loginFeedback").style.color = "#e2a6c4";
    $("loginInput").value = "";
    $("loginInput").focus();
  }
});

// =============================================
// START FLOW
// =============================================

function startMission() {
  currentLovePuzzle = 0;
  currentPuzzle = 0;
  showWithFade(lovePuzzleScreen);
  loadLovePuzzle();
}

// =============================================
// LOVE RIDDLES
// =============================================

function loadLovePuzzle() {
  const puzzle = lovePuzzles[currentLovePuzzle];
  $("loveLevel").textContent = `0${currentLovePuzzle + 1} / 02`;
  $("lovePuzzleIcon").textContent = puzzle.icon;
  $("lovePuzzleLabel").textContent = puzzle.label;
  $("lovePuzzleTitle").textContent = puzzle.title;
  $("lovePuzzleText").textContent = puzzle.text;
  $("loveProgressFill").style.width = `${((currentLovePuzzle + 1) / 2) * 100}%`;
  loveAnswerInput.value = "";
  loveFeedback.textContent = "";
  $("loveCheckBtn").disabled = false;
  answerLocked = false;
  setTimeout(() => loveAnswerInput.focus(), 350);
}

function checkLoveAnswer() {
  if (answerLocked) return;
  const answer = normalizeAnswer(loveAnswerInput.value);

  if (!answer) {
    loveFeedback.textContent = "Tulis jawabanmu dulu ya, Ae. ♡";
    return;
  }

  const accepted = lovePuzzles[currentLovePuzzle].answers;
  if (accepted.includes(answer)) {
    answerLocked = true;
    $("loveCheckBtn").disabled = true;
    loveFeedback.style.color = "#a9d5bd";
    loveFeedback.textContent = "That's a thoughtful answer. ♡";

    const next = currentLovePuzzle + 1;
    showThoughtfulMessage(
      transitionMessages[currentLovePuzzle],
      () => {
        currentLovePuzzle = next;
        if (currentLovePuzzle < lovePuzzles.length) {
          loadLovePuzzle();
          showScreen(lovePuzzleScreen);
        } else {
          showScreen(puzzleScreen);
          loadPuzzle();
        }
      }
    );
  } else {
    loveFeedback.style.color = "#e2a6c4";
    loveFeedback.textContent = "Not quite. Take your time, Ae. ♡";
    setTimeout(() => {
      if (!answerLocked) loveFeedback.textContent = lovePuzzles[currentLovePuzzle].hint;
    }, CONFIG.wrongAnswerHintDelay);
  }
}

// =============================================
// ORIGINAL TREASURE HUNT: original functions,
// original answer normalization and validation.
// =============================================

function loadPuzzle() {
  const puzzle = puzzles[currentPuzzle];

  $("level").textContent = `0${currentPuzzle + 1} / 03`;
  $("puzzleIcon").textContent = puzzle.icon;
  $("puzzleLabel").textContent = puzzle.label;
  $("puzzleTitle").textContent = puzzle.title;
  $("puzzleText").textContent = puzzle.text;
  $("progressFill").style.width = `${((currentPuzzle + 1) / 3) * 100}%`;

  answerInput.value = "";
  feedback.textContent = "";
  $("checkBtn").disabled = false;
  answerLocked = false;
  setTimeout(() => answerInput.focus(), 300);
}

function normalizeAnswer(answer) {
  return answer
    .toLowerCase()
    .trim()
    .replace(/[.,!?]/g, "")
    .replace(/\s+/g, " ");
}

function checkAnswer() {
  if (answerLocked) return;
  const answer = normalizeAnswer(answerInput.value);

  if (!answer) {
    feedback.textContent = "Isi jawabanmu dahulu ya, Ae! ♡";
    return;
  }

  const correctAnswers = puzzles[currentPuzzle].answers;

  if (correctAnswers.includes(answer)) {
    answerLocked = true;
    feedback.style.color = "#a9d5bd";
    feedback.textContent = "Yay! Jawabanmu benar! ♡";
    $("checkBtn").disabled = true;

    const next = currentPuzzle + 1;
    showThoughtfulMessage(
      transitionMessages[currentPuzzle + 2],
      () => {
        currentPuzzle = next;
        if (currentPuzzle < puzzles.length) {
          showScreen(puzzleScreen);
          loadPuzzle();
        } else {
          finishMission();
        }
      }
    );
  } else {
    feedback.style.color = "#e2a6c4";
    feedback.textContent = "Hmm... coba pikirkan lagi, Ae! 💗";
    setTimeout(() => {
      if (!answerLocked && currentPuzzle < puzzles.length) {
        feedback.textContent = puzzles[currentPuzzle].hint;
      }
    }, CONFIG.wrongAnswerHintDelay);
  }
}

// =============================================
// THOUGHTFUL INTERSTITIAL
// =============================================

function showThoughtfulMessage(message, callback) {
  $("messageText").textContent = message;
  $("messageTitle").textContent = "A little thought...";
  showWithFade($("messageScreen"));

  clearTimeout(transitionTimer);
  transitionTimer = setTimeout(callback, CONFIG.transitionDelay);
}

// =============================================
// FINISH: original final transition to birthday.
// =============================================

function finishMission() {
  // The "one more surprise" screen becomes the piano intro screen.
  showWithFade(transitionScreen);

  const revealBirthday = () => {
    showWithFade(birthdayScreen);
    // The Happy Birthday melody is already scheduled to begin as this screen appears.
    createConfetti();
    startFloatingHearts();
    setTimeout(createConfetti, 1800);
    setTimeout(createConfetti, 3800);
  };

  // Wait for the fade into the surprise screen, then start the intro.
  setTimeout(() => {
    // Safety fallback: the birthday screen still appears if audio is unavailable.
    const revealFallback = setTimeout(revealBirthday, 6500);
    startBackgroundMusic(sequenceStartTime => {
      // Match the birthday reveal to the exact audio-clock start of the HBD melody.
      clearTimeout(revealFallback);
      const melodyStartTime = sequenceStartTime + 5.1;
      const waitForMelody = Math.max(0, (melodyStartTime - audioContext.currentTime) * 1000);
      setTimeout(revealBirthday, waitForMelody);
    });
  }, 450);
}

// =============================================
// ORIGINAL SYNTH PIANO MUSIC
// Same notes and melody; loop timing is now driven
// by AudioContext's clock, not by a drifting timeout.
// =============================================

const NOTES = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23,
  G4: 392.00, A4: 440.00, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99
};

const MUSIC_LOOKAHEAD_SECONDS = 30;
const MUSIC_SCHEDULER_INTERVAL_MS = 1000;
const MUSIC_SEQUENCE_DURATION = 24.84;

function startBackgroundMusic(onSequenceScheduled) {
  if (musicStarted) {
    if (audioContext && audioContext.state === "suspended") {
      audioContext.resume().then(startMusicScheduler).catch(error => {
        console.warn("Audio membutuhkan interaksi tambahan:", error);
      });
    }
    return;
  }
  if (musicInitializing) return;

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    $("musicStatus").textContent = "Audio unavailable";
    return;
  }

  musicInitializing = true;
  audioContext = new AudioContextClass();
  masterGain = audioContext.createGain();
  masterGain.gain.value = musicMuted ? 0 : CONFIG.musicVolume;
  masterGain.connect(audioContext.destination);

  audioContext.resume().then(() => {
    musicInitializing = false;
    if (musicStarted) return;
    musicStarted = true;
    nextMusicSequenceTime = audioContext.currentTime + 0.3;
    const firstSequenceStartTime = nextMusicSequenceTime;
    scheduleMusicLoop();
    if (typeof onSequenceScheduled === "function") {
      onSequenceScheduled(firstSequenceStartTime);
    }
  }).catch(error => {
    musicInitializing = false;
    console.warn("Audio membutuhkan interaksi tambahan:", error);
    $("musicStatus").textContent = "Tap to enable music";
  });
}

function playNote(frequency, startTime, duration) {
  const oscillator = audioContext.createOscillator();
  const volume = audioContext.createGain();

  oscillator.type = "triangle";
  oscillator.frequency.value = frequency;
  volume.gain.setValueAtTime(0.0001, startTime);
  volume.gain.linearRampToValueAtTime(0.32, startTime + 0.025);
  volume.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  oscillator.connect(volume);
  volume.connect(masterGain);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.05);
  oscillator.onended = () => {
    oscillator.disconnect();
    volume.disconnect();
  };
}

function playPianoIntro(startTime) {
  const melody = [
    ["C4", 0.00], ["E4", 0.42], ["G4", 0.84], ["C5", 1.26],
    ["A4", 1.90], ["G4", 2.32], ["E4", 2.74], ["D4", 3.16],
    ["C4", 3.90]
  ];

  melody.forEach(([note, offset]) => {
    playNote(NOTES[note], startTime + offset, 0.65);
  });
}

function playHappyBirthday(startTime) {
  const beat = 0.38;
  const melody = [
    ["G4", 1], ["G4", 1], ["A4", 2], ["G4", 2], ["C5", 2], ["B4", 4],
    ["G4", 1], ["G4", 1], ["A4", 2], ["G4", 2], ["D5", 2], ["C5", 4],
    ["G4", 1], ["G4", 1], ["G5", 2], ["E5", 2], ["C5", 2], ["B4", 2], ["A4", 4],
    ["F5", 1], ["F5", 1], ["E5", 2], ["C5", 2], ["D5", 2], ["C5", 4]
  ];

  let elapsed = 0;
  melody.forEach(([note, duration]) => {
    playNote(NOTES[note], startTime + elapsed, duration * beat * 0.9);
    elapsed += duration * beat;
  });
  return elapsed;
}

function playBirthdaySequence(sequenceStartTime) {
  if (!audioContext || !masterGain) return;

  playPianoIntro(sequenceStartTime);
  const happyStart = sequenceStartTime + 5.1;
  const melodyDuration = playHappyBirthday(happyStart);
  return 5.1 + melodyDuration + 1.5;
}

// Schedule ahead against the audio clock. Browser timer delays can no longer
// push the next melody later or cause two sequences to be started together.
function scheduleMusicLoop() {
  if (!CONFIG.musicLoop || !musicStarted || musicSchedulerRunning) return;

  musicSchedulerRunning = true;
  const tick = () => {
    if (!musicStarted || !audioContext || audioContext.state !== "running") {
      musicSchedulerRunning = false;
      clearInterval(musicLoopTimer);
      musicLoopTimer = null;
      return;
    }

    const scheduleUntil = audioContext.currentTime + MUSIC_LOOKAHEAD_SECONDS;
    while (nextMusicSequenceTime <= scheduleUntil) {
      const duration = playBirthdaySequence(nextMusicSequenceTime);
      nextMusicSequenceTime += duration || MUSIC_SEQUENCE_DURATION;
    }
  };

  tick();
  musicLoopTimer = setInterval(tick, MUSIC_SCHEDULER_INTERVAL_MS);
}

function startMusicScheduler() {
  if (!musicStarted || !audioContext || audioContext.state !== "running") return;
  if (!musicSchedulerRunning) {
    // If the browser suspended the audio clock, keep the next scheduled start
    // anchored to the resumed clock without replaying an already scheduled tune.
    if (nextMusicSequenceTime < audioContext.currentTime - 0.1) {
      nextMusicSequenceTime = audioContext.currentTime + 0.15;
    }
    scheduleMusicLoop();
  }
}

function toggleMusic() {
  musicMuted = !musicMuted;
  if (masterGain && audioContext) {
    masterGain.gain.setTargetAtTime(
      musicMuted ? 0 : CONFIG.musicVolume,
      audioContext.currentTime,
      0.08
    );
  }
  document.body.classList.toggle("music-muted", musicMuted);
  $("musicStatus").textContent = musicMuted ? "Music muted" : "Music on";

  if (!musicMuted && audioContext && audioContext.state === "suspended") {
    audioContext.resume().then(startMusicScheduler).catch(error => {
      console.warn("Audio membutuhkan interaksi tambahan:", error);
    });
  }
}

// FINAL SINGING VIDEO REVEAL
function openSingingVideo() { showWithFade($("singingVideo")); }
function returnToBirthday() {
  const player = $("singingAudioPlayer");
  if (player) player.pause();
  showWithFade(birthdayScreen);
}

// =============================================
// CONFETTI
// =============================================

function createConfetti() {
  const colors = ["#d7a9d0", "#b9a9e6", "#e6d2a1", "#ffffff", "#c8b1dc"];
  for (let i = 0; i < 55; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti";
    piece.style.left = Math.random() * 100 + "vw";
    piece.style.width = (5 + Math.random() * 7) + "px";
    piece.style.height = (8 + Math.random() * 10) + "px";
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.borderRadius = Math.random() > 0.5 ? "50%" : "3px";
    const duration = 2500 + Math.random() * 3000;
    piece.style.animationDuration = duration + "ms";
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), duration);
  }
}

// =============================================
// FLOATING HEARTS
// =============================================

function startFloatingHearts() {
  const symbols = ["♡", "✧", "✦", "♥"];
  const interval = setInterval(() => {
    if (!birthdayScreen.classList.contains("active")) {
      clearInterval(interval);
      return;
    }
    const particle = document.createElement("div");
    particle.className = "floating-particle";
    particle.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    particle.style.left = Math.random() * 95 + "vw";
    particle.style.bottom = "-20px";
    particle.style.fontSize = (14 + Math.random() * 16) + "px";
    particle.style.color = "#d9b9e8";
    document.body.appendChild(particle);
    setTimeout(() => particle.remove(), 4000);
  }, 850);
}

// =============================================
// BACKGROUND DECORATION
// =============================================

const decorContainer = $("backgroundDecor");
const decorations = ["♡", "✦", "✧", "·"];
for (let i = 0; i < 22; i++) {
  const decor = document.createElement("div");
  decor.className = "decor";
  decor.textContent = decorations[Math.floor(Math.random() * decorations.length)];
  decor.style.left = Math.random() * 100 + "%";
  decor.style.top = Math.random() * 100 + "%";
  decor.style.fontSize = (12 + Math.random() * 18) + "px";
  decor.style.animationDelay = Math.random() * 5 + "s";
  decorContainer.appendChild(decor);
}

// =============================================
// ENTER KEY SUPPORT
// =============================================

answerInput.addEventListener("keydown", event => {
  if (event.key === "Enter") checkAnswer();
});
loveAnswerInput.addEventListener("keydown", event => {
  if (event.key === "Enter") checkLoveAnswer();
});

// Keep the single audio context alive while the page is open.
// Resume on return even when muted: mute is handled by masterGain, not by
// suspending the audio clock, so the music timeline stays continuous.
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && audioContext && audioContext.state === "suspended") {
    audioContext.resume().then(startMusicScheduler).catch(error => {
      console.warn("Audio membutuhkan interaksi tambahan:", error);
    });
  }
});

function pauseBirthdayMusic() {
  if (!audioContext || !masterGain) return;

  musicMuted = true;

  masterGain.gain.cancelScheduledValues(audioContext.currentTime);
  masterGain.gain.setTargetAtTime(
    0,
    audioContext.currentTime,
    0.08
  );

  const status = $("musicStatus");
  if (status) status.textContent = "Music off";
}