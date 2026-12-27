// Lets React re-read localStorage after we (or another tab) change it
const EVENT = "vedvyas:store";

export function emitStoreChange(): void {
  window.dispatchEvent(new Event(EVENT));
}

export function subscribeToStore(onChange: () => void): () => void {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}
