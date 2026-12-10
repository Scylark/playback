import { summarize } from './index.js';
/**
 * window.Playback: the API itself, so a page can call Playback.init(), Playback.optIn(), Playback.status() and
 * the rest. The module's named exports are on it too (Playback.Playback, Playback.default, Playback.summarize),
 * as they were when window.Playback was the module namespace. The methods don't use `this`, so these
 * copies are the same functions.
 */
declare const api: {
    Playback: {
        init(config?: import("./types.js").PlaybackConfig): void;
        connect(config: import("./types.js").RemoteConfig): void;
        optIn(): void;
        optOut(): void;
        isRecording(): boolean;
        status(): import("./gate.js").PlaybackStatus;
        track(name: string, props?: Record<string, unknown>): void;
        flush(): Promise<void>;
        getSessionId(): string;
        openPanel(): Promise<void>;
        closePanel(): void;
        exportJSON(): void;
        exportCSV(): void;
        exportAI(): void;
        destroy(): void;
    };
    default: {
        init(config?: import("./types.js").PlaybackConfig): void;
        connect(config: import("./types.js").RemoteConfig): void;
        optIn(): void;
        optOut(): void;
        isRecording(): boolean;
        status(): import("./gate.js").PlaybackStatus;
        track(name: string, props?: Record<string, unknown>): void;
        flush(): Promise<void>;
        getSessionId(): string;
        openPanel(): Promise<void>;
        closePanel(): void;
        exportJSON(): void;
        exportCSV(): void;
        exportAI(): void;
        destroy(): void;
    };
    summarize: typeof summarize;
    init(config?: import("./types.js").PlaybackConfig): void;
    connect(config: import("./types.js").RemoteConfig): void;
    optIn(): void;
    optOut(): void;
    isRecording(): boolean;
    status(): import("./gate.js").PlaybackStatus;
    track(name: string, props?: Record<string, unknown>): void;
    flush(): Promise<void>;
    getSessionId(): string;
    openPanel(): Promise<void>;
    closePanel(): void;
    exportJSON(): void;
    exportCSV(): void;
    exportAI(): void;
    destroy(): void;
};
export default api;
