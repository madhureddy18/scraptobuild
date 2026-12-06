// FILM: Kartavirya's sons steal the sage's calf, so Parashurama cuts down the thousand-armed king; the sons kill his father Jamadagni in revenge,
//       so Parashurama clears the earth of Kshatriyas twenty-one times and fills five lakes at Samantapanchaka.
// CHANGE: his ancestors stop him, he lowers the axe, the lakes become holy — and that same ground is where Kurukshetra is fought, ages later.
// THE TRANSITION TO SEE: the crimson lakes turning still and clear, then the armies of Kurukshetra appearing on the same plain.
// Sources: Mahabharata, Shanti Parva ch. 49 (Kartavirya, Dattatreya's boon of a thousand arms, his sons take the calf of Jamadagni's homa cow,
// Rama cuts off the arms, the sons behead Jamadagni, Rama vows and makes the earth "destitute of Kshatriyas thrice seven times");
// Adi Parva ch. 2 (at Samanta-panchaka Rama made five lakes of blood and offered oblations to his ancestors; Richika and the ancestors appear,
// grant his wish that the lakes become holy, and ask him to be pacified; the Kuru–Pandava war was fought at Samanta-panchaka). KM Ganguli translation.
// Parashurama's vow and Richika's line are dramatised from those passages.
const LN = (id, omni, text, o = {}) => ({ who: 'narrator', id, text, say: omni, omni, gap: 0.3, ...o });
window.STB_LINES = [
  LN('hook', 'కురుక్షేత్ర యుద్ధానికి ముందే, అదే నేల మీద ఐదు రక్తపు సరస్సులు ఉండేవని తెలుసా?', 'Kurukshetra yuddhaaniki munde, ade nela meeda aidu *raktapu sarassulu* undevani telusa?', { gap: 0.35 }),
  LN('axe', 'వాటిని నింపింది ఒకే ఒక్క మనిషి. పరశురాముడు.', 'Vaatini nimpindi oke okka manishi. *Parashuramudu*.'),
  LN('king', 'మహాభారతం శాంతి పర్వం ప్రకారం, మాహిష్మతి రాజు కార్తవీర్యార్జునుడికి, దత్తాత్రేయుడి వరంతో వెయ్యి చేతులు.', 'Mahabharatam Shanti Parvam prakaaram, Mahishmati raju Kartaviryarjunudiki, Dattatreyudi varamtho *veyyi chetulu*.'),
  LN('calf', 'ఆ రాజు కొడుకులు, జమదగ్ని మహర్షి ఆశ్రమం నుంచి, హోమధేనువు దూడని ఎత్తుకెళ్ళారు.', 'Aa raju kodukulu, Jamadagni maharshi aashramam nunchi, homadhenuvu *dooda*ni ettukellaaru.'),
  LN('return', 'పరశురాముడు, శివుడు ఇచ్చిన గొడ్డలి పట్టుకుని, ఒక్కడే వెళ్ళాడు.', 'Parashuramudu, Shivudu ichina *goddali* pattukuni, okkade vellaadu.'),
  LN('arms', 'వెయ్యి చేతులు ఉన్న రాజుకి, ఒక్క చెయ్యి కూడా మిగల్లేదు.', 'Veyyi chetulu unna raajuki, okka cheyyi kooda *migalledu*.'),
  LN('twist', 'ఇక్కడే ట్విస్ట్. రాజు కొడుకులు తిరిగొచ్చి, <whispers> ధ్యానంలో ఉన్న జమదగ్నిని చంపేశారు.', 'Ikkade twist. Raju kodukulu thirigochi, dhyaanamlo unna *Jamadagni*ni champeshaaru.', { gap: 0.35 }),
  LN('vow', 'నా తండ్రి మీద ఒట్టు. ఈ భూమిని క్షత్రియులు లేకుండా చేస్తా!', 'Naa thandri meeda ottu. Ee bhoomini *kshatriyulu* lekundaa chesthaa!', { who: 'parashurama', gap: 0.45 }),
  LN('times', 'ఒక్కసారి కాదు. ఇరవై ఒక్క సార్లు!', 'Okkasaari kaadu. *Iravai okka* saarlu!', { gap: 0.4 }),
  LN('lakes', 'సమంతపంచకం దగ్గర, ఆ రక్తంతో ఐదు సరస్సులు నిండాయి. వాటితోనే తర్పణం ఇచ్చాడు.', 'Samanthapanchakam daggara, aa rakthamtho aidu sarassulu nindaayi. Vaatithone *tharpanam* ichaadu.'),
  LN('ancestors', 'అప్పుడు అతని పూర్వీకులు ప్రత్యక్షమయ్యారు.', 'Appudu athani *poorveekulu* prathyakshamayyaaru.'),
  LN('richika', 'చాలు రామా. ఇక శాంతించు.', 'Chaalu Raamaa. Ika *shaanthinchu*.', { who: 'richika', gap: 0.4 }),
  LN('lower', 'రాముడు గొడ్డలి దించాడు. ఆ సరస్సులు పుణ్య తీర్థాలుగా మారాయి.', 'Raamudu goddali dinchaadu. Aa sarassulu *punya theerthaalu*gaa maaraayi.', { gap: 0.4 }),
  LN('reveal', 'షాక్ ఏంటంటే, యుగాల తర్వాత అదే నేల మీద, కౌరవులు పాండవులు యుద్ధం చేశారు. ఆ నేలే, కురుక్షేత్రం!', 'Shock entante, yugaala tharvaatha ade nela meeda, Kauravulu Paandavulu yuddham chesaaru. Aa nele, *Kurukshetram*!'),
  LN('cta', 'ఇంకా ఇలాంటి కథల కోసం, ఫాలో అవ్వండి!', 'Inka ilaanti kathala kosam, *follow* avvandi!', { gap: 0.2 }),
].map(l => ({ ...l, omniSpeed: l.omniSpeed || 1.0 }));
if (!window.SCENE) window.SCENE = { lines: window.STB_LINES };
