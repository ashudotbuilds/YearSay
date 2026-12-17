// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DOOMSDAY_SOUND_STORAGE_KEY } from '../skins/skinConfig';
import { doomsdayAudio } from '../utils/doomsdayAudio';
import { useDoomsdaySound } from './useDoomsdaySound';

function createMockAudioContext() {
  const createAudioParam = () => ({
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
  });

  const oscNodes: Array<{ start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn> }> = [];

  const ctx = {
    state: 'running' as AudioContextState,
    sampleRate: 44100,
    currentTime: 0,
    destination: {},
    resume: vi.fn().mockResolvedValue(undefined),
    suspend: vi.fn().mockResolvedValue(undefined),
    close: vi.fn().mockImplementation(function (this: { state: string }) {
      this.state = 'closed';
      return Promise.resolve();
    }),
    createDynamicsCompressor: vi.fn(() => ({
      threshold: createAudioParam(),
      ratio: createAudioParam(),
      connect: vi.fn(),
    })),
    createGain: vi.fn(() => ({
      gain: createAudioParam(),
      connect: vi.fn(),
    })),
    createBiquadFilter: vi.fn(() => ({
      type: 'bandpass',
      frequency: createAudioParam(),
      Q: createAudioParam(),
      connect: vi.fn(),
    })),
    createBuffer: vi.fn((_channels: number, length: number) => ({
      getChannelData: () => new Float32Array(length),
    })),
    createBufferSource: vi.fn(() => ({
      buffer: null,
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
    })),
    createOscillator: vi.fn(() => {
      const node = {
        type: 'sine',
        frequency: createAudioParam(),
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
      };
      oscNodes.push(node);
      return node;
    }),
  };

  return { ctx, oscNodes };
}

describe('useDoomsdaySound', () => {
  let audioCtorSpy: ReturnType<typeof vi.fn>;
  let mockAudio: ReturnType<typeof createMockAudioContext>;

  beforeEach(() => {
    localStorage.clear();
    doomsdayAudio.dispose();
    mockAudio = createMockAudioContext();
    audioCtorSpy = vi.fn(() => mockAudio.ctx);
    vi.stubGlobal('AudioContext', audioCtorSpy);
  });

  afterEach(() => {
    doomsdayAudio.dispose();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('is muted by default and never creates AudioContext on mount or muted clicks', () => {
    const { result } = renderHook(() => useDoomsdaySound(true));

    expect(result.current.soundEnabled).toBe(false);
    expect(result.current.soundActive).toBe(false);
    expect(audioCtorSpy).not.toHaveBeenCalled();

    act(() => {
      result.current.playClick();
      result.current.playStamp();
    });

    expect(audioCtorSpy).not.toHaveBeenCalled();
  });

  it('also plays sound in normal theme when sound is enabled in localStorage', () => {
    localStorage.setItem(DOOMSDAY_SOUND_STORAGE_KEY, 'on');
    const { result } = renderHook(() => useDoomsdaySound(false));

    expect(result.current.soundEnabled).toBe(true);
    expect(result.current.soundActive).toBe(true);

    act(() => {
      result.current.playClick();
    });

    expect(audioCtorSpy).toHaveBeenCalledTimes(1);
    expect(mockAudio.oscNodes).toHaveLength(1);
  });

  it('initializes AudioContext on user toggle, enforces cooldown, and disposes on unmount', () => {
    let nowMs = 1000;
    vi.spyOn(performance, 'now').mockImplementation(() => nowMs);

    const { result, unmount } = renderHook(() => useDoomsdaySound(true));

    act(() => {
      result.current.toggleSound();
    });

    expect(result.current.soundEnabled).toBe(true);
    expect(localStorage.getItem(DOOMSDAY_SOUND_STORAGE_KEY)).toBe('on');
    expect(audioCtorSpy).toHaveBeenCalledTimes(1);
    // toggleSound in Doom mode triggers playDoomAwaken (3-oscillator chord)
    expect(mockAudio.oscNodes).toHaveLength(3);

    // First Doom gauntlet click at t=1000ms (1 sub + 2 metallic ring oscillators)
    act(() => {
      result.current.playClick();
    });
    expect(mockAudio.oscNodes).toHaveLength(6);

    // Second click 10ms later should be suppressed by 25ms cooldown
    nowMs += 10;
    act(() => {
      result.current.playClick();
    });
    expect(mockAudio.oscNodes).toHaveLength(6);

    // Third click after cooldown should fire
    nowMs += 30;
    act(() => {
      result.current.playClick();
    });
    expect(mockAudio.oscNodes).toHaveLength(9);

    unmount();
    expect(mockAudio.ctx.close).toHaveBeenCalledTimes(1);
  });
});
