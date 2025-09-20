/**
 * Snake Game - Audio Management System
 * Handles all game audio including sound effects and background music
 */

import { AssetLoader } from './asset-loader.js';

export class AudioManager {
    constructor() {
        this.audioContext = null;
        this.masterVolume = 0.7;
        this.sfxVolume = 0.8;
        this.musicVolume = 0.5;
        this.isEnabled = true;
        this.isMuted = false;

        // Audio buffers for generated sounds
        this.audioBuffers = new Map();

        // Asset loading system
        this.assetLoader = new AssetLoader();

        // Audio asset cache
        this.audioAssets = new Map();

        // Initialize audio context
        this.initAudioContext();

        // Sound effect settings
        this.soundSettings = {
            eat: { frequency: 800, duration: 0.1, type: 'sine' },
            gameOver: { frequency: 200, duration: 0.5, type: 'sawtooth' },
            levelUp: { frequency: 600, duration: 0.3, type: 'triangle' },
            powerUp: { frequency: 1000, duration: 0.2, type: 'square' },
            buttonClick: { frequency: 400, duration: 0.05, type: 'sine' }
        };

        // Background music settings
        this.musicSettings = {
            enabled: true,
            currentTrack: null,
            tracks: [
                { name: 'ambient', bpm: 120, notes: ['C4', 'E4', 'G4', 'B4'] },
                { name: 'electronic', bpm: 140, notes: ['F3', 'A3', 'C4', 'E4'] },
                { name: 'chill', bpm: 90, notes: ['D4', 'F4', 'A4', 'C5'] }
            ]
        };
    }

