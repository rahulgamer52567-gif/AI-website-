export function speakText(text: string, onStateChange?: (speaking: boolean) => void) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return;
  }

  // If already speaking, cancel
  if (window.speechSynthesis.speaking) {
    window.speechSynthesis.cancel();
    if (onStateChange) onStateChange(false);
    return;
  }

  // Strip markdown formatting characters for clean speech
  const cleanText = text
    .replace(/[#*`_~[\]()]/g, " ")
    .replace(/\n+/g, ". ")
    .slice(0, 3000); // safety length

  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.rate = 1.0;
  utterance.pitch = 1.0;

  utterance.onstart = () => {
    if (onStateChange) onStateChange(true);
  };

  utterance.onend = () => {
    if (onStateChange) onStateChange(false);
  };

  utterance.onerror = () => {
    if (onStateChange) onStateChange(false);
  };

  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}
