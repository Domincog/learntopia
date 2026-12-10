/**
 * Curated pronunciation lexicon for non-obvious scientific, medical,
 * mathematical, historical and geographical terms that appear in lessons.
 *
 * Each entry is [term, guide, say?, group?]:
 *   term  — display word/phrase to match (lowercase = case-insensitive;
 *           capitalised = case-sensitive proper noun or acronym)
 *   guide — human-readable syllable stress guide shown in the pill (CAPS = stress)
 *   say   — optional smooth TTS override ONLY where English voices commonly
 *           misread the spelling (e.g. Euler -> "Oiler", Maillard -> "Myar",
 *           apnoea -> "apnea"). When omitted, the native voice speaks the
 *           real word directly, which sounds far more natural on neural voices.
 *   group — optional canonical key so singular/plural variants only underline
 *           once per step
 *
 * No DOM dependencies: runs in Node for unit tests and content checks.
 */

const RAW = [
  /* -------------------------------------------- body, medicine & health */
  ['alveoli', 'al-VEE-oh-lye'],
  ['pharynx', 'FAIR-inks'],
  ['larynx', 'LAIR-inks'],
  ['trachea', 'TRAY-kee-uh'],
  ['bronchi', 'BRONG-kye', null, 'bronchi'],
  ['bronchiole', 'BRONG-kee-ohl', null, 'bronchiole'],
  ['bronchioles', 'BRONG-kee-ohlz', null, 'bronchiole'],
  ['diaphragm', 'DYE-uh-fram'],
  ['epiglottis', 'ep-ih-GLOT-iss'],
  ['oesophagus', 'ee-SOF-uh-gus', 'esophagus', 'oesophagus'],
  ['esophagus', 'ee-SOF-uh-gus', null, 'oesophagus'],
  ['peristalsis', 'per-ih-STAL-sis'],
  ['villi', 'VIL-eye', null, 'villi'],
  ['villus', 'VIL-us', null, 'villi'],
  ['haemoglobin', 'HEE-moh-gloh-bin', 'hemoglobin'],
  ['atria', 'AY-tree-uh', null, 'atrium'],
  ['atrium', 'AY-tree-um', null, 'atrium'],
  ['systolic', 'sis-TOL-ik'],
  ['diastolic', 'dye-uh-STOL-ik'],
  ['homeostasis', 'hoh-mee-oh-STAY-sis'],
  ['mitochondria', 'my-toh-KON-dree-uh'],
  ['glycogen', 'GLY-koh-jen'],
  ['glucagon', 'GLOO-kuh-gon'],
  ['amylase', 'AM-ih-layz'],
  ['lipase', 'LYE-payz'],
  ['coeliac', 'SEE-lee-ak', 'celiac'],
  ['anaemia', 'uh-NEE-mee-uh', 'anemia'],
  ['emphysema', 'em-fih-SEE-muh'],
  ['apnoea', 'ap-NEE-uh', 'apnea'],
  ['myopia', 'my-OH-pee-uh'],
  ['myelin', 'MY-uh-lin'],
  ['synapse', 'SY-naps', null, 'synapse'],
  ['synapses', 'SY-nap-seez', null, 'synapse'],
  ['adenosine', 'uh-DEN-oh-seen'],
  ['melatonin', 'mel-uh-TOH-nin'],
  ['cortisol', 'KOR-tih-zol'],
  ['circadian', 'ser-KAY-dee-an'],
  ['hypnogram', 'HIP-noh-gram'],
  ['hypothalamus', 'hye-poh-THAL-uh-mus'],
  ['pituitary', 'pih-TYOO-ih-tuh-ree'],
  ['pineal', 'pie-NEE-ul'],
  ['amygdala', 'uh-MIG-duh-luh'],
  ['cerebellum', 'sair-uh-BEL-um'],
  ['lymphocyte', 'LIM-foh-site', null, 'lymphocyte'],
  ['lymphocytes', 'LIM-foh-sites', null, 'lymphocyte'],
  ['phagocyte', 'FAG-oh-site', null, 'phagocyte'],
  ['phagocytes', 'FAG-oh-sites', null, 'phagocyte'],
  ['anaphylaxis', 'an-uh-fih-LAK-sis'],
  ['epinephrine', 'ep-ih-NEF-rin'],
  ['naloxone', 'nuh-LOK-sohn'],
  ['tourniquet', 'TOOR-nih-kay'],
  ['ischaemic', 'iss-KEE-mik', 'ischemic'],
  ['angina', 'an-JYE-nuh'],
  ['Plasmodium', 'plaz-MOH-dee-um'],
  ['acetaminophen', 'uh-see-tuh-MIN-oh-fen'],
  ['paediatrician', 'pee-dee-uh-TRISH-un', 'pediatrician', 'paediatrician'],
  ['paediatricians', 'pee-dee-uh-TRISH-unz', 'pediatricians', 'paediatrician'],
  ['psychosis', 'sy-KOH-sis'],
  ['schizophrenia', 'skit-soh-FREE-nee-uh'],
  ['proprioception', 'proh-pree-oh-SEP-shun'],
  ['vertebrae', 'VER-tuh-bray'],
  ['quadriceps', 'KWOD-rih-seps'],
  ['HbA1c', 'H-B-A-one-C', 'H B A 1 C'],
  ['PrEP', 'PREP', 'prep'],

  /* -------------------------------------------- food science & nutrition */
  ['Maillard', 'my-YAR', 'Myar'],
  ['lecithin', 'LESS-ih-thin'],
  ['casein', 'KAY-seen'],
  ['umami', 'oo-MAH-mee'],
  ['phytate', 'FYE-tayt', 'fytate'],
  ['Codex Alimentarius', 'KOH-deks al-ih-men-TAIR-ee-us'],
  ['HACCP', 'HASS-up', 'Hassup'],
  ['Clostridium', 'klos-TRID-ee-um'],
  ['Listeria', 'liss-TEER-ee-uh'],
  ['botulism', 'BOCH-oo-liz-um'],
  ['endosperm', 'EN-doh-sperm'],

  /* --------------------------- mathematics, computing, physics & stats */
  ['Euler', 'OY-ler', 'Oiler'],
  ['Gauss', 'GOWSS', 'Gowss'],
  ['Fermat', 'fair-MAH', 'Fairmah'],
  ['Bayes', 'BAYZ', 'Bayz'],
  ['Markov', 'MAR-kof'],
  ['Dijkstra', 'DIKE-struh', 'Dykestra'],
  ['Bernoulli', 'ber-NOO-lee'],
  ['Fibonacci', 'fib-oh-NAH-chee'],
  ['Eratosthenes', 'eh-ruh-TOSS-thuh-neez'],
  ['Pythagoras', 'py-THAG-uh-rus'],
  ['Euclid', 'YOO-klid'],
  ['Pólya', 'POHL-yah', 'Pohlya'],
  ['Bonferroni', 'bon-fer-OH-nee'],
  ['hypotenuse', 'hye-POT-uh-noose'],
  ['isosceles', 'eye-SOSS-uh-leez'],
  ['trapezium', 'truh-PEE-zee-um'],
  ['parabola', 'puh-RAB-uh-luh', null, 'parabola'],
  ['parabolas', 'puh-RAB-uh-luz', null, 'parabola'],
  ['eigenvalue', 'EYE-gen-val-yoo', null, 'eigenvalue'],
  ['eigenvalues', 'EYE-gen-val-yooz', null, 'eigenvalue'],
  ['eigenvector', 'EYE-gen-vek-ter', null, 'eigenvector'],
  ['eigenvectors', 'EYE-gen-vek-terz', null, 'eigenvector'],
  ['matrices', 'MAY-trih-seez'],
  ['radii', 'RAY-dee-eye'],
  ['integrand', 'IN-tuh-grand'],
  ['heuristic', 'hyoo-RIS-tik', null, 'heuristic'],
  ['heuristics', 'hyoo-RIS-tiks', null, 'heuristic'],
  ['memoisation', 'mem-oh-eye-ZAY-shun', 'memoization'],
  ['ReLU', 'RAY-loo', 'Rayloo'],
  ['sigmoid', 'SIG-moyd'],
  ['contrapositive', 'kon-truh-POZ-ih-tiv'],
  ['centripetal', 'sen-TRIP-ih-tul'],
  ['geostationary', 'jee-oh-STAY-shun-uh-ree'],
  ['joules', 'JOOLZ'],

  /* -------------------------------------- psychology, behaviour & money */
  ['Ebbinghaus', 'EB-ing-house'],
  ['Müller-Lyer', 'MYOO-ler LYE-er', 'Myooler Lyer'],
  ['Kahneman', 'KAH-nuh-man'],
  ['Tversky', 'tuh-VER-skee'],
  ['Tajfel', 'TASH-fel', 'Tashfel'],
  ['Binet', 'bee-NAY', 'Beenay'],
  ['Asch', 'ASH', 'Ash'],
  ['Cochrane', 'KOK-run', 'Kokrun'],
  ['Semmelweis', 'ZEM-ul-vice', 'Zemulvice'],
  ['defusion', 'dee-FYOO-zhun'],
  ['hexaflex', 'HEK-suh-fleks'],
  ['amortisation', 'uh-mor-tih-ZAY-shun', 'amortization'],
  ['Ponzi', 'PON-zee'],

  /* ------------------------------- world history, peoples & geography */
  ['Göbekli Tepe', 'guh-BEK-lee TEH-peh', 'Gubeklee Tepeh'],
  ['Çatalhöyük', 'chah-tahl-HUR-yook', 'Chatahl hurryook'],
  ['Persepolis', 'per-SEP-uh-lis'],
  ['Herodotus', 'huh-ROD-uh-tus'],
  ['Ctesiphon', 'TESS-ih-fon', 'Tessifon'],
  ['Chauvet', 'shoh-VAY', 'Shovay'],
  ['Jean-François Champollion', 'zhahn frahn-SWAH sham-poh-lee-ON', 'Zhan Frahnswah Shampoleeon', 'champollion'],
  ['Champollion', 'sham-poh-lee-ON', 'Shampoleeon', 'champollion'],
  ["Hōkūle'a", 'hoh-koo-LAY-ah', 'Hohkoolayah'],
  ['Ptolemy', 'TOL-uh-mee'],
  ['Beringia', 'beh-RIN-jee-uh'],
  ['Gandhara', 'gahn-DAH-rah'],
  ['Cyrene', 'sye-REE-nee'],
  ['Byzantion', 'bih-ZAN-tee-on'],
  ['Massalia', 'mah-SAH-lee-uh'],
  ['Neapolis', 'nee-AP-uh-lis'],
  ['Enheduanna', 'en-heh-doo-AH-nah', 'Enhehdoo ahna'],
  ['Hammurabi', 'hah-moo-RAH-bee'],
  ['Phoenicians', 'fuh-NEE-shunz'],
  ['Maurya', 'MOW-ree-uh'],
  ['Ashoka', 'ah-SHOH-kah'],
  ['Laozi', 'LOW-dzuh', 'Lowdza'],
  ['Daodejing', 'DOW-duh-jing', 'Dowduh jing'],
  ['Qin', 'CHIN', 'Chin'],
  ['Qing', 'CHING', 'Ching'],
  ['Anyang', 'AHN-yahng', 'Ahnyahng'],
  ['Luoyang', 'LWOH-yahng', 'Lwohyahng'],
  ['Fu Hao', 'FOO HOW', 'Foo How'],
  ['Ban Zhao', 'BAHN JOW', 'Bahn Jow'],
  ['Ezana', 'eh-ZAH-nah', 'Ehzahna'],
  ['Irhoud', 'eer-HOOD', 'Eerhood'],
  ['Aksum', 'AHK-soom'],
  ['Amanirenas', 'ah-mah-nee-REH-nahs', 'Ahmahnee rehnass'],
  ['Zoroastrians', 'zor-oh-ASS-tree-unz'],
  ['Siddhartha Gautama', 'sih-DAR-tuh GOW-tuh-muh'],
  ['cuneiform', 'kyoo-NEE-ih-form'],
  ['hieroglyphs', 'HYE-roh-glifs'],
  ['satrap', 'SAY-trap'],
  ['demokratia', 'deh-moh-krah-TEE-ah', 'dehmohkrahteeah'],
  ['Al-Khwarizmi', 'al kwah-RIZ-mee', 'Al Kwahrizmee'],
  ['Al-Idrisi', 'al ih-DREE-see'],
  ['al-jabr', 'al JAB-er', 'al jaber'],
  ['al-Andalus', 'al AN-dah-loos'],
  ['Ibn Battuta', 'IB-un bah-TOO-tah'],
  ['Ibn Sina', 'IB-un SEE-nah'],
  ['Ibn al-Haytham', 'IB-un al HIGH-tham', 'Ibun al High-tham'],
  ['Fatima al-Fihri', 'FAH-tee-mah al FEE-ree', 'Fahteema al Feeree'],
  ['Hunayn ibn Ishaq', 'hoo-NAYN IB-un iss-HAHK', 'Hoonayn ibun Ishahk'],
  ['Usama ibn Munqidh', 'oo-SAH-mah IB-un MOON-kidh', 'Oosahma ibun Moonkidh'],
  ['Rabban Sauma', 'RAH-bahn SOW-mah', 'Rahbahn Sowma'],
  ['Anna Komnene', 'AH-nah kom-NEE-nee', 'Ahna Komneenee'],
  ['Murasaki Shikibu', 'moo-rah-SAH-kee shee-KEE-boo', 'Moorahsahkee Sheekeeboo'],
  ['Hagia Sophia', 'HAH-jee-uh soh-FEE-uh'],
  ['Sogdians', 'SOG-dee-unz'],
  ['Chinggis Khan', 'CHING-gis KAHN', 'Ching-gis Kahn', 'chinggis'],
  ['Chinggis', 'CHING-gis', 'Ching-gis', 'chinggis'],
  ['Temüjin', 'teh-MOO-jin', 'Tehmoojin'],
  ['Hülegü', 'HOO-leh-goo', 'Hoolegoo'],
  ['Xuanzang', 'shwen-DZAHNG', 'Shwendzahng'],
  ['Zheng He', 'JUNG HUH', 'Jung Huh'],
  ['Wu Zetian', 'WOO dzuh-TYEN', 'Woo Dzuhtyen'],
  ['Bi Sheng', 'BEE SHUNG', 'Bee Shung'],
  ["Chang'an", 'CHAHNG-ahn', 'Chahng ahn'],
  ["Xi'an", 'SHEE-ahn', 'Shee ahn'],
  ['Chongqing', 'CHONG-ching', 'Chongching'],
  ['Guangzhou', 'GWAHNG-joh', 'Gwahngjoh'],
  ['Goryeo', 'GOR-yuh', 'Goryuh'],
  ['Hangul', 'HAHN-gool'],
  ['Gyeongbokgung', 'gyung-BOK-goong', 'Gyung bok goong'],
  ['Jikji', 'JEEK-jee', 'Jeekjee'],
  ['Tokugawa Ieyasu', 'toh-koo-GAH-wah ee-eh-YAH-soo', 'Tohkoogahwa Ee-ehyahsoo', 'ieyasu'],
  ['Ieyasu', 'ee-eh-YAH-soo', 'Ee-ehyahsoo', 'ieyasu'],
  ['Meiji', 'MAY-jee'],
  ['Kyushu', 'KYOO-shoo'],
  ['Tenochtitlan', 'teh-noch-TEET-lahn', 'Tenochteetlahn'],
  ['Tawantinsuyu', 'tah-wahn-teen-SOO-yoo', 'Tahwahnteen sooyoo'],
  ['Chichén Itzá', 'chee-CHEN eet-SAH', 'Cheechen Eetsah'],
  ['Cuitláhuac', 'kweet-LAH-wahk', 'Kweetlahwahk'],
  ['Malintzin', 'mah-LEENT-seen', 'Mahleentseen'],
  ['Tlaxcala', 'tlahsh-KAH-lah', 'Tlahshkala'],
  ['Mexica', 'meh-SHEE-kah', 'Mesheeka'],
  ['Pachacuti', 'pah-chah-KOO-tee'],
  ['quipu', 'KEE-poo', 'keepoo'],
  ['chinampa', 'chee-NAHM-pah', null, 'chinampa'],
  ['chinampas', 'chee-NAHM-pahz', null, 'chinampa'],
  ['chaskis', 'CHAHS-keez', 'chahskeez'],
  ['Cahokia', 'kuh-HOH-kee-uh'],
  ['Copán', 'koh-PAHN'],
  ['Taíno', 'ty-EE-noh', 'Ty-eenoh'],
  ['Quechua', 'KETCH-wah', 'Ketchwah'],
  ['Nahuatl', 'NAH-wah-tul', 'Nahwahtul'],
  ['Guaraní', 'gwah-rah-NEE', 'Gwahrahnee'],
  ['Toussaint Louverture', 'too-SAN loo-vair-TOOR', 'Toosan Loovairtoor'],
  ['Olympe de Gouges', 'oh-LAMP duh GOOZH', 'Ohlamp duh Goozh'],
  ['Olaudah Equiano', 'oh-LOW-dah ek-wee-AH-noh', null, 'equiano'],
  ['Equiano', 'ek-wee-AH-noh', null, 'equiano'],
  ['Diderot', 'DEE-duh-roh', 'Deederoh'],
  ['Encyclopédie', 'on-see-kloh-pay-DEE', 'Onseeklohpaydee'],
  ['Montesquieu', 'mon-tess-KYOO'],
  ['Filippo Brunelleschi', 'fih-LEE-poh broo-nel-ESS-kee', null, 'brunelleschi'],
  ['Brunelleschi', 'broo-nel-ESS-kee', null, 'brunelleschi'],
  ['Leeuwenhoek', 'LAY-ven-hook', 'Layvenhook'],
  ['Waldseemüller', 'VAHLT-zay-myoo-ler', 'Vahldzaymyooler'],
  ['Tycho Brahe', 'TEE-koh BRAH-hee'],
  ['Süleyman', 'soo-lay-MAHN', 'Soolaymahn'],
  ['Süleymaniye', 'soo-lay-mah-NEE-yeh', 'Soolaymahneeyeh'],
  ['Safavid', 'sah-FAH-vid', null, 'safavid'],
  ['Safavids', 'sah-FAH-vidz', null, 'safavid'],
  ['Tordesillas', 'tor-deh-SEE-yahs', 'Tordehseeyahs'],
  ['Koumbi Saleh', 'KOOM-bee SAH-leh', 'Koombee Sahleh'],
  ['Songhai', 'SONG-high'],
  ['griot', 'GREE-oh', 'greeoh', 'griot'],
  ['griots', 'GREE-ohz', 'greeohz', 'griot'],
  ['Isandlwana', 'ee-sahn-DLWAH-nah', 'Eesahn dlwahna'],
  ['Lalibela', 'lah-lee-BEH-lah'],
  ['Aotearoa', 'ow-teh-ah-ROH-ah', 'Owteh ahroha'],
  ['te reo Māori', 'teh REH-oh MOW-ree', 'teh reh-oh Mowree'],
  ['Uluru', 'oo-loo-ROO'],
  ['Anangu', 'AH-nahng-oo', 'Ahnahngoo'],
  ['Mau Piailug', 'MOW pee-EYE-loog', 'Mow Pee-eyeloog'],
  ['Rapa Nui', 'RAH-pah NOO-ee'],
  ['Amazigh', 'ah-mah-ZEEG', 'Amazeeg'],
  ['Xhosa', 'KOH-sah', 'Kohsa'],
  ['Yoruba', 'YOR-oo-bah'],
  ['Amharic', 'am-HAR-ik'],
  ['Chomolungma', 'choh-moh-LOONG-mah', 'Chomoloongma'],
  ['Sagarmatha', 'sah-gar-MAH-tah'],
  ['Naypyidaw', 'nay-pee-DAW', 'Naypeedaw'],
  ['Myanmar', 'MYAN-mar'],
  ['Kyrgyzstan', 'KEER-gih-stahn'],
  ['Antananarivo', 'an-tah-nah-nah-REE-voh'],
  ['Ulaanbaatar', 'oo-lahn-BAH-tar'],
  ['Urumqi', 'oo-ROOM-chee', 'Ooroomchee'],
  ['Reykjavík', 'RAY-kyah-veek'],
  ['Asunción', 'ah-soon-SYOHN'],
  ['Kraków', 'KRAH-koof', 'Krakoof'],
  ['Córdoba', 'KOR-doh-bah'],
  ['Yucatán', 'yoo-kah-TAHN'],
  ['Potosí', 'poh-toh-SEE'],
  ['Guayaquil', 'gwy-ah-KEEL', 'Gwyakeel'],
  ['Ayacucho', 'eye-ah-KOO-choh', 'Eye ahkoocho'],
  ['Cap-Haïtien', 'kap ah-ee-SYEN', 'Kap ah-eesyen'],
  ['Bosphorus', 'BOSS-for-us', null, 'bosphorus'],
  ['Bosporus', 'BOSS-for-us', null, 'bosphorus'],
  ['Brahmaputra', 'brah-mah-POO-trah'],
  ['Euphrates', 'yoo-FRAY-teez'],
  ['Yangtze', 'YANG-tsee'],
  ['Maghreb', 'MAH-greb'],
  ['Mashriq', 'MASH-rik'],
  ['Sahel', 'sah-HEL'],
  ['Pyrenees', 'PEER-uh-neez'],
  ['Versailles', 'vair-SYE'],
  ['Ypres', 'EE-pruh', 'Eepra'],
  ['Chartres', 'SHART-ruh', 'Shartra'],
  ['Aachen', 'AH-ken'],
  ['Béjaïa', 'beh-JYE-ah', 'Behjye-ah'],
  ['Isfahan', 'iss-fah-HAHN'],
  ['Sigiriya', 'sih-GEE-ree-yah'],
  ['Borobudur', 'bor-oh-boo-DOOR'],
  ['Mohenjo-daro', 'moh-HEN-joh DAH-roh'],
  ['Angkor Wat', 'AHNG-kor WAHT'],
  ['Qatar', 'KAH-tar'],
  ['Bab-el-Mandeb', 'BAB el MAN-deb'],
  ['Seidenstrasse', 'ZY-den-shtrah-suh', 'Zyden shtrahsuh'],
  ['Stolperstein', 'SHTOL-per-shtyne', 'Shtolper shtyne'],
  ['Nowruz', 'noh-ROOZ'],
  ['annyeonghaseyo', 'ahn-yung-hah-seh-YOH', 'ahnyung hahsehyoh'],
  ['nǐ hǎo', 'NEE HOW', 'nee how'],
  ['hànzì', 'HAHN-dzuh', 'hahn dzuh'],
  ['isthmus', 'ISS-mus'],
  ['archipelago', 'ar-kih-PEL-uh-goh'],
];

