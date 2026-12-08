// "లంకకు నిప్పు ఇచ్చింది ఎవరు?" — Valmiki Ramayana, Sundara Kanda, Sargas 41–55 (8 Dec 2026, Maddy's shot-by-shot brief).
// FILM: Ravana's two fingers order fire, so the fire meant to shame Hanuman's tail becomes the fire that burns Lanka.
// CHANGE: the same ringed hand that gave the order loses its grip as the city's firelight reaches it; only Sita's grove stays untouched.
// THE TRANSITION TO SEE: Hanuman discovering the flame is cool (beat 11) → crossing the rooftops (beat 12).
// Sources: Sundara Kanda 41 (Ashoka grove destroyed), 42–44 (rakshasas sent), 47 (Akshakumara killed), 48 (Indrajit's Brahmastra; Hanuman lets himself be bound
// to meet Ravana), 51 (Hanuman's counsel: return Sita), 52 (Ravana orders death; Vibhishana: killing an envoy is against dharma), 53 (tail set on fire; Sita
// prays to Agni to be cool to Hanuman), 54 (Lanka burned house to house), 55 (Sita unharmed).
const LN = (id, omni, text, o = {}) => ({ who: 'narrator', id, text, say: omni, omni, gap: 0.3, ...o });
window.STB_LINES = [
  LN('hook', 'హనుమంతుడు లంకని కాల్చింది కోపంతో అని అనుకుంటారు. కానీ ఆ నిప్పు ఇచ్చింది రావణుడే అని తెలుసా?', 'Hanumanthudu Lankani kaalchindi kopamtho ani anukuntaaru. Kaani aa nippu ichindi *Raavanude* ani telusa?', { gap: 0.35 }),
  LN('grove', 'వాల్మీకి సుందరకాండ ప్రకారం, సీతమ్మని చూశాక, హనుమ అశోకవనాన్ని ధ్వంసం చేశాడు.', 'Valmiki Sundarakaanda prakaaram, Seethammani choosaaka, Hanuma *Ashokavanaanni* dhwamsam chesaadu.'),
  LN('why', 'ఎందుకంటే, శత్రువు బలం ఎంతో తెలుసుకోవాలి.', 'Endukante, shathruvu *balam* entho thelusukovaali.'),
  LN('aksha', 'వచ్చిన రాక్షసుల్ని, రావణుడి కొడుకు అక్షకుమారుడిని కూడా ఓడించాడు.', 'Vachina raakshasulni, Raavanudi koduku *Akshakumaarudini* kooda odinchaadu.'),
  LN('brahma', 'చివరికి ఇంద్రజిత్తు బ్రహ్మాస్త్రం వేశాడు. హనుమ కావాలనే కట్టుబడ్డాడు, రావణుడిని కలవాలని.', 'Chivariki Indrajith *Brahmaasthram* vesaadu. Hanuma *kaavaalane* kattubaddaadu, Raavanudini kalavaalani.'),
  LN('sabha', 'రావణుడి సభలో, హనుమ భయం లేకుండా చెప్పాడు.', 'Raavanudi sabhalo, Hanuma *bhayam lekundaa* cheppaadu.'),
  LN('warn', 'సీతమ్మని రాముడికి అప్పగించు. <short pause> లేకపోతే లంకే మిగలదు!', 'Seethammani Raamudiki appaginchu. Lekapothe *Lanke* migaladu!', { who: 'hanuman', gap: 0.85 }),
  LN('vibhi', 'రావణుడు చంపమన్నాడు. కానీ విభీషణుడు, దూతని చంపడం ధర్మం కాదు అన్నాడు.', 'Raavanudu champamannaadu. Kaani Vibheeshanudu, doothani champadam *dharmam kaadu* annaadu.', { gap: 0.45 }),
  LN('command', 'కోతికి తోకే గర్వం. దానికి నిప్పు పెట్టండి!', 'Kothiki *thoke* garvam. Daaniki *nippu* pettandi!', { who: 'ravana', gap: 0.4 }),
  LN('twist', 'ఇక్కడే ట్విస్ట్. సీతమ్మ అగ్నిదేవుడిని ప్రార్థించింది, హనుమకి చల్లగా ఉండమని.', 'Ikkade *twist*. Seethamma Agnidevudini praarthinchindi, Hanumaki *challagaa* undamani.', { gap: 0.9 }),
  LN('cool', 'తోక మండుతోంది. <short pause> కానీ హనుమకి మంచులా చల్లగా ఉంది.', 'Thoka mandutondi. Kaani Hanumaki *manchulaa* challagaa undi.', { gap: 0.4 }),
  LN('roofs', 'అంతే. ఇంటి మీద నుంచి ఇంటికి దూకుతూ, ఆ నిప్పుతోనే లంకని కాల్చేశాడు.', 'Anthe. Inti meeda nunchi intiki dookuthoo, aa *nipputhone* Lankani kaalchesaadu.', { gap: 0.5 }),
  LN('safe', 'కానీ సీతమ్మ ఉన్న చోటే, నిప్పు తాకలేదు.', 'Kaani Seethamma unna chote, nippu *thaakaledu*.', { gap: 0.45 }),
  LN('ante', 'అంటే, రావణుడు ఇచ్చిన శిక్షే, లంకకి శిక్ష అయ్యింది!', 'Ante, Raavanudu ichina *shikshaye*, Lankaki shiksha ayyindi!', { gap: 0.4 }),
  LN('cta', 'ఇంకా ఇలాంటి కథల కోసం, ఫాలో అవ్వండి!', 'Inka ilaanti kathala kosam, *follow* avvandi!', { gap: 0.4 }),
];
if (!window.SCENE) window.SCENE = { lines: window.STB_LINES };
