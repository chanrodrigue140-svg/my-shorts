// @ts-nocheck
// San Pescado cast: townsfolk with kawali / banyera / payong, the mayor (barong + megaphone), the tanod, lola, the griller.
import { WHO,  Pen, bodyFront, headBlob, INK, Outfit, Expr, MouthK, HeadCtx, BodyCtx, mul, shade, mix , crownOf, STYLE, RigIn, rigFrame, FACE, FA, browOf } from "./toon";
import { richBack, richHand } from "./upgrade";

type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
export type Kind = "lead" | "bea" | "cecille" | "gerald" | "tonyo" | "villager" | "mayor" | "tanod" | "lola" | "griller" | "host" | "flyer" | "tindero" | "fire" | "strong" | "monster" | "city" | "boy" | "mom" | "tatay" | "nanay" | "ate" | "kid" | "worker" | "pol" | "guard" | "enforcer" | "reporter" | "crew" | "cashier" | "boss" | "kiko" | "pulis" | "dealer" | "yama" | "nurse" | "rabbit" | "dalaga" | "lolo";
export type Pose = "stand" | "kawali" | "banyera" | "payong" | "mega" | "point" | "wave2" | "panic" | "tongs" | "lookup" | "thumbs" | "hero" | "hold" | "punch" | "fire" | "fly" | "laugh" | "reach" | "flex" | "raise" | "bucket" | "cheer" | "shock" | "letter" | "steer" | "upboth" | "shh" | "cradle" | "despair" | "reach2" | "chest" | "shrug" | "mic" | "handout" | "crossed" | "stop" | "sign" | "shoulder" | "accuse" | "flailA" | "flailB" | "hang" | "hang2" | "hammerUp" | "hammerDn" | "press" | "tada" | "climb";
export type CharSpec = {
  kind: Kind; v?: number; seed: number; expr: Expr; mouthK?: MouthK; facing: -1 | 0 | 1;
  mode?: "stand" | "stroll" | "march" | "sit" | "fall"; phase?: number; rig?: RigIn; light?: number; pose?: Pose; headTilt?: number; tilt?: number; blink?: number; look?: number; shades?: boolean; bandage?: boolean; wave?: number; fishIn?: number; cape?: boolean; flip?: boolean;
  baby?: boolean; babyCry?: boolean; ears?: number; trash?: boolean; point?: 1 | -1; barefoot?: boolean;
  /** face animation: blend from another expression (exprK 0..1), talking-mouth openness 0..1 and width 0..1 */
  exprFrom?: Expr; exprK?: number; mouthOpen?: number; mouthWide?: number;
};
const SKIN = ["#ffffff", "#ffffff", "#ffffff", "#ffffff", "#ffffff", "#ffffff"];   // the user's look: white skin for every character
const SHIRT = ["#ff6b6b", "#ffd23f", "#3ec1d3", "#7bd389", "#ff9f1c", "#c77dff", "#f15bb5", "#00bbf9"];
const outfit = (s: CharSpec): Outfit => { const o0 = outfit0(s); return (s as any).skirtLen ? { ...o0, skirtLen: (s as any).skirtLen } : o0; };
const outfit0 = (s: CharSpec): Outfit => {
  const v = s.v ?? 0, sk = SKIN[v % 6];
  const BARE = "#ffffff";
  // "Tatay na Talunan" (Dec 2026) family, a new look: Bea (v0 school, v1 casual, v2 debut gown, v3 fast-food crew), Cecille, Gerald, Mang Tonyo
  if ((s.kind as string) === "bea") { const k = v % 4; return k === 0 ? { jacket: "#fbfbf6", pants: "#ffffff", boots: "#1a1a22", skin: "#ffffff", hat: "hair", hair: BEA_HAIR, dress: "#24306a", buttons: "none", sleeve: "short" } as any
      : k === 1 ? { jacket: "#b9a0ea", pants: "#3a4a7a", boots: "#f4f4f0", skin: "#ffffff", hat: "hair", hair: BEA_HAIR, buttons: "none", sleeve: "long" } as any
      : k === 2 ? { jacket: "#f4dca8", pants: "#ffffff", boots: "#e8c060", skin: "#ffffff", hat: "hair", hair: BEA_HAIR, dress: "#f2d49a", buttons: "none", sleeve: "none" } as any
      : { jacket: "#d8282e", pants: "#1a1a22", boots: "#1a1a22", skin: "#ffffff", hat: "hair", hair: BEA_HAIR, buttons: "none", sleeve: "short" } as any; }
  if ((s.kind as string) === "cecille") return { jacket: "#f6f4ee", pants: "#ffffff", boots: "#c8102e", skin: "#ffffff", hat: "hair", hair: CEC_HAIR, dress: "#1c1a22", buttons: "none", sleeve: "long" } as any;
  if ((s.kind as string) === "gerald") return { jacket: "#1e2a4a", pants: "#1e2a4a", boots: "#14141a", skin: "#ffffff", hat: "hair", hair: "#22222a", moustache: "#22222a", build: "stout", buttons: "none", sleeve: "long" } as any;
  // "Hatid" (Dec 2026): Paolo, the smug ex: mustard bomber over a white tee, dark jeans, white sneakers, a combed-up pompadour and a thin moustache
  if ((s.kind as string) === "paolo") return { jacket: "#e0a530", pants: "#2a3450", boots: "#f4f4f0", skin: "#ffffff", hat: "hair", hair: "#16141a", moustache: "#16141a", buttons: "none", sleeve: "long" } as any;
  // "Kasal" (Dec 2026): Angela the fiancée (v0 home: blush-pink fitted dress, v1 the restaurant: red satin cocktail dress, v2 the bride: long white gown, veil, tiara),
  // Adrian the best man (v0 navy blazer over a white tee, v1 charcoal suit with a silver tie and a white rose); the lead v11 the groom in a barong (no moustache)
  if ((s.kind as string) === "angela") { const k = v % 3; return k === 0 ? { jacket: "#f4a6bc", pants: "#ffffff", boots: "#e8c8b0", skin: "#ffffff", hat: "hair", hair: ANG_HAIR, dress: "#f4a6bc", buttons: "none", sleeve: "none" } as any
      : k === 1 ? { jacket: "#c8142e", pants: "#ffffff", boots: "#a8101e", skin: "#ffffff", hat: "hair", hair: ANG_HAIR, dress: "#c8142e", buttons: "none", sleeve: "none" } as any
      : { jacket: "#fdfcf8", pants: "#ffffff", boots: "#f4efe4", skin: "#ffffff", hat: "hair", hair: ANG_HAIR, dress: "#fdfcf8", buttons: "none", sleeve: "none", skirtLen: 1.0 } as any; }
  // "Ang Ex ni the lead" (Dec 2026): Liza, the lead's fiancée, a princess look (original design): a floor-length sea-glass ballgown with gold trim and off-shoulder puff sleeves,
  // waist-long dark waves with a side fringe, a small gold tiara with an aqua stone, pearl earrings, a gold pendant
  // the restaurant manager: white long-sleeve shirt, black vest, maroon tie, a name tag, dark slacks, neat side-parted hair
  // "The Platform" (Dec 2026): Trimagasi (old, thin, balding, grey tee), Imoguiri (grey bun, beige cardigan, long skirt), Baharat (big, black beard, blue tee),
  // Miharu (long black hair, pale dress), the wise man of level 7 (white beard, grey robe), the chefs of level 0 (white jacket, toque)
  if ((s.kind as string) === "trim") return { jacket: "#b9b2a2", pants: "#5e5a52", boots: "#3a3228", skin: "#ffffff", hat: "hair", hair: "#cfcbc2", buttons: "none", sleeve: "short" } as any;
  if ((s.kind as string) === "imog") return { jacket: "#cdbb98", pants: "#6a6050", boots: "#3a3026", skin: "#ffffff", hat: "hair", hair: "#c8c0b4", dress: "#8e8470", buttons: "dark", sleeve: "long", skirtLen: 0.9 } as any;
  if ((s.kind as string) === "bahar") return { jacket: "#3e5a7a", pants: "#3a3a40", boots: "#2a2420", skin: "#ffffff", hat: "hair", hair: "#141016", moustache: "#141016", build: "stout", buttons: "none", sleeve: "short" } as any;
  if ((s.kind as string) === "miharu") return { jacket: "#e4ded2", pants: "#d8d2c4", boots: "#2a2420", skin: "#ffffff", hat: "hair", hair: "#0e0c10", dress: "#d8d2c4", buttons: "none", sleeve: "short" } as any;
  if ((s.kind as string) === "wise") return { jacket: "#8c8472", pants: "#5a5446", boots: "#3a3226", skin: "#ffffff", hat: "hair", hair: "#e4e0d8", moustache: "#e4e0d8", buttons: "none", sleeve: "long" } as any;
  if ((s.kind as string) === "chef") return { jacket: "#fbfbf8", pants: "#2a2a30", boots: "#1a1a1e", skin: "#ffffff", hat: "hair", hair: "#2a1a14", moustache: v % 2 ? "#2a1a14" : undefined, buttons: "dark", sleeve: "long" } as any;
  if ((s.kind as string) === "mgr") return { jacket: "#f6f4ee", pants: "#1e1e26", boots: "#141218", skin: "#ffffff", hat: "hair", hair: "#16121a", buttons: "none", sleeve: "long" } as any;
  if ((s.kind as string) === "liza") return { jacket: PR_GOWN, pants: "#ffffff", boots: "#f4e8cc", skin: "#ffffff", hat: "hair", hair: PR_HAIR, dress: PR_GOWN, buttons: "none", sleeve: "none", skirtLen: 1.0, gown: true } as any;
  if ((s.kind as string) === "adrian") return v % 2 === 0 ? { jacket: "#22325a", pants: "#d8c8a8", boots: "#f4f4f0", skin: "#ffffff", hat: "hair", hair: ADR_HAIR, buttons: "none", sleeve: "long" } as any
      : { jacket: "#3a3c44", pants: "#3a3c44", boots: "#16161a", skin: "#ffffff", hat: "hair", hair: ADR_HAIR, buttons: "none", sleeve: "long" } as any;
  if (s.kind === "lead" && v === 11) return { jacket: "#f6f1e2", pants: "#1a1a22", boots: "#141418", skin: "#ffffff", hat: "hair", hair: LEAD_HAIR, buttons: "none", sleeve: "long" };
  if ((s.kind as string) === "tonyo") return { jacket: "#e8e2d2", pants: "#4a4a52", boots: "#3a2a1a", skin: "#ffffff", hat: "hair", hair: "#d8d6d0", moustache: "#d8d6d0", build: "stout", buttons: "dark", sleeve: "short" } as any;
  if (s.kind === "dalaga") { const D = DALAGA[v % DALAGA.length]; return { jacket: D[1], pants: "#ffffff", boots: D[2], skin: "#ffffff", hat: "hair", hair: D[0], dress: D[1], buttons: "none", sleeve: "short" }; }
  if (s.kind === "lolo") return { jacket: "#cfe3b4", pants: "#6a5a48", boots: "#4a3426", skin: "#ffffff", hat: "hair", hair: "#e6e6e2", moustache: "#e6e6e2", buttons: "dark", sleeve: "short" };
  if (s.kind === "city") { const k = v % 6;
    if (k === 0) return { jacket: "#f2f2f2", pants: "#4a4e5a", boots: s.barefoot ? BARE : "#2a1c18", skin: sk, hat: "hair", hair: "#2a1a14", buttons: "none", sleeve: "long" };                         // office worker (tie drawn on)
    if (k === 1) return { jacket: "#b79ce0", pants: "#3b3f52", boots: BARE, skin: sk, hat: "hair", hair: "#1d1a22", dress: "#3b4a6a", buttons: "none", sleeve: "short" };     // woman in a blouse and skirt
    if (k === 2) return { jacket: "#3fa06a", pants: "#3b5b9a", boots: BARE, skin: sk, hat: "hair", hair: "#3a2a20", buttons: "none", sleeve: "long" };                         // hoodie teen
    if (k === 3) return { jacket: "#f2c230", pants: "#2a2a34", boots: BARE, skin: sk, hat: "cap", cap: "#2a2a34", buttons: "none", sleeve: "long" };                           // delivery rider
    if (k === 4) return { jacket: "#eeeeee", pants: "#6a5040", boots: BARE, skin: sk, hat: "hair", hair: "#e8e4dc", buttons: "none", sleeve: "none" };         // lolo in a sando
    return { jacket: "#f7f7f2", pants: "#2f3f6a", boots: BARE, skin: sk, hat: "hair", hair: "#1d1a22", dress: "#2f3f6a", buttons: "none", sleeve: "short" }; }                  // student
  if (s.kind === "kid") { const girl = v % 2 === 1; return { jacket: "#ffffff", pants: girl ? "#2a3a6a" : "#3a4a7a", boots: "#2a2a30", skin: sk, hat: "hair", hair: ["#2a1a14", "#3a2418", "#1a1210"][v % 3], build: "kid", buttons: "none", sleeve: "short", dress: girl ? "#2a3a6a" : undefined, collar: true } as any; }
  if (s.kind === "worker") return { jacket: "#ff8a1a", pants: "#3a4a6a", boots: "#3a2a1a", skin: sk, hat: "cap", cap: "#ffd21a", buttons: "none", sleeve: "short" } as any;
  if (s.kind === "boy") return { jacket: "#e8402a", pants: "#3b5b9a", boots: s.barefoot ? BARE : "#f4f4f0", skin: sk, hat: "hair", hair: "#2a1a14", build: "kid", buttons: "none", sleeve: "short" };
  if ((s.kind as string) === "victor") return { jacket: "#5a6444", pants: "#3a3428", boots: "#2a2018", skin: "#ffffff", hat: "hair", hair: "#b4b0a8", moustache: "#a8a49c", build: "stout", buttons: "dark", sleeve: "long" };
  if ((s.kind as string) === "nanayN") return { jacket: "#b8c0d8", pants: "#3a3a4a", boots: BARE, skin: "#ffffff", hat: "hair", hair: "#2a1a14", dress: "#8a94b8", buttons: "none", sleeve: "short" };
  if ((s.kind as string) === "mourner") { const c = [["#1a1a1e", "#2a2a30"], ["#f4f4f0", "#1a1a1e"], ["#2a2a30", "#1a1a1e"], ["#e8e8e4", "#2a2a30"]][v % 4]; return { jacket: c[0], pants: c[1], boots: "#1a1a1e", skin: "#ffffff", hat: "hair", hair: ["#1a1210", "#2a1a14", "#d8d3cb", "#1d1a22"][v % 4], buttons: "none", sleeve: v % 2 ? "long" : "short", ...(v % 3 === 1 ? { dress: "#1a1a1e" } : {}) } as any; }
  if ((s.kind as string) === "mama2") return { jacket: "#e8305a", pants: "#3a1a2a", boots: BARE, skin: "#ffffff", hat: "hair", hair: "#4a1c16", dress: "#b81e44", buttons: "none", sleeve: "short" };
  if ((s.kind as string) === "tita") return { jacket: "#7ac86a", pants: "#4a3a2a", boots: BARE, skin: "#ffffff", hat: "hair", hair: "#2a1a14", dress: "#3a7a5a", buttons: "none", sleeve: "short" };
  if ((s.kind as string) === "pcap") return { jacket: "#b0262a", pants: "#2a2420", boots: "#1a1210", skin: "#ffffff", hat: "hair", hair: "#1e1612", moustache: "#1e1612", build: "stout", buttons: "none", sleeve: "long" } as any;       // pirate captain: crimson coat, tricorn, eye patch, black beard
  if ((s.kind as string) === "pgun") return { jacket: "#f2efe6", pants: "#5a4636", boots: "#2a1a12", skin: "#ffffff", hat: "hair", hair: "#3a2418", buttons: "none", sleeve: "short" } as any;                                      // pirate gunner: striped shirt, red bandana
  if ((s.kind as string) === "sailor") return { jacket: "#f6f6f2", pants: "#1e2e5a", boots: "#141418", skin: "#ffffff", hat: "hair", hair: ["#2a1a14", "#6a4022", "#1a1210"][v % 3], buttons: "none", sleeve: "long" } as any;   // navy sailor: white jumper, blue collar, white cap
  if ((s.kind as string) === "navoff") return { jacket: "#1e2e5a", pants: "#f0eee6", boots: "#141418", skin: "#ffffff", hat: "hair", hair: "#6a4a2a", moustache: "#6a4a2a", build: "stout", buttons: "#e8c45a", sleeve: "long" } as any;   // navy officer: blue coat, bicorne, epaulettes
  if ((s.kind as string) === "king") return { jacket: "#a8182a", pants: "#5a1018", boots: "#2a1a14", skin: "#ffffff", hat: "hair", hair: "#ece6d8", moustache: "#ece6d8", dress: "#9a1626", build: "stout", buttons: "none", sleeve: "long" } as any;      // the king: crimson robe to the floor, white hair and beard
  if ((s.kind as string) === "judge") return { jacket: "#1c1c24", pants: "#1c1c24", boots: "#141418", skin: "#ffffff", hat: "hair", hair: "#f2f0ea", dress: "#1c1c24", buttons: "none", sleeve: "long" } as any;                                     // the judge: black robe, white bands, white curled wig
  if ((s.kind as string) === "royalguard") return { jacket: ["#a8282a", "#b8322e", "#9a2226", "#b02a2a"][v % 4], pants: ["#2f2a2a", "#3a3f52", "#2a2a30", "#3a2a24"][v % 4], boots: "#1e1a1c", skin: "#ffffff", hat: "hair", hair: "#1d1a22", buttons: "none", sleeve: "long" } as any;   // palace guards: red tabard, steel helmet
  if ((s.kind as string) === "peasant") { const T = ["#8a6a4a", "#5a7a5a", "#6a5a8a", "#a86a3a", "#4a6a8a", "#7a4a4a", "#9a8a5a", "#5a5a6a"][v % 8], W2 = v % 2 === 1;   // townsfolk of the kingdom: plain tunics, women in long skirts and headscarves
    return W2 ? { jacket: T, pants: "#3a3a44", boots: "#3a2a1e", skin: "#ffffff", hat: "hair", hair: ["#2a1a14", "#3a2418", "#1a1210"][v % 3], dress: ["#6a4a3a", "#4a5a6a", "#7a5a3a", "#5a3a4a"][v % 4], buttons: "none", sleeve: "long" } as any
      : { jacket: T, pants: ["#4a3a30", "#3a3f52", "#5a4a3a"][v % 3], boots: "#3a2a1e", skin: "#ffffff", hat: "hair", hair: ["#1d1a22", "#3a2418", "#2a1a14", "#5a4a40"][v % 4], buttons: "none", sleeve: "long", moustache: v % 4 === 2 ? "#3a2a20" : undefined } as any; }
  if ((s.kind as string) === "prof") return { jacket: "#8a6448", pants: "#3a3a44", boots: "#3a2618", skin: "#ffffff", hat: "hair", hair: "#dcdcd6", moustache: "#dcdcd6", buttons: "none", sleeve: "long" };          // the professor: cardigan, tie, grey hair, glasses
  if ((s.kind as string) === "profW") return { jacket: "#c8a0d8", pants: "#4a3a4a", boots: BARE, skin: "#ffffff", hat: "hair", hair: "#3a2418", dress: "#7a4a8a", buttons: "none", sleeve: "short" };                  // his wife
  if ((s.kind as string) === "mathw") return { jacket: "#2f8a8a", pants: "#2a2a3a", boots: "#2a2024", skin: "#ffffff", hat: "hair", hair: "#2a1a14", buttons: "none", sleeve: "long" };                           // the mathematician: teal blouse, bun, glasses
  if ((s.kind as string) === "sci") return { jacket: "#f6f6f2", pants: "#3a4a6a", boots: "#2a2024", skin: "#ffffff", hat: "hair", hair: "#1d1a22", buttons: "none", sleeve: "long" };                             // the scientist: lab coat, goggles
  if ((s.kind as string) === "lucas") return { jacket: "#f2b632", pants: "#2f3f6a", boots: "#f4f4f0", skin: "#ffffff", hat: "hair", hair: "#1a1210", build: "kid", buttons: "none", sleeve: "long" };                // Lucas: mustard hoodie
  if ((s.kind as string) === "mamaL") return { jacket: "#e8705a", pants: "#3a3a4a", boots: BARE, skin: "#ffffff", hat: "hair", hair: "#2a1a14", dress: "#b84a44", buttons: "none", sleeve: "short" };              // Lucas's mother
  if ((s.kind as string) === "teach") return { jacket: ["#f2e8d4", "#9ac0e8", "#e8a0b0"][v % 3], pants: "#3a3a44", boots: "#2a2024", skin: "#ffffff", hat: "hair", hair: ["#2a1a14", "#3a2418", "#c8c8c2"][v % 3], dress: v % 3 === 2 ? "#6a4a6a" : undefined, buttons: "none", sleeve: "short" };   // teachers
  if (s.kind === "mom") return { jacket: "#3ec1d3", pants: "#5a3b4a", boots: BARE, skin: sk, hat: "hair", hair: "#2a1a14", dress: "#8a3a5a", buttons: "none", sleeve: "short" };
  if (s.kind === "tatay") return { jacket: "#8a6a4a", pants: "#3b3f52", boots: BARE, skin: sk, hat: "hair", hair: "#1d1a22", moustache: "#2a1f1a", build: "stout", buttons: "none", sleeve: "short" };
  if (s.kind === "nanay" && v === 1) return { jacket: "#8a2a9a", pants: "#3a1a3a", boots: "#2a1a1a", skin: sk, hat: "hair", hair: "#3a2418", dress: "#6a1a7a", buttons: "none", sleeve: "short" };   // Nanay in her new clothes (restaurant, mall)
  if (s.kind === "nanay") return { jacket: "#e0a030", pants: "#5a4a3a", boots: BARE, skin: sk, hat: "hair", hair: "#3a2418", dress: "#b0602a", buttons: "none", sleeve: "short" };
  if (s.kind === "ate") return { jacket: "#ff8fb1", pants: "#3b5b9a", boots: BARE, skin: sk, hat: "hair", hair: "#2a1a14", buttons: "none", sleeve: "short" };
  if (s.kind === "rabbit") { const k = (s.v ?? 0) % 3; // 0 = first design (pink), 1 = manly: bomber jacket, jeans, boots, 2 = manly: plain white suit, bandana
    if (k === 1) return { jacket: "#2c3440", pants: "#34466e", boots: "#3a2618", skin: "#ffffff", hat: null, buttons: "none", sleeve: "long" } as any;
    return { jacket: "#ffffff", pants: "#ffffff", boots: k === 2 ? "#3a3f4a" : "#ff9ab8", skin: "#ffffff", hat: null, buttons: "none", sleeve: "long" } as any; }
  if (s.kind === "lead" && v === 2) return { jacket: "#f7f7f2", pants: "#2f3f6a", boots: "#2a2a30", skin: "#ffffff", hat: "hair", hair: LEAD_HAIR, buttons: "none", sleeve: "short" };          // school uniform
  if ((s.kind as string) === "marco") return { jacket: "#1c1e26", pants: "#262a38", boots: "#f4f4f0", skin: "#ffffff", hat: "hair", hair: "#8a5a2e", buttons: "none", sleeve: "long", armK: 1.15 };   // Quest bully: black jacket open over the uniform, dyed brown hair
  if ((s.kind as string) === "gang") { const k = v % 4;                                                                     // Marco's four friends
    if (k === 0) return { jacket: "#5a606c", pants: "#262a38", boots: "#f4f4f0", skin: "#ffffff", hat: "cap", cap: "#1f2a4a", hair: "#1a1410", buttons: "none", sleeve: "long" };
    if (k === 1) return { jacket: "#f7f7f2", pants: "#2f3f6a", boots: "#2a2a30", skin: "#ffffff", hat: "hair", hair: "#1a1410", buttons: "none", sleeve: "short" };
    if (k === 2) return { jacket: "#2f6ad8", pants: "#262a38", boots: "#f4f4f0", skin: "#ffffff", hat: "hair", hair: "#120e0c", build: "stout", buttons: "none", sleeve: "none" };
    return { jacket: "#f7f7f2", pants: "#2f3f6a", boots: "#2a2a30", skin: "#ffffff", hat: "cap", cap: "#2f4a3a", hair: "#1a1410", buttons: "none", sleeve: "long" }; }
  if ((s.kind as string) === "daniel") return { jacket: "#17181e", pants: "#121318", boots: "#e8e8e4", skin: "#ffffff", hat: "hair", hair: "#0e0d10", buttons: "none", sleeve: "long" };   // the strongest: a tall figure in a black hoodie
  if ((s.kind as string) === "brix") return { jacket: "#c8202a", pants: "#23283c", boots: "#f4f4f0", skin: "#ffffff", hat: "hair", hair: "#15110f", build: "stout", buttons: "none", sleeve: "long", armK: 1.2 };  // the bully: varsity jacket
  if ((s.kind as string) === "popoy") return { jacket: "#f7f7f2", pants: "#2f3f6a", boots: "#2a2a30", skin: "#ffffff", hat: "hair", hair: "#2a1a14", build: "kid", buttons: "none", sleeve: "short" };
  if ((s.kind as string) === "stud") { const girl = v % 2 === 1, tough = v >= 10;                                                   // students; v 10, 11: Brix's two friends
    if (tough) return { jacket: v === 10 ? "#3a3f4a" : "#2f6a4a", pants: "#2f3f6a", boots: "#f4f4f0", skin: "#ffffff", hat: v === 10 ? "cap" : "hair", cap: "#1a1c22", hair: "#2a1a14", buttons: "none", sleeve: "long" };
    return { jacket: "#f7f7f2", pants: "#2f3f6a", boots: "#2a2a30", skin: "#ffffff", hat: "hair", hair: ["#2a1a14", "#3a2418", "#1a1210", "#4a2c1a"][(v >> 1) % 4], dress: girl ? "#2f3f6a" : undefined, buttons: "none", sleeve: "short" }; }
  // the dad: v8 mechanic (navy work shirt, grease), v9 businessman (teal polo, khaki), v10 barong (debut); all with a moustache
  if (s.kind === "lead" && v === 8) return { jacket: "#2f5a8a", pants: "#2a2f40", boots: "#3a2a1a", skin: "#ffffff", hat: "hair", hair: LEAD_HAIR, moustache: "#2a1a14", buttons: "none", sleeve: "short" };
  if (s.kind === "lead" && v === 9) return { jacket: "#1f7a6a", pants: "#c8b48a", boots: "#5a3a22", skin: "#ffffff", hat: "hair", hair: LEAD_HAIR, moustache: "#2a1a14", buttons: "none", sleeve: "short" };
  if (s.kind === "lead" && v === 10) return { jacket: "#f4f0e2", pants: "#1a1a22", boots: "#1a1a1e", skin: "#ffffff", hat: "hair", hair: LEAD_HAIR, moustache: "#2a1a14", buttons: "none", sleeve: "long" };
  if (s.kind === "lead" && v === 5) return { jacket: "#2a5a9a", pants: "#24508a", boots: "#3a2a1a", skin: "#ffffff", hat: "hair", hair: LEAD_HAIR, buttons: "none", sleeve: "long" };          // at work abroad: blue coverall, hard hat, safety vest
  if (s.kind === "lead" && v === 1) return { jacket: "#2f8ae8", pants: "#2a2f45", boots: "#f4f4f0", skin: "#ffffff", hat: "hair", hair: LEAD_HAIR, buttons: "none", sleeve: "long" };
  if (s.kind === "lead") return { jacket: "#3a9a6a", pants: "#2f3f6a", boots: s.barefoot ? BARE : "#e8402a", skin: "#ffffff", hat: "hair", hair: LEAD_HAIR, buttons: "none", sleeve: "short" };
  if (s.kind === "host") return { jacket: "#ffd23f", pants: "#3e6fb0", boots: "#e04040", skin: "#ffffff", hat: "hair", hair: "#1d1a22", buttons: "none", sleeve: "short" };
  if (s.kind === "flyer") return { jacket: "#ff7ad9", pants: "#5a4a3a", boots: "#7a3a4a", skin: "#ffffff", hat: "hair", hair: "#3a2a2a", dress: "#9b5de5", build: "stout" };
  if (s.kind === "tindero") return { jacket: "#3ec1d3", pants: "#3b4a6a", boots: "#4a3426", skin: "#ffffff", hat: "cap", cap: "#d83a2a", buttons: "none", sleeve: "short" };
  if (s.kind === "fire") return { jacket: "#ff5a1f", pants: "#2a2a34", boots: "#1f1a20", skin: "#ffffff", hat: "hair", hair: "#1d1a22", buttons: "none", sleeve: "short" };
  if (s.kind === "strong") return { jacket: "#2fb0ff", pants: "#2a3a5a", boots: "#2a2024", skin: "#ffffff", hat: "hair", hair: "#1d1a22", build: "stout", buttons: "none", sleeve: "none" };
  if (s.kind === "monster") return { jacket: "#6a3ab0", pants: "#4a2a7a", boots: "#2a1a3a", skin: "#9a6ae0", hat: null, build: "stout", buttons: "none", body: "bean" };
  if (s.kind === "mayor") return { jacket: "#f6f1e2", pants: "#2a2a34", boots: "#1f1a20", skin: "#ffffff", hat: "hair", hair: "#1d1a22", moustache: "#2a1f1a", build: "stout", buttons: "none" };
  if (s.kind === "tanod") return { jacket: "#2f6fc0", pants: "#2a3a5a", boots: "#2a2024", skin: "#ffffff", hat: "cap", cap: "#1f3a7a", buttons: "#f2c230" };
  if (s.kind === "lola") return { jacket: "#ffb3c6", pants: "#5a4a3a", boots: "#7a3a4a", skin: "#ffffff", hat: "hair", hair: "#d8d3cb", dress: "#e05a8a", build: "stout" };
  if (s.kind === "pol") return { jacket: "#f6f1e2", pants: "#2a2a34", boots: "#1f1a20", skin: "#ffffff", hat: "hair", hair: v % 2 ? "#3a3a40" : "#141218", build: v % 2 ? "stout" : undefined, buttons: "none" } as any;
  if (s.kind === "guard") return { jacket: "#1d1f26", pants: "#1d1f26", boots: "#111114", skin: "#ffffff", hat: "hair", hair: "#141218", buttons: "none", sleeve: "long", build: "stout" } as any;
  if (s.kind === "enforcer") return { jacket: "#3a78c8", pants: "#1f2f5a", boots: "#1a1a1e", skin: "#ffffff", hat: "cap", cap: "#1f3a7a", buttons: "none", sleeve: "short" } as any;
  if (s.kind === "reporter") return { jacket: "#d83a4a", pants: "#2a2a34", boots: "#2a1a20", skin: "#ffffff", hat: "hair", hair: "#3a2418", dress: "#2a2a34", buttons: "none", sleeve: "long" } as any;
  if (s.kind === "crew") return { jacket: ["#2a2a30", "#3a4a5a", "#4a3a3a"][v % 3], pants: "#3b4a6a", boots: "#2a2024", skin: "#ffffff", hat: "cap", cap: ["#d83a2a", "#2f6fc0", "#f2c230"][v % 3], buttons: "none", sleeve: "short" } as any;
  if (s.kind === "cashier") return { jacket: "#2fb0a0", pants: "#2a3a5a", boots: "#2a2024", skin: "#ffffff", hat: "hair", hair: "#2a1a14", buttons: "none", sleeve: "short" } as any;
  if (s.kind === "boss") { const k = v % 3;
    if (k === 1) return { jacket: "#7a1f52", pants: "#7a1f52", boots: "#1f1a20", skin: "#ffffff", hat: "hair", hair: "#141218", moustache: "#2a1f1a", build: "stout", buttons: "none", sleeve: "long" } as any;   // flashy businessman suit
    if (k === 2) return { jacket: "#ff8a1a", pants: "#ff8a1a", boots: "#3a2a1a", skin: "#ffffff", hat: "hair", hair: "#141218", moustache: "#2a1f1a", build: "stout", buttons: "none", sleeve: "short" } as any;  // detainee
    return { jacket: "#f6f1e2", pants: "#2a2a34", boots: "#1f1a20", skin: "#ffffff", hat: "hair", hair: "#141218", moustache: "#2a1f1a", build: "stout", buttons: "none" } as any; }
  if (s.kind === "kiko") return { jacket: "#ffd23f", pants: "#3b5b9a", boots: "#4a3426", skin: "#ffffff", hat: "cap", cap: "#2fa04a", buttons: "none", sleeve: "short" } as any;
  if (s.kind === "pulis") return { jacket: "#2a4a8a", pants: "#1f2f5a", boots: "#1a1a1e", skin: "#ffffff", hat: "cap", cap: "#1f2f5a", buttons: "none", sleeve: "short", build: v % 2 ? "stout" : undefined } as any;
  if (s.kind === "dealer") return { jacket: "#f4f4f2", pants: "#1d1f26", boots: "#111114", skin: "#ffffff", hat: "hair", hair: "#141218", buttons: "none", sleeve: "long" } as any;
  if (s.kind === "yama") { const k = v % 3;
    if (k === 2) return { jacket: "#c8b890", pants: "#5a5448", boots: "#3a2a1a", skin: "#ffffff", hat: "hair", hair: "#e8e6e0", buttons: "none", sleeve: "long" } as any;                 // old: cardigan, white hair
    return { jacket: k === 1 ? "#d8d2c2" : "#f6f6f2", pants: "#4a4e5a", boots: "#2a2420", skin: "#ffffff", hat: "hair", hair: "#141218", buttons: "none", sleeve: "short" } as any; }
  if (s.kind === "nurse") return { jacket: "#fbfbf8", pants: "#fbfbf8", boots: "#f0f0ec", skin: "#ffffff", hat: "hair", hair: "#1d1a22", dress: "#fbfbf8", buttons: "none", sleeve: "short" } as any;
  if (s.kind === "griller") return { jacket: "#ffffff", pants: "#3b4a6a", boots: "#4a3426", skin: "#ffffff", hat: "hair", hair: "#1d1a22", buttons: "none", sleeve: "short" };
  if (v % 4 === 1) return { jacket: SHIRT[(v + 3) % 8], pants: "#5a4a3a", boots: "#5a3b2a", skin: sk, hat: "hair", hair: "#1d1a22", dress: SHIRT[(v + 5) % 8] };
  if (v % 4 === 2) return { jacket: SHIRT[v % 8], pants: "#3b4a6a", boots: "#f4f1ea", skin: sk, hat: "hair", hair: "#1d1a22", build: "kid", buttons: "none", sleeve: "short" };
  return { jacket: SHIRT[v % 8], pants: ["#3b4a6a", "#5a4a3a", "#2f5a3a"][v % 3], boots: "#4a3426", skin: sk, hat: v % 4 === 3 ? "cap" : "hair", cap: SHIRT[(v + 2) % 8], hair: "#1d1a22", buttons: "none", sleeve: v % 2 ? "long" : "short" };
};
const txt = (p: Pen, x: number, y: number, s: string, size: number, col: string, font = "'Fira Sans', sans-serif", weight = "900") => {
  const g = p.g, [X, Y] = p.P(x, y), a = p.rot ? p.rot[0] : 0; g.save(); g.translate(X, Y); g.rotate(a); g.fillStyle = col; g.font = `${weight} ${size}px ${font}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, 0, 0); g.restore(); };

/* ---------- props ---------- */
const wok = (p: Pen, cx: number, y: number, w: number, u: number) => { // kawali held upside-down over the head like a helmet-umbrella
  const pts: P2[] = []; for (let i = 0; i <= 20; i++) { const a = Math.PI + (Math.PI * i) / 20; pts.push([cx + Math.cos(a) * w, y + Math.sin(a) * w * 0.42]); }
  p.band([[cx + w * 0.95, y - 2 * u], [cx + w * 1.55, y - 10 * u]], "#3a3036", 7 * u, 2 * u, "round");
  p.poly(pts, "#3f3a40", 3 * u); p.stroke([[cx - w * 0.6, y - w * 0.3], [cx - w * 0.15, y - w * 0.4]], 3 * u, "#8a8590");
  p.stroke([[cx - w, y], [cx + w, y]], 3.5 * u, INK); };
const basin = (p: Pen, cx: number, y: number, w: number, u: number, fish: number) => { // plastic banyera over the head, fish tails sticking out
  for (let i = 0; i < fish; i++) { const x = cx - w * 0.6 + i * w * 0.4; p.poly([[x, y - w * 0.32], [x - 10 * u, y - w * 0.62], [x + 10 * u, y - w * 0.62]], ["#6f8fae", "#5f6f5a", "#3f7a8a"][i % 3], 2.4 * u); }
  p.poly([[cx - w, y - w * 0.36], [cx + w, y - w * 0.36], [cx + w * 0.8, y], [cx - w * 0.8, y]], "#2f9ae0", 3 * u);
  p.stroke([[cx - w * 1.02, y - w * 0.36], [cx + w * 1.02, y - w * 0.36]], 6 * u, "#1f7ac0"); };
const umbrella = (p: Pen, hx: number, hy: number, w: number, u: number) => {
  const cols = ["#ff6b6b", "#ffd23f", "#3ec1d3", "#7bd389", "#ff9f1c", "#c77dff"], cx = hx - 0.3 * w, base = hy - 1.08 * w, apex: P2 = [cx, base - 0.5 * w];
  p.stroke([[hx, hy + 14 * u], [cx, apex[1]]], 3 * u, "#3a3036");
  for (let i = 0; i < 6; i++) { const x0 = cx - w + (2 * w * i) / 6, x1 = cx - w + (2 * w * (i + 1)) / 6;
    const y = (x: number) => base - 0.5 * w * Math.sqrt(Math.max(0, 1 - ((x - cx) / w) ** 2)) * 0.25;
    p.poly([apex, [x0, y(x0)], [(x0 + x1) / 2, y((x0 + x1) / 2) + 0.07 * w], [x1, y(x1)]], cols[i], 2.5 * u); }
  p.stroke([[hx, hy + 14 * u], [hx - 8 * u, hy + 22 * u]], 3 * u, "#3a3036"); };
const megaphone = (p: Pen, c: BodyCtx, mx: number, my: number) => { const u = c.u, s = c.facing || 1;
  p.poly([[mx + s * 6 * u, my - 7 * u], [mx + s * 46 * u, my - 22 * u], [mx + s * 46 * u, my + 22 * u], [mx + s * 6 * u, my + 7 * u]], "#f2f2f2", 3 * u);
  p.ell(mx + s * 46 * u, my, 5 * u, 22 * u, "#d83a2a", 3 * u); p.band([[mx + s * 18 * u, my + 6 * u], [mx + s * 16 * u, my + 22 * u]], "#3a3036", 5 * u, 2 * u); };
const barong = (p: Pen, c: BodyCtx) => { const { tcx, T, chin, torsoBot, HH, u } = c;
  for (let i = -3; i <= 3; i++) p.stroke([[tcx + i * 0.2 * T.a, chin + 0.1 * HH], [tcx + i * 0.22 * T.a, torsoBot - 0.05 * HH]], 1.2 * u, "#d8ccb0");
  for (let k = 0; k < 6; k++) { const y = chin + 0.15 * HH + k * 0.12 * HH; p.arc(tcx - 0.25 * T.a, y, 6 * u, 4 * u, 0, 360, 1.3 * u); p.arc(tcx + 0.25 * T.a, y, 6 * u, 4 * u, 0, 360, 1.3 * u); }
  for (let i = 0; i < 4; i++) p.dot(tcx, chin + 0.14 * HH + i * 0.17 * HH, 2.6 * u, "#c8a040");
  if (STYLE.detail === "rich") { const a: P2 = [tcx - 1.1 * T.a, chin + 0.1 * HH], b: P2 = [tcx + 1.1 * T.a, torsoBot - 0.16 * HH], [X, Y] = p.P(tcx, (a[1] + b[1]) / 2); p.band([a, b], "#d8302a", 0.17 * HH, 1.8 * u); for (const k of [-1, 1]) p.stroke([[a[0], a[1] + k * 0.085 * HH], [b[0], b[1] + k * 0.085 * HH]], 1.5 * u, "#ffd23f"); const g = p.g; g.save(); g.translate(X, Y); g.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]) + (p.rot ? p.rot[0] : 0)); g.fillStyle = "#ffffff"; g.font = `900 ${12 * u}px 'Fira Sans', sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("MAYOR", 0, 0.5 * u); g.restore(); return; }
  p.band([[tcx - 1.05 * T.a, chin + 0.22 * HH], [tcx + 1.05 * T.a, torsoBot - 0.25 * HH]], "#d83a2a", 0.07 * HH, 1.4 * u); // mayor's sash
  txt(p, tcx, chin + 0.5 * HH, "MAYOR", 10 * u, "#ffffff"); };
