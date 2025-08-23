/**
 * Utility for optional typing sound effects
 * Uses Web Audio API for lightweight, synthetic typing sounds
 */

class TypingSoundManager {
  private audioContext: AudioContext | null = null;
  private enabled = false;

  constructor() {
    // Initialize AudioContext only when needed
  }

  private initAudioContext() {
    if (!this.audioContext) {
      try {
        this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      } catch (e) {
        console.warn('Web Audio API not supported');
      }
    }
  }

  enable() {
    this.enabled = true;
    this.initAudioContext();
  }

  disable() {
    this.enabled = false;
  }

  playKeystroke(char?: string) {
    if (!this.enabled || !this.audioContext) return;

    try {
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      // Different frequencies for different character types
      let frequency = 400;
      if (char) {
        if (/[aeiou]/.test(char.toLowerCase())) frequency = 380; // vowels
        if (/[bcdfg]/.test(char.toLowerCase())) frequency = 420; // consonants
        if (/[0-9]/.test(char)) frequency = 440; // numbers
        if (/[.!?]/.test(char)) frequency = 360; // punctuation
        if (char === ' ') frequency = 320; // space
      }

      // Add slight randomization
      frequency += (Math.random() - 0.5) * 20;

      oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
      oscillator.type = 'triangle';

      // Quick envelope for click sound
      gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.1, this.audioContext.currentTime + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);

      oscillator.start(this.audioContext.currentTime);
      oscillator.stop(this.audioContext.currentTime + 0.1);
    } catch (e) {
      console.warn('Could not play typing sound:', e);
    }
  }

  // Cleanup method
  destroy() {
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}

export const typingSoundManager = new TypingSoundManager();
