/* =====================================================================
   CHUNK 2: VOICE ENGINE (Speech-to-Text Input & Read-Aloud Output)
   Handles browser microphone dictation (SpeechRecognition / webkitSpeechRecognition)
   and natural text-to-speech playback (window.speechSynthesis) cleanly.
   ===================================================================== */
(function () {
  "use strict";

  window.APP_CHUNKS = window.APP_CHUNKS || {};

  const SpeechRecognitionCtor =
    window.SpeechRecognition || window.webkitSpeechRecognition || null;
  const synthesis = window.speechSynthesis || null;

  let recognition = null;
  let isListening = false;

  function setStatus(message) {
    const statusEl = document.getElementById("voice-status");
    if (statusEl) {
      statusEl.textContent = message;
    }
  }

  function updateMicButton(listening) {
    const micBtn = document.getElementById("btn-mic");
    if (!micBtn) return;
    micBtn.classList.toggle("listening", listening);
    micBtn.setAttribute("aria-pressed", listening ? "true" : "false");
    const labelSpan = micBtn.querySelector("span");
    if (labelSpan) {
      labelSpan.textContent = listening ? "Listening... Tap to Stop" : "Tap to Speak";
    }
  }

  function stopSpeaking() {
    if (synthesis && synthesis.speaking) {
      synthesis.cancel();
    }
  }

  function speakText(text) {
    if (!text || !text.trim()) {
      setStatus("Nothing to read aloud yet.");
      return;
    }
    if (!synthesis || typeof window.SpeechSynthesisUtterance === "undefined") {
      setStatus("Read-aloud is not supported in this browser; please read the displayed cards.");
      return;
    }

    stopSpeaking();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-CA";
    utterance.rate = 0.98;
    utterance.pitch = 1.0;

    const voices = synthesis.getVoices ? synthesis.getVoices() : [];
    const preferredVoice =
      voices.find((v) => v.lang === "en-CA") ||
      voices.find((v) => v.lang && v.lang.startsWith("en-")) ||
      null;
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onstart = () => {
      setStatus("Reading answer aloud...");
    };
    utterance.onend = () => {
      setStatus("Finished reading aloud.");
    };
    utterance.onerror = () => {
      setStatus("Could not play audio; please read the text on screen.");
    };

    synthesis.speak(utterance);
  }

  function toggleDictation() {
    const textarea = document.getElementById("scenario-input");

    if (!SpeechRecognitionCtor) {
      setStatus("Voice typing isn't available in this browser—please type or tap a sample below.");
      if (textarea) textarea.focus();
      return;
    }

    if (isListening && recognition) {
      recognition.stop();
      return;
    }

    stopSpeaking();

    recognition = new SpeechRecognitionCtor();
    recognition.lang = "en-CA";
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    const startingText = textarea && textarea.value ? textarea.value.trim() : "";

    recognition.onstart = () => {
      isListening = true;
      updateMicButton(true);
      setStatus("Listening... speak clearly in English.");
    };

    recognition.onresult = (event) => {
      let interimTranscript = "";
      let finalTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      if (textarea) {
        const combined = [startingText, finalTranscript, interimTranscript]
          .filter(Boolean)
          .join(" ")
          .trim();
        textarea.value = combined;
      }

      if (interimTranscript) {
        setStatus(`Hearing: "${interimTranscript.trim()}"`);
      }
    };

    recognition.onerror = (event) => {
      isListening = false;
      updateMicButton(false);
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setStatus("Microphone permission was blocked—allow mic access or type your scenario.");
      } else if (event.error === "no-speech") {
        setStatus("No speech detected. Tap 'Tap to Speak' and try again.");
      } else {
        setStatus(`Voice input notice (${event.error}). You can type your scenario directly.`);
      }
    };

    recognition.onend = () => {
      isListening = false;
      updateMicButton(false);
      setStatus("Voice capture complete. Tap 'Check My Rights' or speak again.");
    };

    try {
      recognition.start();
    } catch (_err) {
      isListening = false;
      updateMicButton(false);
      setStatus("Could not start microphone—please type your scenario below.");
    }
  }

  function bindVoiceControls() {
    const micBtn = document.getElementById("btn-mic");
    const speakBtn = document.getElementById("btn-speak");

    if (micBtn) {
      micBtn.addEventListener("click", toggleDictation);
    }

    if (speakBtn) {
      speakBtn.addEventListener("click", () => {
        const resultsList = document.getElementById("results-list");
        const clarifyPanel = document.getElementById("clarification-panel");
        const scenarioInput = document.getElementById("scenario-input");

        if (resultsList && resultsList.innerText.trim() && resultsList.closest(".results-panel")?.classList.contains("active")) {
          speakText(resultsList.innerText);
        } else if (clarifyPanel && clarifyPanel.classList.contains("active")) {
          speakText(clarifyPanel.innerText);
        } else if (scenarioInput && scenarioInput.value.trim()) {
          speakText(scenarioInput.value);
        } else {
          setStatus("Type or speak a scenario first, or tap 'Check My Rights'.");
        }
      });
    }

    if (!SpeechRecognitionCtor) {
      setStatus("Typing mode ready (Browser voice dictation unavailable here).");
    }
  }

  window.APP_CHUNKS.voiceEngine = true;
  window.ONTARIO_NAVIGATOR_VOICE = {
    speakText,
    stopSpeaking,
    toggleDictation,
    isSupported: Boolean(SpeechRecognitionCtor || synthesis)
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindVoiceControls);
  } else {
    bindVoiceControls();
  }
})();
