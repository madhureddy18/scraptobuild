// Karna Vadha — Arjuna kills Karna (CINEMA_KIT cartoon demo, 29 Nov 2026). Narrator = Maddy's cloned voice (maddy2_te2). text = Tinglish subtitle (*word* = yellow).
// Source: Mahabharata, Karna Parva (Ganguli tr. sections 90-91): day 17; Krishna drives Arjuna, Shalya drives Karna; the earth swallows Karna's left wheel
// (a Brahmin's curse); he cannot recall the Brahmastra (Parashurama's curse); he asks Arjuna to wait by the rules of fair fight; Krishna asks where his
// righteousness was when Draupadi was insulted in the assembly and when the boy Abhimanyu was surrounded and slain; Arjuna fires the Anjalika arrow and
// strikes off Karna's head; a light rises from Karna's body and enters the sun. "Daanaveerudu" (great giver) is how Karna is remembered in Telugu tradition.
const LN = (id, omni, text, o = {}) => ({ who: 'narrator', id, text, say: omni, omni, gap: 0.45, ...o });
window.STB_LINES = [
  LN("hook", "మహాభారత యుద్ధంలో అతిపెద్ద వీరుడు కర్ణుడు... చివరికి ఎలా పడిపోయాడు?", "Mahaabhaaratha yuddhamlo athipedda veerudu Karnudu... chivariki *ela* padipoyaadu?"),
  LN("day", "పదిహేడో రోజు. కురుక్షేత్రంలో అర్జునుడు, కర్ణుడు ఎదురెదురుగా నిలిచారు.", "Padihedo roju. Kurukshethramlo *Arjunudu*, Karnudu edhurudhurugaa nilichaaru."),
  LN("drivers", "అర్జునుడి రథం నడిపింది శ్రీకృష్ణుడు. కర్ణుడి రథం నడిపింది శల్యుడు.", "Arjunudi ratham nadipindi *Srikrishnudu*. Karnudi ratham nadipindi Shalyudu."),
  LN("arrows", "బాణాలు వర్షంలా కురిశాయి... ఆకాశమే కనిపించలేదు!", "Baanaalu *varshamlaa* kurishaayi... aakaashame kanipinchaledu!"),
  LN("wheel", "అప్పుడే... కర్ణుడి రథ చక్రం భూమిలో కూరుకుపోయింది!", "Appude... Karnudi ratha *chakram* bhoomilo koorukupoyindi!"),
  LN("curse", "ఒక బ్రాహ్మణుడి శాపం అది. పరశురాముడి శాపంతో, బ్రహ్మాస్త్ర మంత్రం కూడా మర్చిపోయాడు.", "Oka braahmanudi *shaapam* adi. Parashuraamudi shaapamtho, Brahmaasthra manthram kooda marchipoyaadu."),
  LN("plea", "కర్ణుడు రథం దిగి అరిచాడు... అర్జునా, ఆగు! ఇది ధర్మం కాదు!", "Karnudu ratham dhigi arichaadu... Arjunaa, *aagu*! Idhi dharmam kaadu!"),
  LN("draupadi", "కృష్ణుడు అడిగాడు. ద్రౌపదిని సభలో అవమానించినప్పుడు, ఆ ధర్మం ఎక్కడ?", "Krishnudu adigaadu. *Draupadhini* sabhalo avamaaninchinappudu, aa dharmam ekkada?"),
  LN("abhi", "చిన్న అభిమన్యుడిని అందరూ కలిసి చంపినప్పుడు... ఆ ధర్మం ఎక్కడ?", "Chinna *Abhimanyudini* andharoo kalisi champinappudu... aa dharmam ekkada?"),
  LN("silent", "కర్ణుడు జవాబు చెప్పలేదు. మౌనంగా తల దించుకున్నాడు.", "Karnudu javaabu cheppaledu. *Mounamgaa* thala dhinchukunnaadu."),
  LN("anjalika", "అర్జునుడు అంజలికాస్త్రం సంధించాడు...", "Arjunudu *Anjalikaasthram* sandhinchaadu..."),
  LN("fall", "ఒక్క బాణం... సూర్యపుత్రుడు నేలకొరిగాడు.", "Okka baanam... *Sooryaputhrudu* nelakorigaadu."),
  LN("light", "అతని శరీరం నుంచి ఒక వెలుగు బయలుదేరి, సూర్యుడిలో కలిసిపోయింది.", "Athani shareeram nunchi oka *velugu* bayaludheri, sooryudilo kalisipoyindi."),
  LN("end", "గొప్ప దానవీరుడు... కానీ తప్పు వైపు నిలిచాడు.", "Goppa *daanaveerudu*... kaanee thappu vaipu nilichaadu."),
  LN("cta", "ఇంకా ఇలాంటి కథల కోసం... ఫాలో అవ్వండి!", "Inka ilaanti kathala kosam... *follow* avvandi!"),
].map(l => ({ ...l, omniSpeed: l.omniSpeed || 1.0 }));
if (!window.SCENE) window.SCENE = { lines: window.STB_LINES };
