// The twelve perfumes of Tolv, one for each month. Everything here is invented.
// a: where the light falls, b: the wall, c: the dark, hi and lo: the liquid against the light and in the shade
// x: fresh 0 .. warm 1, y: light 0 .. strong 1 (their place on the scent map)
export const SCENTS = [
  { id: "nysno", name: "Nysnö", month: "Januari", family: "friskt", p50: 1190, x: 0.06, y: 0.07, hours: 5,
    a: "#7ab4da", b: "#20517b", c: "#05111e", hi: "#d2f1ff", lo: "#3f9cd6",
    top: "Frostig luft, enbär", heart: "Vit iris, bomull", base: "Vit mysk, ceder",
    line: "Som att öppna dörren efter nattens första snöfall. Ren, kylig och mycket nära huden." },
  { id: "tjara", name: "Tjära", month: "Februari", family: "traigt", p50: 1490, x: 0.62, y: 0.95, hours: 11,
    a: "#8d6354", b: "#351d16", c: "#0b0504", hi: "#ff8f42", lo: "#8a3208",
    top: "Björkrök, svartpeppar", heart: "Läder, tjärat trä", base: "Vetiver, labdanum",
    line: "En eka som tjäras på våren, kaffe ur termos, en jacka som luktar brasa. Den starkaste av de tolv." },
  { id: "saltvind", name: "Saltvind", month: "Mars", family: "friskt", p50: 1190, x: 0.1, y: 0.335, hours: 6,
    a: "#2c8ce6", b: "#093b94", c: "#020f2c", hi: "#62e0ff", lo: "#006ee0",
    top: "Havssalt, bergamott", heart: "Strandråg, tång", base: "Drivved, ambra",
    line: "Västkusten innan båtarna läggs i. Salt på läpparna och solvarm klippa." },
  { id: "blasippa", name: "Blåsippa", month: "April", family: "blommigt", p50: 1290, x: 0.28, y: 0.2, hours: 6,
    a: "#6a78ff", b: "#2622a6", c: "#08062d", hi: "#a6b3ff", lo: "#372bee",
    top: "Grön stjälk, päron", heart: "Blåsippa, violblad", base: "Fuktig jord, mysk",
    line: "Första blomman genom fjolårslöven. Grön, lite jordig och alldeles stilla." },
  { id: "syren", name: "Syren", month: "Maj", family: "blommigt", p50: 1390, x: 0.58, y: 0.6, hours: 8,
    a: "#9650ff", b: "#3d0ea8", c: "#0d022b", hi: "#ad6bff", lo: "#3f00ff",
    top: "Syrenknopp, rosa peppar", heart: "Syren, heliotrop", base: "Mandel, sandelträ",
    line: "En hel häck i full blom efter regnet. Söt utan att bli kladdig, med mandel i botten." },
  { id: "midsommar", name: "Midsommar", month: "Juni", family: "friskt", p50: 1290, x: 0.49, y: 0.05, hours: 5,
    a: "#cfa02e", b: "#774d04", c: "#1a0f01", hi: "#ffe960", lo: "#dc9a00",
    top: "Fläder, citronskal", heart: "Nyslaget hö, klöver", base: "Honung, vit mysk",
    line: "Ljus natt, blött gräs, fläder i glaset. Lätt nog för den varmaste dagen." },
  { id: "smultron", name: "Smultron", month: "Juli", family: "blommigt", p50: 1290, x: 0.62, y: 0.24, hours: 6,
    a: "#f03460", b: "#930734", c: "#22010d", hi: "#ff8296", lo: "#e2002f",
    top: "Smultron, röd vinbär", heart: "Nyponros, pion", base: "Grädde, ljust trä",
    line: "Smultron på ett strå, varma av solen. Syrliga först, sedan runda." },
  { id: "hjortron", name: "Hjortron", month: "Augusti", family: "varmt", p50: 1390, x: 0.82, y: 0.4, hours: 7,
    a: "#ff8b30", b: "#a03d07", c: "#250b01", hi: "#ffc860", lo: "#f46200",
    top: "Hjortron, apelsinblom", heart: "Aprikos, saffran", base: "Karamell, myrmark",
    line: "Norrländsk myr i kvällssol. Gyllene frukt med en varm, nästan bakad ton." },
  { id: "ljung", name: "Ljung", month: "September", family: "blommigt", p50: 1390, x: 0.42, y: 0.36, hours: 7,
    a: "#d63aac", b: "#6c0c66", c: "#19021a", hi: "#ff92e7", lo: "#b808a6",
    top: "Ljung, lingonblad", heart: "Ljunghonung, ros", base: "Torr mossa, patchouli",
    line: "Heden när sommaren precis har släppt. Torr blomma, mörk honung." },
  { id: "barnsten", name: "Bärnsten", month: "Oktober", family: "varmt", p50: 1490, x: 0.96, y: 0.62, hours: 10,
    a: "#d06e1a", b: "#6a2504", c: "#180701", hi: "#ffba4c", lo: "#cf4f00",
    top: "Kanel, torkad apelsin", heart: "Bärnstensharts, tobak", base: "Vanilj, bensoe",
    line: "Harts som har legat i havet och blivit varmt i handen. Stannar i halsduken till våren." },
  { id: "granskog", name: "Granskog", month: "November", family: "traigt", p50: 1390, x: 0.44, y: 0.78, hours: 9,
    a: "#2c976c", b: "#083f30", c: "#010f0b", hi: "#62f2b3", lo: "#05884f",
    top: "Granbarr, lagerblad", heart: "Kåda, blöt mossa", base: "Ekmossa, ceder",
    line: "Mitt i skogen, mitt i november. Kåda på fingrarna och mjuk mark under skorna." },
  { id: "glogg", name: "Glögg", month: "December", family: "varmt", p50: 1490, x: 0.8, y: 0.84, hours: 10,
    a: "#b41d3e", b: "#4a071a", c: "#100105", hi: "#ff5d68", lo: "#a80022",
    top: "Kardemumma, pomerans", heart: "Rött vin, kryddnejlika", base: "Russin, tonkaböna",
    line: "Ånga över koppen och någon som skrattar i köket. Kryddig, röd och generös." },
];
export const FAMILIES = { friskt: "Friskt", blommigt: "Blommigt", traigt: "Träigt", varmt: "Varmt" };
export const METALS = { guld: ["Guld", "#e8b04a"], silver: ["Silver", "#dfe4ea"], koppar: ["Koppar", "#e08a63"], svart: ["Svart", "#2c2a30"] };
export const SIZES = [30, 50, 100];
export const ENGRAVING = 150, SAMPLE_SET = 245, SAMPLES = 4, FREE_FROM = 800;
export const SHIPPING = { ombud: ["Hämta hos ombud, 2–4 dagar", 49], hem: ["Hem till dörren, 1–3 dagar", 89] };
export const byId = (id) => SCENTS.find((s) => s.id === id);
export const price = (s, ml) => Math.round((s.p50 * { 30: .7, 50: 1, 100: 1.55 }[ml]) / 10) * 10;
export const kr = (n) => n.toLocaleString("sv-SE").replace(/\s/g, "\u00a0") + "\u00a0kr";
