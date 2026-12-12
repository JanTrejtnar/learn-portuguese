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

/** Pretérito perfeito (jednoduchý minulý čas): nepravidelné kmeny. */
const PERFECT_IRREGULAR: Record<string, Forms> = {
  ser: ['fui', 'foste', 'foi', 'fomos', 'foram'],
  ir: ['fui', 'foste', 'foi', 'fomos', 'foram'],
  estar: ['estive', 'estiveste', 'esteve', 'estivemos', 'estiveram'],
  ter: ['tive', 'tiveste', 'teve', 'tivemos', 'tiveram'],
  fazer: ['fiz', 'fizeste', 'fez', 'fizemos', 'fizeram'],
  dizer: ['disse', 'disseste', 'disse', 'dissemos', 'disseram'],
  dar: ['dei', 'deste', 'deu', 'demos', 'deram'],
  ver: ['vi', 'viste', 'viu', 'vimos', 'viram'],
  ler: ['li', 'leste', 'leu', 'lemos', 'leram'],
  poder: ['pude', 'pudeste', 'pôde', 'pudemos', 'puderam'],
  querer: ['quis', 'quiseste', 'quis', 'quisemos', 'quiseram'],
  vir: ['vim', 'vieste', 'veio', 'viemos', 'vieram'],
  sair: ['saí', 'saíste', 'saiu', 'saímos', 'saíram'],
};
const PERFECT_TIPS: Record<string, string> = {
  ser: 'Ser a ir mají v minulém čase stejné tvary (fui, foste, foi…). Rozliší se podle smyslu věty.',
  ir: 'Ir a ser mají v minulém čase stejné tvary (fui, foste, foi…). Rozliší se podle smyslu věty.',
  vir: 'Ele veio, eles vieram. Pozor na záměnu: „vim“ (přišel jsem) a „vi“ (viděl jsem).',
  poder: 'Ele pôde má na rozdíl od přítomného „pode“ přízvuk.',
};

/** Imperfeito (opakovaný / trvající děj v minulosti): jen tři nepravidelná slovesa. */
const IMPERFECT_IRREGULAR: Record<string, Forms> = {
  ser: ['era', 'eras', 'era', 'éramos', 'eram'],
  ter: ['tinha', 'tinhas', 'tinha', 'tínhamos', 'tinham'],
  vir: ['vinha', 'vinhas', 'vinha', 'vínhamos', 'vinham'],
};

const PERFECT_ENDINGS: Record<string, Forms> = {
  ar: ['ei', 'aste', 'ou', 'ámos', 'aram'],
  er: ['i', 'este', 'eu', 'emos', 'eram'],
  ir: ['i', 'iste', 'iu', 'imos', 'iram'],
};
const FUTURE_STEM: Record<string, string> = { fazer: 'far', dizer: 'dir' };
const FUTURE_ENDINGS = ['ei', 'ás', 'á', 'emos', 'ão'] as const;
/** Slovesa, která se používají jen ve 3. osobě. */
const ONLY_THIRD = new Set(['acontecer']);

export interface Tense {
  id: 'present' | 'perfect' | 'imperfect' | 'future';
  label: string;
  regular: boolean;
  tip: string;
  rows: { person: string; form: string }[];
}

