/** The name tried on the home page plaque, kept in this browser tab only, to fill in the activation form. */
const KEY = "ros-plaque-name";
export const PLAQUE_MAX = 60;
export function savePlaqueName(name: string) { try { const clean = name.trim(); if (clean) sessionStorage.setItem(KEY, clean); else sessionStorage.removeItem(KEY); } catch { /* storage unavailable: the form just starts empty */ } }
export function readPlaqueName(): string { try { return (sessionStorage.getItem(KEY) ?? "").slice(0, PLAQUE_MAX); } catch { return ""; } }
