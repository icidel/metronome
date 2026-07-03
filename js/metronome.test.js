const fs = require('fs');

beforeEach(() => {
    // Mock Web Audio Context
    window.AudioContext = jest.fn().mockImplementation(() => {
        return {
            currentTime: 0,
            createOscillator: jest.fn().mockImplementation(() => {
                return {
                    connect: jest.fn(),
                    frequency: { value: 0 },
                    start: jest.fn(),
                    stop: jest.fn()
                };
            }),
            destination: {}
        };
    });
    window.webkitAudioContext = window.AudioContext;

    // Mock canvas correctly for jsdom
    document.body.innerHTML = '<canvas id="canvas"></canvas>';

    // Important: we need to mock getContext on the prototype
    HTMLCanvasElement.prototype.getContext = jest.fn().mockReturnValue({
        clearRect: jest.fn(),
        fillRect: jest.fn(),
        fillText: jest.fn(),
        measureText: jest.fn().mockReturnValue({width: 10}),
        strokeStyle: '',
        lineWidth: 0
    });

    // Mock Worker
    window.Worker = jest.fn().mockImplementation(() => {
        return {
            postMessage: jest.fn(),
            onmessage: null
        };
    });

    // Read and evaluate metronome.js in the global scope
    const code = fs.readFileSync('./js/metronome.js', 'utf8');
    window.eval(code);
});

afterEach(() => {
    jest.resetModules();
});

test('metronome should be able to start and stop', () => {
    expect(typeof window.play).toBe('function');
    expect(typeof window.init).toBe('function');

    window.init();
    expect(window.audioContext).toBeDefined();

    // play
    window.play();
    expect(window.isPlaying).toBe(true);

    // stop
    window.play();
    expect(window.isPlaying).toBe(false);
});

test('isNotePlayable logic', () => {
    window.noteResolution = 0; // 16th
    expect(window.isNotePlayable(1)).toBe(true);

    window.noteResolution = 1; // 8th
    expect(window.isNotePlayable(1)).toBe(false);
    expect(window.isNotePlayable(2)).toBe(true);

    window.noteResolution = 2; // 4th
    expect(window.isNotePlayable(1)).toBe(false);
    expect(window.isNotePlayable(2)).toBe(false);
    expect(window.isNotePlayable(4)).toBe(true);
});

test('getPitchForBeat logic', () => {
    expect(window.getPitchForBeat(0)).toBe(880.0);
    expect(window.getPitchForBeat(16)).toBe(880.0);
    expect(window.getPitchForBeat(4)).toBe(440.0);
    expect(window.getPitchForBeat(8)).toBe(440.0);
    expect(window.getPitchForBeat(1)).toBe(220.0);
    expect(window.getPitchForBeat(5)).toBe(220.0);
});

test('scheduleNote logic', () => {
    window.init();
    window.noteResolution = 0;
    window.notesInQueue = [];
    window.scheduleNote(0, 0); // Should play high pitch
    window.scheduleNote(4, 0); // Should play med pitch
    window.scheduleNote(1, 0); // Should play low pitch
    expect(window.notesInQueue.length).toBe(3);
});
