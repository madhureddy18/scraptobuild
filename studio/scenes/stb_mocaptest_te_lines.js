// MOCAP TEST (4 Dec 2026): real motion capture (CMU) on Arjuna + Krishna — same two voice lines as the Gita 6.35 reel.
const LN = (id, omni, text, o = {}) => ({ who: 'narrator', id, text, say: omni, omni, gap: 0.3, ...o });
window.STB_LINES = [
  LN('arjuna', 'కృష్ణా, మనసు చాలా చంచలమైనది. బలమైనది, మొండిది. దాన్ని ఆపడం, గాలిని ఆపినంత కష్టం!', 'Krishnaa, manasu chaalaa *chanchalamainadi*. Balamainadi, mondidi. Daanni aapadam, gaalini aapinantha kashtam!', { who: 'arjuna', gap: 0.4 }),
  LN('krishna', 'నిజమే అర్జునా, మనసును పట్టుకోవడం కష్టం. కానీ అభ్యాసంతో, వైరాగ్యంతో, అది నీ మాట వింటుంది.', 'Nijame Arjunaa, manasunu pattukovadam kashtam. Kaani *abhyaasamtho*, vairaagyamtho, adi nee maata vintundi.', { who: 'krishna' }),
].map(l => ({ ...l, omniSpeed: 1.0 }));
if (!window.SCENE) window.SCENE = { lines: window.STB_LINES };
