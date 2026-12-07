// FIGHT + LIP-SYNC TEST (7 Dec 2026, Maddy: "make our reels with good animation and motions — walking, fighting, talking"):
// Quaternius Universal Animation Library 1+2 (CC0) clips on Arjuna + Karna via C.mocap (with travel), Rhubarb lip shapes on Arjuna's line.
// FILM: Karna walks in, Arjuna attacks with a sword combo, Karna blocks and counters, Arjuna's blow knocks him back; Arjuna speaks; Karna falls.
const LN = (id, omni, text, o = {}) => ({ who: 'narrator', id, text, say: omni, omni, gap: 0.0, ...o });
window.STB_LINES = [
  LN('walk', '', ''), LN('clash', '', ''), LN('counter', '', ''), LN('hit', '', ''),
  LN('talk', 'కృష్ణా, మనసు చాలా చంచలమైనది. బలమైనది, మొండిది. దాన్ని ఆపడం, గాలిని ఆపినంత కష్టం!', 'Krishnaa, manasu chaalaa *chanchalamainadi*. Balamainadi, mondidi. Daanni aapadam, gaalini aapinantha kashtam!', { who: 'arjuna' }),
  LN('fall', '', ''),
];
if (!window.SCENE) window.SCENE = { lines: window.STB_LINES };
