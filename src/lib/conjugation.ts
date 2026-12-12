import type { Word } from '../types';

/** Osoby (PT-PT, bez „vós“) a jejich pořadí v tabulce. */
export const PERSONS = ['eu', 'tu', 'ele / ela / você', 'nós', 'eles / elas / vocês'] as const;
const REFLEXIVE = ['me', 'te', 'se', 'nos', 'se'] as const;

type Forms = [string, string, string, string, string];

/** Nepravidelná slovesa: přítomný čas (indikativ) pro eu, tu, ele, nós, eles. Klíč je infinitiv bez „-se“. */
const IRREGULAR: Record<string, { forms: Forms; tip: string }> = {
  ser: { forms: ['sou', 'és', 'é', 'somos', 'são'], tip: 'Trvalé vlastnosti, povolání, původ („Sou checo.“).' },
  estar: { forms: ['estou', 'estás', 'está', 'estamos', 'estão'], tip: 'Stav a místo („Estou cansado.“). Hlídej přízvuky: estás, está, estão.' },
  ter: { forms: ['tenho', 'tens', 'tem', 'temos', 'têm'], tip: 'Pozor: ele tem [tej], ale eles têm [tejej] (přízvuk ^ jen v množném čísle).' },
  ir: { forms: ['vou', 'vais', 'vai', 'vamos', 'vão'], tip: 'Úplně jiný kmen než v infinitivu. „Vamos“ znamená i „pojďme“.' },
  vir: { forms: ['venho', 'vens', 'vem', 'vimos', 'vêm'], tip: 'Podobné jako ter: ele vem, eles vêm. „Vimos“ je i minulý čas od ver, rozliší se z kontextu.' },
  fazer: { forms: ['faço', 'fazes', 'faz', 'fazemos', 'fazem'], tip: 'Nepravidelné je jen „eu faço“ a 3. osoba „faz“.' },
  dizer: { forms: ['digo', 'dizes', 'diz', 'dizemos', 'dizem'], tip: 'Nepravidelné je jen „eu digo“ a 3. osoba „diz“.' },
  dar: { forms: ['dou', 'dás', 'dá', 'damos', 'dão'], tip: 'Krátké tvary s přízvukem: dás, dá, dão.' },
  ver: { forms: ['vejo', 'vês', 'vê', 'vemos', 'veem'], tip: 'Pozor na „eles veem“ (dvě e) a přízvuky vês, vê.' },
  ler: { forms: ['leio', 'lês', 'lê', 'lemos', 'leem'], tip: 'Stejný vzor jako ver: eu leio, eles leem.' },
  poder: { forms: ['posso', 'podes', 'pode', 'podemos', 'podem'], tip: 'Nepravidelné je jen „eu posso“.' },
  querer: { forms: ['quero', 'queres', 'quer', 'queremos', 'querem'], tip: 'Pozor: ele quer (bez -e).' },
  sair: { forms: ['saio', 'sais', 'sai', 'saímos', 'saem'], tip: 'Před -o se objeví „i“: eu saio. Nós saímos má přízvuk.' },
  perder: { forms: ['perco', 'perdes', 'perde', 'perdemos', 'perdem'], tip: 'Nepravidelné je jen „eu perco“ (d → c).' },
  conhecer: { forms: ['conheço', 'conheces', 'conhece', 'conhecemos', 'conhecem'], tip: 'Před -o se c mění na ç: eu conheço.' },
  oferecer: { forms: ['ofereço', 'ofereces', 'oferece', 'oferecemos', 'oferecem'], tip: 'Před -o se c mění na ç: eu ofereço.' },
  adormecer: { forms: ['adormeço', 'adormeces', 'adormece', 'adormecemos', 'adormecem'], tip: 'Před -o se c mění na ç: eu adormeço.' },
  esquecer: { forms: ['esqueço', 'esqueces', 'esquece', 'esquecemos', 'esquecem'], tip: 'Před -o se c mění na ç: eu esqueço.' },
  seguir: { forms: ['sigo', 'segues', 'segue', 'seguimos', 'seguem'], tip: 'V „eu“ se e mění na i: sigo. Stejně conseguir.' },
  conseguir: { forms: ['consigo', 'consegues', 'consegue', 'conseguimos', 'conseguem'], tip: 'V „eu“ se e mění na i: consigo (jako seguir).' },
  sugerir: { forms: ['sugiro', 'sugeres', 'sugere', 'sugerimos', 'sugerem'], tip: 'V „eu“ se e mění na i: sugiro.' },
  divertir: { forms: ['divirto', 'divertes', 'diverte', 'divertimos', 'divertem'], tip: 'V „eu“ se e mění na i: divirto-me.' },
  despedir: { forms: ['despeço', 'despedes', 'despede', 'despedimos', 'despedem'], tip: 'V „eu“ se d mění na ç: despeço-me.' },
  dormir: { forms: ['durmo', 'dormes', 'dorme', 'dormimos', 'dormem'], tip: 'V „eu“ se o mění na u: durmo.' },
  planear: { forms: ['planeio', 'planeias', 'planeia', 'planeamos', 'planeiam'], tip: 'Slovesa na -ear přidávají v kmeni „i“ (eu planeio, eles planeiam), v nós je nemají.' },
  passear: { forms: ['passeio', 'passeias', 'passeia', 'passeamos', 'passeiam'], tip: 'Slovesa na -ear přidávají v kmeni „i“ (eu passeio, eles passeiam), v nós je nemají.' },
};

