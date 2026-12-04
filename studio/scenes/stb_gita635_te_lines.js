// Bhagavad Gita 6.34–35 — "the mind is restless like the wind" / "by practice and dispassion it can be held": phone and focus. 2nd Gita reel.
// FIRST REEL WITH CHARACTER VOICES (Maddy, 3 Dec 2026): Arjuna (Orus) asks in his own voice, Krishna (Charon) answers in his; narrator = Algenib.
// Source: Bhagavad Gita 6.34 (Arjuna: chanchalam hi manah Krishna… vayor iva sudushkaram) and 6.35 (asamshayam mahabaho… abhyasena tu kaunteya
// vairagyena cha grihyate) — text checked on IIT Kanpur Gita Supersite (heritage.iitk.ac.in/SBG/6.34, 6.35). Phone/study lessons are our application.
const LN = (id, omni, text, o = {}) => ({ who: 'narrator', id, text, say: omni, omni, gap: 0.3, ...o });
window.STB_LINES = [
  LN('hook', 'ఒక్క రీల్ చూద్దాం అని ఫోన్ తీశావు. గంట అయిపోయింది. చదవాల్సింది అలాగే ఉంది. తెలిసిన కథేగా?', 'Okka reel chooddaam ani phone theesaavu. Ganta aipoyindi. Chadavaalsindi alaage undi. *Telisina* kathegaa?', { gap: 0.35 }),
  LN('field', 'ఈ సమస్య ఈ రోజుది కాదు. కురుక్షేత్రంలో అర్జునుడు కూడా, సరిగ్గా ఇదే అడిగాడు.', 'Ee samasya ee rojudi kaadu. Kurukshethramlo *Arjunudu* kooda, sariggaa ide adigaadu.'),
  LN('arjuna', 'కృష్ణా, మనసు చాలా చంచలమైనది. బలమైనది, మొండిది. దాన్ని ఆపడం, గాలిని ఆపినంత కష్టం!', 'Krishnaa, manasu chaalaa *chanchalamainadi*. Balamainadi, mondidi. Daanni aapadam, gaalini aapinantha kashtam!', { who: 'arjuna', gap: 0.4 }),
  LN('wind', 'అంటే, అర్జునుడి లాంటి వీరుడు కూడా, తన మనసు ముందు నిస్సహాయంగా నిలబడ్డాడు.', 'Ante, Arjunudi laanti veerudu kooda, thana manasu mundu *nissahaayamgaa* nilabaddaadu.'),
  LN('smile', 'కృష్ణుడు కాదనలేదు. చిరునవ్వుతో ఒప్పుకున్నాడు. గీత ఆరో అధ్యాయం, ముప్పై ఐదో శ్లోకం.', 'Krishnudu kaadanaledu. *Chirunavvutho* oppukunnaadu. Geetha aaro adhyaayam, muppai aido shlokam.'),
  LN('shloka', 'అసంశయం మహాబాహో, మనో దుర్నిగ్రహం చలం. అభ్యాసేన తు కౌంతేయ, వైరాగ్యేణ చ గృహ్యతే.', 'Asamshayam mahaabaaho, mano durnigraham chalam. Abhyaasena thu Kaunteya, vairaagyena cha gruhyathe.', { who: 'krishna', gap: 0.45 }),
  LN('meaning', 'నిజమే అర్జునా, మనసును పట్టుకోవడం కష్టం. కానీ అభ్యాసంతో, వైరాగ్యంతో, అది నీ మాట వింటుంది.', 'Nijame Arjunaa, manasunu pattukovadam kashtam. Kaani *abhyaasamtho*, vairaagyamtho, adi nee maata vintundi.', { who: 'krishna' }),
  LN('two', 'ఇక్కడే రెండు మాటలు. అభ్యాసం అంటే, రోజూ కొంచెం కొంచెం ప్రాక్టీస్. వైరాగ్యం అంటే, అతుక్కుపోకుండా వదిలేయడం.', 'Ikkade rendu maatalu. Abhyaasam ante, roju konchem konchem *practice*. Vairaagyam ante, athukkupokundaa vadileyadam.'),
  LN('today', 'ఈ శ్లోకం మనకి చెప్పేది ఏంటంటే, ఒక్క రోజులో ఫోన్ వదిలేయలేం. రోజూ కొంచెం ప్రాక్టీస్ చేయాలి.', 'Ee shlokam manaki cheppedi entante, okka rojulo phone *vadileyalem*. Roju konchem practice cheyaali.'),
  LN('practice', 'ముందు ఇరవై ఐదు నిమిషాలు, ఫోన్ వేరే గదిలో పెట్టి చదువు. రేపు ముప్పై. అదే అభ్యాసం.', 'Mundu iravai aidu nimishaalu, phone vere gadilo petti chaduvu. Repu muppai. Ade *abhyaasam*.'),
  LN('detach', 'నోటిఫికేషన్ వచ్చిందని, వెంటనే చూడాల్సిన అవసరం లేదు. అదే వైరాగ్యం.', 'Notification vachindani, ventane choodaalsina avasaram ledu. Ade *vairaagyam*.'),
  LN('twist', 'ఇంకా ఆసక్తికరమైన విషయం ఏంటంటే, కృష్ణుడు మనసుని చంపేయమనలేదు. పట్టుకోవచ్చు అన్నాడు. రథం నడిపే వాడు, గుర్రాల్ని కళ్ళెంతో పట్టుకున్నట్టు.', 'Inka aasakthikaramaina vishayam entante, Krishnudu manasuni champeyamanaledu. *Pattukovachu* annaadu. Ratham nadipe vaadu, gurraalni kallemtho pattukunnattu.'),
  LN('takeaway', 'అందుకే ఈ రోజే మొదలుపెట్టు. ఒక్క అడుగు చాలు.', 'Anduke ee roje modalupettu. *Okka adugu* chaalu.'),
  LN('cta', 'ఇలాంటి గీతా సందేశాల కోసం, ఫాలో అవ్వండి!', 'Ilaanti Geetha sandeshaala kosam, *follow* avvandi!', { gap: 0.2 }),
].map(l => ({ ...l, omniSpeed: l.omniSpeed || 1.0 }));
if (!window.SCENE) window.SCENE = { lines: window.STB_LINES };
