/** Resolves when the opening loader has cleared, so animations don't play behind it. */
let done: () => void = () => {};
export const whenReady = new Promise<void>((resolve) => { done = resolve; });
let ready = false;
/** True until the opening loader clears: the page was just opened or refreshed. */
export const justOpened = () => !ready;
export const setReady = () => { ready = true; done(); };
