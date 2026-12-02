// Narasimha Part 2/3 — Prahlada can't be killed (Telugu daily reel, batch 22 Nov 2026). Narrator = Gemini TTS voice Algenib (one take), MODERN EXPLAINER rewrite 2 Dec 2026. text = Tinglish subtitle (*word* = yellow).
// Source: Bhagavata Purana, Canto 7 ch. 5 & 7 (Indra seizes Kayadhu, Narada protects her in his ashram where the unborn Prahlada hears Narada's teaching; Prahlada's answer on his father's lap; the attempts to kill him: weapons, elephants, serpents, cliff, poison, fire, all fail). Series Narasimha 2/3.
const LN = (id, omni, text, o = {}) => ({ who: 'narrator', id, text, say: omni, omni, gap: 0.45, ...o });
window.STB_LINES = [
  LN("recap", "నిన్న చూశాం. హిరణ్యకశిపుడికి దాదాపు చావే లేని వరం వచ్చింది. మరి అతని కొడుకే విష్ణు భక్తుడు ఎలా అయ్యాడు?", "Ninna choosaam. Hiranyakashipudiki daadaapu *chaave* leni varam vachindi. Mari athani koduke Vishnu bhakthudu elaa ayyaadu?"),
  LN("kayadhu", "అతను తపస్సులో ఉన్నప్పుడు, ఇంద్రుడు అతని భార్య కయాధును ఎత్తుకెళ్ళాడు.", "Athanu thapassulo unnappudu, Indrudu athani bhaarya *Kayaadhunu* etthukellaadu."),
  LN("narada", "నారదుడు ఆమెను కాపాడి, తన ఆశ్రమంలో ఉంచాడు. అప్పుడు ఆమె గర్భవతి.", "*Naaradudu* aamenu kaapaadi, thana aashramamlo unchaadu. Appudu aame garbhavathi."),
  LN("womb", "ఇక్కడే ఆసక్తికరమైన విషయం. నారదుడు చెప్పిన విష్ణు కథలన్నీ, కడుపులో ఉన్న బిడ్డ విన్నాడు. ఆ బిడ్డే ప్రహ్లాదుడు!", "Ikkade aasakthikaramaina vishayam. Naaradudu cheppina Vishnu kathalanni, kadupulo unna bidda vinnaadu. Aa bidde *Prahlaadudu*!"),
  LN("school", "గురుకులంలో గురువులు ఏం నేర్పినా, ప్రహ్లాదుడు చెప్పేది ఒక్కటే. నారాయణ!", "Gurukulamlo guruvulu em nerpinaa, Prahlaadudu cheppedi okkate. *Naaraayana*!"),
  LN("lap", "ఒక రోజు తండ్రి ఒడిలో కూర్చోబెట్టుకుని అడిగాడు. నాన్నా, నువ్వు నేర్చుకున్నదాంట్లో బెస్ట్ విషయం ఏంటి?", "Oka roju thandri odilo koorchobettukuni adigaadu. Naannaa, nuvvu nerchukunnadaantlo *best* vishayam enti?"),
  LN("answer", "విష్ణువుని నమ్మడమే అన్నిటికంటే గొప్ప విద్య, నాన్నా!", "*Vishnuvuni* nammadame annitikante goppa vidya, naannaa!"),
  LN("rage", "తన శత్రువు పేరు, సొంత కొడుకు నోట్లో! హిరణ్యకశిపుడు అరిచాడు. వీడిని చంపేయండి!", "Thana shathruvu peru, sontha koduku notlo! Hiranyakashipudu arichaadu. Veedini *champeyandi*!"),
  LN("spears", "రాక్షసులు శూలాలతో పొడిచారు. ఒక్క గాయం కూడా కాలేదు!", "Raakshasulu shoolaalatho podichaaru. Okka *gaayam* kooda kaaledu!"),
  LN("eleph", "పెద్ద ఏనుగులతో తొక్కించారు. విషపు పాములతో కాటు వేయించారు.", "Pedda *enugulatho* thokkinchaaru. Vishapu paamulatho kaatu veyinchaaru."),
  LN("cliff", "కొండ మీద నుంచి తోసేశారు. విషం పెట్టారు. మంటల్లో పడేశారు.", "Konda meeda nunchi thosesaaru. *Visham* pettaaru. Mantallo padesaaru."),
  LN("safe", "ప్రతిసారీ ప్రహ్లాదుడు నవ్వుతూనే, నారాయణ నామం జపిస్తూనే ఉన్నాడు.", "Prathisaaree Prahlaadudu *navvuthoone*, Naaraayana naamam japisthoone unnaadu."),
  LN("fear", "మొదటిసారి హిరణ్యకశిపుడికి భయం వేసింది. అసలు వీడి బలం ఎక్కడి నుంచి వస్తోంది?", "Modatisaari Hiranyakashipudiki *bhayam* vesindi. Asalu veedi balam ekkadi nunchi vasthondi?"),
  LN("cta", "మిగతా కథ రేపు Part 3 లో, ఫాలో అవ్వండి!", "Migathaa katha repu *Part 3* lo, follow avvandi!"),
].map(l => ({ ...l, omniSpeed: l.omniSpeed || 1.0 }));
if (!window.SCENE) window.SCENE = { lines: window.STB_LINES };