const barongPlain = (p: Pen, c: BodyCtx, pin: boolean) => { const { tcx, T, chin, torsoBot, HH, u } = c;
  for (let i = -3; i <= 3; i++) p.stroke([[tcx + i * 0.2 * T.a, chin + 0.1 * HH], [tcx + i * 0.22 * T.a, torsoBot - 0.05 * HH]], 1.2 * u, "#d8ccb0");
  for (let k = 0; k < 6; k++) { const y = chin + 0.15 * HH + k * 0.12 * HH; p.arc(tcx - 0.25 * T.a, y, 6 * u, 4 * u, 0, 360, 1.3 * u); p.arc(tcx + 0.25 * T.a, y, 6 * u, 4 * u, 0, 360, 1.3 * u); }
  for (let i = 0; i < 4; i++) p.dot(tcx, chin + 0.14 * HH + i * 0.17 * HH, 2.6 * u, "#c8a040");
  if (pin) { p.ell(tcx + 0.5 * T.a, chin + 0.2 * HH, 6 * u, 6 * u, "#f2c230", 1.4 * u); p.dot(tcx + 0.5 * T.a, chin + 0.2 * HH, 2.4 * u, "#d83a2a"); } };
const suit = (p: Pen, c: BodyCtx) => { const { tcx, T, chin, HH, u } = c;
  p.poly([[tcx - 0.32 * T.a, chin + 0.02 * HH], [tcx + 0.32 * T.a, chin + 0.02 * HH], [tcx, chin + 0.42 * HH]], "#f4f4f2", 1.4 * u);
  p.poly([[tcx - 4 * u, chin + 0.04 * HH], [tcx + 4 * u, chin + 0.04 * HH], [tcx + 6 * u, chin + 0.34 * HH], [tcx, chin + 0.4 * HH], [tcx - 6 * u, chin + 0.34 * HH]], "#141218", 1.2 * u);
  for (const sd of [-1, 1]) p.stroke([[tcx + sd * 0.32 * T.a, chin + 0.02 * HH], [tcx + sd * 0.05 * T.a, chin + 0.46 * HH]], 1.8 * u, "#3a3c44"); };
const earpiece = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u } = c; p.stroke([[cx - 0.92 * H.a, hc + 0.05 * H.b], [cx - 0.98 * H.a, hc + 0.5 * H.b], [cx - 0.85 * H.a, hc + 0.9 * H.b]], 1.6 * u, "#2a2a30"); p.dot(cx - 0.92 * H.a, hc + 0.05 * H.b, 3.5 * u, "#2a2a30"); };
const enfVest = (p: Pen, c: BodyCtx) => { const { tcx, T, chin, torsoBot, HH, u } = c;
  p.poly([[tcx - 0.8 * T.a, chin + 0.12 * HH], [tcx + 0.8 * T.a, chin + 0.12 * HH], [tcx + 0.9 * T.a, torsoBot - 0.05 * HH], [tcx - 0.9 * T.a, torsoBot - 0.05 * HH]], "#b8f03a", 1.6 * u);
  for (const y of [0.45, 0.68]) p.band([[tcx - 0.9 * T.a, chin + y * (torsoBot - chin)], [tcx + 0.9 * T.a, chin + y * (torsoBot - chin)]], "#e8ecf0", 0.04 * HH, 1 * u);
  txt(p, tcx, chin + 0.3 * (torsoBot - chin), "TRAFFIC", 8.5 * u, "#1f2f5a"); };
const crewShirt = (p: Pen, c: BodyCtx) => { const { tcx, chin, torsoBot, u } = c; txt(p, tcx, chin + 0.4 * (torsoBot - chin), "TV8", 11 * u, "#ffffff"); };
const nameTag = (p: Pen, c: BodyCtx) => { const { tcx, T, chin, HH, u } = c; p.poly([[tcx + 0.3 * T.a, chin + 0.16 * HH], [tcx + 0.75 * T.a, chin + 0.16 * HH], [tcx + 0.75 * T.a, chin + 0.26 * HH], [tcx + 0.3 * T.a, chin + 0.26 * HH]], "#ffffff", 1 * u); };
const visor = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u } = c; p.band([[cx - 0.98 * H.a, hc - 0.5 * H.b], [cx + 0.98 * H.a, hc - 0.55 * H.b]], "#2fb0a0", 0.12 * H.b, 1.6 * u); p.poly([[cx + 0.1 * H.a, hc - 0.5 * H.b], [cx + 1.25 * H.a, hc - 0.42 * H.b], [cx + 1.1 * H.a, hc - 0.32 * H.b], [cx + 0.1 * H.a, hc - 0.38 * H.b]], "#2fb0a0", 1.6 * u); };
const goldChain = (p: Pen, c: BodyCtx) => { const { tcx, T, chin, HH, u } = c; p.arc(tcx, chin + 0.03 * HH, 0.42 * T.a, 0.2 * HH, 10, 170, 4.2 * u, INK); p.arc(tcx, chin + 0.03 * HH, 0.42 * T.a, 0.2 * HH, 10, 170, 2.6 * u, "#f2c230"); p.ell(tcx, chin + 0.25 * HH, 6.5 * u, 6.5 * u, "#f2c230", 1.6 * u); txt(p, tcx, chin + 0.25 * HH + 0.5 * u, "₱", 9 * u, "#7a5a10"); };
const bizSuit = (p: Pen, c: BodyCtx) => { const { tcx, T, chin, HH, u } = c;
  p.poly([[tcx - 0.34 * T.a, chin + 0.02 * HH], [tcx + 0.34 * T.a, chin + 0.02 * HH], [tcx, chin + 0.46 * HH]], "#f4f4f2", 1.4 * u);
  p.poly([[tcx - 5 * u, chin + 0.04 * HH], [tcx + 5 * u, chin + 0.04 * HH], [tcx + 7 * u, chin + 0.36 * HH], [tcx, chin + 0.43 * HH], [tcx - 7 * u, chin + 0.36 * HH]], "#f2c230", 1.4 * u);
  for (const sd of [-1, 1]) p.stroke([[tcx + sd * 0.34 * T.a, chin + 0.02 * HH], [tcx + sd * 0.05 * T.a, chin + 0.5 * HH]], 2 * u, "#4a0f30");
  p.poly([[tcx + 0.42 * T.a, chin + 0.3 * HH], [tcx + 0.72 * T.a, chin + 0.3 * HH], [tcx + 0.57 * T.a, chin + 0.38 * HH]], "#f2c230", 1.2 * u); };
