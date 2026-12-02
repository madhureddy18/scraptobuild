// Bhagavad Gita 2.47 — "karmanye vadhikaraste": exam/job result tension. First Gita reel (Gita and mythology alternate from 9 Dec 2026).
// Narrator = Gemini TTS voice Algenib (one take). text = Tinglish subtitle (*word* = yellow).
// Source: Bhagavad Gita 2.47 (Sankhya Yoga; Mahabharata, Bhishma Parva) — text checked on IIT Kanpur Gita Supersite (heritage.iitk.ac.in/SBG/2.47):
// "To work alone you have the right, and not to the fruits. Do not be impelled by the fruits of work. Nor have attachment to inaction."
// Context: Arjuna lets the Gandiva slip and sits down in the chariot (1.30, 1.47); Krishna answers "as if smiling" (2.10). The exam/job lesson is our application, said as such.
const LN = (id, omni, text, o = {}) => ({ who: 'narrator', id, text, say: omni, omni, gap: 0.3, ...o });
window.STB_LINES = [
  LN('hook', 'ఎగ్జామ్ రాశావు. రిజల్ట్ ఇంకా రాలేదు. రాత్రి నిద్ర పట్టట్లేదు. ఈ టెన్షన్ కి, భగవద్గీతలో ఒక సమాధానం ఉంది.', 'Exam raashaavu. Result inka raaledu. Raathri nidra pattatledu. Ee *tension* ki, Bhagavadgeethalo oka samaadhaanam undi.', { gap: 0.35 }),
  LN('field', 'కురుక్షేత్రం. యుద్ధం మొదలవ్వబోతోంది. రెండు సైన్యాల మధ్య, అర్జునుడి రథం ఆగింది.', '*Kurukshethram*. Yuddham modalavvabothondi. Rendu sainyaala madhya, Arjunudi ratham aagindi.'),
  LN('sit', 'ఎదురుగా సొంత వాళ్ళను చూసి, అర్జునుడు విల్లు కింద పెట్టేశాడు. నేను యుద్ధం చేయను అని, రథంలో కూలబడిపోయాడు.', 'Edurugaa sontha vaallanu choosi, Arjunudu villu kinda pettesaadu. Nenu yuddham *cheyanu* ani, rathamlo koolabadipoyaadu.'),
  LN('fear', 'యుద్ధం వల్ల ఏం జరుగుతుందో అనే బాధతో, చేయాల్సిన పనినే వదిలేయాలనుకున్నాడు.', 'Yuddham valla em jaruguthundo ane *baadhatho*, cheyaalsina panine vadileyaalanukunnaadu.'),
  LN('krishna', 'అప్పుడు కృష్ణుడు చిరునవ్వుతో, ఒక మాట చెప్పాడు. అదే గీత రెండో అధ్యాయం, నలభై ఏడో శ్లోకం.', 'Appudu Krishnudu *chirunavvutho*, oka maata cheppaadu. Ade Geetha rendo adhyaayam, nalabhai edo shlokam.'),
  LN('shloka', 'కర్మణ్యేవాధికారస్తే, మా ఫలేషు కదాచన. మా కర్మఫలహేతుర్భూః, మా తే సంగోస్త్వకర్మణి.', 'Karmanyevaadhikaaraste, maa phaleshu kadaachana. Maa karmaphalaheturbhooh, maa the sangostvakarmani.', { gap: 0.45 }),
  LN('meaning', 'అంటే, నీ హక్కు పని చేయడం వరకే. దాని ఫలితం మీద కాదు.', 'Ante, nee hakku *pani* cheyadam varake. Daani phalitham meeda kaadu.'),
  LN('meaning2', 'ఫలితం కోసమే పని చేయకు. అలా అని, పని చేయడం మానేయకు కూడా.', 'Phalitham kosame pani cheyaku. Alaa ani, pani cheyadam *maaneyaku* kooda.'),
  LN('today', 'ఈ శ్లోకం మనకి చెప్పేది ఏంటంటే, ఎగ్జామ్ లో నీ చేతిలో ఉన్నది, చదవడం, రాయడం మాత్రమే.', 'Ee shlokam manaki cheppedi entante, exam lo nee chethilo unnadi, *chadavadam*, raayadam maathrame.'),
  LN('marks', 'మార్కులు, పేపర్ దిద్దే వాళ్ళు, పోటీ, ఇవేవీ నీ చేతిలో లేవు. వాటి గురించే ఆలోచిస్తే, టెన్షన్ తప్ప ఏమీ రాదు.', 'Maarkulu, paper didde vaallu, poti, ivevee nee chethilo levu. Vaati gurinche aalochisthe, *tension* thappa emee raadu.'),
  LN('job', 'జాబ్ లో కూడా అంతే. హైక్, ప్రమోషన్ నీ చేతిలో లేవు. కానీ నీ పని క్వాలిటీ, పూర్తిగా నీ చేతిలోనే.', 'Job lo kooda anthe. Hike, promotion nee chethilo levu. Kaani nee pani *quality*, poorthigaa nee chethilone.'),
  LN('twist', 'ఇంకా ఆసక్తికరమైన విషయం ఏంటంటే, ఫలితం మీద భయం తగ్గితే, పని ఇంకా బాగా చేస్తాం.', 'Inka aasakthikaramaina vishayam entante, phalitham meeda *bhayam* thaggithe, pani inka baagaa chesthaam.'),
  LN('takeaway', 'అందుకే, ఈ రోజు చేయాల్సిన పని పూర్తిగా చెయ్. రిజల్ట్ గురించి రాత్రంతా ఆలోచించకు.', 'Anduke, ee roju cheyaalsina pani *poorthigaa* chey. Result gurinchi raathranthaa aalochinchaku.'),
  LN('cta', 'ఇలాంటి గీతా సందేశాల కోసం, ఫాలో అవ్వండి!', 'Ilaanti Geetha sandeshaala kosam, *follow* avvandi!', { gap: 0.2 }),
].map(l => ({ ...l, omniSpeed: l.omniSpeed || 1.0 }));
if (!window.SCENE) window.SCENE = { lines: window.STB_LINES };
