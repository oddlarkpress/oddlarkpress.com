// The Big Neigh: historias y tableros. Tableros hechos y comprobados con _herramientas/genera_tableros.py:
// en cualquier orden, cada palabra sale una sola vez, nunca hay callejones y quedan las letras de la respuesta.
// c = columnas de abajo arriba; o = palabra a la que pertenece cada letra (la ultima cifra es la respuesta).
const HISTORIAS=[
{ id:'jump', titulo:'The Long Jump', palabras:['PARIS','JUMP','HORSES'], resp:'HUMAN', ayuda:2,
  texto:'{0}, 1900. The Olympics had a long {1} just for {2}. The winner, a horse called Extra-Dry, flew 20 feet. Six weeks later, something with only two legs jumped farther.',
  pregunta:'What was it? A {A}!',
  premio:['A human!','Alvin Kraenzlein jumped 23 feet 7 inches at the same Olympics. On two legs. With no tail to steer.','Horses have jumped farther since then. They would like you to know that.'],
  corto:'jumped farther than the Olympic horse',
  img:'arte/jump.jpg', w:2200,h:820, bg:'#8cc9ba', on:'#23333a', foco:[.335,.965,.985], borde:'todo',
  marco:[.53,.02,.42],
  tableros:[{"c": ["OPRH", "HASU", "PRME", "MIAS", "USJN"], "o": ["2023", "2023", "1032", "1032", "1013"]},{"c": ["HMSP", "JUIU", "MERS", "HSAA", "ORPN"], "o": ["3101", "1103", "3202", "2203", "2203"]},{"c": ["HPRO", "UASH", "SREM", "JIPA", "USMN"], "o": ["3022", "3022", "2023", "1013", "1013"]},{"c": ["ORPH", "HSAU", "MERS", "PMIA", "NUSJ"], "o": ["2203", "2203", "3202", "1103", "3101"]}] },
{ id:'water', titulo:'The Stranger', palabras:['ITALY','MIRROR','STRANGE','TONGUE'], resp:'BEHIND', ayuda:1,
  texto:'In {0}, scientists showed 11 horses a {1}. A {2} horse stared back and copied everything they did. Two of them stuck out a {3}. Then eight went to look for the other horse.',
  pregunta:'Where? {A} the mirror!',
  premio:['Behind the mirror!','Nobody there, of course.','That is what the scientists think the horses were doing: checking for the other horse. Eight out of 11 had a look.'],
  corto:'the mirror: where 8 horses went to look',
  img:'arte/water.jpg', w:2000,h:1330, bg:'#375f62', on:'#FBF3E4', foco:[.40,1,1], borde:'arriba', eje:.408,
  marco:[.42,.36,.42],
  tableros:[{"c": ["RRIMB", "IOGNE", "TREAH", "ALYIR", "UGTNT", "ENODS"], "o": ["11114", "01224", "01224", "00042", "33342", "33342"]},{"c": ["BORAR", "ESTNR", "ERHGE", "YMIUI", "LIGTN", "ATNOD"], "o": ["41221", "42221", "31422", "01134", "00334", "00334"]},{"c": ["BGUGE", "ESNNE", "HTRAO", "ATTII", "LMIRN", "YRORD"], "o": ["43322", "42323", "42223", "03004", "01114", "01114"]},{"c": ["BANGE", "ERTSY", "HMIRL", "OANRI", "TTGON", "EIURD"], "o": ["42222", "42220", "41110", "30314", "30314", "30314"]}] },
{ id:'mail', titulo:'The Famous Jim Key', palabras:['CROWDS','KINDNESS','MAIL','CARDS','TEETH'], resp:'SPELLED', ayuda:0,
  texto:'1904, the St. Louis World’s Fair. Huge {0} came to see a horse named Jim Key. William Key had taught him with {1} and treats. Jim could sort the {2}. And if you gave him a word, he picked out letter {3} with his {4}.',
  pregunta:'What did Jim do with your word? He {A} it!',
  premio:['He spelled it!','So did you, just now. Jim used his teeth.','Did he really understand? Some people thought he was watching his trainer for signals. (That is not Jim in the picture. This one just likes mail.)'],
  corto:'words, with letter cards and his teeth',
  img:'arte/mail.jpg', w:1500,h:1817, bg:'#28645c', on:'#FBF3E4', foco:[.06,.94,.83], borde:'arribaizq',
  marco:[.05,.12,.88],
  tableros:[{"c": ["NESSS", "DNICP", "RLKIE", "OTLSA", "WELDM", "DEARE", "HTSCD"], "o": ["11115", "11105", "02125", "04532", "04532", "04335", "44035"]},{"c": ["ILIKS", "NCAAP", "TDEMR", "ECNLD", "ERELS", "SOTSE", "DWHSD"], "o": ["12215", "13235", "41523", "40153", "40153", "00415", "00415"]},{"c": ["DWCAS", "SODRP", "ERSMC", "SLIAL", "SLEET", "EKTIE", "NDHND"], "o": ["00335", "00335", "50320", "12225", "15444", "11415", "11415"]},{"c": ["ITHLS", "AEMSP", "SEEOR", "ETLWC", "NDDNL", "CEKSI", "ARDSD"], "o": ["24425", "24215", "14500", "14500", "11015", "35101", "33335"]}] }
];
const FUENTES=[
 ['The Long Jump','Olympedia: horse long jump, 1900','https://www.olympedia.org/results/185002','Olympedia: men’s long jump, 1900','https://www.olympedia.org/results/56096','Topend Sports: equestrian long jump','https://www.topendsports.com/events/discontinued/equestrian-long-jump.htm'],
 ['The Stranger','Baragli and others, Animal Cognition, 2021','https://link.springer.com/article/10.1007/s10071-021-01502-7','Baragli and others, PeerJ, 2017','https://pmc.ncbi.nlm.nih.gov/articles/PMC5433687/'],
 ['The Famous Jim Key','Tennessee Encyclopedia','https://tennesseeencyclopedia.net/?p=1083','St. Louis Magazine: Flashback, 1904','https://www.stlmag.com/history/Flashback-1904/','American Ancestors: Beautiful Jim Key','https://vitabrevis.americanancestors.org/2021/06/beautiful-jim-key']
];
