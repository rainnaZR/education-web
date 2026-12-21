function speakWord(word: string): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = 'en-US';
    utterance.rate = 0.85;
    window.speechSynthesis.speak(utterance);
  } catch {
    // 浏览器不支持或朗读失败时静默忽略
  }
}

/**
 * 播放单词发音：优先使用单词配置的音频地址，未配置或播放失败时回退到浏览器朗读。
 *
 * @param word     单词
 * @param audioUrl 音频地址，可为空
 */
export function playWordPronunciation(word: string, audioUrl?: string | null): void {
  if (audioUrl) {
    const audio = new Audio(audioUrl);
    audio.play().catch(() => speakWord(word));
    return;
  }
  speakWord(word);
}
