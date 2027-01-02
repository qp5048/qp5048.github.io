// The twelve perfumes of Tolv, one for each month. Everything here is invented.
// x: fresh 0 .. warm 1, y: light 0 .. strong 1 (their place on the scent map)
export const SCENTS = [
  { id: "nysno", name: "Nysnö", month: "Januari", family: "friskt", p50: 1190, x: 0.1, y: 0.18, hours: 5,
    a: "#bfe3f2", b: "#78b2d4", ink: "#0a2638", hi: "#e6faff", lo: "#6fbce4",
    top: "Frostig luft, enbär", heart: "Vit iris, bomull", base: "Vit mysk, ceder",
    line: "Som att öppna dörren efter nattens första snöfall. Ren, kylig och mycket nära huden." },
  { id: "tjara", name: "Tjära", month: "Februari", family: "traigt", p50: 1490, x: 0.5, y: 0.95, hours: 11,
    a: "#55403a", b: "#1b1211", ink: "#f8ebde", hi: "#d9702f", lo: "#2b0e07",
    top: "Björkrök, svartpeppar", heart: "Läder, tjärat trä", base: "Vetiver, labdanum",
    line: "En eka som tjäras på våren, kaffe ur termos, en jacka som luktar brasa. Den starkaste av de tolv." },
  { id: "saltvind", name: "Saltvind", month: "Mars", family: "friskt", p50: 1190, x: 0.16, y: 0.54, hours: 6,
    a: "#1672c4", b: "#08368f", ink: "#f3f9ff", hi: "#4bd2ff", lo: "#0450cc",
    top: "Havssalt, bergamott", heart: "Strandråg, tång", base: "Drivved, ambra",
    line: "Västkusten innan båtarna läggs i. Salt på läpparna och solvarm klippa." },
  { id: "blasippa", name: "Blåsippa", month: "April", family: "blommigt", p50: 1290, x: 0.3, y: 0.28, hours: 6,
    a: "#495ce6", b: "#2523a6", ink: "#f5f5ff", hi: "#8e9bff", lo: "#2a22cf",
    top: "Grön stjälk, päron", heart: "Blåsippa, violblad", base: "Fuktig jord, mysk",
    line: "Första blomman genom fjolårslöven. Grön, lite jordig och alldeles stilla." },
  { id: "syren", name: "Syren", month: "Maj", family: "blommigt", p50: 1390, x: 0.54, y: 0.68, hours: 8,
    a: "#8a3cf0", b: "#4510ad", ink: "#fbf5ff", hi: "#bd86ff", lo: "#5410de",
    top: "Syrenknopp, rosa peppar", heart: "Syren, heliotrop", base: "Mandel, sandelträ",
    line: "En hel häck i full blom efter regnet. Söt utan att bli kladdig, med mandel i botten." },
  { id: "midsommar", name: "Midsommar", month: "Juni", family: "friskt", p50: 1290, x: 0.42, y: 0.08, hours: 5,
    a: "#f8dc55", b: "#e3ab14", ink: "#2c2100", hi: "#fbf58c", lo: "#d9a400",
    top: "Fläder, citronskal", heart: "Nyslaget hö, klöver", base: "Honung, vit mysk",
    line: "Ljus natt, blött gräs, fläder i glaset. Lätt nog för den varmaste dagen." },
  { id: "smultron", name: "Smultron", month: "Juli", family: "blommigt", p50: 1290, x: 0.66, y: 0.28, hours: 6,
    a: "#d61c4a", b: "#990934", ink: "#fff5f5", hi: "#ff6a7e", lo: "#cc0030",
    top: "Smultron, röd vinbär", heart: "Nyponros, pion", base: "Grädde, ljust trä",
    line: "Smultron på ett strå, varma av solen. Syrliga först, sedan runda." },
  { id: "hjortron", name: "Hjortron", month: "Augusti", family: "varmt", p50: 1390, x: 0.86, y: 0.44, hours: 7,
    a: "#ff9d35", b: "#ec6a10", ink: "#2f1200", hi: "#ffd06a", lo: "#ee6500",
    top: "Hjortron, apelsinblom", heart: "Aprikos, saffran", base: "Karamell, myrmark",
    line: "Norrländsk myr i kvällssol. Gyllene frukt med en varm, nästan bakad ton." },
  { id: "ljung", name: "Ljung", month: "September", family: "blommigt", p50: 1390, x: 0.46, y: 0.44, hours: 7,
    a: "#bd2896", b: "#700e67", ink: "#fff4fc", hi: "#ff86de", lo: "#a30d92",
    top: "Ljung, lingonblad", heart: "Ljunghonung, ros", base: "Torr mossa, patchouli",
    line: "Heden när sommaren precis har släppt. Torr blomma, mörk honung." },
  { id: "barnsten", name: "Bärnsten", month: "Oktober", family: "varmt", p50: 1490, x: 0.92, y: 0.66, hours: 10,
    a: "#b44e09", b: "#762504", ink: "#fff5ea", hi: "#ffbd4f", lo: "#c64900",
    top: "Kanel, torkad apelsin", heart: "Bärnstensharts, tobak", base: "Vanilj, bensoe",
    line: "Harts som har legat i havet och blivit varmt i handen. Stannar i halsduken till våren." },
  { id: "granskog", name: "Granskog", month: "November", family: "traigt", p50: 1390, x: 0.24, y: 0.84, hours: 9,
    a: "#1a7853", b: "#062e23", ink: "#f0fff8", hi: "#58e3a4", lo: "#07603c",
    top: "Granbarr, lagerblad", heart: "Kåda, blöt mossa", base: "Ekmossa, ceder",
    line: "Mitt i skogen, mitt i november. Kåda på fingrarna och mjuk mark under skorna." },
  { id: "glogg", name: "Glögg", month: "December", family: "varmt", p50: 1490, x: 0.78, y: 0.88, hours: 10,
    a: "#951533", b: "#3a0515", ink: "#fff2f2", hi: "#ff4d5c", lo: "#7d001b",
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
