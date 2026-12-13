// "బంగారు జింక" — Ramayanam Part 1. Valmiki Ramayana, Aranya Kanda (Maricha's past with Rama's arrow; the golden deer; "Ha Sita! Ha Lakshmana!"; Ravana as a sanyasi).
// The line Lakshmana draws (Lakshmana Rekha) is from later retellings, not Valmiki (said in the caption / first comment).
const LN = (id, omni, text, o = {}) => ({ who: 'narrator', id, text, say: omni, omni, gap: 0.3, ...o });
window.STB_LINES = [
  LN('hook', 'అది జింక కాదు.', 'Adi jinka *kaadu*.', { gap: 0.7 }),
  LN('panch', 'పంచవటి. సీతమ్మ కళ్ళ ముందు ఒక బంగారు జింక.', 'Panchavati. Seethamma kalla mundu oka *bangaru jinka*.', { gap: 0.35 }),
  LN('want', 'స్వామీ, ఆ జింక నాకు కావాలి.', 'Swami, aa jinka naaku *kaavali*.', { who: 'sita', gap: 0.4 }),
  LN('maaya', 'అన్నయ్యా, ఇది మాయలా ఉంది.', 'Annayya, idi *maayala* undi.', { who: 'lakshmana', gap: 0.3 }),
  LN('guard', 'సీతకి కాపలా ఉండు, లక్ష్మణా.', 'Seetaki *kaapala* undu, Lakshmana.', { who: 'rama', gap: 0.5 }),
  LN('chase', 'జింక పరిగెడుతోంది… రాముణ్ణి ఆశ్రమానికి దూరంగా తీసుకెళ్తోంది.', 'Jinka parigeduthondi… Ramunni aashramaniki *dooranga* teesukelthondi.', { gap: 0.5 }),
  LN('past', 'దీని అసలు పేరు మారీచుడు. చిన్నప్పుడే రాముడి బాణం రుచి చూశాడు.', 'Deeni asalu peru *Maareechudu*. Chinnappude Ramudi *baanam* ruchi chooshadu.', { gap: 0.3 }),
  LN('sent', 'అయినా మళ్ళీ వచ్చాడు… ఎందుకంటే రావణుడు పంపాడు.', 'Ayina malli vachadu… endukante *Ravanudu* pampadu.', { gap: 0.6 }),
  LN('cry', 'హా సీతా! హా లక్ష్మణా!', 'Haa *Seetha*! Haa *Lakshmana*!', { who: 'maricha', gap: 0.5 }),
  LN('plead', 'లక్ష్మణా, మీ అన్నయ్య ప్రమాదంలో ఉన్నారు, వెళ్ళు!', 'Lakshmana, mee annayya *pramaadamlo* unnaru, vellu!', { who: 'sita', gap: 0.35 }),
  LN('line', 'లక్ష్మణుడు ఒక గీత గీసి వెళ్ళాడు.', 'Lakshmanudu oka *geetha* geesi velladu.', { gap: 0.7 }),
  LN('bhiksha', 'భిక్షాం దేహి.', '*Bhikshaam* dehi.', { who: 'sanyasi', gap: 1.0 }),
  LN('reveal', 'ఆ సన్యాసి ఎవరో తెలుసా?… రావణుడు.', 'Aa sanyasi evaro telusa?… *Ravanudu*.', { gap: 2.6, cut: true }),
];
if (!window.SCENE) window.SCENE = { lines: window.STB_LINES };
