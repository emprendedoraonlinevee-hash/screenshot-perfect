import { normalizeState, type GameState } from '../game/model';

/** Clave de localStorage de la partida. Cambiar el sufijo implica migrar datos. */
export const SAVE_KEY = 'sunville_save_v1';

/** Lee la partida guardada en este navegador. Devuelve null si no hay o si está corrupta. */
export function loadLocalSave(now = Date.now()): GameState | null {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    return raw ? normalizeState(JSON.parse(raw), now) : null;
  } catch {
    return null;
  }
}

/** Escribe la partida en localStorage. Lanza error si el almacenamiento está lleno o bloqueado. */
export function saveLocalSave(state: GameState): void {
  window.localStorage.setItem(SAVE_KEY, JSON.stringify({ ...state, selected: null, remotePlayers: [] }));
}

/** Borra la partida local (reinicio). */
export function clearLocalSave(): void {
  try {
    window.localStorage.removeItem(SAVE_KEY);
  } catch {
    // Sin almacenamiento disponible: no hay nada que borrar.
  }
}
