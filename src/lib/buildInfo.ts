/** Údaje o sestavení doplňuje Vite při buildu (vite.config.ts). */
export const APP_VERSION: string = typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : '0';
export const BUILD_COMMIT: string = typeof __BUILD_COMMIT__ === 'string' ? __BUILD_COMMIT__ : 'dev';
const iso: string = typeof __BUILD_TIME__ === 'string' ? __BUILD_TIME__ : '';

/** Čas buildu v lokálním čase, např. „13. 12. 2026 9:41“. */
export const buildTimeLabel = (): string => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? 'neznámý' : d.toLocaleString('cs-CZ', { day: 'numeric', month: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
};