const presoShirt = (p: Pen, c: BodyCtx) => { const { tcx, T, chin, torsoBot, u } = c, hh = torsoBot - chin; p.poly([[tcx - 0.62 * T.a, chin + 0.3 * hh], [tcx + 0.62 * T.a, chin + 0.3 * hh], [tcx + 0.62 * T.a, chin + 0.56 * hh], [tcx - 0.62 * T.a, chin + 0.56 * hh]], "#ffffff", 1.6 * u); txt(p, tcx, chin + 0.43 * hh, "PRESO", 11 * u, "#1a1a1e"); };
const kikoShirt = (p: Pen, c: BodyCtx, ap: boolean) => { const { tcx, T, chin, torsoBot, HH, u } = c, hh = torsoBot - chin;
  if (ap) { p.poly([[tcx - 0.6 * T.a, chin + 0.2 * HH], [tcx + 0.6 * T.a, chin + 0.2 * HH], [tcx + 0.78 * T.a, torsoBot], [tcx - 0.78 * T.a, torsoBot]], "#f7f3e8", 2 * u); for (const sd of [-1, 1]) p.stroke([[tcx + sd * 0.5 * T.a, chin + 0.2 * HH], [tcx + sd * 0.3 * T.a, chin + 0.02 * HH]], 3 * u, "#f7f3e8"); txt(p, tcx, chin + 0.52 * hh, "KIKO", 15 * u, "#d83a2a"); }
  else txt(p, tcx, chin + 0.42 * hh, "KIKO", 14 * u, "#2a3a6a"); };
const pulisShirt = (p: Pen, c: BodyCtx) => { const { tcx, T, chin, torsoBot, HH, u } = c, hh = torsoBot - chin; txt(p, tcx - 0.1 * T.a, chin + 0.5 * hh, "PULIS", 12 * u, "#ffffff");
  const bx = tcx + 0.5 * T.a, by = chin + 0.2 * HH; p.poly([[bx, by - 8 * u], [bx + 7 * u, by - 4 * u], [bx + 6 * u, by + 5 * u], [bx, by + 10 * u], [bx - 6 * u, by + 5 * u], [bx - 7 * u, by - 4 * u]], "#f2c230", 1.4 * u);
  p.band([[tcx - 1.05 * T.a, torsoBot - 0.08 * HH], [tcx + 1.05 * T.a, torsoBot - 0.08 * HH]], "#1a1a1e", 0.06 * HH, 1.2 * u); p.ell(tcx, torsoBot - 0.08 * HH, 5 * u, 4.5 * u, "#f2c230", 1.2 * u); };
const pulisCap = (p: Pen, c: HeadCtx) => { if (STYLE.detail === "rich") return; const { cx, hc, H, u } = c; p.ell(cx + 0.1 * H.a * (c.facing || 0), hc - 0.78 * H.b, 6 * u, 6 * u, "#f2c230", 1.4 * u); };
const dealerVest = (p: Pen, c: BodyCtx) => { const { tcx, T, chin, torsoBot, HH, u } = c;
  for (const sd of [-1, 1]) p.poly([[tcx + sd * 0.12 * T.a, chin + 0.3 * HH], [tcx + sd * 0.62 * T.a, chin + 0.06 * HH], [tcx + sd * 0.92 * T.a, chin + 0.2 * HH], [tcx + sd * 0.9 * T.a, torsoBot - 0.02 * HH], [tcx + sd * 0.04 * T.a, torsoBot - 0.02 * HH]], "#1d1f26", 1.6 * u);
  for (const sd of [-1, 1]) p.poly([[tcx, chin + 0.07 * HH], [tcx + sd * 13 * u, chin + 0.01 * HH], [tcx + sd * 13 * u, chin + 0.14 * HH]], "#d83a2a", 1.4 * u); p.dot(tcx, chin + 0.075 * HH, 3.4 * u, "#d83a2a");
  p.poly([[tcx + 0.2 * T.a, chin + 0.34 * HH], [tcx + 0.88 * T.a, chin + 0.34 * HH], [tcx + 0.88 * T.a, chin + 0.47 * HH], [tcx + 0.2 * T.a, chin + 0.47 * HH]], "#ffffff", 1.2 * u); txt(p, tcx + 0.54 * T.a, chin + 0.41 * HH, "PINSAN", 6.2 * u, "#1a1a1e"); };
const goldWatch = (p: Pen, c: BodyCtx) => { const e = (c as any).elL as P2 | undefined, h = c.handL, u = c.u; if (!e) return; const x = e[0] + (h[0] - e[0]) * 0.74, y = e[1] + (h[1] - e[1]) * 0.74; p.ell(x, y, 7.5 * u, 7.5 * u, "#f2c230", 2 * u); p.dot(x, y, 3.2 * u, "#fff6c8"); };
const sootShirt = (p: Pen, c: BodyCtx) => { const { tcx, T, chin, torsoBot, HH, u } = c, hh = torsoBot - chin;   // scorched, torn shirt (no gore)
  for (const [x, y, r] of [[-0.5, 0.25, 0.22], [0.42, 0.5, 0.26], [-0.2, 0.72, 0.2], [0.55, 0.16, 0.14]] as number[][]) p.ell(tcx + x * T.a, chin + y * hh, r * T.a, r * T.a * 0.8, "#5a5048", 0);
  for (const [x, y] of [[-0.75, 0.55], [0.7, 0.75], [0.1, 0.3]] as number[][]) p.stroke([[tcx + x * T.a, chin + y * hh], [tcx + (x + 0.12) * T.a, chin + (y + 0.09) * hh], [tcx + (x + 0.02) * T.a, chin + (y + 0.16) * hh]], 2.2 * u, "#3a322c");
  p.band([[tcx - 0.95 * T.a, chin + 0.42 * hh], [tcx - 0.5 * T.a, chin + 0.62 * hh]], "#f4f0e8", 0.07 * HH, 1.6 * u); };
const nurseCap = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u } = c; p.poly([[cx - 0.6 * H.a, hc - 0.72 * H.b], [cx + 0.6 * H.a, hc - 0.72 * H.b], [cx + 0.48 * H.a, hc - 1.1 * H.b], [cx - 0.48 * H.a, hc - 1.1 * H.b]], "#fbfbf8", 2 * u); p.stroke([[cx - 6 * u, hc - 0.9 * H.b], [cx + 6 * u, hc - 0.9 * H.b]], 3.4 * u, "#d81a2a"); p.stroke([[cx, hc - 0.9 * H.b - 6 * u], [cx, hc - 0.9 * H.b + 6 * u]], 3.4 * u, "#d81a2a"); };
const schoolTie = (p: Pen, c: BodyCtx) => { const { tcx, chin, HH, u } = c; p.poly([[tcx - 4.5 * u, chin + 0.02 * HH], [tcx + 4.5 * u, chin + 0.02 * HH], [tcx + 2.6 * u, chin + 0.07 * HH], [tcx + 6 * u, chin + 0.34 * HH], [tcx, chin + 0.41 * HH], [tcx - 6 * u, chin + 0.34 * HH], [tcx - 2.6 * u, chin + 0.07 * HH]], "#2f3f6a", 1.6 * u); p.ell(tcx + 0.42 * c.T.a, chin + 0.2 * HH, 6 * u, 6.5 * u, "#ffd23f", 1.4 * u); };
const varsity = (p: Pen, c: BodyCtx) => { const { tcx, chin, HH, u, T } = c; p.band([[tcx - 0.8 * T.a, chin + 0.03 * HH], [tcx + 0.8 * T.a, chin + 0.03 * HH]], "#f4f4f0", 0.05 * HH, 1.4 * u); p.ell(tcx - 0.4 * T.a, chin + 0.24 * HH, 9 * u, 10 * u, "#f4f4f0", 1.6 * u); p.stroke([[tcx - 0.4 * T.a - 3 * u, chin + 0.24 * HH - 5 * u], [tcx - 0.4 * T.a - 3 * u, chin + 0.24 * HH + 5 * u]], 2.4 * u, "#c8202a"); p.stroke([[tcx - 0.4 * T.a - 3 * u, chin + 0.24 * HH - 5 * u], [tcx - 0.4 * T.a + 3 * u, chin + 0.24 * HH - 2.5 * u], [tcx - 0.4 * T.a - 3 * u, chin + 0.24 * HH], [tcx - 0.4 * T.a + 3.5 * u, chin + 0.24 * HH + 2.5 * u], [tcx - 0.4 * T.a - 3 * u, chin + 0.24 * HH + 5 * u]], 2 * u, "#c8202a"); };
// ---- kingdom costumes ----
const GOLDK = "#f0c040", GOLDD = "#b8861a";
// ---- OFW drama (2 Dec 2026): the lead's work clothes abroad, Nanay's new things ----
const hardHat = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u } = c, top = hc - H.b, by = top + 0.5 * H.b;
  const dome: P2[] = []; for (let i = 0; i <= 20; i++) { const a = rad(180 + i * 9); dome.push([cx + Math.cos(a) * 0.86 * H.a, by + Math.sin(a) * 0.66 * H.b]); }
  p.gradFill(dome, "#ffd426", "#d49c0c", c.light); p.poly(dome, null, c.ow);
  p.poly([[cx - 1.1 * H.a, by - 0.03 * H.b], [cx + 1.1 * H.a, by - 0.03 * H.b], [cx + 1.03 * H.a, by + 0.13 * H.b], [cx - 1.03 * H.a, by + 0.13 * H.b]], "#f0bc14", c.ow);
  p.stroke([[cx, by - 0.62 * H.b], [cx, by - 0.05 * H.b]], 5 * u, "#dca410"); p.stroke([[cx - 0.5 * H.a, by - 0.44 * H.b], [cx - 0.22 * H.a, by - 0.58 * H.b]], 3.4 * u, "rgba(255,255,255,0.6)"); };
const sunnies = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u } = c, y = hc - 0.74 * H.b; for (const sd of [-1, 1]) p.ell(cx + sd * 0.3 * H.a, y, 0.24 * H.a, 0.12 * H.b, "#1a1418", 1.6 * u); p.stroke([[cx - 0.08 * H.a, y], [cx + 0.08 * H.a, y]], 2.4 * u, "#c8a040");
  p.stroke([[cx - 0.4 * H.a, y - 0.04 * H.b], [cx - 0.3 * H.a, y - 0.07 * H.b]], 2 * u, "rgba(255,255,255,0.6)"); };
const hfo = (i: number, j: number) => { const x = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return x - Math.floor(x); };
const ofwHead = (p: Pen, c: HeadCtx, s: CharSpec) => { const v = (s as any).v ?? 0; if (s.kind === "lead" && v === 5) hardHat(p, c); if (s.kind === "nanay" && v === 1) { if (!(c as any).back) earrings(p, c); sunnies(p, c); } };
const ofwTorso = (p: Pen, c: BodyCtx, s: CharSpec) => { const v = (s as any).v ?? 0, { tcx, T, chin, torsoBot, HH, u } = c, L = torsoBot - chin, tp = (c as any).torsoPts as P2[] | undefined, bk = !!(c as any).back;
  const clip = (f: () => void) => (tp ? p.clip(tp, f) : f());
  if (s.kind === "lead" && v === 5) clip(() => { for (const sd of [-1, 1]) p.poly([[tcx + sd * 0.16 * T.a, chin - 0.05 * L], [tcx + sd * 1.3 * T.a, chin - 0.05 * L], [tcx + sd * 1.3 * T.a, torsoBot + 0.1 * L], [tcx + sd * 0.16 * T.a, torsoBot + 0.1 * L]], "#ff7a1a", 0);
      for (const y of [0.42, 0.68]) p.poly([[tcx - 1.3 * T.a, chin + y * L], [tcx + 1.3 * T.a, chin + y * L], [tcx + 1.3 * T.a, chin + (y + 0.07) * L], [tcx - 1.3 * T.a, chin + (y + 0.07) * L]], "#e8ecf0", 0);
      if (!bk) { p.stroke([[tcx, chin], [tcx, torsoBot]], 2 * u, "#1a3a6a"); p.poly([[tcx + 0.3 * T.a, chin + 0.12 * L], [tcx + 0.62 * T.a, chin + 0.12 * L], [tcx + 0.6 * T.a, chin + 0.3 * L], [tcx + 0.32 * T.a, chin + 0.3 * L]], "#e86a10", 1.2 * u); } });
  if (s.kind === "nanay" && v === 1) { if (!bk) necklace(p, c); clip(() => { for (let i = 0; i < 26; i++) p.dot(tcx + (hfo(i, 3) - 0.5) * 1.8 * T.a, chin + hfo(i, 5) * L, 1.4 * u, "rgba(255,230,255,0.55)"); }); } };
// ---- pirates and the navy (pirate demo, 2 Dec 2026) ----
const skullP = (p: Pen, x: number, y: number, s: number) => { for (const sd of [-1, 1]) { p.stroke([[x - 1.1 * s, y + (0.5 + sd * 0.55) * s], [x + 1.1 * s, y + (0.5 - sd * 0.55) * s]], 0.22 * s, "#f4f0e6"); }
  p.ell(x, y - 0.15 * s, 0.6 * s, 0.55 * s, "#f4f0e6", 0); p.poly([[x - 0.34 * s, y + 0.2 * s], [x + 0.34 * s, y + 0.2 * s], [x + 0.28 * s, y + 0.55 * s], [x - 0.28 * s, y + 0.55 * s]], "#f4f0e6", 0);
  for (const sd of [-1, 1]) p.dot(x + sd * 0.25 * s, y - 0.12 * s, 0.17 * s, "#1a1512"); };
const tricornP = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u } = c, top = hc - H.b, by = top + 0.42 * H.b;
  const dome: P2[] = []; for (let i = 0; i <= 20; i++) { const a = rad(180 + i * 9); dome.push([cx + Math.cos(a) * 0.72 * H.a, by + Math.sin(a) * 0.66 * H.b]); }
  p.gradFill(dome, "#352d28", "#161210", c.light); p.poly(dome, null, c.ow);
  const e: P2[] = [[cx - 1.42 * H.a, by - 0.66 * H.b], [cx - 1.12 * H.a, by - 0.06 * H.b], [cx - 0.55 * H.a, by + 0.2 * H.b], [cx, by + 0.3 * H.b], [cx + 0.55 * H.a, by + 0.2 * H.b], [cx + 1.12 * H.a, by - 0.06 * H.b], [cx + 1.42 * H.a, by - 0.66 * H.b]];
  const brim: P2[] = [...e, [cx + 0.95 * H.a, by - 0.38 * H.b], [cx + 0.45 * H.a, by - 0.22 * H.b], [cx, by - 0.26 * H.b], [cx - 0.45 * H.a, by - 0.22 * H.b], [cx - 0.95 * H.a, by - 0.38 * H.b]];
  p.gradFill(brim, "#40372f", "#1c1714", c.light); p.poly(brim, null, c.ow); p.stroke(e.map(([x, y]) => [x, y - 2.2 * u] as P2), 3.4 * u, GOLDK);
  skullP(p, cx, by - 0.04 * H.b, 0.12 * H.a); p.stroke([[cx - 0.5 * H.a, by - 0.5 * H.b], [cx - 0.2 * H.a, by - 0.6 * H.b]], 2.5 * u, "rgba(255,255,255,0.35)"); };
const patchP = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u, facing } = c, ex = cx + 7 * u * facing + 13 * u, ey = hc;
  p.stroke([[cx - 0.96 * H.a, hc - 0.5 * H.b], [ex - 6 * u, ey - 6 * u]], 2.6 * u, "#141010"); p.stroke([[ex + 8 * u, ey - 2 * u], [cx + 0.98 * H.a, hc - 0.12 * H.b]], 2.6 * u, "#141010");
  p.ell(ex, ey + 0.5 * u, 10.5 * u, 9.5 * u, "#141010", 1.4 * u); p.stroke([[ex - 5 * u, ey - 4 * u], [ex - 1 * u, ey - 6 * u]], 1.8 * u, "rgba(255,255,255,0.4)"); };
const pBeard = (p: Pen, c: HeadCtx, col: string) => { const { cx, hc, H, u, my } = c as any, yb = my + 21 * u, sh: P2[] = [];
  for (let i = 0; i <= 14; i++) { const a = Math.PI * (i / 14); sh.push([cx + Math.cos(a) * 0.9 * H.a, hc + 0.2 * H.b + Math.sin(a) * 0.98 * H.b + (i === 7 ? 0.22 * H.b : 0)]); }
  sh.push([cx - 0.62 * H.a, hc + 0.3 * H.b], [cx - 0.34 * H.a, yb], [cx + 0.34 * H.a, yb], [cx + 0.62 * H.a, hc + 0.3 * H.b]);
  p.poly(sh, col, c.ow); for (let i = 0; i < 5; i++) p.stroke([[cx + (-0.5 + i * 0.25) * H.a, yb + 0.08 * H.b], [cx + (-0.46 + i * 0.23) * H.a, yb + 0.3 * H.b]], 1.4 * u, "rgba(255,255,255,0.18)");
  p.ell(cx, hc + 1.2 * H.b, 3.6 * u, 3.6 * u, "#c8a040", 1 * u); };
const bandanaP = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u } = c, top = hc - H.b; const sh: P2[] = [];
  for (let i = 0; i <= 16; i++) { const a = rad(180 + i * 11.25); sh.push([cx + Math.cos(a) * 1.0 * H.a, hc - 0.32 * H.b + Math.sin(a) * 0.74 * H.b]); }
  sh.push([cx + 0.6 * H.a, hc - 0.4 * H.b], [cx, hc - 0.46 * H.b], [cx - 0.6 * H.a, hc - 0.4 * H.b]);
  p.gradFill(sh, "#d42e2a", "#8e1a18", c.light); p.poly(sh, null, c.ow);
  for (let i = 0; i < 9; i++) p.dot(cx + (-0.6 + (i % 5) * 0.3 + (i > 4 ? 0.15 : 0)) * H.a, top + (i > 4 ? 0.42 : 0.22) * H.b + 0.1 * H.b, 3.2 * u, "#fbf6ea");
  const kx = cx + 0.95 * H.a, ky = hc - 0.4 * H.b; p.ell(kx, ky, 7 * u, 6 * u, "#c4282a", 1.4 * u);
  p.poly([[kx, ky], [kx + 18 * u, ky + 14 * u], [kx + 9 * u, ky + 20 * u]], "#c4282a", 1.4 * u); p.poly([[kx, ky], [kx + 24 * u, ky + 2 * u], [kx + 20 * u, ky + 11 * u]], "#b42422", 1.4 * u);
  p.stroke([[cx - 0.5 * H.a, top + 0.14 * H.b], [cx - 0.1 * H.a, top + 0.06 * H.b]], 2.5 * u, "rgba(255,255,255,0.35)");
  if (!(c as any).back) { p.arc(cx - 0.98 * H.a, hc + 0.3 * H.b, 5 * u, 6 * u, 0, 360, 2 * u, GOLDK);
    for (let i = 0; i < 14; i++) p.dot(cx + (-0.55 + 1.1 * ((i * 0.37) % 1)) * H.a, hc + (0.62 + 0.25 * ((i * 0.61) % 1)) * H.b, 1.1 * u, "rgba(60,50,45,0.45)"); } };
const sailorCap = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u } = c, top = hc - H.b;
  p.ell(cx, top + 0.14 * H.b, 0.6 * H.a, 0.3 * H.b, "#fbfbf8", c.ow); p.poly([[cx - 0.78 * H.a, top + 0.2 * H.b], [cx + 0.78 * H.a, top + 0.2 * H.b], [cx + 0.74 * H.a, top + 0.42 * H.b], [cx - 0.74 * H.a, top + 0.42 * H.b]], "#f2f2ee", c.ow);
  p.stroke([[cx - 0.7 * H.a, top + 0.3 * H.b], [cx + 0.7 * H.a, top + 0.3 * H.b]], 1.2 * u, "rgba(120,130,150,0.6)"); };
const bicorneN = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u } = c, top = hc - H.b, by = top + 0.34 * H.b; const sh: P2[] = [];
  for (let i = 0; i <= 18; i++) { const k = i / 18, x = cx + (k * 2 - 1) * 1.5 * H.a; sh.push([x, by - (0.75 * Math.sin(Math.PI * k) ** 0.8 + 0.08) * H.b]); }
  for (let i = 18; i >= 0; i--) { const k = i / 18, x = cx + (k * 2 - 1) * 1.5 * H.a; sh.push([x, by + 0.06 * H.b - 0.18 * Math.sin(Math.PI * k) * H.b * 0.4]); }
  p.gradFill(sh, "#2a2a30", "#101014", c.light); p.poly(sh, null, c.ow); p.stroke(sh.slice(0, 19).map(([x, y]) => [x, y + 3 * u] as P2), 3 * u, GOLDK);
  p.ell(cx + 0.35 * H.a, by - 0.32 * H.b, 7 * u, 7 * u, "#f4f4f0", 1.2 * u); p.ell(cx + 0.35 * H.a, by - 0.32 * H.b, 3.6 * u, 3.6 * u, "#2a4a9a", 0); };
const pirateHead = (p: Pen, c: HeadCtx, s: CharSpec) => { const k = s.kind as string, bk = !!(c as any).back;
  if (k === "pcap") { if (!bk) { pBeard(p, c, "#1e1612"); patchP(p, c); } tricornP(p, c); }
  if (k === "pgun") bandanaP(p, c); if (k === "sailor") sailorCap(p, c); if (k === "navoff") bicorneN(p, c); };