export interface Conjugation {
  infinitive: string;
  tenses: Tense[];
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

/** Spojení: tvar + případné zvratné zájmeno + předložka. */
const finish = (forms: string[], reflexive: boolean, prep: string, only3: boolean, mesoclisis: boolean): Tense['rows'] =>
  forms
    .map((f, i) => ({ i, f }))
    .filter(({ i }) => !only3 || i === 2 || i === 4)
    .map(({ i, f }) => {
      let form = f;
      if (reflexive) form = mesoclisis ? mesoclitic(f, i) : withReflexive(f, i);
      return { person: PERSONS[i]!, form: prep ? `${form} ${prep}` : form };
    });

/** Budoucí čas zvratných sloves: levantar-me-ei (zájmeno vložené doprostřed). */
const mesoclitic = (form: string, i: number): string => {
  const ending = FUTURE_ENDINGS[i]!;
  const inf = form.slice(0, form.length - ending.length);
  return `${inf}-${REFLEXIVE[i]}-${ending}`;
};

/** Přítomný, minulý (perfeito, imperfeito) a budoucí čas pro sloveso v infinitivu; jinak null. */
export const conjugate = (w: Word): Conjugation | null => {
  if (w.pos !== 'verb') return null;
  const p = parse(w.pt);
  if (!p) return null;
  const kind = /(ar|er|ir)$/.exec(p.base)?.[1];
  if (!kind) return null; // např. „foi“, „falarei“ – tvary, ne infinitiv
  const only3 = ONLY_THIRD.has(p.base);
  const stem = p.base.slice(0, -2);
  const refNote = p.reflexive ? ' Zvratné zájmeno (me, te, se, nos, se) se píše za sloveso se spojovníkem.' : '';

  const irr = IRREGULAR[p.base];
  const present = irr ? irr.forms : (ENDINGS[kind]!.map((e) => stem + e) as Forms);

  const perfIrr = PERFECT_IRREGULAR[p.base];
  let perfect: string[];
  if (perfIrr) perfect = perfIrr;
  else {
    perfect = PERFECT_ENDINGS[kind]!.map((e, i) => {
      // eu -ar: pravopisné změny (chegar → cheguei, tocar → toquei, dançar → dancei)
      if (kind === 'ar' && i === 0) {
        if (stem.endsWith('g')) return `${stem}uei`;
        if (stem.endsWith('c')) return `${stem.slice(0, -1)}quei`;
        if (stem.endsWith('ç')) return `${stem.slice(0, -1)}cei`;
      }
      return stem + e;
    });
  }

  const impIrr = IMPERFECT_IRREGULAR[p.base];
  const imperfect = impIrr ?? (kind === 'ar'
    ? ['ava', 'avas', 'ava', 'ávamos', 'avam'].map((e) => stem + e)
    : ['ia', 'ias', 'ia', 'íamos', 'iam'].map((e) => stem + e));

  const fStem = FUTURE_STEM[p.base] ?? p.base;
  const future = FUTURE_ENDINGS.map((e) => fStem + e);

  const tenses: Tense[] = [
    { id: 'present', label: 'Přítomný čas', regular: !irr, tip: (irr ? irr.tip : PATTERN_TIP[kind]!) + refNote, rows: finish(present, p.reflexive, p.prep, only3, false) },
    {
      id: 'perfect', label: 'Minulý čas (perfeito)', regular: !perfIrr,
      tip: (perfIrr ? (PERFECT_TIPS[p.base] ?? 'Nepravidelný kmen a zvláštní koncovky. Nauč se tvary nazpaměť.') : `Jednorázový, dokončený děj („včera jsem mluvil“). Koncovky -${kind}: ${PERFECT_ENDINGS[kind]!.join(', ')}.${kind === 'ar' ? ' Pozor: nós falámos má přízvuk, v přítomném čase je falamos bez něj.' : ''}`) + refNote,
      rows: finish(perfect, p.reflexive, p.prep, only3, false),
    },
    {
      id: 'imperfect', label: 'Minulý čas (imperfeito)', regular: !impIrr,
      tip: 'Opakovaný nebo trvající děj v minulosti („dřív jsem bydlel“, „když jsem byl malý“).' + (impIrr ? ' Nepravidelné sloveso.' : '') + refNote,
      rows: finish(imperfect, p.reflexive, p.prep, only3, false),
    },
    {
      id: 'future', label: 'Budoucí čas', regular: !FUTURE_STEM[p.base],
      tip: (FUTURE_STEM[p.base] ? `Nepravidelný kmen: ${fStem}- (místo ${p.base}).` : 'Infinitiv + -ei, -ás, -á, -emos, -ão.') + ' V mluvené řeči se budoucnost často nahrazuje „ir + infinitiv“ („vou comer“).' + (p.reflexive ? ' Zvratné zájmeno se u budoucího času vkládá doprostřed: levantar-me-ei.' : ''),
      rows: finish(future, p.reflexive, p.prep, only3, true),
    },
  ];
  return { infinitive: w.pt, tenses };
};