    /**
     * Initialize audio context
     */
    initAudioContext() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.gainNode = this.audioContext.createGain();
            this.gainNode.connect(this.audioContext.destination);
            this.gainNode.gain.value = this.masterVolume;
        } catch (error) {
            console.warn('Web Audio API not supported:', error);
            this.isEnabled = false;
        }
    }

    /**
     * Play a sound effect
     */
    playSound(soundName, options = {}) {
        if (!this.isEnabled || this.isMuted) return;

        const settings = this.soundSettings[soundName];
        if (!settings) {
            console.warn(`Sound effect '${soundName}' not found`);
            return;
        }

        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);

            oscillator.frequency.value = settings.frequency;
            oscillator.type = settings.type;

            const now = this.audioContext.currentTime;
            const duration = options.duration || settings.duration;

            gainNode.gain.setValueAtTime(0, now);
            gainNode.gain.linearRampToValueAtTime(this.sfxVolume * 0.3, now + 0.01);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration);

            oscillator.start(now);
            oscillator.stop(now + duration);
        } catch (error) {
            console.warn('Error playing sound:', error);
        }
    }

    /**
     * Generate and play a complex sound effect
     */
    playComplexSound(soundName, options = {}) {
        if (!this.isEnabled || this.isMuted) return;

        try {
            const now = this.audioContext.currentTime;
            const duration = options.duration || 0.3;

            // Create multiple oscillators for richer sound
            const oscillators = [];
            const gainNodes = [];

            for (let i = 0; i < 3; i++) {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();

                oscillator.connect(gainNode);
                gainNode.connect(this.audioContext.destination);

                const baseFreq = options.frequency || 440;
                oscillator.frequency.value = baseFreq * (1 + i * 0.5);
                oscillator.type = ['sine', 'triangle', 'sawtooth'][i];

                gainNode.gain.setValueAtTime(0, now);
                gainNode.gain.linearRampToValueAtTime(this.sfxVolume * 0.1, now + 0.01);
                gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration);

                oscillators.push(oscillator);
                gainNodes.push(gainNode);
            }

            oscillators.forEach(osc => osc.start(now));
            oscillators.forEach(osc => osc.stop(now + duration));
        } catch (error) {
            console.warn('Error playing complex sound:', error);
        }
    }

    /**
     * Play background music
     */
    playBackgroundMusic(trackName = 'ambient') {
        if (!this.isEnabled || this.isMuted || !this.musicSettings.enabled) return;

        this.stopBackgroundMusic();

        try {
            const track = this.musicSettings.tracks.find(t => t.name === trackName);
            if (!track) return;

            this.musicSettings.currentTrack = trackName;
            this.generateBackgroundMusic(track);
        } catch (error) {
            console.warn('Error playing background music:', error);
        }
    }

    /**
     * Generate background music
     */
    generateBackgroundMusic(track) {
        const now = this.audioContext.currentTime;
        const noteDuration = 60 / track.bpm;

        track.notes.forEach((note, index) => {
            const noteTime = now + (index * noteDuration);

            // Create chord
            const frequencies = this.getChordFrequencies(note);

            frequencies.forEach((freq, chordIndex) => {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();

                oscillator.connect(gainNode);
                gainNode.connect(this.audioContext.destination);

                oscillator.frequency.value = freq;
                oscillator.type = 'sine';

                gainNode.gain.setValueAtTime(0, noteTime);
                gainNode.gain.linearRampToValueAtTime(this.musicVolume * 0.05, noteTime + 0.05);
                gainNode.gain.exponentialRampToValueAtTime(0.001, noteTime + noteDuration - 0.1);

                oscillator.start(noteTime);
                oscillator.stop(noteTime + noteDuration);
            });
        });

        // Schedule next iteration
        const loopTime = (track.notes.length * noteDuration) + 1;
        setTimeout(() => {
            if (this.musicSettings.currentTrack === track.name) {
                this.generateBackgroundMusic(track);
            }
        }, loopTime * 1000);
    }

    /**
     * Get chord frequencies for a root note
     */
    getChordFrequencies(rootNote) {
        const noteFrequencies = {
            'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23,
            'G4': 392.00, 'A4': 440.00, 'B4': 493.88,
            'C5': 523.25, 'D5': 587.33, 'E5': 659.25, 'F5': 698.46,
            'G5': 783.99, 'A5': 880.00, 'B5': 987.77,
            'F3': 174.61, 'A3': 220.00, 'C4': 261.63, 'E4': 329.63
        };

        const rootFreq = noteFrequencies[rootNote];
        if (!rootFreq) return [440]; // Default to A4

        // Major chord
        return [
            rootFreq,
            rootFreq * 1.25, // Major third
            rootFreq * 1.5   // Fifth
        ];
    }

    /**
     * Stop background music
     */
    stopBackgroundMusic() {
        this.musicSettings.currentTrack = null;
    }

    /**
     * Toggle audio on/off
     */
    toggleMute() {
        this.isMuted = !this.isMuted;
        if (this.isMuted) {
            this.gainNode.gain.value = 0;
        } else {
            this.gainNode.gain.value = this.masterVolume;
        }
        return this.isMuted;
    }

    /**
     * Set master volume
     */
    setMasterVolume(volume) {
        this.masterVolume = Math.max(0, Math.min(1, volume));
        if (!this.isMuted) {
            this.gainNode.gain.value = this.masterVolume;
        }
    }

    /**
     * Set SFX volume
     */
    setSFXVolume(volume) {
        this.sfxVolume = Math.max(0, Math.min(1, volume));
    }

    /**
     * Set music volume
     */
    setMusicVolume(volume) {
        this.musicVolume = Math.max(0, Math.min(1, volume));
    }

    /**
     * Enable/disable background music
     */
    toggleBackgroundMusic() {
        this.musicSettings.enabled = !this.musicSettings.enabled;
        if (!this.musicSettings.enabled) {
            this.stopBackgroundMusic();
        } else {
            this.playBackgroundMusic(this.musicSettings.currentTrack || 'ambient');
        }
        return this.musicSettings.enabled;
    }

    /**
     * Play eating sound
     */
    playEatSound(special = false) {
        if (special) {
            this.playComplexSound('powerUp', { frequency: 800, duration: 0.2 });
        } else {
            this.playSound('eat');
        }
    }

    /**
     * Play game over sound
     */
    playGameOverSound() {
        this.playComplexSound('gameOver', { frequency: 150, duration: 0.8 });
    }

    /**
     * Play level up sound
     */
    playLevelUpSound() {
        this.playComplexSound('levelUp', { frequency: 600, duration: 0.4 });
    }

    /**
     * Play button click sound
     */
    playButtonClickSound() {
        this.playSound('buttonClick');
    }

    /**
     * Play collision sound
     */
    playCollisionSound() {
        this.playComplexSound('gameOver', { frequency: 100, duration: 0.3 });
    }

    /**
     * Create white noise for special effects
     */
    createWhiteNoise(duration = 0.1) {
        if (!this.isEnabled || this.isMuted) return;

        try {
            const bufferSize = this.audioContext.sampleRate * duration;
            const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
            const data = buffer.getChannelData(0);

            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }

            const source = this.audioContext.createBufferSource();
            const gainNode = this.audioContext.createGain();

            source.buffer = buffer;
            source.connect(gainNode);
            gainNode.connect(this.audioContext.destination);

            gainNode.gain.setValueAtTime(this.sfxVolume * 0.1, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);

            source.start();
        } catch (error) {
            console.warn('Error creating white noise:', error);
        }
    }

    /**
     * Save audio settings to localStorage
     */
    saveSettings() {
        try {
            const settings = {
                masterVolume: this.masterVolume,
                sfxVolume: this.sfxVolume,
                musicVolume: this.musicVolume,
                isMuted: this.isMuted,
                musicEnabled: this.musicSettings.enabled
            };
            localStorage.setItem('snake-audio-settings', JSON.stringify(settings));
        } catch (error) {
            console.warn('Could not save audio settings:', error);
        }
    }

    /**
     * Load audio settings from localStorage
     */
    loadSettings() {
        try {
            const saved = localStorage.getItem('snake-audio-settings');
            if (saved) {
                const settings = JSON.parse(saved);
                this.masterVolume = settings.masterVolume || 0.7;
                this.sfxVolume = settings.sfxVolume || 0.8;
                this.musicVolume = settings.musicVolume || 0.5;
                this.isMuted = settings.isMuted || false;
                this.musicSettings.enabled = settings.musicEnabled !== false;

                this.gainNode.gain.value = this.isMuted ? 0 : this.masterVolume;
            }
        } catch (error) {
            console.warn('Could not load audio settings:', error);
        }
    }

    /**
     * Load audio asset with lazy loading
     */
    async loadAudioAsset(url, name) {
        try {
            if (this.audioAssets.has(name)) {
                return this.audioAssets.get(name);
            }

            const audio = await this.assetLoader.loadAsset(url, 'audio');
            this.audioAssets.set(name, audio);
            return audio;
        } catch (error) {
            console.error(`Failed to load audio asset ${name}:`, error);
            return null;
        }
    }

    /**
     * Play audio asset with lazy loading
     */
    async playAudioAsset(name, url, options = {}) {
        if (!this.isEnabled || this.isMuted) return;

        try {
            let audio = this.audioAssets.get(name);

            if (!audio) {
                audio = await this.loadAudioAsset(url, name);
                if (!audio) return;
            }

            // Clone the audio for concurrent playback
            const audioClone = audio.cloneNode();
            audioClone.volume = (options.volume !== undefined ? options.volume : this.sfxVolume) * this.masterVolume;

            if (options.loop) {
                audioClone.loop = true;
            }

            audioClone.play().catch(error => {
                console.warn('Error playing audio asset:', error);
            });

            return audioClone;
        } catch (error) {
            console.error('Error playing audio asset:', error);
        }
    }

    /**
     * Preload audio assets
     */
    async preloadAudioAssets(audioAssets) {
        try {
            const preloadPromises = audioAssets.map(asset =>
                this.loadAudioAsset(asset.url, asset.name)
            );
            return await Promise.allSettled(preloadPromises);
        } catch (error) {
            console.error('Error preloading audio assets:', error);
        }
    }

    /**
     * Get audio asset loading statistics
     */
    getAudioAssetStats() {
        return this.assetLoader.getAssetStats();
    }

    /**
     * Clear audio asset cache
     */
    clearAudioCache() {
        this.audioAssets.clear();
        this.assetLoader.clearCache();
    }

    /**
     * Get current audio state
     */
    getState() {
        return {
            isEnabled: this.isEnabled,
            isMuted: this.isMuted,
            masterVolume: this.masterVolume,
            sfxVolume: this.sfxVolume,
            musicVolume: this.musicVolume,
            musicEnabled: this.musicSettings.enabled,
            currentTrack: this.musicSettings.currentTrack,
            audioAssetsLoaded: this.audioAssets.size,
            assetStats: this.getAudioAssetStats()
        };
    }
}