const pirateTorso = (p: Pen, c: BodyCtx, s: CharSpec) => { const k = s.kind as string, { tcx, T, chin, torsoBot, HH, u } = c, L = torsoBot - chin, tp = (c as any).torsoPts as P2[] | undefined, bk = !!(c as any).back;
  const clip = (f: () => void) => (tp ? p.clip(tp, f) : f());
  if (k === "pcap") clip(() => { if (!bk) { p.poly([[tcx - 0.2 * T.a, chin - 0.02 * L], [tcx + 0.2 * T.a, chin - 0.02 * L], [tcx + 0.13 * T.a, chin + 0.5 * L], [tcx - 0.13 * T.a, chin + 0.5 * L]], "#f6f2e6", 1.2 * u);
      for (let i = 0; i < 4; i++) p.arc(tcx, chin + (0.08 + i * 0.1) * L, 0.16 * T.a, 0.05 * L, 0, 180, 1.4 * u, "#c8c0b0");
      for (const sd of [-1, 1]) { p.poly([[tcx + sd * 0.2 * T.a, chin - 0.02 * L], [tcx + sd * 0.62 * T.a, chin + 0.02 * L], [tcx + sd * 0.34 * T.a, chin + 0.58 * L], [tcx + sd * 0.14 * T.a, chin + 0.5 * L]], "#7a1418", 1.4 * u);
        p.stroke([[tcx + sd * 0.21 * T.a, chin], [tcx + sd * 0.15 * T.a, chin + 0.5 * L]], 2.2 * u, GOLDK); for (let i = 0; i < 4; i++) p.dot(tcx + sd * 0.45 * T.a, chin + (0.62 + i * 0.12) * L, 3.2 * u, GOLDK); } }
    p.poly([[tcx - 1.1 * T.a, torsoBot - 0.2 * L], [tcx + 1.1 * T.a, torsoBot - 0.2 * L], [tcx + 1.1 * T.a, torsoBot - 0.08 * L], [tcx - 1.1 * T.a, torsoBot - 0.08 * L]], "#1e1814", 0);
    if (!bk) { p.poly([[tcx - 0.12 * T.a, torsoBot - 0.23 * L], [tcx + 0.12 * T.a, torsoBot - 0.23 * L], [tcx + 0.12 * T.a, torsoBot - 0.05 * L], [tcx - 0.12 * T.a, torsoBot - 0.05 * L]], GOLDK, 1.4 * u); p.dot(tcx, torsoBot - 0.14 * L, 2.4 * u, "#8a6a1a"); }
    p.band([[tcx - 0.8 * T.a, chin + 0.02 * L], [tcx + 0.7 * T.a, torsoBot - 0.1 * L]], "#5a3418", 0.07 * HH, 1.4 * u); });
  if (k === "pgun") clip(() => { for (let i = 0; i < 9; i++) { const y = chin + (i * 0.13 - 0.02) * L; p.poly([[tcx - 1.2 * T.a, y], [tcx + 1.2 * T.a, y], [tcx + 1.2 * T.a, y + 0.06 * L], [tcx - 1.2 * T.a, y + 0.06 * L]], "#c8282a", 0); }
    p.poly([[tcx - 1.2 * T.a, torsoBot - 0.16 * L], [tcx + 1.2 * T.a, torsoBot - 0.16 * L], [tcx + 1.2 * T.a, torsoBot - 0.02 * L], [tcx - 1.2 * T.a, torsoBot - 0.02 * L]], "#2a3a5a", 0); });
  if (k === "sailor") clip(() => { if (!bk) { for (const sd of [-1, 1]) { p.poly([[tcx + sd * 0.05 * T.a, chin + 0.36 * L], [tcx + sd * 0.7 * T.a, chin - 0.02 * L], [tcx + sd * 0.98 * T.a, chin + 0.04 * L], [tcx + sd * 0.16 * T.a, chin + 0.5 * L]], "#22346a", 1.2 * u);
      p.stroke([[tcx + sd * 0.12 * T.a, chin + 0.44 * L], [tcx + sd * 0.86 * T.a, chin + 0.04 * L]], 1.6 * u, "#ffffff"); }
      p.poly([[tcx - 0.12 * T.a, chin + 0.42 * L], [tcx + 0.12 * T.a, chin + 0.42 * L], [tcx, chin + 0.7 * L]], "#141418", 1.2 * u); } else p.poly([[tcx - 0.95 * T.a, chin], [tcx + 0.95 * T.a, chin], [tcx + 0.9 * T.a, chin + 0.4 * L], [tcx - 0.9 * T.a, chin + 0.4 * L]], "#22346a", 1.2 * u); });
  if (k === "navoff") { clip(() => { if (!bk) { p.poly([[tcx - 0.3 * T.a, chin], [tcx + 0.3 * T.a, chin], [tcx + 0.2 * T.a, torsoBot - 0.1 * L], [tcx - 0.2 * T.a, torsoBot - 0.1 * L]], "#f4f2ea", 1.2 * u);
      for (const sd of [-1, 1]) p.stroke([[tcx + sd * 0.32 * T.a, chin], [tcx + sd * 0.24 * T.a, torsoBot - 0.1 * L]], 2.4 * u, GOLDK); } });
    for (const sd of [-1, 1]) { const ex = tcx + sd * 0.86 * T.a, ey = chin + 0.06 * L; p.ell(ex, ey, 0.26 * T.a, 0.08 * L, GOLDK, 1.4 * u); for (let i = 0; i < 6; i++) p.stroke([[ex + (-0.2 + i * 0.08) * T.a, ey + 0.05 * L], [ex + (-0.2 + i * 0.08) * T.a, ey + 0.17 * L]], 1.8 * u, GOLDK); } } };
/** the king's crown: gold band with points, jewels and a red velvet cap */
const crownK = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u } = c, top = hc - H.b, by = top + 0.32 * H.b, w = 0.72 * H.a;
  p.ell(cx, top + 0.06 * H.b, 0.62 * H.a, 0.36 * H.b, "#b0182a", c.ow * 0.8);
  const pts: [number, number][] = [[cx - w, by]]; for (let i = 0; i <= 4; i++) { const x = cx - w + (2 * w * i) / 4; pts.push([x, by - (i % 2 === 0 ? 0.62 : 0.34) * H.b]); if (i < 4) pts.push([x + w / 4, by - 0.24 * H.b]); } pts.push([cx + w, by]);
  p.poly(pts, GOLDK, c.ow); p.poly([[cx - w * 1.02, by], [cx + w * 1.02, by], [cx + w * 1.0, by + 0.16 * H.b], [cx - w * 1.0, by + 0.16 * H.b]], GOLDD, c.ow);
  for (let i = 0; i <= 4; i += 2) p.dot(cx - w + (2 * w * i) / 4, by - 0.66 * H.b, 3.2 * u, "#fff4c0");
  [["#d8202a", 0], ["#2a6ad8", -0.5], ["#2aa85a", 0.5]].forEach(([col, k]) => p.ell(cx + (k as number) * w, by + 0.08 * H.b, 3.6 * u, 3 * u, col as string, 1.2 * u));
  p.stroke([[cx - 0.5 * w, by - 0.3 * H.b], [cx - 0.3 * w, by - 0.42 * H.b]], 2 * u, "rgba(255,255,230,0.8)"); };
/** a full white beard under the mouth (keeps the mouth and its acting visible) */
const beardK = (p: Pen, c: HeadCtx, col: string) => { const { cx, hc, H, u, mx, my } = c as any; const y0 = my + 6 * u, sh: [number, number][] = [];
  for (let i = 0; i <= 16; i++) { const a = Math.PI * (i / 16); sh.push([cx + Math.cos(a) * 0.78 * H.a, y0 + Math.sin(a) * 0.62 * H.b + (i % 2 ? 0 : 5 * u)]); }
  sh.push([cx - 0.78 * H.a, y0 - 0.1 * H.b]); sh.push([cx - 0.5 * H.a, y0 - 0.02 * H.b]); sh.push([cx + 0.5 * H.a, y0 - 0.02 * H.b]); sh.push([cx + 0.78 * H.a, y0 - 0.1 * H.b]);
  p.poly(sh, col, c.ow); for (let i = 0; i < 4; i++) p.stroke([[cx + (-0.4 + i * 0.27) * H.a, y0 + 0.15 * H.b], [cx + (-0.36 + i * 0.27) * H.a, y0 + 0.42 * H.b]], 1.4 * u, "rgba(150,140,130,0.6)"); };
/** the king's robe: ermine collar (white fur, black tails), gold trim and a medallion */
const ermineK = (p: Pen, c: BodyCtx) => { const { tcx, T, chin, torsoBot, HH, u } = c, L = torsoBot - chin;
  for (const sd of [-1, 1]) p.poly([[tcx + sd * 0.06 * T.a, chin + 0.02 * L], [tcx + sd * 0.12 * T.a, torsoBot + 0.3 * HH], [tcx + sd * 0.24 * T.a, torsoBot + 0.3 * HH], [tcx + sd * 0.2 * T.a, chin + 0.04 * L]], GOLDK, 1.2 * u);
  p.poly([[tcx - 0.92 * T.a, chin + 0.02 * L], [tcx - 0.6 * T.a, chin - 0.06 * L], [tcx + 0.6 * T.a, chin - 0.06 * L], [tcx + 0.92 * T.a, chin + 0.02 * L], [tcx + 0.7 * T.a, chin + 0.24 * L], [tcx, chin + 0.3 * L], [tcx - 0.7 * T.a, chin + 0.24 * L]], "#f6f4ee", 1.8 * u);
  for (let i = 0; i < 7; i++) { const x = tcx + (-0.6 + i * 0.2) * T.a, y = chin + (0.06 + 0.1 * Math.abs(Math.sin(i))) * L; p.poly([[x, y - 2 * u], [x + 2 * u, y + 4 * u], [x - 2 * u, y + 4 * u]], "#1a1a1e", 0); }
  p.stroke([[tcx - 0.3 * T.a, chin + 0.26 * L], [tcx, chin + 0.5 * L], [tcx + 0.3 * T.a, chin + 0.26 * L]], 2.2 * u, GOLDK); p.ell(tcx, chin + 0.52 * L, 6 * u, 6 * u, GOLDK, 1.4 * u); p.dot(tcx, chin + 0.52 * L, 2.8 * u, "#d8202a"); };
/** the judge: white bands at the collar and a gold chain of office */
const judgeBands = (p: Pen, c: BodyCtx) => { const { tcx, T, chin, torsoBot, u } = c, L = torsoBot - chin;
  p.poly([[tcx - 0.36 * T.a, chin - 0.02 * L], [tcx + 0.36 * T.a, chin - 0.02 * L], [tcx + 0.3 * T.a, chin + 0.06 * L], [tcx - 0.3 * T.a, chin + 0.06 * L]], "#f6f4ee", 1.2 * u);
  for (const sd of [-1, 1]) p.poly([[tcx + sd * 0.02 * T.a, chin + 0.04 * L], [tcx + sd * 0.14 * T.a, chin + 0.04 * L], [tcx + sd * 0.15 * T.a, chin + 0.3 * L], [tcx + sd * 0.03 * T.a, chin + 0.3 * L]], "#ffffff", 1.2 * u);
  p.stroke([[tcx - 0.5 * T.a, chin + 0.05 * L], [tcx - 0.2 * T.a, chin + 0.42 * L], [tcx + 0.2 * T.a, chin + 0.42 * L], [tcx + 0.5 * T.a, chin + 0.05 * L]], 2.2 * u, GOLDK); p.ell(tcx, chin + 0.46 * L, 5 * u, 5 * u, GOLDK, 1.2 * u); };
/** the judge's white wig: rows of curls over the ears */
const wigJ = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u } = c; for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) p.ell(cx + sd * 0.92 * H.a, hc - 0.05 * H.b + i * 0.24 * H.b, 0.2 * H.a, 0.12 * H.b, "#f4f2ec", 1.2 * u);
  p.ell(cx, hc - 0.78 * H.b, 0.7 * H.a, 0.26 * H.b, "#f4f2ec", 1.2 * u); for (let i = 0; i < 4; i++) p.stroke([[cx - 0.5 * H.a + i * 0.33 * H.a, hc - 0.9 * H.b], [cx - 0.45 * H.a + i * 0.33 * H.a, hc - 0.66 * H.b]], 1.2 * u, "rgba(160,160,150,0.7)"); };
/** guards: steel morion helmet with a crest and an up-curved brim, red plume on the captain (v 0) */
const STEEL_C = "#c9d2dc", STEEL_D = "#7d8896";
const morionK = (p: Pen, c: HeadCtx, plume: boolean) => { const { cx, hc, H, u } = c, top = hc - H.b;
  if (plume) for (let i = 0; i < 5; i++) { const a = rad(-100 + i * 14), L2 = 0.95 * H.b, x0 = cx + 6 * u, y0 = top - 0.18 * H.b; p.poly([[x0, y0], [x0 + Math.cos(a - 0.12) * L2, y0 + Math.sin(a - 0.12) * L2], [x0 + Math.cos(a) * L2 * 1.08, y0 + Math.sin(a) * L2 * 1.08], [x0 + Math.cos(a + 0.12) * L2, y0 + Math.sin(a + 0.12) * L2]], i % 2 ? "#f4f0e6" : "#d8282a", 1.4 * u); }
  p.poly([[cx - 0.55 * H.a, top + 0.18 * H.b], [cx - 0.3 * H.a, top - 0.3 * H.b], [cx + 0.3 * H.a, top - 0.32 * H.b], [cx + 0.55 * H.a, top + 0.18 * H.b]], STEEL_D, c.ow);
  const dome: [number, number][] = []; for (let i = 0; i <= 20; i++) { const a = rad(180 + i * 9); dome.push([cx + Math.cos(a) * 0.82 * H.a, top + 0.42 * H.b + Math.sin(a) * 0.62 * H.b]); }
  p.gradFill(dome, STEEL_C, STEEL_D, c.light); p.poly(dome, null, c.ow);
  const by = top + 0.42 * H.b; p.poly([[cx - 1.35 * H.a, by - 0.32 * H.b], [cx - 0.8 * H.a, by + 0.06 * H.b], [cx, by + 0.12 * H.b], [cx + 0.8 * H.a, by + 0.06 * H.b], [cx + 1.35 * H.a, by - 0.32 * H.b], [cx + 0.8 * H.a, by - 0.08 * H.b], [cx, by - 0.04 * H.b], [cx - 0.8 * H.a, by - 0.08 * H.b]], STEEL_C, c.ow);
  p.stroke([[cx - 0.7 * H.a, by + 0.02 * H.b], [cx + 0.7 * H.a, by + 0.02 * H.b]], 1.6 * u, GOLDK); for (const k of [-0.5, 0, 0.5]) p.dot(cx + k * H.a, by + 0.02 * H.b, 2.2 * u, GOLDK);
  p.stroke([[cx - 0.35 * H.a, top + 0.05 * H.b], [cx - 0.15 * H.a, top - 0.08 * H.b]], 3 * u, "#ffffff"); };
/** the guards' tabard: a gold-edged panel with the kingdom's lion crest */
const tabardK = (p: Pen, c: BodyCtx) => { const { tcx, T, chin, torsoBot, HH, u } = c, L = torsoBot - chin;
  p.poly([[tcx - 0.42 * T.a, chin + 0.04 * L], [tcx + 0.42 * T.a, chin + 0.04 * L], [tcx + 0.4 * T.a, torsoBot + 0.08 * HH], [tcx - 0.4 * T.a, torsoBot + 0.08 * HH]], null, 2 * u);
  p.stroke([[tcx - 0.42 * T.a, chin + 0.04 * L], [tcx - 0.4 * T.a, torsoBot + 0.08 * HH]], 2 * u, GOLDK); p.stroke([[tcx + 0.42 * T.a, chin + 0.04 * L], [tcx + 0.4 * T.a, torsoBot + 0.08 * HH]], 2 * u, GOLDK);
  const y = chin + 0.42 * L; p.poly([[tcx, y - 9 * u], [tcx + 8 * u, y - 4 * u], [tcx + 6 * u, y + 7 * u], [tcx, y + 10 * u], [tcx - 6 * u, y + 7 * u], [tcx - 8 * u, y - 4 * u]], GOLDK, 1.4 * u); p.dot(tcx, y, 2.6 * u, "#a8182a");
  p.stroke([[tcx - 0.5 * T.a, torsoBot - 0.02 * L], [tcx + 0.5 * T.a, torsoBot - 0.02 * L]], 4 * u, "#3a2418"); p.ell(tcx, torsoBot - 0.02 * L, 4.5 * u, 3.5 * u, GOLDK, 1.2 * u); };
/** townswomen's headscarf */
const scarfK = (p: Pen, c: HeadCtx, col: string) => { const { cx, hc, H, u } = c; p.poly([[cx - 0.98 * H.a, hc - 0.05 * H.b], [cx - 0.9 * H.a, hc - 0.7 * H.b], [cx - 0.4 * H.a, hc - 1.06 * H.b], [cx + 0.4 * H.a, hc - 1.06 * H.b], [cx + 0.9 * H.a, hc - 0.7 * H.b], [cx + 0.98 * H.a, hc - 0.05 * H.b], [cx + 0.8 * H.a, hc - 0.45 * H.b], [cx, hc - 0.66 * H.b], [cx - 0.8 * H.a, hc - 0.45 * H.b]], col, c.ow);
  p.stroke([[cx - 0.6 * H.a, hc - 0.8 * H.b], [cx + 0.6 * H.a, hc - 0.8 * H.b]], 1.4 * u, "rgba(255,255,255,0.35)"); };
const cardigan = (p: Pen, c: BodyCtx) => { const { tcx, T, chin, torsoBot, HH, u } = c; p.poly([[tcx - 0.42 * T.a, chin], [tcx + 0.42 * T.a, chin], [tcx, chin + 0.36 * (torsoBot - chin)]], "#f4f2ec", 1.4 * u);
  p.poly([[tcx - 5 * u, chin + 0.02 * HH], [tcx + 5 * u, chin + 0.02 * HH], [tcx + 3 * u, chin + 0.08 * HH], [tcx + 7 * u, chin + 0.3 * HH], [tcx, chin + 0.36 * HH], [tcx - 7 * u, chin + 0.3 * HH], [tcx - 3 * u, chin + 0.08 * HH]], "#2a4a7a", 1.4 * u);
  for (let i = 0; i < 4; i++) p.dot(tcx + 0.12 * T.a, chin + (0.42 + i * 0.13) * (torsoBot - chin), 2.6 * u, "#3a2414"); p.stroke([[tcx + 0.05 * T.a, chin + 0.36 * (torsoBot - chin)], [tcx + 0.05 * T.a, torsoBot]], 1.3 * u, "#5a3e28"); };
const labCoat = (p: Pen, c: BodyCtx) => { const { tcx, T, chin, torsoBot, HH, u } = c, L = torsoBot - chin; p.poly([[tcx - 0.34 * T.a, chin], [tcx + 0.34 * T.a, chin], [tcx, chin + 0.42 * L]], "#5a8ad8", 1.4 * u);
  for (const sd of [-1, 1]) p.poly([[tcx + sd * 0.34 * T.a, chin - 1 * u], [tcx + sd * 0.62 * T.a, chin + 0.04 * L], [tcx + sd * 0.1 * T.a, chin + 0.5 * L], [tcx, chin + 0.42 * L]], "#e8e8e2", 1.4 * u);
  p.stroke([[tcx, chin + 0.42 * L], [tcx, torsoBot + 0.04 * HH]], 1.4 * u, "#c8c8c2"); for (let i = 0; i < 3; i++) p.dot(tcx + 0.08 * T.a, chin + (0.55 + i * 0.15) * L, 2.2 * u, "#c8c8c2");
  p.poly([[tcx - 0.78 * T.a, chin + 0.28 * L], [tcx - 0.36 * T.a, chin + 0.28 * L], [tcx - 0.38 * T.a, chin + 0.44 * L], [tcx - 0.76 * T.a, chin + 0.44 * L]], "#ececE6", 1.2 * u);
  for (const [dx, col] of [[-0.68, "#c0353a"], [-0.56, "#2a62b8"], [-0.46, "#2a2a30"]] as [number, string][]) { p.stroke([[tcx + dx * T.a, chin + 0.2 * L], [tcx + dx * T.a, chin + 0.31 * L]], 2.4 * u, col); }
  p.poly([[tcx + 0.4 * T.a, chin + 0.26 * L], [tcx + 0.8 * T.a, chin + 0.26 * L], [tcx + 0.8 * T.a, chin + 0.38 * L], [tcx + 0.4 * T.a, chin + 0.38 * L]], "#2a62b8", 1 * u); };
const hoodieL = (p: Pen, c: BodyCtx) => { const { tcx, T, chin, torsoBot, u } = c, L = torsoBot - chin; for (const sd of [-1, 1]) p.stroke([[tcx + sd * 0.16 * T.a, chin + 0.02 * L], [tcx + sd * 0.2 * T.a, chin + 0.3 * L]], 1.6 * u, "#f4f2ec");
  p.poly([[tcx - 0.55 * T.a, chin + 0.6 * L], [tcx + 0.55 * T.a, chin + 0.6 * L], [tcx + 0.65 * T.a, chin + 0.92 * L], [tcx - 0.65 * T.a, chin + 0.92 * L]], "#e0a020", 1.4 * u);
  const sx = tcx, sy = chin + 0.42 * L, r = 7 * u, pts: P2[] = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; pts.push([sx + Math.cos(a) * rr, sy + Math.sin(a) * rr]); } p.poly(pts, "#2f6ad8", 1 * u); };
const hoodC = (p: Pen, c: HeadCtx, col: string) => { const { cx, hc, H, u } = c; p.ell(cx, hc + 0.2 * H.b, 1.22 * H.a, 1.05 * H.b, col, 2.6 * u); };
const pencilEar = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u, facing } = c, x = cx + (facing >= 0 ? 0.92 : -0.92) * H.a; p.stroke([[x - 4 * u, hc - 0.35 * H.b], [x + 6 * u, hc + 0.05 * H.b]], 4.4 * u, "#f2c230"); p.dot(x - 4 * u, hc - 0.35 * H.b, 2.2 * u, "#e8909a"); };
const tie = (p: Pen, c: BodyCtx) => { const { tcx, chin, HH, u } = c; p.poly([[tcx - 5 * u, chin + 0.02 * HH], [tcx + 5 * u, chin + 0.02 * HH], [tcx + 3 * u, chin + 0.08 * HH], [tcx + 8 * u, chin + 0.42 * HH], [tcx, chin + 0.5 * HH], [tcx - 8 * u, chin + 0.42 * HH], [tcx - 3 * u, chin + 0.08 * HH]], "#c0353a", 1.6 * u); };
const riderJacket = (p: Pen, c: BodyCtx) => { const { tcx, T, chin, torsoBot, HH, u } = c; for (const y of [0.42, 0.62]) p.band([[tcx - 1.2 * T.a, chin + y * (torsoBot - chin)], [tcx + 1.2 * T.a, chin + y * (torsoBot - chin)]], "#cfd6de", 0.045 * HH, 1.2 * u); txt(p, tcx, chin + 0.22 * (torsoBot - chin), "EXPRESS", 9 * u, "#2a2a34"); };
const necklace = (p: Pen, c: BodyCtx) => { const { tcx, chin, HH, u } = c; const pts: P2[] = []; for (let i = 0; i <= 12; i++) { const k = i / 12 - 0.5; pts.push([tcx + k * 34 * u, chin + 0.035 * HH + (0.25 - k * k) * 0.22 * HH]); } p.stroke(pts, 2.6 * u, "#e8b020"); for (let i = 1; i < 12; i += 2) p.dot(pts[i][0], pts[i][1], 2.4 * u, "#ffd040"); p.dot(tcx, chin + 0.035 * HH + 0.055 * HH + 4 * u, 4.2 * u, "#e8b020"); };
const earrings = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u, facing } = c, f = facing || 0; const xs = f ? [cx - f * 0.86 * H.a] : [cx - 0.93 * H.a, cx + 0.93 * H.a]; for (const x of xs) { p.ell(x, hc + 0.36 * H.b, 4 * u, 4 * u, "#f2c230", 1.4 * u); p.ell(x, hc + 0.36 * H.b + 12 * u, 8 * u, 9 * u, "#f2c230", 1.8 * u); p.dot(x - 2.5 * u, hc + 0.36 * H.b + 9 * u, 2.2 * u, "#fff4c0"); } };
const ribbon = (p: Pen, c: BodyCtx) => { const { tcx, chin, HH, u } = c; for (const sd of [-1, 1]) p.poly([[tcx, chin + 0.06 * HH], [tcx + sd * 12 * u, chin + 0.01 * HH], [tcx + sd * 12 * u, chin + 0.12 * HH]], "#c0353a", 1.4 * u); p.dot(tcx, chin + 0.065 * HH, 3.2 * u, "#c0353a"); };
// the baby in arms: a swaddle with a tiny bean head; cries with an open mouth and tears
const baby = (p: Pen, c: BodyCtx, cry: boolean) => { const { u, handL, handR } = c, HH = c.HH * 1.35, x = (handL[0] + handR[0]) / 2, y = Math.min(handL[1], handR[1]) - 0.05 * HH;
  p.ell(x, y, 0.3 * HH, 0.15 * HH, "#f4e9d8", 2 * u, 0, 360, -8); p.stroke([[x - 0.18 * HH, y - 0.02 * HH], [x + 0.1 * HH, y + 0.06 * HH]], 1.4 * u, "#d8c8b0");
  const hx = x - 0.2 * HH, hy = y - 0.1 * HH; p.ell(hx, hy, 0.11 * HH, 0.1 * HH, "#ffffff", 2 * u); p.arc(hx, hy - 0.01 * HH, 0.12 * HH, 0.11 * HH, 200, 340, 2.4 * u, "#f4e9d8");
  if (cry) { p.ell(hx, hy + 0.04 * HH, 0.035 * HH, 0.03 * HH, "#7a2c3c", 1.4 * u); for (const sd of [-1, 1]) { p.stroke([[hx + sd * 0.05 * HH, hy - 0.01 * HH], [hx + sd * 0.02 * HH, hy - 0.02 * HH]], 1.6 * u); p.ell(hx + sd * 0.06 * HH, hy + 0.03 * HH, 0.012 * HH, 0.02 * HH, "#7fd0ff", 0.8 * u); } }
  else { for (const sd of [-1, 1]) p.arc(hx + sd * 0.035 * HH, hy - 0.01 * HH, 0.018 * HH, 0.01 * HH, 0, 180, 1.4 * u); p.arc(hx, hy + 0.035 * HH, 0.012 * HH, 0.008 * HH, 0, 180, 1.2 * u); }
  p.dot(handL[0], handL[1], 5.5 * u); p.dot(handR[0], handR[1], 5.5 * u); };