const normQuotes = (s) => String(s).replace(/[’‘ʻʼ]/g, "'");
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const WORD_CHAR = /[\p{L}\p{N}]/u;

export const PRONUNCIATIONS = RAW.map(([term, guide, say, group]) => {
  const key = normQuotes(term);
  const exact = /^\p{Lu}/u.test(key);
  return {
    term,
    key,
    guide,
    /** Explicit TTS override when English voices tend to misread the spelling; null means speak the real word. */
    override: say || null,
    /** Spoken string to pass to speechSynthesis when speaking this term alone. */
    say: say || term,
    exact,
    group: group || key.toLowerCase(),
  };
});

// Longest terms first so multi-word names match before shorter substrings.
const SORTED = [...PRONUNCIATIONS].sort((a, b) => b.key.length - a.key.length);
const BY_EXACT = new Map();
const BY_LOWER = new Map();
for (const entry of SORTED) {
  if (entry.exact) BY_EXACT.set(entry.key, entry);
  else BY_LOWER.set(entry.key.toLowerCase(), entry);
}

const PATTERN = new RegExp(SORTED.map((e) => escapeRe(e.key)).join('|'), 'giu');

/** Look up a single term, returning its pronunciation record or null. */
export function lookupPronunciation(word) {
  const key = normQuotes(String(word || '').trim());
  if (!key) return null;
  return BY_EXACT.get(key) || BY_LOWER.get(key.toLowerCase()) || null;
}

