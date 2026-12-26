/** Resolves when the opening loader has cleared, so animations don't play behind it. */
let done: () => void = () => {};
export const whenReady = new Promise<void>((resolve) => { done = resolve; });
let ready = false;
/** True until the opening loader clears: the page was just opened or refreshed. */
export const justOpened = () => !ready;
export const setReady = () => { ready = true; done(); };

let web: Promise<void> = Promise.resolve();
/** The web between pages is up until this resolves. */
export const webUp = (until: Promise<void>) => { web = until; };
/** Nothing is covering the page: neither the opening loader nor the web between pages. */
export const whenClear = () => whenReady.then(() => web);

/** Set by components/PageWeb.tsx: covers the screen from the middle, calls `covered`, then tears open. */
export const burst: { run?: (covered: () => void) => Promise<void> } = {};
