// Saving. Works even where storage is blocked (then it lasts until the page closes).
const mem = {};
export const store = {
  get(k, or) { try { const v = localStorage.getItem("bf." + k); return v === null ? (k in mem ? mem[k] : or) : JSON.parse(v); } catch { return k in mem ? mem[k] : or; } },
  set(k, v) { mem[k] = v; try { localStorage.setItem("bf." + k, JSON.stringify(v)); return true; } catch { return false; } },
  del(k) { delete mem[k]; try { localStorage.removeItem("bf." + k); } catch { } },
  wipe() { for (const k in mem) delete mem[k]; try { Object.keys(localStorage).filter(k => k.startsWith("bf.")).forEach(k => localStorage.removeItem(k)); } catch { } },
};
