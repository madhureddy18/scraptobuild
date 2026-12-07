// BOW-FIGHT TEST (7 Dec 2026): visuals + SFX only. Chariots circle, Arjuna draws and shoots (camera rides the arrow), arrows meet mid-air,
// fast exchange, Karna fights on foot beside his stuck chariot.
const LN = (id, omni, text, o = {}) => ({ who: 'narrator', id, text, say: omni, omni, gap: 0.0, ...o });
window.STB_LINES = ['charge', 'draw', 'track', 'clash', 'volley', 'foot'].map(id => LN(id, '', ''));
if (!window.SCENE) window.SCENE = { lines: window.STB_LINES };
