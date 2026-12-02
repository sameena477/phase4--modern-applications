const scene = document.querySelector("#scene");
const cat = document.querySelector("#cat");
const bubble = document.querySelector("#speech-bubble");
const sayForm = document.querySelector("#say-form");
const sayInput = document.querySelector("#say-input");
const moodText = document.querySelector("#mood-text");
const happyValue = document.querySelector("#happy-value");
const happyMeter = document.querySelector("#happy-meter");
const energyValue = document.querySelector("#energy-value");
const energyMeter = document.querySelector("#energy-meter");
const sayNote = document.querySelector("#say-note");
const voiceTest = document.querySelector("#voice-test");

let happiness = 72;
let energy = 68;
let speechTimer;
let actionTimer;
let availableVoices = [];
let offlineVoiceReady = false;
let audioContext = null;
let playbackSource = null;
let speechRequestId = 0;

function setMood(message) {
  moodText.textContent = message;
}

function setStats() {
  happyValue.textContent = `${happiness}%`;
  happyMeter.style.width = `${happiness}%`;
  energyValue.textContent = `${energy}%`;
  energyMeter.style.width = `${energy}%`;
}

function animateClass(element, className, duration = 700) {
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
  window.setTimeout(() => element.classList.remove(className), duration);
}

function say(message, speakOutLoud = true) {
  bubble.textContent = message;
  bubble.classList.add("is-speaking");
  cat.classList.add("is-talking");
  window.clearTimeout(speechTimer);

  if (!speakOutLoud || !message) return;

  speechRequestId += 1;
  const requestId = speechRequestId;
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  if (playbackSource) {
    playbackSource.onended = null;
    playbackSource.stop();
    playbackSource = null;
  }

  let audioReady;
  try {
    if (!audioContext) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) audioContext = new AudioContextClass();
    }
    audioReady = audioContext?.resume();
  } catch (error) {
    sayNote.textContent = `Audio could not start: ${error.message}`;
    stopTalking();
    return;
  }

  speakMessage(message, requestId, audioReady);
}

async function speakMessage(message, requestId, audioReady) {
  if (offlineVoiceReady) {
    try {
      const response = await fetch("/api/speak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: message }),
      });
      if (!response.ok) {
        const detail = await response.json();
        throw new Error(detail.error || `Voice service returned ${response.status}.`);
      }
      const audioData = await response.arrayBuffer();
      const decodedAudio = await audioContext.decodeAudioData(audioData);
      await audioReady;
      if (requestId !== speechRequestId) return;
      const source = audioContext.createBufferSource();
      source.buffer = decodedAudio;
      source.connect(audioContext.destination);
      source.onended = () => {
        if (playbackSource === source) playbackSource = null;
        if (requestId === speechRequestId) stopTalking();
      };
      playbackSource = source;
      sayNote.textContent = "Speaking with Miso's offline voice.";
      source.start();
      return;
    } catch (error) {
      if (requestId !== speechRequestId) return;
      sayNote.textContent = `Miso's offline voice failed: ${error.message}`;
    }
  }

  if ("speechSynthesis" in window && availableVoices.length > 0) {
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.voice = availableVoices.find((voice) => voice.lang.toLowerCase().startsWith("en")) || availableVoices[0];
    utterance.pitch = 1.35;
    utterance.rate = 0.95;
    utterance.onend = stopTalking;
    utterance.onerror = (event) => {
      if (event.error !== "canceled" && event.error !== "interrupted") {
        sayNote.textContent = `Speech could not play (${event.error || "voice error"}).`;
      }
    };
    window.speechSynthesis.speak(utterance);
    sayNote.textContent = `Speaking with ${utterance.voice.name}.`;
    return;
  }

  stopTalking();
  if (location.protocol === "file:") {
    sayNote.textContent = "Start Miso's local voice: open a terminal in the talking-pet folder, run npm start, then open http://127.0.0.1:4173.";
  } else {
    sayNote.textContent = "Miso's voice server is unavailable. Restart it with npm start in the talking-pet folder.";
  }
}

async function updateVoiceStatus() {
  availableVoices = "speechSynthesis" in window ? window.speechSynthesis.getVoices() : [];
  try {
    const response = await fetch("/api/health");
    if (!response.ok) throw new Error(`Voice service returned ${response.status}.`);
    const health = await response.json();
    offlineVoiceReady = health.ready === true;
  } catch {
    offlineVoiceReady = false;
  }

  if (offlineVoiceReady) {
    sayNote.textContent = "Miso's offline voice is ready. Test it or type a message.";
    voiceTest.disabled = false;
  } else if (availableVoices.length > 0) {
    const voice = availableVoices.find((item) => item.lang.toLowerCase().startsWith("en")) || availableVoices[0];
    sayNote.textContent = `System voice ready: ${voice.name}.`;
    voiceTest.disabled = false;
  } else {
    sayNote.textContent = "Start the local voice: run npm start in the talking-pet folder, then open http://127.0.0.1:4173.";
    voiceTest.disabled = false;
  }
}

function stopTalking() {
  bubble.classList.remove("is-speaking");
  cat.classList.remove("is-talking");
}

function doAction(action) {
  window.clearTimeout(actionTimer);
  scene.classList.remove("is-playing", "is-happy");

  if (action === "treat") {
    happiness = Math.min(100, happiness + 12);
    energy = Math.min(100, energy + 5);
    say("Yum! Thank you for the treat!");
    animateClass(scene, "is-happy");
    setMood("Very happy");
  } else if (action === "play") {
    happiness = Math.min(100, happiness + 10);
    energy = Math.max(0, energy - 12);
    say("That was so much fun!");
    scene.classList.add("is-playing");
    animateClass(scene, "is-happy");
    setMood("Playtime!");
  } else {
    happiness = Math.min(100, happiness + 7);
    say("Purr… I like that.");
    animateClass(scene, "is-happy");
    setMood("Feeling loved");
  }

  setStats();
  actionTimer = window.setTimeout(() => setMood("Ready to play"), 2200);
}

sayForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const message = sayInput.value.trim();
  if (!message) {
    sayInput.focus();
    return;
  }
  say(message);
  setMood("Talking to you");
  sayInput.value = "";
  window.setTimeout(() => setMood("Ready to play"), 2600);
});

voiceTest.addEventListener("click", () => say("Hi! I'm Miso. Can you hear me?"));

document.querySelectorAll("[data-action]").forEach((button) => {
  button.addEventListener("click", () => doAction(button.dataset.action));
});

cat.addEventListener("click", () => {
  happiness = Math.min(100, happiness + 3);
  setStats();
  say("Heehee! That tickles.");
  setMood("Enjoying a pet");
  window.setTimeout(() => setMood("Ready to play"), 1800);
});

cat.addEventListener("animationend", (event) => {
  if (event.animationName === "happy-bounce") cat.classList.remove("is-blinking");
});

window.setInterval(() => {
  if (Math.random() > 0.55) {
    cat.classList.add("is-blinking");
    window.setTimeout(() => cat.classList.remove("is-blinking"), 160);
  }
}, 3200);

setStats();
updateVoiceStatus();
window.setTimeout(updateVoiceStatus, 500);
if ("speechSynthesis" in window) {
  window.speechSynthesis.addEventListener("voiceschanged", updateVoiceStatus);
}