const tanodVest = (p: Pen, c: BodyCtx) => { const { tcx, chin, HH, u } = c; txt(p, tcx, chin + 0.36 * HH, WHO.v === 1 ? "PILOT" : "TANOD", 12 * u, "#ffffff"); p.dot(tcx + 18 * u, chin + 0.1 * HH, 4 * u, "#f2c230"); };
const towel = (p: Pen, c: BodyCtx) => { const { tcx, T, chin, HH, u } = c; if (STYLE.detail === "rich") { for (const s of [-1, 1]) { const y1 = chin + (s < 0 ? 0.42 : 0.56) * HH; p.poly([[tcx + s * 0.3 * T.a, chin - 0.02 * HH], [tcx + s * 0.62 * T.a, chin + 0.02 * HH], [tcx + s * 0.72 * T.a, y1], [tcx + s * 0.4 * T.a, y1]], "#ff9f1c", 1.8 * u); for (const k of [0.05, 0.1]) p.stroke([[tcx + s * 0.44 * T.a, y1 - k * HH], [tcx + s * 0.67 * T.a, y1 - k * HH]], 1.8 * u, "#fff3dc"); } return; } p.poly([[tcx + 0.3 * T.a, chin], [tcx + 0.9 * T.a, chin + 0.02 * HH], [tcx + 0.85 * T.a, chin + 0.55 * HH], [tcx + 0.62 * T.a, chin + 0.5 * HH]], "#ff9f1c", 2 * u);
  for (let i = 0; i < 3; i++) p.stroke([[tcx + 0.65 * T.a, chin + (0.15 + i * 0.12) * HH], [tcx + 0.85 * T.a, chin + (0.15 + i * 0.12) * HH]], 1.5 * u, "#e07a10"); };
const headband = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u } = c; p.band([[cx - 0.98 * H.a, hc - 0.55 * H.b], [cx + 0.98 * H.a, hc - 0.6 * H.b]], "#d83a2a", 0.14 * H.b, 2 * u); };
/** the young women: [hair, dress, shoes]; v 5 is the bride (white dress, veil) */
const DALAGA: [string, string, string][] = [["#3a2218", "#e8405a", "#c02a44"], ["#1d1a22", "#3aa0e8", "#2a6ab0"], ["#7a4a22", "#ffc23a", "#c88a1a"], ["#1d1a22", "#9a5ae0", "#6a3ab0"], ["#5a2a1a", "#3ac08a", "#1f8a5a"], ["#3a2218", "#fbfbf6", "#e8d8c0"], ["#b8862e", "#ff7ab0", "#d04a86"]];
const ellPts = (cx: number, cy: number, rx: number, ry: number, n = 28): P2[] => Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * 6.2832) * rx, cy + Math.sin((i / n) * 6.2832) * ry] as P2);
const longHairBack = (p: Pen, c: HeadCtx, col: string, veil: boolean) => { const { cx, hc, H, ow } = c, A = H.a, B = H.b;
  if (veil) p.poly([[cx - 0.9 * A, hc - 0.9 * B], [cx + 0.9 * A, hc - 0.9 * B], [cx + 1.75 * A, hc + 2.5 * B], [cx - 1.75 * A, hc + 2.5 * B]], "rgba(255,255,255,0.82)", ow * 0.5);
  if (STYLE.detail === "rich" && WHO.kind === "dalaga") { richBack(p, c, col, 1.55, 1.26, false); return; }
  p.poly([[cx - 1.08 * A, hc - 0.2 * B], [cx - 1.22 * A, hc + 0.9 * B], [cx - 1.0 * A, hc + 1.5 * B], [cx - 0.3 * A, hc + 1.3 * B], [cx + 0.3 * A, hc + 1.3 * B], [cx + 1.0 * A, hc + 1.5 * B], [cx + 1.22 * A, hc + 0.9 * B], [cx + 1.08 * A, hc - 0.2 * B]], col, ow * 0.9);
  p.ell(cx, hc - 0.05 * B, 1.1 * A, 1.1 * B, col, ow * 0.9); };
const longHairFront = (p: Pen, c: HeadCtx, col: string, v: number) => { const { cx, hc, H, u, ow, facing } = c, A = H.a, B = H.b, f = v % 2 ? -1 : 1, fx = cx + 7 * u * facing, E = ellPts(cx, hc, 1.045 * A, 1.045 * B);
  const reg: P2[] = [[cx - 1.3 * A, hc - 1.4 * B], [cx + 1.3 * A, hc - 1.4 * B], [cx + f * 1.3 * A, hc - 0.3 * B], [cx + f * 0.25 * A, hc - 0.74 * B], [cx - f * 1.3 * A, hc - 0.36 * B]];
  p.clip(reg, () => p.poly(E, col, 0)); p.clip(E, () => p.stroke([[cx + f * 1.3 * A, hc - 0.3 * B], [cx + f * 0.25 * A, hc - 0.74 * B], [cx - f * 1.3 * A, hc - 0.36 * B]], ow * 0.7));
  p.arc(cx, hc, 1.045 * A, 1.045 * B, 196, 344, ow);
  // lashes and a soft blush
  for (const sd of [-1, 1]) { const x = fx + sd * 13 * u; p.stroke([[x + sd * 7 * u, hc - 3 * u], [x + sd * 12.5 * u, hc - 7.5 * u]], 2.2 * u); p.stroke([[x + sd * 5 * u, hc - 5 * u], [x + sd * 8.5 * u, hc - 10.5 * u]], 2.0 * u); p.ell(fx + sd * 27 * u, hc + 13 * u, 6.5 * u, 3.6 * u, "rgba(255,120,150,0.42)", 0); } };
const baldTop = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u } = c; if (STYLE.detail !== "rich") for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) p.stroke([[cx + sd * (0.72 + i * 0.1) * H.a, hc - (0.5 - i * 0.16) * H.b], [cx + sd * (0.98 + i * 0.05) * H.a, hc - (0.62 - i * 0.2) * H.b]], 3 * u, "#d8d8d2"); glasses(p, c); };
const trimTop = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u } = c; for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) p.stroke([[cx + sd * (0.72 + i * 0.1) * H.a, hc - (0.5 - i * 0.16) * H.b], [cx + sd * (0.98 + i * 0.05) * H.a, hc - (0.62 - i * 0.2) * H.b]], 3 * u, "#d8d6d0"); };
const toque = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u } = c; p.poly([[cx - 0.62 * H.a, hc - 0.78 * H.b], [cx + 0.62 * H.a, hc - 0.78 * H.b], [cx + 0.66 * H.a, hc - 1.12 * H.b], [cx - 0.66 * H.a, hc - 1.12 * H.b]], "#fbfbf8", 2.2 * u);
  for (const [dx, r] of [[-0.42, 0.42], [0, 0.5], [0.42, 0.42]] as [number, number][]) p.ell(cx + dx * H.a, hc - 1.32 * H.b, r * H.a, 0.36 * H.b, "#fbfbf8", 2.2 * u); p.stroke([[cx - 0.6 * H.a, hc - 0.86 * H.b], [cx + 0.6 * H.a, hc - 0.86 * H.b]], 2 * u, "#d8d8d2"); };
/** "The Platform": prisoners look poor and suffering. grime 1..3: dirt smudges, sweat stains, torn hems, a patch, a rip at the shoulder (clothes); dirt, stubble, eye bags (face) */
const grimeBody = (p: Pen, c: BodyCtx, lv: number, seed: number) => { const { tcx, T, chin, HH, u } = c; const h = (i: number, j: number) => { const x = Math.sin(i * 12.9898 + j * 78.233 + seed * 3.17) * 43758.5453; return x - Math.floor(x); };
  for (let i = 0; i < 3 + 3 * lv; i++) { const dx = (h(i, 1) - 0.5) * 1.5, dy = 0.15 + h(i, 2) * 1.0, r = (4 + 8 * h(i, 3)) * u; p.ell(tcx + dx * T.a, chin + dy * HH, r, r * (0.55 + 0.4 * h(i, 4)), `rgba(${60 + 30 * h(i, 5) | 0},${44 + 20 * h(i, 6) | 0},${26},${0.12 + 0.08 * lv})`, 0); }
  p.ell(tcx - 0.55 * T.a, chin + 0.3 * HH, 10 * u, 16 * u, `rgba(90,70,30,${0.12 * lv})`, 0); p.ell(tcx + 0.55 * T.a, chin + 0.3 * HH, 10 * u, 16 * u, `rgba(90,70,30,${0.12 * lv})`, 0);
  if (lv >= 2) { const y = chin + 1.18 * HH; const pts: [number, number][] = []; for (let i = 0; i <= 9; i++) pts.push([tcx + (-0.8 + 0.18 * i) * T.a, y - (i % 2 ? 9 : 0) * u]); p.stroke(pts, 2.2 * u, "rgba(20,16,12,0.55)");
    p.poly([[tcx + 0.25 * T.a, chin + 0.62 * HH], [tcx + 0.55 * T.a, chin + 0.6 * HH], [tcx + 0.57 * T.a, chin + 0.82 * HH], [tcx + 0.27 * T.a, chin + 0.84 * HH]], "rgba(120,100,70,0.55)", 1.6 * u);
    for (let i = 0; i < 4; i++) p.stroke([[tcx + (0.27 + 0.08 * i) * T.a, chin + 0.6 * HH], [tcx + (0.29 + 0.08 * i) * T.a, chin + 0.58 * HH]], 1.2 * u, "rgba(20,16,12,0.6)"); }
  if (lv >= 3) { p.stroke([[tcx - 0.72 * T.a, chin + 0.12 * HH], [tcx - 0.6 * T.a, chin + 0.2 * HH], [tcx - 0.68 * T.a, chin + 0.28 * HH], [tcx - 0.56 * T.a, chin + 0.34 * HH]], 2.4 * u, "rgba(16,12,10,0.7)"); } };
const grimeFace = (p: Pen, c: HeadCtx, lv: number, seed: number, beard: boolean) => { const { cx, hc, H, u, mx, my } = c; const h = (i: number, j: number) => { const x = Math.sin(i * 41.3 + j * 17.7 + seed * 5.1) * 43758.5453; return x - Math.floor(x); };
  for (let i = 0; i < 2 + 2 * lv; i++) { const dx = (h(i, 1) - 0.5) * 1.3, dy = 0.15 + 0.55 * h(i, 2), r = (4 + 6 * h(i, 3)) * u; p.ell(cx + dx * H.a, hc + dy * H.b, r, r * 0.6, `rgba(80,60,40,${0.1 + 0.07 * lv})`, 0); }
  for (const sd of [-1, 1]) p.stroke([[cx + sd * 0.22 * H.a - 5 * u, hc + 0.18 * H.b], [cx + sd * 0.22 * H.a + 5 * u, hc + 0.2 * H.b]], 1.6 * u, `rgba(90,70,90,${0.12 * lv})`);
  if (beard) for (let i = 0; i < 26; i++) { const a = Math.PI * (0.15 + 0.7 * h(i, 7)), r = 0.78 + 0.2 * h(i, 8); p.ell(cx + Math.cos(a) * r * H.a, hc + Math.sin(a) * r * H.b, 1.1 * u, 1.1 * u, "rgba(40,34,30,0.5)", 0); } };
const bun = (p: Pen, c: HeadCtx, col: string) => { const { cx, hc, H } = c; p.ell(cx + 0.1 * H.a, hc - 1.0 * H.b, 0.35 * H.a, 0.24 * H.b, col, c.ow * 0.8); };
const glasses = (p: Pen, c: HeadCtx) => { if ((globalThis as any).__seenFromBehind) return; const { cx, hc, u, facing } = c, fx = cx + 7 * u * facing; for (const sd of [-1, 1]) p.ell(fx + sd * 13 * u, hc, 10 * u, 8.5 * u, null, 2.2 * u); p.stroke([[fx - 3 * u, hc - 1 * u], [fx + 3 * u, hc - 1 * u]], 2 * u); };
const whistle = (p: Pen, c: HeadCtx) => { const { mx, my, u, facing } = c, s = facing || 1; p.poly([[mx - 2 * u, my - 4 * u], [mx + s * 16 * u, my - 4 * u], [mx + s * 16 * u, my + 6 * u], [mx - 2 * u, my + 6 * u]], "#d8dde0", 2 * u); };

const spikes = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u } = c, y = hc - 0.86 * H.b; for (let i = 0; i < 4; i++) { const x = cx - 0.45 * H.a + i * 0.3 * H.a; p.poly([[x - 12 * u, y + 6 * u], [x + 2 * u, y - 26 * u - (i % 2) * 8 * u], [x + 14 * u, y + 6 * u]], "#1d1a22", 0); if (STYLE.detail === "rich") p.stroke([[x - 3 * u, y - 2 * u], [x + 1 * u, y - 16 * u]], 1.8 * u, "#5a5566"); } };
const horns = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u } = c; for (const s of [-1, 1]) p.poly([[cx + s * 0.55 * H.a, hc - 0.7 * H.b], [cx + s * 0.95 * H.a, hc - 1.25 * H.b], [cx + s * 0.75 * H.a, hc - 0.6 * H.b]], "#f4e8c8", 3 * u); };
const fangs = (p: Pen, c: HeadCtx) => { const { mx, my, u } = c; for (const s of [-1, 1]) p.poly([[mx + s * 6 * u, my + 2 * u], [mx + s * 12 * u, my + 2 * u], [mx + s * 9 * u, my + 11 * u]], "#ffffff", 1.6 * u); };
const fur = (p: Pen, c: BodyCtx) => { const { tcx, T, chin, torsoBot, HH, u } = c; for (let i = 0; i < 14; i++) { const x = tcx - 0.8 * T.a + (i % 7) * 0.26 * T.a, y = chin + 0.2 * HH + Math.floor(i / 7) * 0.4 * HH; if (STYLE.detail === "rich" && i >= 7 && Math.abs(x + 4 * u - tcx) < 0.62 * T.a) continue; p.stroke([[x, y], [x + 4 * u, y + 10 * u], [x + 8 * u, y]], 2 * u, "#4a2a8a"); } void torsoBot; };
const apron = (p: Pen, c: BodyCtx) => { const { tcx, T, chin, torsoBot, HH, u } = c; p.poly([[tcx - 0.55 * T.a, chin + 0.3 * HH], [tcx + 0.55 * T.a, chin + 0.3 * HH], [tcx + 0.7 * T.a, torsoBot], [tcx - 0.7 * T.a, torsoBot]], "#f7f3e8", 2 * u); p.poly([[tcx - 0.2 * T.a, chin + 0.45 * HH], [tcx + 0.2 * T.a, chin + 0.45 * HH], [tcx + 0.2 * T.a, chin + 0.62 * HH], [tcx - 0.2 * T.a, chin + 0.62 * HH]], null, 1.5 * u); };
const flame = (p: Pen, c: BodyCtx) => { if (STYLE.detail === "rich") return; const { tcx, T, torsoBot, HH, u } = c; for (let i = 0; i < 5; i++) { const x = tcx - 0.8 * T.a + i * 0.4 * T.a, y = torsoBot - 0.05 * HH; p.poly([[x - 9 * u, y], [x, y - 0.32 * HH - (i % 2) * 0.1 * HH], [x + 9 * u, y]], "#ffd23f", 0); } };
const capeBack = (p: Pen, c: BodyCtx, col: string) => { const { tcx, T, chin, torsoBot, HH, u } = c; // cape knotted at the neck, fluttering out to the right
  p.poly([[tcx - 0.7 * T.a, chin + 0.06 * HH], [tcx + 0.7 * T.a, chin + 0.04 * HH], [tcx + 1.9 * T.a, chin + 0.2 * HH], [tcx + 2.6 * T.a, chin + 0.55 * HH], [tcx + 2.2 * T.a, chin + 0.68 * HH], [tcx + 2.5 * T.a, torsoBot - 0.05 * HH], [tcx + 1.4 * T.a, torsoBot - 0.1 * HH], [tcx + 0.4 * T.a, torsoBot - 0.2 * HH]], col, c.ow);
  p.stroke([[tcx + 1.2 * T.a, chin + 0.25 * HH], [tcx + 2.0 * T.a, chin + 0.6 * HH]], 2 * u, mul(col, [0.75, 0.7, 0.7])); };
const curlers = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u } = c; for (let i = 0; i < 4; i++) p.ell(cx - 0.6 * H.a + i * 0.4 * H.a, hc - 0.92 * H.b, 8 * u, 6 * u, ["#ff7ab8", "#7bd389", "#3ec1d3", "#ffd23f"][i], 2 * u); };
// smooth closed curve through key points (Catmull-Rom), for hair shapes
const smooth = (k: P2[], n = 6): P2[] => { const out: P2[] = [], L = k.length;
  for (let i = 0; i < L; i++) { const p0 = k[(i - 1 + L) % L], p1 = k[i], p2 = k[(i + 1) % L], p3 = k[(i + 2) % L];
    for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((d) => 0.5 * ((2 * p1[d]) + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3)) as P2); } }
  return out; };
// the lead's hair (since 21 Nov 2026): a big swept-up front quiff that curls over to one side, two spiky flicks at the crown, glossy strands
const LEAD_HAIR = "#3d2416";
const BEA_HAIR = "#16131c", CEC_HAIR = "#6a2418";
/** Bea: long straight black hair to the shoulders, a straight full fringe */
const beaFront = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u, ow, facing } = c, A = H.a, B = H.b, fx = cx + 7 * u * facing, E = ellPts(cx, hc, 1.045 * A, 1.045 * B);
  const reg: P2[] = [[cx - 1.3 * A, hc - 1.4 * B], [cx + 1.3 * A, hc - 1.4 * B], [cx + 1.3 * A, hc - 0.05 * B], [cx + 0.86 * A, hc - 0.36 * B], [cx - 0.86 * A, hc - 0.36 * B], [cx - 1.3 * A, hc - 0.05 * B]];
  p.clip(reg, () => p.poly(E, BEA_HAIR, 0)); p.clip(E, () => { p.stroke([[cx - 0.86 * A, hc - 0.36 * B], [cx + 0.86 * A, hc - 0.36 * B]], ow * 0.7); for (let i = -3; i <= 3; i++) p.stroke([[cx + i * 0.24 * A, hc - 0.36 * B], [cx + i * 0.26 * A, hc - 0.6 * B]], 1.4 * u, "rgba(70,60,90,0.7)"); });
  p.arc(cx, hc, 1.045 * A, 1.045 * B, 196, 344, ow);
  for (const sd of [-1, 1]) { const x = fx + sd * 13 * u; p.stroke([[x + sd * 7 * u, hc - 3 * u], [x + sd * 12.5 * u, hc - 7.5 * u]], 2.2 * u); p.ell(fx + sd * 27 * u, hc + 13 * u, 6.5 * u, 3.6 * u, "rgba(255,120,150,0.38)", 0); } };
const beaBack = (p: Pen, c: HeadCtx) => { if (STYLE.detail === "rich") { richBack(p, c, BEA_HAIR, 1.28, 1.18, true); return; } const { cx, hc, H, ow } = c, A = H.a, B = H.b; p.poly([[cx - 1.1 * A, hc - 0.2 * B], [cx - 1.16 * A, hc + 1.25 * B], [cx - 0.5 * A, hc + 1.18 * B], [cx + 0.5 * A, hc + 1.18 * B], [cx + 1.16 * A, hc + 1.25 * B], [cx + 1.1 * A, hc - 0.2 * B]], BEA_HAIR, ow * 0.9); p.ell(cx, hc - 0.05 * B, 1.1 * A, 1.1 * B, BEA_HAIR, ow * 0.9); };
/** Cecille: a sleek auburn bob to the chin with a deep side part, sunglasses pushed up on her head, gold hoops */
const cecBack = (p: Pen, c: HeadCtx) => { if (STYLE.detail === "rich") { richBack(p, c, CEC_HAIR, 0.95, 1.24, true); return; } const { cx, hc, H, ow } = c, A = H.a, B = H.b; p.poly([[cx - 1.12 * A, hc - 0.3 * B], [cx - 1.2 * A, hc + 0.72 * B], [cx - 0.82 * A, hc + 0.86 * B], [cx + 0.82 * A, hc + 0.86 * B], [cx + 1.2 * A, hc + 0.72 * B], [cx + 1.12 * A, hc - 0.3 * B]], CEC_HAIR, ow * 0.9); p.ell(cx, hc - 0.08 * B, 1.12 * A, 1.12 * B, CEC_HAIR, ow * 0.9); };
const cecFront = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u, ow, facing } = c, A = H.a, B = H.b, fx = cx + 7 * u * facing, E = ellPts(cx, hc, 1.045 * A, 1.045 * B);
  const reg: P2[] = [[cx - 1.3 * A, hc - 1.4 * B], [cx + 1.3 * A, hc - 1.4 * B], [cx + 1.3 * A, hc + 0.2 * B], [cx + 0.7 * A, hc - 0.5 * B], [cx - 0.35 * A, hc - 0.8 * B], [cx - 1.3 * A, hc - 0.55 * B]];
  if (STYLE.detail !== "rich") {
  p.clip(reg, () => p.poly(E, CEC_HAIR, 0)); p.clip(E, () => p.stroke([[cx + 1.3 * A, hc + 0.2 * B], [cx + 0.7 * A, hc - 0.5 * B], [cx - 0.35 * A, hc - 0.8 * B], [cx - 1.3 * A, hc - 0.55 * B]], ow * 0.7));
  p.arc(cx, hc, 1.045 * A, 1.045 * B, 196, 344, ow);
  for (const sd of [-1, 1]) { const x = fx + sd * 13 * u; p.stroke([[x + sd * 7 * u, hc - 3 * u], [x + sd * 12.5 * u, hc - 7.5 * u]], 2.4 * u); p.stroke([[x + sd * 5 * u, hc - 5 * u], [x + sd * 8.5 * u, hc - 10.5 * u]], 2.2 * u); }
  }
  // red lips over the mouth line, sunglasses on the head, gold hoops
  p.ell(c.mx, c.my + 1 * u, 7 * u, 2.4 * u, "rgba(200,20,40,0.55)", 0);
  const y = hc - 0.86 * B; for (const sd of [-1, 1]) p.ell(cx + sd * 0.32 * A, y, 0.26 * A, 0.13 * B, "#141016", 1.6 * u); p.stroke([[cx - 0.08 * A, y], [cx + 0.08 * A, y]], 2 * u);
  for (const sd of [-1, 1]) { const ex = cx + sd * 0.95 * A, ey = hc + 0.42 * B; p.ell(ex, ey, 5.5 * u, 7 * u, null, 2.6 * u, 0, 360); p.ell(ex, ey, 5.5 * u, 7 * u, null, 1.4 * u); } };
