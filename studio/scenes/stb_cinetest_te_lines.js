// CINEMATIC LOOK TEST (4 Dec 2026): visuals only (no narration) — golden-hour haze, rim light, silhouettes, close-ups, mocap. 7 shots x 2.6 s.
const LN = (id, omni, text, o = {}) => ({ who: 'narrator', id, text, say: omni, omni, gap: 0.0, ...o });
window.STB_LINES = ['sun', 'profile', 'flag', 'krishna', 'bow', 'hand', 'wide'].map(id => LN(id, '', ''));
if (!window.SCENE) window.SCENE = { lines: window.STB_LINES };