/**
 * Find all non-overlapping lexicon matches inside a plain-text string.
 * Enforces Unicode letter/digit boundaries so partial words never match.
 * @returns {{ start: number, end: number, match: string, entry: object }[]}
 */
export function findPronunciations(text) {
  if (!text) return [];
  const src = String(text);
  const norm = normQuotes(src);
  const hits = [];
  PATTERN.lastIndex = 0;
  for (let m; (m = PATTERN.exec(norm));) {
    const start = m.index;
    const end = start + m[0].length;
    if (start > 0 && WORD_CHAR.test(norm[start - 1])) continue;
    if (end < norm.length && WORD_CHAR.test(norm[end])) continue;
    const raw = m[0];
    const entry = BY_EXACT.get(raw) || BY_LOWER.get(raw.toLowerCase());
    if (!entry) continue;
    hits.push({ start, end, match: src.slice(start, end), entry });
  }
  return hits;
}

/**
 * Replace matched lexicon terms that carry an explicit TTS override so
 * whole-step read-aloud pronounces irregular/foreign names accurately while
 * leaving standard English words untouched for natural neural-voice prosody.
 */
export function applyPronunciations(text) {
  if (!text) return '';
  const src = String(text);
  const hits = findPronunciations(src);
  if (!hits.length) return src;
  let out = '';
  let last = 0;
  for (const h of hits) {
    if (!h.entry.override) continue;
    let spoken = h.entry.override;
    if (/^\p{Lu}/u.test(h.match) && /^\p{Ll}/u.test(spoken)) {
      spoken = spoken[0].toUpperCase() + spoken.slice(1);
    }
    out += src.slice(last, h.start) + spoken;
    last = h.end;
  }
  return out + src.slice(last);
}