const hoopsGold = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u } = c; for (const sd of [-1, 1]) { const ex = cx + sd * 0.95 * H.a, ey = hc + 0.5 * H.b; p.ell(ex, ey, 6 * u, 8 * u, null, 3.4 * u); } };
/** Gerald: slicked-back hair with a shine line, grey temples */
const geraldHair = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u } = c, A = H.a, B = H.b; if (STYLE.detail === "rich") { for (const sd of [-1, 1]) for (const k of [0, 1]) p.stroke([[cx + sd * (0.99 - k * 0.05) * A, hc - (0.26 + k * 0.05) * B], [cx + sd * (0.93 - k * 0.05) * A, hc - 0.5 * B]], 2 * u, "#a8a8b0"); return; } for (const sd of [-1, 1]) p.stroke([[cx + sd * 0.98 * A, hc - 0.1 * B], [cx + sd * 0.9 * A, hc - 0.45 * B]], 4 * u, "#9a9aa2"); p.stroke([[cx - 0.4 * A, hc - 0.92 * B], [cx + 0.35 * A, hc - 0.97 * B]], 2.4 * u, "rgba(255,255,255,0.45)"); };
/** Angela: long chestnut hair in soft waves past the shoulders, a deep side part with a swept fringe, gold drop earrings, lashes */
const ANG_HAIR = "#4a2216", ADR_HAIR = "#121016";
const angBack = (p: Pen, c: HeadCtx, veil: boolean) => { const { cx, hc, H, ow } = c, A = H.a, B = H.b;
  if (veil) p.poly([[cx - 0.85 * A, hc - 0.95 * B], [cx + 0.85 * A, hc - 0.95 * B], [cx + 1.45 * A, hc + 1.3 * B], [cx - 1.45 * A, hc + 1.3 * B]], "rgba(255,255,255,0.78)", ow * 0.45);
  const pts: P2[] = [[cx - 1.08 * A, hc - 0.25 * B]]; for (let i = 0; i <= 6; i++) pts.push([cx - (1.18 + 0.1 * Math.sin(i * 1.9)) * A, hc + (0.1 + i * 0.3) * B]);
  pts.push([cx - 0.85 * A, hc + 2.05 * B], [cx - 0.45 * A, hc + 1.75 * B], [cx + 0.45 * A, hc + 1.75 * B], [cx + 0.85 * A, hc + 2.05 * B]); for (let i = 6; i >= 0; i--) pts.push([cx + (1.18 + 0.1 * Math.sin(i * 1.9 + 1)) * A, hc + (0.1 + i * 0.3) * B]); pts.push([cx + 1.08 * A, hc - 0.25 * B]);
  p.poly(pts, ANG_HAIR, ow * 0.9); p.ell(cx, hc - 0.06 * B, 1.1 * A, 1.1 * B, ANG_HAIR, ow * 0.9);
  for (let i = 0; i < 5; i++) { const sd = i % 2 ? 1 : -1, x = cx + sd * (1.02 + 0.06 * i) * A; p.stroke([[x, hc + (0.3 + i * 0.28) * B], [x + sd * 6, hc + (0.5 + i * 0.28) * B], [x, hc + (0.7 + i * 0.28) * B]], ow * 0.35, "#7a3a22"); } };
/** the bride's long veil, behind the body: from the shoulders to below the knees, sheer, with a lace edge */
const veilBack = (p: Pen, c: BodyCtx) => { const { tcx, T, chin, torsoBot, HH, u } = c, y1 = torsoBot + 0.75 * (torsoBot - chin);
  p.poly([[tcx - 1.25 * T.a, chin - 0.06 * HH], [tcx + 1.25 * T.a, chin - 0.06 * HH], [tcx + 1.75 * T.a, y1], [tcx - 1.75 * T.a, y1]], "rgba(255,255,255,0.62)", 1.2 * u);
  for (let i = 0; i < 16; i++) p.dot(tcx + (-1.7 + i * 0.227) * T.a, y1, 2 * u, "rgba(240,236,250,0.9)"); };
const angFront = (p: Pen, c: HeadCtx, v: number) => { longHairFront(p, c, ANG_HAIR, 0); const { cx, hc, H, u } = c; p.stroke([[cx + 0.15 * H.a, hc - 0.92 * H.b], [cx + 0.75 * H.a, hc - 0.5 * H.b]], 2 * u, "#8a4a2a"); earrings(p, c); if (v % 3 === 2) tiara(p, c); };
/** Adrian: a slick black pompadour with a hard side part and faded sides, a trimmed beard line */
const adrHair = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u, ow, facing } = c, A = H.a, B = H.b, E = ellPts(cx, hc, 1.045 * A, 1.045 * B), f = facing || 1;
  const reg: P2[] = [[cx - 1.3 * A, hc - 1.6 * B], [cx + 1.3 * A, hc - 1.6 * B], [cx + 1.3 * A, hc - 0.2 * B], [cx + 0.9 * A, hc - 0.5 * B], [cx - 0.9 * A, hc - 0.5 * B], [cx - 1.3 * A, hc - 0.2 * B]];
  p.clip(reg, () => p.poly(E, ADR_HAIR, 0));
  p.poly([[cx - 0.85 * A, hc - 0.62 * B], [cx - 0.7 * A, hc - 1.12 * B], [cx - 0.1 * A, hc - 1.3 * B], [cx + 0.6 * A, hc - 1.24 * B], [cx + 0.98 * A, hc - 0.9 * B], [cx + 0.9 * A, hc - 0.6 * B]], ADR_HAIR, ow * 0.8);
  p.stroke([[cx - 0.45 * A * f, hc - 1.05 * B], [cx - 0.5 * A * f, hc - 0.62 * B]], 2.2 * u, "#3a3a44"); for (let i = 0; i < 3; i++) p.stroke([[cx + (-0.2 + i * 0.3) * A, hc - 1.2 * B], [cx + (0.1 + i * 0.3) * A, hc - 0.75 * B]], 1.3 * u, "#4a4a58");
  p.arc(cx, hc, 1.045 * A, 1.045 * B, 196, 344, ow);
  if (!(c as any).back) p.arc(cx, hc + 0.12 * B, 0.98 * A, 0.95 * B, 25, 155, 2.4 * u, "rgba(30,26,34,0.55)"); };
const teeNeck = (p: Pen, c: BodyCtx) => { const { tcx, T, chin, torsoBot, HH, u } = c, w = 0.3 * T.a; p.poly([[tcx - w, chin + 0.02 * HH], [tcx + w, chin + 0.02 * HH], [tcx + w * 0.9, torsoBot - 0.02 * HH], [tcx - w * 0.9, torsoBot - 0.02 * HH]], "#fbfbf6", 1.5 * u); p.arc(tcx, chin + 0.03 * HH, 0.18 * T.a, 0.06 * HH, 0, 180, 1.4 * u); };
const rosePin = (p: Pen, c: BodyCtx) => { const { tcx, T, chin, HH, u } = c, x = tcx + 0.55 * T.a, y = chin + 0.18 * HH; p.ell(x - 3 * u, y + 6 * u, 3 * u, 6 * u, "#3a8a3a", 1 * u); p.ell(x, y, 6.5 * u, 6 * u, "#fbfbf6", 1.4 * u); p.arc(x, y, 3 * u, 2.6 * u, 0, 300, 1.1 * u, "#c8c0b0"); };
const gownTrim = (p: Pen, c: BodyCtx) => { const { tcx, T, chin, torsoBot, HH, u } = c; p.band([[tcx - 0.95 * T.a, chin + 0.12 * HH], [tcx, chin + 0.2 * HH], [tcx + 0.95 * T.a, chin + 0.12 * HH]], "#f0e8d8", 0.03 * HH, 1 * u);
  for (let i = 0; i < 14; i++) p.dot(tcx + (-0.8 + i * 0.123) * T.a, chin + (0.14 + 0.06 * Math.sin(i * 0.9)) * HH, 1.6 * u, "#e8e0f0"); p.band([[tcx - 0.9 * T.a, torsoBot - 0.03 * HH], [tcx + 0.9 * T.a, torsoBot - 0.03 * HH]], "#e8dcc8", 0.025 * HH, 1 * u); };
const angNeck = (p: Pen, c: BodyCtx) => { const { tcx, T, chin, HH, u } = c; p.arc(tcx, chin + 0.02 * HH, 0.3 * T.a, 0.07 * HH, 10, 170, 1.4 * u, "#f2c230"); p.dot(tcx, chin + 0.09 * HH, 3 * u, "#f2c230"); };
const tiara = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u } = c, y = hc - 0.95 * H.b; const pts: P2[] = []; for (let i = 0; i <= 8; i++) { const x = cx + (i / 8 - 0.5) * 1.0 * H.a; pts.push([x, y - (i % 2 ? 4 : 13 - Math.abs(i - 4) * 2) * u]); } pts.push([cx + 0.5 * H.a, y + 3 * u], [cx - 0.5 * H.a, y + 3 * u]); p.poly(pts, "#f2d060", 1.8 * u); p.dot(cx, y - 7 * u, 3 * u, "#e8f4ff"); };
/** Liza (the fiancée): princess hair, tiara, gown details */
const PR_HAIR = "#2a1410", PR_GOWN = "#7fd3c8", PR_GOLD = "#e8c05a";
const prBack = (p: Pen, c: HeadCtx) => { const { cx, hc, H, ow } = c, A = H.a, B = H.b; const pts: P2[] = [[cx - 1.08 * A, hc - 0.3 * B]];
  for (let i = 0; i <= 7; i++) pts.push([cx - (1.12 + 0.07 * Math.sin(i * 1.9)) * A, hc + (0.05 + i * 0.27) * B]);
  pts.push([cx - 0.9 * A, hc + 2.2 * B], [cx - 0.55 * A, hc + 1.9 * B], [cx, hc + 2.0 * B], [cx + 0.55 * A, hc + 1.9 * B], [cx + 0.9 * A, hc + 2.2 * B]);
  for (let i = 7; i >= 0; i--) pts.push([cx + (1.12 + 0.07 * Math.sin(i * 1.9 + 1.2)) * A, hc + (0.05 + i * 0.27) * B]); pts.push([cx + 1.08 * A, hc - 0.3 * B]);
  p.poly(pts, PR_HAIR, ow * 0.9); p.ell(cx, hc - 0.08 * B, 1.12 * A, 1.12 * B, PR_HAIR, ow * 0.9);
  for (let i = 0; i < 6; i++) { const sd = i % 2 ? 1 : -1, x = cx + sd * (1.02 + 0.03 * i) * A, y = hc + (0.25 + i * 0.3) * B; p.stroke([[x, y], [x + sd * 6, y + 0.15 * B], [x, y + 0.3 * B]], ow * 0.36, "#6a3a24"); } };
const prFront = (p: Pen, c: HeadCtx) => { longHairFront(p, c, PR_HAIR, 1); const { cx, hc, H, u, facing } = c, fx = cx + 7 * u * facing;
  p.stroke([[cx - 0.2 * H.a, hc - 0.95 * H.b], [cx - 0.8 * H.a, hc - 0.45 * H.b]], 2.2 * u, "#6a3a24"); p.stroke([[cx + 0.1 * H.a, hc - 0.98 * H.b], [cx - 0.45 * H.a, hc - 0.62 * H.b]], 1.6 * u, "#6a3a24");
  for (const sd of [-1, 1]) { const x = fx + sd * 13 * u; p.stroke([[x + sd * 2 * u, hc - 6.5 * u], [x + sd * 3.5 * u, hc - 12 * u]], 1.8 * u); }   // a third lash on each eye
  for (const sd of [-1, 1]) { const x = cx + sd * 1.02 * H.a, y = hc + 0.32 * H.b; p.dot(x, y, 3.2 * u, "#f6f2ea"); p.dot(x - 0.8 * u, y - 0.9 * u, 1.1 * u, "#ffffff"); }   // pearl earrings
  const y = hc - 0.96 * H.b, pts: P2[] = []; for (let i = 0; i <= 10; i++) { const x = cx + (i / 10 - 0.5) * 0.9 * H.a; pts.push([x, y - (i % 2 ? 3 : 12 - Math.abs(i - 5) * 1.6) * u]); }
  pts.push([cx + 0.45 * H.a, y + 3 * u], [cx - 0.45 * H.a, y + 3 * u]); p.poly(pts, PR_GOLD, 1.6 * u); p.ell(cx, y - 6 * u, 3.4 * u, 4.2 * u, "#5ad8e0", 1.2 * u); p.dot(cx - 1 * u, y - 7.5 * u, 1.2 * u, "#e8ffff");
  for (const sd of [-1, 1]) p.dot(cx + sd * 0.3 * H.a, y - 3 * u, 1.6 * u, "#f6f2ea"); };
const prGown = (p: Pen, c: BodyCtx) => { const { tcx, T, chin, torsoBot, HH, u } = c; if ((c as any).back) return;
  for (const sd of [-1, 1]) { const x = tcx + sd * 0.98 * T.a, y = chin + 0.1 * HH; p.ell(x, y, 0.34 * T.a, 0.07 * HH, "#bdeee6", 1.4 * u); p.arc(x, y + 0.01 * HH, 0.26 * T.a, 0.045 * HH, 20, 160, 1 * u, "#8fcfc4"); }
  p.band([[tcx - 0.86 * T.a, chin + 0.13 * HH], [tcx - 0.3 * T.a, chin + 0.17 * HH], [tcx, chin + 0.2 * HH], [tcx + 0.3 * T.a, chin + 0.17 * HH], [tcx + 0.86 * T.a, chin + 0.13 * HH]], PR_GOLD, 0.018 * HH, 0.8 * u);
  p.band([[tcx - 0.82 * T.a, torsoBot - 0.025 * HH], [tcx, torsoBot - 0.005 * HH], [tcx + 0.82 * T.a, torsoBot - 0.025 * HH]], PR_GOLD, 0.02 * HH, 0.8 * u);
  for (let i = 0; i < 12; i++) p.dot(tcx + (-0.7 + 1.4 * ((i * 0.618) % 1)) * T.a, chin + (0.24 + 0.5 * ((i * 0.37) % 1)) * (torsoBot - chin - 0.04 * HH) / 0.74 * 1, 1.3 * u, "rgba(255,250,220,0.95)");
  for (let i = 0; i < 16; i++) { const k = (i * 0.618) % 1, r = 0.1 + 0.8 * ((i * 0.41) % 1); p.dot(tcx + (k - 0.5) * (1.3 + r) * T.a, torsoBot + r * 0.42 * HH, 1.5 * u, "rgba(255,248,214,0.9)"); }
  p.arc(tcx, chin + 0.02 * HH, 0.26 * T.a, 0.06 * HH, 15, 165, 1.2 * u, PR_GOLD); p.ell(tcx, chin + 0.085 * HH, 3.2 * u, 4 * u, "#5ad8e0", 1 * u); };
const mgrVest = (p: Pen, c: BodyCtx) => { const { tcx, T, chin, torsoBot, HH, u } = c; if ((c as any).back) return;
  for (const sd of [-1, 1]) p.poly([[tcx + sd * 0.12 * T.a, chin + 0.02 * HH], [tcx + sd * 0.86 * T.a, chin + 0.06 * HH], [tcx + sd * 0.9 * T.a, torsoBot - 0.01 * HH], [tcx + sd * 0.08 * T.a, torsoBot + 0.02 * HH], [tcx + sd * 0.05 * T.a, chin + 0.22 * HH]], "#24242c", 1.4 * u);
  p.poly([[tcx - 0.07 * T.a, chin + 0.02 * HH], [tcx + 0.07 * T.a, chin + 0.02 * HH], [tcx + 0.1 * T.a, chin + 0.2 * HH], [tcx, chin + 0.25 * HH], [tcx - 0.1 * T.a, chin + 0.2 * HH]], "#8a1e2e", 1.2 * u);
  for (let i = 0; i < 3; i++) p.dot(tcx + 0.11 * T.a, chin + (0.28 + i * 0.09) * HH, 1.6 * u, "#c8c8c8");
  const x = tcx - 0.5 * T.a, y = chin + 0.18 * HH; p.poly([[x - 12 * u, y - 4.5 * u], [x + 12 * u, y - 4.5 * u], [x + 12 * u, y + 4.5 * u], [x - 12 * u, y + 4.5 * u]], "#f2c230", 1 * u); p.stroke([[x - 8 * u, y], [x + 8 * u, y]], 1.8 * u, "#3a2a10"); };
/** name tag and work stains */
const nameTag2 = (p: Pen, c: BodyCtx, txt: string, col = "#ffffff") => { const { tcx, T, chin, HH, u } = c, x = tcx + 0.34 * T.a, y = chin + 0.3 * HH; p.poly([[x - 13 * u, y - 5 * u], [x + 13 * u, y - 5 * u], [x + 13 * u, y + 5 * u], [x - 13 * u, y + 5 * u]], col, 1.2 * u); p.stroke([[x - 9 * u, y], [x + 9 * u, y]], 2 * u, "#3a3a3a"); void txt; };
const grease = (p: Pen, c: BodyCtx) => { const { tcx, T, chin, HH, u } = c; for (const [dx, dy, r] of [[-0.4, 0.55, 7], [0.25, 0.85, 9], [0.5, 0.4, 5], [-0.2, 1.05, 6]] as [number, number, number][]) p.ell(tcx + dx * T.a, chin + dy * HH, r * u * (STYLE.detail === "rich" ? 0.7 : 1), r * (STYLE.detail === "rich" ? 0.3 : 0.7) * u, "rgba(30,28,30,0.35)", 0); };
const collarPolo = (p: Pen, c: BodyCtx, col: string) => { const { tcx, chin, HH, u } = c; for (const sd of [-1, 1]) p.poly([[tcx, chin + 0.03 * HH], [tcx + sd * 15 * u, chin - 0.01 * HH], [tcx + sd * 13 * u, chin + 0.1 * HH]], col, 1.6 * u); p.stroke([[tcx, chin + 0.04 * HH], [tcx, chin + 0.22 * HH]], 1.6 * u, "rgba(0,0,0,0.35)"); };
const cowlick = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u, light, ow } = c, f = c.facing || 1, A = H.a, Bh = H.b, y = hc - 0.86 * Bh, X = (x: number) => cx + f * x;
  // crown flicks behind the quiff
  p.poly([[X(-0.62 * A), y + 0.2 * Bh], [X(-0.78 * A), y - 0.12 * Bh], [X(-0.5 * A), y + 0.02 * Bh]], LEAD_HAIR, ow * 0.7);
  p.poly([[X(-0.42 * A), y + 0.02 * Bh], [X(-0.5 * A), y - 0.3 * Bh], [X(-0.22 * A), y - 0.08 * Bh]], LEAD_HAIR, ow * 0.7);
  // the quiff: rises from the hairline, sweeps up and over, the tip curls down at the side
  const q = smooth([[X(-0.45 * A), y + 0.2 * Bh], [X(-0.38 * A), y - 0.2 * Bh], [X(-0.1 * A), y - 0.46 * Bh], [X(0.3 * A), y - 0.5 * Bh], [X(0.66 * A), y - 0.3 * Bh], [X(0.78 * A), y + 0.02 * Bh],
    [X(0.6 * A), y - 0.1 * Bh], [X(0.28 * A), y - 0.16 * Bh], [X(0.02 * A), y - 0.04 * Bh], [X(-0.2 * A), y + 0.2 * Bh]], 7);
  p.gradFill(q, LEAD_HAIR, mul(LEAD_HAIR, [0.72, 0.7, 0.72]), light, 0.3); p.poly(q, null, ow * 0.85);
  // strands and a soft gloss streak
  p.stroke(smooth([[X(-0.25 * A), y + 0.05 * Bh], [X(0.05 * A), y - 0.3 * Bh], [X(0.45 * A), y - 0.32 * Bh]], 6).slice(0, 13), 1.4 * u, mul(LEAD_HAIR, [0.6, 0.6, 0.62]));
  p.stroke([[X(0.1 * A), y - 0.12 * Bh], [X(0.4 * A), y - 0.2 * Bh], [X(0.62 * A), y - 0.12 * Bh]], 1.2 * u, mul(LEAD_HAIR, [0.6, 0.6, 0.62]));
  p.stroke([[X(-0.12 * A), y - 0.3 * Bh], [X(0.18 * A), y - 0.41 * Bh]], 2.2 * u, "rgba(255,240,220,0.35)"); };
// the lead's shirt (since 21 Nov 2026): navy ringer collar, a yellow chest badge with an M, a white-and-navy sport stripe across the belly
const leadShirt = (p: Pen, c: BodyCtx) => { return; const { tcx, T, chin, torsoBot, HH, u, ow, thick } = c, tp = (c as any).torsoPts as P2[] | undefined, f = c.facing, NAVY = "#2f3f6a";
  if (!tp) return; const g = p.g, ys = chin + 0.6 * (torsoBot - chin);
  p.clip(tp, () => {
    const band = (y: number, h: number, col: string) => { const pts: P2[] = []; for (let i = 0; i <= 16; i++) { const x = tcx - 1.2 * T.a + (2.4 * T.a * i) / 16, d = 0.06 * HH * (1 - ((x - tcx) / (1.2 * T.a)) ** 2); pts.push([x, y + d]); }
      for (let i = 16; i >= 0; i--) { const x = tcx - 1.2 * T.a + (2.4 * T.a * i) / 16, d = 0.06 * HH * (1 - ((x - tcx) / (1.2 * T.a)) ** 2); pts.push([x, y + h + d]); } p.poly(pts, col, 0); };
    band(ys - 0.03 * HH, 0.15 * HH, NAVY); band(ys, 0.06 * HH, "#ffffff"); band(ys + 0.078 * HH, 0.022 * HH, "#ffd23f");
    // re-apply the body's soft edge shading over the print so it sits on the round body
    const gr = g.createRadialGradient(tcx - 0.25 * T.a, chin + 0.35 * (torsoBot - chin), 0.2 * T.a, tcx, (chin + torsoBot) / 2, 1.25 * Math.max(T.a, T.b));
    gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(0.7, "rgba(0,0,0,0.04)"); gr.addColorStop(1, "rgba(40,20,10,0.22)"); g.fillStyle = gr; g.fillRect(tcx - 2 * T.a, chin - 0.2 * HH, 4 * T.a, torsoBot - chin + 0.4 * HH); });
  // ringer collar
  const cl: P2[] = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * (0.12 + 0.76 * i / 14); cl.push([tcx + Math.cos(a) * 0.32 * T.a, chin - 0.02 * HH + Math.sin(a) * 0.09 * HH]); }
  p.stroke(cl, 5.5 * u, INK); p.stroke(cl, 3.4 * u, NAVY);
  // chest badge (moves to the visible side when he turns; none on the back)
  if ((c as any).back) return;
  const bx = tcx + (f === -1 ? -0.32 : 0.34) * T.a, by = chin + 0.3 * (torsoBot - chin), br = 0.27 * T.a;
  p.ell(bx, by, br, br, "#ffd23f", ow * 0.6); p.ell(bx, by, br * 0.78, br * 0.78, null, 1.1 * u);
  txt(p, bx, by + 0.5 * u, "M", br * 1.15, NAVY); void thick; };