const ENDINGS: Record<string, Forms> = {
  ar: ['o', 'as', 'a', 'amos', 'am'],
  er: ['o', 'es', 'e', 'emos', 'em'],
  ir: ['o', 'es', 'e', 'imos', 'em'],
};
const PATTERN_TIP: Record<string, string> = {
  ar: 'Pravidelné sloveso na -ar: kmen + -o, -as, -a, -amos, -am.',
  er: 'Pravidelné sloveso na -er: kmen + -o, -es, -e, -emos, -em.',
  ir: 'Pravidelné sloveso na -ir: kmen + -o, -es, -e, -imos, -em.',
};

export interface Conjugation {
  infinitive: string;
  regular: boolean;
  tip: string;
  rows: { person: string; form: string }[];
}

/** Rozloží např. „lembrar-se de“ na základ, zvratnost a předložku. */
const parse = (pt: string): { base: string; reflexive: boolean; prep: string } | null => {
  const m = /^([a-zçãõáéíóúâêô]+)(-se)?(?: (de|a))?$/.exec(pt);
  return m ? { base: m[1]!, reflexive: !!m[2], prep: m[3] ?? '' } : null;
};

const withReflexive = (form: string, i: number): string => {
  if (i === 3) return `${form.slice(0, -1)}-nos`; // nós: levantamos → levantamo-nos
  return `${form}-${REFLEXIVE[i]}`;
};

/** Časování v přítomném čase pro slovíčko, které je sloveso v infinitivu; jinak null. */
export const conjugate = (w: Word): Conjugation | null => {
  if (w.pos !== 'verb') return null;
  const p = parse(w.pt);
  if (!p) return null;
  const kind = /(ar|er|ir)$/.exec(p.base)?.[1];
  if (!kind) return null; // např. „foi“, „falarei“ – tvary, ne infinitiv
  const irr = IRREGULAR[p.base];
  let forms: Forms;
  if (irr) forms = irr.forms;
  else {
    const stem = p.base.slice(0, -2);
    forms = ENDINGS[kind]!.map((e) => stem + e) as Forms;
  }
  const rows = forms.map((f, i) => {
    const form = p.reflexive ? withReflexive(f, i) : f;
    return { person: PERSONS[i]!, form: p.prep ? `${form} ${p.prep}` : form };
  });
  const tip = irr ? irr.tip : PATTERN_TIP[kind]!;
  return { infinitive: w.pt, regular: !irr, tip: p.reflexive ? `${tip} Zvratné: zájmeno -me, -te, -se, -nos, -se se v evropské portugalštině píše za sloveso se spojovníkem.` : tip, rows };
};
