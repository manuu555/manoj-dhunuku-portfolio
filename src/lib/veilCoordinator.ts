type Listener = () => void;

let veilRevealed = false;
let heroSceneReady = false;

const revealListeners = new Set<Listener>();
const sceneReadyListeners = new Set<Listener>();

export function isVeilRevealed(): boolean {
  return veilRevealed;
}

export function signalVeilReveal(): void {
  if (veilRevealed) return;
  veilRevealed = true;
  for (const listener of Array.from(revealListeners)) {
    listener();
  }
  revealListeners.clear();
}

export function subscribeVeilReveal(listener: Listener): () => void {
  if (veilRevealed) {
    listener();
    return () => undefined;
  }
  revealListeners.add(listener);
  return () => {
    revealListeners.delete(listener);
  };
}

export function isVeilSceneReady(): boolean {
  return heroSceneReady;
}

export function signalVeilSceneReady(): void {
  if (heroSceneReady) return;
  heroSceneReady = true;
  for (const listener of Array.from(sceneReadyListeners)) {
    listener();
  }
  sceneReadyListeners.clear();
}

export function subscribeVeilSceneReady(listener: Listener): () => void {
  if (heroSceneReady) {
    listener();
    return () => undefined;
  }
  sceneReadyListeners.add(listener);
  return () => {
    sceneReadyListeners.delete(listener);
  };
}