const shades = (p: Pen, c: HeadCtx) => { const { cx, hc, u, facing } = c, fx = cx + 7 * u * facing; for (const sd of [-1, 1]) p.poly([[fx + sd * 3 * u, hc - 7 * u], [fx + sd * 25 * u, hc - 7 * u], [fx + sd * 22 * u, hc + 8 * u], [fx + sd * 6 * u, hc + 8 * u]], "#1a1a22", 2.2 * u);
  p.stroke([[fx - 3 * u, hc - 5 * u], [fx + 3 * u, hc - 5 * u]], 2.5 * u); p.stroke([[fx - 22 * u, hc - 5 * u], [fx - 18 * u, hc - 2 * u]], 3 * u, "#ffffff"); };
const quiff = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u, facing } = c, f = facing || 1, y = hc - 0.84 * H.b;   // dyed, messy hair swept up and to one side
  for (let i = 0; i < 6; i++) { const x = cx + (-0.72 + i * 0.28) * H.a, h = (20 + 9 * Math.sin(i * 1.3 + 0.6)) * u; p.poly([[x - 13 * u, y + 7 * u], [x + f * 12 * u, y - h], [x + 11 * u, y + 7 * u]], i % 2 ? "#a06a36" : "#8a5a2e", 1.5 * u); }
  for (let i = 0; i < 4; i++) { const x = cx + (-0.55 + i * 0.34) * H.a; p.stroke([[x, y + 4 * u], [x + f * 8 * u, y - 12 * u]], 1.3 * u, "#c89050"); } };
const earring = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u, facing } = c, sd = facing ? -facing : -1; p.ell(cx + sd * 0.93 * H.a, hc + 0.22 * H.b, 3.4 * u, 3.4 * u, "#e8e8f0", 1.2 * u); };
const fringe = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u, facing } = c, f = facing || 1, y = hc - 0.95 * H.b, pts: P2[] = [[cx - 1.02 * H.a, hc - 0.05 * H.b], [cx - 0.95 * H.a, y + 0.15 * H.b], [cx - 0.4 * H.a, y - 0.12 * H.b], [cx + 0.4 * H.a, y - 0.1 * H.b], [cx + 1.0 * H.a, y + 0.2 * H.b], [cx + 1.02 * H.a, hc - 0.05 * H.b]];   // long black fringe that hides the eyes
  for (let i = 0; i <= 6; i++) { const x = cx + 1.0 * H.a - (i / 6) * 2.0 * H.a + f * 0.06 * H.a; pts.push([x, hc - (i % 2 ? 0.28 : 0.02) * H.b - (i === 0 || i === 6 ? 0.1 * H.b : 0)]); }
  p.poly(pts, "#0e0d10", 2 * u); p.stroke([[cx - 0.2 * H.a, y + 0.05 * H.b], [cx + 0.25 * H.a, y + 0.2 * H.b]], 2 * u, "#3a3a48"); };
const hood = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u } = c; p.ell(cx, hc + 0.12 * H.b, 1.32 * H.a, 1.2 * H.b, "#17181e", 3 * u); };
const dyedSpikes = (p: Pen, c: HeadCtx, col: string) => { const { cx, hc, H, u } = c, y = hc - 0.84 * H.b; for (let i = 0; i < 5; i++) { const x = cx - 0.6 * H.a + i * 0.3 * H.a; p.poly([[x - 11 * u, y + 6 * u], [x + 1 * u, y - 18 * u - (i % 2) * 7 * u], [x + 12 * u, y + 6 * u]], i % 2 ? col : "#1a1410", 0); } };
/** injuries, drawn over the face: lv 1 bruised cheek, 2 + black eye and split lip, 3 + nosebleed and scraped forehead; plaster = a band-aid the next day */
const ringPts = (x: number, y: number, rx: number, ry: number, n = 24): P2[] => Array.from({ length: n + 1 }, (_, i) => [x + rx * Math.cos((i / n) * 2 * Math.PI), y + ry * Math.sin((i / n) * 2 * Math.PI)] as P2);
const injury = (p: Pen, c: HeadCtx, lv: number, plaster: boolean) => { const { hc, H, u, facing, mx, my } = c, f = facing, fx = 300 + 7 * u * f, fs = f || 1, eF = fx + fs * 13 * u, eB = fx - fs * 13 * u;
  if (lv >= 1) { p.ell(eB - fs * 3 * u, hc + 11 * u, 9 * u, 6.5 * u, "rgba(118,72,150,0.5)", 0); p.ell(eB - fs * 3 * u, hc + 11 * u, 5 * u, 3.5 * u, "rgba(92,52,124,0.45)", 0); }
  if (lv >= 2) { p.stroke(ringPts(eF, hc + 1 * u, 8.5 * u, 7.5 * u), 4.5 * u, "rgba(96,58,132,0.55)"); p.stroke(ringPts(eF, hc + 3 * u, 8 * u, 6 * u, 16).slice(2, 9), 3 * u, "rgba(70,36,100,0.5)");
    p.stroke([[mx + fs * 7 * u, my - 1 * u], [mx + fs * 10 * u, my + 2.5 * u]], 2.2 * u, "#b0202a"); p.ell(mx + fs * 10.5 * u, my + 4 * u, 1.4 * u, 1.8 * u, "#b0202a", 0); }
  if (lv >= 3) { const nx = fx + fs * 2 * u; p.stroke([[nx, hc + 9 * u], [nx + fs * 0.5 * u, hc + 14 * u], [nx, my - 3 * u]], 2.6 * u, "#c0202a"); p.stroke([[nx + fs * 3 * u, hc + 10 * u], [nx + fs * 3.4 * u, hc + 15 * u]], 1.8 * u, "#c0202a");
    for (const k of [0, 1, 2]) p.stroke([[fx + fs * (6 + 4 * k) * u, hc - 0.56 * H.b + k * 1.5 * u], [fx + fs * (12 + 4 * k) * u, hc - 0.5 * H.b + k * 1.5 * u]], 1.2 * u, "rgba(200,60,70,0.75)"); }
  if (plaster) p.poly([[eB - fs * 12 * u, hc + 14 * u], [eB + fs * 3 * u, hc + 6 * u], [eB + fs * 5 * u, hc + 10 * u], [eB - fs * 10 * u, hc + 18 * u]], "#f2d8b8", 1.4 * u); };
const openJacket = (p: Pen, c: BodyCtx) => { const { tcx, chin, torsoBot, HH, u, T } = c, w = 0.34 * T.a;   // white shirt and a loose tie between the open fronts
  p.poly([[tcx - w, chin + 0.02 * HH], [tcx + w, chin + 0.02 * HH], [tcx + w * 0.8, torsoBot - 0.02 * HH], [tcx - w * 0.8, torsoBot - 0.02 * HH]], "#f7f7f2", 1.6 * u);
  p.poly([[tcx - 4 * u, chin + 0.06 * HH], [tcx + 4 * u, chin + 0.06 * HH], [tcx + 7 * u, chin + 0.36 * HH], [tcx + 1 * u, chin + 0.42 * HH], [tcx - 5 * u, chin + 0.34 * HH]], "#8a1f2a", 1.4 * u); };
const hoodie = (p: Pen, c: BodyCtx) => { const { tcx, chin, HH, u } = c; for (const sd of [-1, 1]) p.stroke([[tcx + sd * 7 * u, chin + 0.04 * HH], [tcx + sd * 8 * u, chin + 0.26 * HH]], 2.2 * u, "#d8d8dc"); p.stroke([[tcx - 0.3 * c.T.a, chin + 0.62 * HH], [tcx + 0.3 * c.T.a, chin + 0.62 * HH]], 1.6 * u, "#30323c"); };
const jersey = (p: Pen, c: BodyCtx) => { const { tcx, chin, HH, u, T } = c; p.band([[tcx - 0.62 * T.a, chin + 0.02 * HH], [tcx, chin + 0.16 * HH], [tcx + 0.62 * T.a, chin + 0.02 * HH]], "#f4f4f0", 0.035 * HH, 1.2 * u); p.stroke([[tcx - 0.9 * T.a, chin + 0.5 * HH], [tcx + 0.9 * T.a, chin + 0.5 * HH]], 5 * u, "#f4f4f0"); };
const bandage = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u } = c; p.band([[cx - 0.95 * H.a, hc - 0.62 * H.b], [cx + 0.95 * H.a, hc - 0.42 * H.b]], "#f4f0e8", 0.16 * H.b, 2 * u); p.poly([[cx + 0.2 * H.a, hc - 0.7 * H.b], [cx + 0.42 * H.a, hc - 0.66 * H.b], [cx + 0.38 * H.a, hc - 0.44 * H.b], [cx + 0.18 * H.a, hc - 0.48 * H.b]], "#e8b830", 2 * u); };

// rabbit mascot suit (original design): tall ears with pink inners, pink nose, cheeks, whiskers, belly patch, zipper, blue bow tie
const RB_PINK = "#ff9ab8", RB_SOFT = "#ffd3df";
const rabbitEars = (p: Pen, c: HeadCtx, k: number) => { const { cx, hc, H, u, ow } = c, A = H.a, Bh = H.b, f = c.facing || 0;
  for (const sd of [-1, 1]) { const ang = k >= 0 ? sd * (9 + 16 * k) + f * 5 : sd * (9 + 78 * -k), len = 1.02 * Bh * (1 + 0.08 * Math.max(0, k)), bx = cx + sd * 0.4 * A + f * 0.06 * A, by = hc - 0.78 * Bh, a = rad(ang), ex = bx + Math.sin(a) * len, ey = by - Math.cos(a) * len;
    p.ell(ex, ey, 0.25 * A, len, "#ffffff", ow * 0.8, 0, 360, ang); p.ell(ex + Math.sin(a) * 0.04 * len, ey - Math.cos(a) * 0.04 * len, 0.12 * A, len * 0.72, RB_PINK, 0, 0, 360, ang); } };
const rabbitFace = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u, facing } = c, fx = cx + 7 * u * facing, A = H.a;
  for (const sd of [-1, 1]) { p.ell(fx + sd * 0.56 * A, hc + 15 * u, 8.5 * u, 5.5 * u, RB_SOFT, 0); for (const j of [-1, 1]) p.stroke([[fx + sd * 0.7 * A, hc + (9 + j * 4) * u], [fx + sd * 0.98 * A, hc + (7 + j * 9) * u]], 1.4 * u); }
  p.poly([[fx - 5 * u, hc + 6.5 * u], [fx + 5 * u, hc + 6.5 * u], [fx, hc + 12.5 * u]], RB_PINK, 1.5 * u); };
const rabbitSuit = (p: Pen, c: BodyCtx) => { const { tcx, T, chin, torsoBot, HH, u, ow } = c, tp = (c as any).torsoPts as P2[] | undefined, f = c.facing, mid = (chin + torsoBot) / 2;
  const belly = () => { p.ell(tcx + f * 3 * u, mid + 0.1 * HH, 0.62 * T.a, 0.34 * (torsoBot - chin), RB_SOFT, 0); p.stroke([[tcx + f * 3 * u, chin + 0.16 * HH], [tcx + f * 3 * u, torsoBot - 0.05 * HH]], 1.6 * u, "#8a8f9a"); p.poly([[tcx + f * 3 * u - 3 * u, chin + 0.2 * HH], [tcx + f * 3 * u + 3 * u, chin + 0.2 * HH], [tcx + f * 3 * u + 3 * u, chin + 0.27 * HH], [tcx + f * 3 * u - 3 * u, chin + 0.27 * HH]], "#c8ccd4", 1.2 * u); };
  if (tp) p.clip(tp, belly); else belly();
  // bow tie
  const bx = tcx + f * 4 * u, by = chin + 0.07 * HH, w = 0.34 * T.a, h = 0.085 * HH;
  for (const sd of [-1, 1]) p.poly([[bx, by], [bx + sd * w, by - h], [bx + sd * w, by + h]], "#2f8ae8", ow * 0.55); p.ell(bx, by, 4.2 * u, 4.6 * u, "#1f6ac8", ow * 0.5); };
const rabbitTail = (p: Pen, c: BodyCtx) => { const { tcx, T, torsoBot, HH, u, ow } = c, sd = c.facing === 1 ? -1 : 1; p.ell(tcx + sd * 0.98 * T.a, torsoBot - 0.16 * HH, 10 * u, 9.5 * u, "#ffffff", ow * 0.7); };
const trashHat = (p: Pen, c: HeadCtx) => { const { cx, hc, H, u, ow } = c, y = hc - 0.9 * H.b; // banana peel on the head
  p.poly(smooth([[cx - 26 * u, y + 20 * u], [cx - 12 * u, y - 4 * u], [cx, y - 12 * u], [cx + 12 * u, y - 4 * u], [cx + 26 * u, y + 20 * u], [cx + 14 * u, y + 10 * u], [cx, y + 4 * u], [cx - 14 * u, y + 10 * u]], 3), "#ffd83a", ow * 0.6);
  p.poly([[cx - 4 * u, y - 10 * u], [cx + 4 * u, y - 10 * u], [cx + 3 * u, y - 24 * u], [cx - 3 * u, y - 24 * u]], "#8a6a2a", ow * 0.5); p.stroke([[cx - 20 * u, y + 15 * u], [cx - 14 * u, y + 8 * u]], 1.6 * u, "#8a6a2a"); };

// manly rabbit (v 1, 2): steel-blue ears with a torn notch, dark nose, heavy brows, stubble, a small scar; no pink anywhere
const RM_EAR = "#7f93ad", RM_DARK = "#3a3f4a";
const rabbitEarsM = (p: Pen, c: HeadCtx, k: number) => { const { cx, hc, H, u, ow } = c, A = H.a, Bh = H.b, f = c.facing || 0, g = p.g;
  for (const sd of [-1, 1]) { const ang = k >= 0 ? sd * (7 + 14 * k) + f * 5 : sd * (9 + 78 * -k), len = 1.0 * Bh * (1 + 0.08 * Math.max(0, k)), bx = cx + sd * 0.42 * A + f * 0.06 * A, by = hc - 0.78 * Bh, a = rad(ang), ex = bx + Math.sin(a) * len, ey = by - Math.cos(a) * len;
    p.ell(ex, ey, 0.29 * A, len, "#ffffff", ow * 0.9, 0, 360, ang); p.ell(ex + Math.sin(a) * 0.04 * len, ey - Math.cos(a) * 0.04 * len, 0.13 * A, len * 0.7, RM_EAR, 0, 0, 360, ang);
    if (sd === 1) { // torn notch on the outer edge
      const nx = ex + Math.cos(a) * 0.29 * A + Math.sin(a) * 0.35 * len, ny = ey + Math.sin(a) * 0.29 * A - Math.cos(a) * 0.35 * len, tri: P2[] = [[nx + 4 * u, ny - 9 * u], [nx - 10 * u, ny], [nx + 4 * u, ny + 9 * u]];
      g.save(); g.globalCompositeOperation = "destination-out"; p.poly(tri, "#000000", 0); g.restore(); p.stroke([tri[0], tri[1], tri[2]], ow * 0.9); } } };
const rabbitFaceM = (p: Pen, c: HeadCtx, expr: Expr) => { const { cx, hc, H, u, facing } = c, fx = cx + 7 * u * facing, A = H.a, F = FACE[expr];
  for (const sd of [-1, 1]) for (const j of [-1, 1]) p.stroke([[fx + sd * 0.68 * A, hc + (10 + j * 4) * u], [fx + sd * 1.0 * A, hc + (8 + j * 9) * u]], 2.0 * u);
  p.poly([[fx - 6.5 * u, hc + 6 * u], [fx + 6.5 * u, hc + 6 * u], [fx, hc + 13 * u]], RM_DARK, 1.5 * u);
  // heavy brows over the drawn ones
  const shockEye = F.eye[0] === "shock" || F.eye[0] === "shockHalf", ex = (F.eye[0] === "shock" ? 12 : 13) * u;
  if (!shockEye) for (const side of [-1, 1]) { const [dI, dO, bY] = browOf(expr, side, facing), by = hc - 20 * u + bY * u, x = fx + side * ex; p.stroke([[x - side * 9.5 * u, by + dI * u + 1.5 * u], [x + side * 9.5 * u, by + dO * u]], 7.5 * u); }
  // stubble along the jaw, scar by the eye
  for (let i = 0; i < 13; i++) { const t = (i / 12 - 0.5) * 2, x = fx + t * 0.62 * A, y = hc + (33 - 9 * t * t) * u + (i % 2) * 3.2 * u; p.dot(x, y, 1.25 * u, "#8c929c"); }
  const sx = fx + (facing === -1 ? -1 : 1) * 0.6 * A, sy = hc - 4 * u; p.stroke([[sx - 3 * u, sy - 9 * u], [sx + 3 * u, sy + 9 * u]], 1.8 * u, "#b8707a"); for (const q of [-4, 2]) p.stroke([[sx - 4 * u + q * 0.3 * u, sy + q * u - 1 * u], [sx + 4 * u + q * 0.3 * u, sy + q * u - 3 * u]], 1.4 * u, "#b8707a"); };
const rabbitJacket = (p: Pen, c: BodyCtx) => { const { tcx, T, chin, torsoBot, HH, u, ow } = c, tp = (c as any).torsoPts as P2[] | undefined, f = c.facing, x0 = tcx + f * 3 * u, hgt = torsoBot - chin;
  const inner = () => { p.poly([[x0 - 0.5 * T.a, chin - 0.04 * HH], [x0 + 0.5 * T.a, chin - 0.04 * HH], [x0, chin + 0.5 * hgt]], "#f1f1ec", ow * 0.5);
    for (const sd of [-1, 1]) p.poly([[x0 + sd * 0.5 * T.a, chin - 0.04 * HH], [x0 + sd * 0.74 * T.a, chin + 0.02 * HH], [x0 + sd * 0.2 * T.a, chin + 0.36 * hgt], [x0, chin + 0.5 * hgt]], "#46505f", ow * 0.5);
    p.stroke([[x0, chin + 0.5 * hgt], [x0, torsoBot]], 2.2 * u, "#9aa0aa"); p.poly([[tcx - 1.3 * T.a, torsoBot - 0.1 * HH], [tcx + 1.3 * T.a, torsoBot - 0.1 * HH], [tcx + 1.3 * T.a, torsoBot + 0.05 * HH], [tcx - 1.3 * T.a, torsoBot + 0.05 * HH]], "#1e242d", 0);
    const bx = tcx + (f === -1 ? -0.5 : 0.52) * T.a, by = chin + 0.42 * hgt; p.poly([[bx + 2 * u, by - 9 * u], [bx - 5 * u, by + 1 * u], [bx - 0.5 * u, by + 1 * u], [bx - 2 * u, by + 9 * u], [bx + 5 * u, by - 1.5 * u], [bx + 0.5 * u, by - 1.5 * u]], "#ffb020", 1.2 * u); };
  if (tp) p.clip(tp, inner); else inner();
  // dog tag
  p.stroke([[x0 - 0.3 * T.a, chin + 0.0 * HH], [x0, chin + 0.26 * hgt], [x0 + 0.3 * T.a, chin + 0.0 * HH]], 1.3 * u, "#8a8f98"); p.poly([[x0 - 3.2 * u, chin + 0.24 * hgt], [x0 + 3.2 * u, chin + 0.24 * hgt], [x0 + 3.2 * u, chin + 0.24 * hgt + 9 * u], [x0 - 3.2 * u, chin + 0.24 * hgt + 9 * u]], "#d4d8de", 1.3 * u); };
const rabbitSuitM = (p: Pen, c: BodyCtx) => { const { tcx, T, chin, torsoBot, HH, u, ow } = c, tp = (c as any).torsoPts as P2[] | undefined, f = c.facing, x0 = tcx + f * 3 * u, mid = (chin + torsoBot) / 2;
  const belly = () => { p.ell(x0, mid + 0.1 * HH, 0.62 * T.a, 0.34 * (torsoBot - chin), "#dfe5ee", 0); p.stroke([[x0, chin + 0.2 * HH], [x0, torsoBot - 0.05 * HH]], 1.6 * u, "#8a8f9a"); };
  if (tp) p.clip(tp, belly); else belly();
  // red bandana knotted at the neck
  const w = 0.62 * T.a, y = chin + 0.03 * HH; p.poly([[x0 - w, y - 0.03 * HH], [x0 + w, y - 0.03 * HH], [x0, y + 0.2 * HH]], "#d8362a", ow * 0.6); p.ell(x0 + w * 0.95, y - 0.02 * HH, 4.5 * u, 4.5 * u, "#b82a20", ow * 0.5); p.poly([[x0 + w, y], [x0 + w + 12 * u, y + 10 * u], [x0 + w + 3 * u, y + 13 * u]], "#d8362a", ow * 0.5); };
