/** Resolves when the opening loader has cleared, so animations don't play behind it. */
let done: () => void = () => {};
export const whenReady = new Promise<void>((resolve) => { done = resolve; });
export const setReady = () => done();