const UP: [P2, P2] = [[-0.34, -0.5], [-0.3, -1.22]];
const POSES: Partial<Record<Pose, { L?: [P2, P2]; R?: [P2, P2]; top?: boolean }>> = {
  kawali: { L: UP, R: [[0.34, -0.5], [0.3, -1.22]] },
  banyera: { L: UP, R: [[0.34, -0.5], [0.3, -1.22]] },
  payong: { R: [[0.36, 0.12], [0.3, -0.28]] },
  mega: { R: [[0.32, 0.2], [0.18, -0.12]], top: true },
  point: { R: [[0.3, 0.06], [0.7, -0.04]] },
  panic: { L: [[-0.35, -0.3], [-0.48, -0.75]], R: [[0.35, -0.3], [0.5, -0.78]] },
  tongs: { R: [[0.25, 0.35], [0.45, 0.42]] },
  thumbs: { R: [[0.3, 0.1], [0.36, -0.2]] },
  hero: { L: [[-0.36, 0.3], [-0.16, 0.55]], R: [[0.36, 0.3], [0.16, 0.55]] },
  hold: { R: [[0.22, 0.38], [0.3, 0.62]] },
  punch: { R: [[0.35, 0.05], [0.8, -0.02]], L: [[-0.3, 0.3], [-0.1, 0.4]] },
  fire: { R: [[0.35, 0.02], [0.78, -0.05]], L: [[0.1, 0.2], [0.62, 0.06]] },
  fly: { R: [[0.3, -0.25], [0.55, -0.55]], L: [[-0.25, 0.3], [-0.32, 0.6]] },
  laugh: { L: [[-0.32, 0.35], [-0.05, 0.62]], R: [[0.32, 0.35], [0.05, 0.62]] },
  reach: { R: [[0.34, -0.14], [0.74, -0.5]], L: [[-0.3, 0.3], [-0.12, 0.5]] },
  flex: { L: [[-0.45, 0.05], [-0.5, -0.38]], R: [[0.45, 0.05], [0.5, -0.38]] },
  raise: { R: [[0.3, -0.35], [0.36, -0.95]], L: [[-0.32, 0.3], [-0.38, 0.62]] },
  bucket: { R: [[0.3, 0.3], [0.12, 0.58]], L: [[-0.3, 0.3], [-0.12, 0.58]] },
  upboth: { L: [[-0.42, -0.82], [-0.17, -1.3]], R: [[0.42, -0.82], [0.17, -1.3]] },
  cheer: { L: [[-0.36, -0.32], [-0.42, -0.86]], R: [[0.36, -0.32], [0.42, -0.86]] },
  shock: { L: [[-0.4, 0.0], [-0.55, -0.3]], R: [[0.4, 0.0], [0.55, -0.3]] },
  letter: { L: [[-0.3, 0.25], [-0.1, 0.32]], R: [[0.3, 0.25], [0.1, 0.32]] },
  steer: { L: [[-0.3, 0.28], [-0.14, 0.42]], R: [[0.3, 0.28], [0.14, 0.42]] },
  shh: { R: [[0.16, 0.12], [-0.3, -0.36]], top: true },
  cradle: { L: [[-0.32, 0.26], [-0.18, 0.36]], R: [[0.32, 0.26], [0.2, 0.3]] },
  chest: { R: [[0.3, 0.34], [0.02, 0.2]], L: [[-0.3, 0.3], [-0.36, 0.6]] },
  shrug: { L: [[-0.42, 0.24], [-0.66, 0.04]], R: [[0.42, 0.24], [0.66, 0.04]] },
  mic: { R: [[0.32, 0.32], [0.12, 0.05]], L: [[-0.3, 0.3], [-0.36, 0.6]] },
  handout: { R: [[0.32, 0.2], [0.66, 0.16]], L: [[-0.3, 0.3], [-0.12, 0.52]] },
  crossed: { L: [[-0.34, 0.3], [0.18, 0.3]], R: [[0.34, 0.3], [-0.18, 0.34]] },
  stop: { R: [[0.36, -0.02], [0.64, -0.2]], L: [[-0.3, 0.3], [-0.36, 0.6]] },
  sign: { L: [[-0.32, 0.22], [-0.14, -0.02]], R: [[0.32, 0.2], [0.24, -0.08]] },
  shoulder: { R: [[0.34, 0.12], [0.2, -0.14]], L: [[-0.3, 0.26], [0.06, 0.14]] },
  accuse: { R: [[0.34, 0.04], [0.78, -0.06]], L: [[-0.38, -0.28], [-0.46, -0.82]] },
  flailA: { L: [[-0.5, -0.18], [-0.86, -0.52]], R: [[0.5, 0.12], [0.88, 0.3]] },
  flailB: { L: [[-0.5, 0.12], [-0.88, 0.26]], R: [[0.5, -0.2], [0.84, -0.56]] },
  hang: { L: [[-0.26, -0.72], [-0.07, -1.36]], R: [[0.26, -0.72], [0.07, -1.36]] },
  hang2: { L: [[-0.3, -0.62], [-0.07, -1.22]], R: [[0.3, -0.62], [0.07, -1.22]] },
  hammerUp: { L: [[-0.3, -0.7], [0.1, -1.3]], R: [[0.34, -0.72], [0.22, -1.34]] },
  hammerDn: { L: [[-0.02, 0.14], [0.56, -0.04]], R: [[0.38, 0.06], [0.74, -0.08]] },
  press: { R: [[0.36, 0.16], [0.72, 0.3]], L: [[-0.3, 0.3], [-0.36, 0.6]] },
  tada: { L: [[-0.44, 0.1], [-0.8, -0.16]], R: [[0.44, 0.1], [0.8, -0.16]] },
  climb: { L: [[-0.4, -0.3], [-0.3, -0.86]], R: [[0.42, 0.0], [0.6, -0.4]] },
  // grief: both hands clutching the sides of the head
  despair: { L: [[-0.46, -0.12], [-0.3, -0.58]], R: [[0.46, -0.12], [0.3, -0.58]], top: true },
  // both arms thrown out toward what was taken (mirrors with facing -1)
  reach2: { R: [[0.38, -0.12], [0.8, -0.42]], L: [[0.3, 0.14], [0.98, -0.2]] },
};

export const drawChar = (s: CharSpec, k = 1.25) => {
  const cv = document.createElement("canvas"); cv.width = 600 * k; cv.height = 1000 * k;
  const g = cv.getContext("2d")!; g.scale(k, k);
  const ELB: { L: P2; R: P2 } = { L: [250, 600], R: [350, 600] }, HANDS: { L: P2; R: P2 } = { L: [250, 700], R: [350, 700] }, HEAD: { top: P2; mouth: P2; eyes?: [P2, P2]; u?: number; c?: P2; a?: number; b?: number } = { top: [300, 300], mouth: [300, 400] };
  WHO.kind = s.kind as string; WHO.v = s.v ?? 0;
  const p = new Pen(g), o = outfit(s), v = s.v ?? 0, pose = s.pose ?? "stand", P = POSES[pose] ?? {};
  const mir = s.facing === -1 && (pose === "punch" || pose === "fire" || pose === "reach" || pose === "reach2" || pose === "point" || pose === "accuse"), neg = (q?: [P2, P2]) => (q ? ([[-q[0][0], q[0][1]], [-q[1][0], q[1][1]]] as [P2, P2]) : undefined);
  const wave = pose === "wave2" ? (s.wave ?? 1) : s.wave, waveL = pose === "wave2" ? (s.wave ?? 1) : undefined;
  FA.from = s.exprFrom ?? null; FA.k = s.exprK ?? 1; FA.open = s.mouthOpen ?? -1; FA.wide = s.mouthWide ?? 0.5;
  // v4 bounce: a reaction or a new action (bnc = seconds since it started) gives a quick squash, a small hop and a settle, anchored at the feet
  const bnc = (s as any).bnc as number | undefined, bAmp = ((s as any).bncA ?? 1) * ((s.mode ?? "stand") === "sit" ? 0.45 : 1); let bOn = false;
  if (bnc !== undefined && bnc >= 0 && bnc < 0.5 && bAmp > 0) { const sq = -0.07 * bAmp * Math.exp(-bnc * 7) * Math.cos(bnc * 2 * Math.PI * 2.6), lift = bnc > 0.05 && bnc < 0.33 ? 26 * bAmp * Math.sin((Math.PI * (bnc - 0.05)) / 0.28) : 0;
    g.save(); g.translate(300, 975 - lift); g.scale(1 - 0.6 * sq, 1 + sq); g.translate(-300, -975); bOn = true; }
  bodyFront(p, o, {
    mode: s.mode ?? "stand", phase: s.phase ?? 0, expr: s.expr, mouthK: s.mouthK, facing: s.facing, seed: s.seed, tilt: s.tilt ?? 0, headTilt: s.headTilt ?? 0, back: !!(s as any).back, lift: (s as any).lift,
    look: s.look ?? 0, blink: s.blink ?? 0, wave, waveL, point: s.point ?? (pose === "shh" ? 1 : undefined), light: s.light ?? rad(-130), rig: s.rig, act: (s as any).act, turn: (s as any).turn, yaw: (s as any).yaw, faceFwd: (s as any).faceFwd, armL: (s as any).armL ?? (mir ? neg(P.R) : P.L), armR: (s as any).armR ?? (mir ? neg(P.L) : P.R), armRTop: P.top,
    headBack: (pp, c) => { if ((s.kind as string) === "daniel") hood(pp, c); if (s.kind === "dalaga") longHairBack(pp, c, DALAGA[v % DALAGA.length][0], v % DALAGA.length === 5); if ((s.kind as string) === "bea") beaBack(pp, c); if ((s.kind as string) === "cecille") cecBack(pp, c); if ((s.kind as string) === "angela") angBack(pp, c, v % 3 === 2); if ((s.kind as string) === "liza") prBack(pp, c); if ((s.kind as string) === "miharu") longHairBack(pp, c, "#0e0c10", false); if ((s.kind as string) === "imog") bun(pp, c, "#c8c0b4"); if (s.kind === "rabbit") (v % 3 ? rabbitEarsM : rabbitEars)(pp, c, s.ears ?? 0); if (s.kind === "kid" && v % 2 === 1) bun(pp, c, "#2a1a14"); if ((s.kind as string) === "stud" && v % 2 === 1 && v < 10) bun(pp, c, ["#2a1a14", "#3a2418", "#1a1210", "#4a2c1a"][(v >> 1) % 4]); if ((s.kind as string) === "lucas") hoodC(pp, c, "#d89a1a"); if ((s.kind as string) === "mathw") bun(pp, c, "#2a1a14"); if (s.kind === "monster") horns(pp, c); if (s.kind === "flyer") bun(pp, c, "#3a2a2a"); if (s.kind === "lola") bun(pp, c, "#d8d3cb"); if (s.kind === "villager" && v % 4 === 1) bun(pp, c, "#1d1a22"); if ((s.kind === "city" && (v % 6 === 1 || v % 6 === 5)) || s.kind === "mom" || s.kind === "nanay" || s.kind === "ate" || s.kind === "reporter" || s.kind === "cashier") bun(pp, c, s.kind === "nanay" ? "#3a2418" : "#1d1a22"); },
    head: (pp, c) => { HEAD.top = pp.P(c.cx, c.hc - c.H.b); HEAD.mouth = pp.P(c.mx, c.my); HEAD.eyes = [pp.P(c.cx + 7 * c.u * c.facing - 13 * c.u, c.hc), pp.P(c.cx + 7 * c.u * c.facing + 13 * c.u, c.hc)]; HEAD.u = c.u; pirateHead(pp, c, s); { const C0 = pp.P(c.cx, c.hc), CA = pp.P(c.cx + c.H.a, c.hc), CB = pp.P(c.cx, c.hc + c.H.b); HEAD.c = C0; HEAD.a = Math.hypot(CA[0] - C0[0], CA[1] - C0[1]); HEAD.b = Math.hypot(CB[0] - C0[0], CB[1] - C0[1]); } const LB = STYLE.detail === "rich" && !!(c as any).back; if (LB && s.kind === "dalaga") longHairBack(pp, c, DALAGA[v % DALAGA.length][0], v % DALAGA.length === 5); if (LB && (s.kind as string) === "bea") beaBack(pp, c); if (LB && (s.kind as string) === "cecille") cecBack(pp, c); if (s.kind === "dalaga" && STYLE.detail !== "rich") longHairFront(pp, c, DALAGA[v % DALAGA.length][0], v); if ((s.kind as string) === "bea") { if (STYLE.detail !== "rich") beaFront(pp, c); if (v % 4 === 2) tiara(pp, c); } if ((s.kind as string) === "cecille" && !LB) cecFront(pp, c); if ((s.kind as string) === "angela") angFront(pp, c, v); if ((s.kind as string) === "liza") prFront(pp, c); if ((s.kind as string) === "miharu") longHairFront(pp, c, "#0e0c10", 0); if ((s.kind as string) === "trim") trimTop(pp, c); if ((s.kind as string) === "wise") { trimTop(pp, c); if (!(c as any).back) beardK(pp, c, "#e8e4dc"); } if ((s.kind as string) === "chef") toque(pp, c); if ((s as any).grime && !(c as any).back) grimeFace(pp, c, (s as any).grime, s.seed, s.kind !== "kid" && s.kind !== "dalaga" && !["miharu", "imog", "mama2", "ate"].includes(s.kind as string)); if ((s.kind as string) === "adrian") adrHair(pp, c); if ((s.kind as string) === "gerald") geraldHair(pp, c); if (s.kind === "lolo" || (s.kind as string) === "victor") baldTop(pp, c); if (s.kind === "rabbit") { if (v % 3) rabbitFaceM(pp, c, s.expr); else rabbitFace(pp, c); } if (s.trash) trashHat(pp, c); if (s.kind === "pulis") pulisCap(pp, c); if ((s.kind as string) === "king") { if (!(c as any).back) beardK(pp, c, "#ece6d8"); if (((s as any).v ?? 0) !== 1) crownK(pp, c); /* v 1: the king without his crown */ } if ((s.kind as string) === "judge") { wigJ(pp, c); if (!(c as any).back) glasses(pp, c); } if ((s.kind as string) === "royalguard") morionK(pp, c, v % 4 === 0); if ((s.kind as string) === "peasant" && v % 2 === 1) scarfK(pp, c, ["#c8a070", "#a85a4a", "#6a8aa8", "#d8c8a0"][v % 4]); if (s.kind === "nurse") nurseCap(pp, c); if (s.kind === "yama" && v % 3 === 2) glasses(pp, c); if (s.kind === "host") spikes(pp, c); if ((s.kind as string) === "brix") spikes(pp, c); if ((s.kind as string) === "marco") { quiff(pp, c); earring(pp, c); } if ((s.kind as string) === "daniel") fringe(pp, c); if ((s.kind as string) === "gang" && v % 4 === 1) dyedSpikes(pp, c, "#c0392b"); { const sa = s as any, lv = sa.hurt ?? (sa.bruise ? 1 : 0); if (lv || sa.plaster) injury(pp, c, lv, !!(sa.plaster ?? sa.bruise)); } if ((s.kind as string) === "popoy") glasses(pp, c); if (s.kind === "lead" && v !== 5) cowlick(pp, c); if (s.shades || s.kind === "guard") shades(pp, c); if (s.kind === "guard") earpiece(pp, c); if (s.kind === "cashier") visor(pp, c); if ((s.kind as string) === "mama2") earrings(pp, c); if (s.kind === "pol" && v % 2) glasses(pp, c); if (s.bandage) bandage(pp, c); if (s.kind === "flyer") curlers(pp, c); if (s.kind === "monster" && !s.mouthK && s.expr !== "shout" && s.expr !== "shock") fangs(pp, c); if (s.kind === "fire") headband(pp, c); if (s.kind === "lola") glasses(pp, c); if ((s.kind as string) === "prof" || (s.kind as string) === "mathw" || (s.kind as string) === "sci") glasses(pp, c); if ((s.kind as string) === "mathw") pencilEar(pp, c); if (s.kind === "griller") headband(pp, c); if (s.kind === "tanod" && pose === "point") whistle(pp, c); ofwHead(pp, c, s); },
    heldBack: (pp, c) => { if (s.kind === "rabbit") rabbitTail(pp, c); if ((s.kind as string) === "angela" && v % 3 === 2) veilBack(pp, c); if (s.cape || s.kind === "flyer" || (s.kind as string) === "king") capeBack(pp, c, s.kind === "flyer" ? "#d83a2a" : (s.kind as string) === "king" ? "#8a1222" : "#e83a3a"); },
    torso: (pp, c) => { pirateTorso(pp, c, s); ofwTorso(pp, c, s); if ((s as any).grime) grimeBody(pp, c as any, (s as any).grime, s.seed); { const kk = s.kind as string; if (kk === "bea" && v % 4 === 0) ribbon(pp, c); if (kk === "bea" && v % 4 === 3) { collarPolo(pp, c, "#d8282e"); nameTag2(pp, c, "BEA"); } if (kk === "gerald") tie(pp, c);
        if (kk === "lead" && v === 8) { grease(pp, c); nameTag2(pp, c, "TALYER", "#f4f0e2"); } if (kk === "lead" && v === 9) collarPolo(pp, c, "#1f7a6a"); if (kk === "lead" && v === 10) barongPlain(pp, c, false); if (kk === "lead" && v === 11) { barongPlain(pp, c, false); rosePin(pp, c); } if (kk === "adrian") { if (v % 2) { suit(pp, c); rosePin(pp, c); } else teeNeck(pp, c); } if (kk === "angela") { if (v % 3 === 2) gownTrim(pp, c); else angNeck(pp, c); } if (kk === "liza") prGown(pp, c); if (kk === "mgr") mgrVest(pp, c); if (kk === "tonyo") grease(pp, c); } if (s.kind === "rabbit") { const k3 = v % 3; if (k3 === 1) rabbitJacket(pp, c); else if (k3 === 2) rabbitSuitM(pp, c); else rabbitSuit(pp, c); } if (s.kind === "yama") { if (v % 3 === 0) tie(pp, c); else if (v % 3 === 1) sootShirt(pp, c); } if (s.kind === "boss") { const k3 = v % 3; if (k3 === 0) { barongPlain(pp, c, false); goldChain(pp, c); } else if (k3 === 1) bizSuit(pp, c); else presoShirt(pp, c); } if (s.kind === "kiko") kikoShirt(pp, c, v % 2 === 1); if (s.kind === "pulis") pulisShirt(pp, c); if (s.kind === "dealer") dealerVest(pp, c); if (s.cape) { pp.ell(c.tcx - 0.45 * c.T.a, c.chin + 0.06 * c.HH, 7 * c.u, 5 * c.u, "#e83a3a", 2 * c.u); pp.ell(c.tcx + 0.45 * c.T.a, c.chin + 0.06 * c.HH, 7 * c.u, 5 * c.u, "#e83a3a", 2 * c.u); }
      if (s.kind === "lead" && v === 1) { const { tcx, chin, HH, u } = c, y = chin + 0.07 * HH; for (const sd of [-1, 1]) pp.poly([[tcx, y], [tcx + sd * 9 * u, y - 5.5 * u], [tcx + sd * 9 * u, y + 5.5 * u]], "#e8405a", 1.6 * u); pp.dot(tcx, y, 2.6 * u, "#c02a44"); }
      if ((s.kind as string) === "king") ermineK(pp, c); if ((s.kind as string) === "judge" && !(c as any).back) judgeBands(pp, c); if ((s.kind as string) === "royalguard") tabardK(pp, c); if ((s.kind as string) === "prof") cardigan(pp, c); if ((s.kind as string) === "sci") labCoat(pp, c); if ((s.kind as string) === "lucas") hoodieL(pp, c); if ((s.kind as string) === "mamaL") necklace(pp, c); if (s.kind === "monster") fur(pp, c); if (s.kind === "tindero") apron(pp, c); if (s.kind === "fire") flame(pp, c); if (s.kind === "mayor") barong(pp, c); if (s.kind === "pol") barongPlain(pp, c, true); if (s.kind === "guard") suit(pp, c); if (s.kind === "enforcer") enfVest(pp, c); if (s.kind === "crew") crewShirt(pp, c); if (s.kind === "cashier") nameTag(pp, c); if ((s.kind as string) === "mama2") necklace(pp, c); if (s.kind === "reporter") ribbon(pp, c); if (s.kind === "tanod") tanodVest(pp, c); if (s.kind === "griller") towel(pp, c); if (s.kind === "lead" && v !== 2 && v !== 5 && v < 8) leadShirt(pp, c); if ((s.kind === "lead" && v === 2) || (s.kind as string) === "popoy" || ((s.kind as string) === "stud" && v < 10 && v % 2 === 0)) schoolTie(pp, c); if ((s.kind as string) === "stud" && v < 10 && v % 2 === 1) ribbon(pp, c); if ((s.kind as string) === "brix") varsity(pp, c); if ((s.kind as string) === "marco") openJacket(pp, c); if ((s.kind as string) === "daniel") hoodie(pp, c); if ((s.kind as string) === "gang" && v % 4 === 2) jersey(pp, c); if ((s.kind as string) === "gang" && v % 4 === 1) schoolTie(pp, c); if (s.kind === "city" && (s.v ?? 0) % 6 === 0) tie(pp, c); if (s.kind === "city" && (s.v ?? 0) % 6 === 3) riderJacket(pp, c); if (s.kind === "city" && (s.v ?? 0) % 6 === 5) ribbon(pp, c); },
    held: (pp, c) => {
      const u = c.u; HANDS.L = pp.P(c.handL[0], c.handL[1]); HANDS.R = pp.P(c.handR[0], c.handR[1]); const eL = (c as any).elL, eR = (c as any).elR; if (eL) ELB.L = pp.P(eL[0], eL[1]); if (eR) ELB.R = pp.P(eR[0], eR[1]); if (mir) { const tmp = HANDS.L; HANDS.L = HANDS.R; HANDS.R = tmp; }
      if (pose === "tongs") { pp.stroke([[c.handR[0], c.handR[1]], [c.handR[0] + 0.45 * c.HH, c.handR[1] + 0.12 * c.HH]], 3 * u, "#9aa0a8"); (STYLE.detail === "rich" ? richHand(pp, c.handR[0], c.handR[1], u, o.skin ?? "#ffffff") : pp.dot(c.handR[0], c.handR[1], 5.5 * u)); }
      if (s.baby) baby(pp, c, !!s.babyCry); if (s.kind === "boss" && v % 3 !== 2) goldWatch(pp, c); if ((s.kind as string) === "gerald") goldWatch(pp, c);
      if (pose === "thumbs") { pp.poly([[c.handR[0] - 3 * u, c.handR[1]], [c.handR[0] - 3 * u, c.handR[1] - 16 * u], [c.handR[0] + 4 * u, c.handR[1] - 16 * u], [c.handR[0] + 4 * u, c.handR[1]]], INK, 0); }
    },
    top: (pp, c) => {
      const u = c.u, crownY = c.chin - 2.0 * (c.HH / 2) * 1.0;
      if (pose === "kawali") wok(pp, (c.handL[0] + c.handR[0]) / 2, Math.min(c.handL[1], c.handR[1]) + 4 * u, 0.62 * c.HH, u);
      if (pose === "banyera") basin(pp, (c.handL[0] + c.handR[0]) / 2, Math.min(c.handL[1], c.handR[1]) + 6 * u, 0.6 * c.HH, u, s.fishIn ?? 3);
      if (pose === "kawali" || pose === "banyera") { (STYLE.detail === "rich" ? richHand(pp, c.handL[0], c.handL[1], u, o.skin ?? "#ffffff") : pp.dot(c.handL[0], c.handL[1], 5.5 * u)); (STYLE.detail === "rich" ? richHand(pp, c.handR[0], c.handR[1], u, o.skin ?? "#ffffff") : pp.dot(c.handR[0], c.handR[1], 5.5 * u)); }
      if (pose === "payong") { umbrella(pp, c.handR[0], c.handR[1], 0.78 * c.HH, u); (STYLE.detail === "rich" ? richHand(pp, c.handR[0], c.handR[1], u, o.skin ?? "#ffffff") : pp.dot(c.handR[0], c.handR[1], 5.5 * u)); }
      if (pose === "mega") megaphone(pp, c, 300 + 10 * u * (c.facing || 1), c.chin - 0.29 * c.HH);
      if (pose === "shh") { const [hx, hy] = c.handR; pp.ell(hx, hy + 2 * u, 7.5 * u, 6.5 * u, "#ffffff", 2.2 * u); pp.stroke([[hx + 1 * u, hy - 2 * u], [hx + 1.5 * u, hy - 20 * u]], 8 * u, INK); pp.stroke([[hx + 1 * u, hy - 2 * u], [hx + 1.5 * u, hy - 20 * u]], 4.6 * u, "#ffffff"); }
      void crownY;
    },
  });
  if (bOn) g.restore();
  const bs = o.body ?? STYLE.body, crown = crownOf(o.build ?? "adult", s.seed, s.facing, s.mode ?? "stand", bs), crownStand = crownOf(o.build ?? "adult", s.seed, s.facing, "stand", bs);
  FA.from = null; FA.k = 1; FA.open = -1; FA.wide = 0.5;
  return { cv, crown, crownStand, hands: HANDS, elbows: ELB, head: HEAD };
};

/** the outfit a spec draws with (the rig solver needs its build) */
export const outfitOfSpec = (s: CharSpec) => outfit(s);
