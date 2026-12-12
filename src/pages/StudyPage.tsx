import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Loading } from '../components/Loading';
import { SessionBar } from '../components/SessionBar';
import { BottomBar, bigBtn } from '../components/BottomBar';
import { Celebrate } from '../components/Celebrate';
import { Flashcard } from '../components/Flashcard';
import { TypingQuestion, type Answer } from '../components/QuizQuestions';
import { hasInfo, WordInfo } from '../components/WordInfo';
import { VoiceWarning } from '../components/VoiceWarning';
import { allWords, getDeck, unlockedWords } from '../content';
import { speak, stopSpeaking, useVoicesReady } from '../lib/audio';
import { saveCard, saveDay, type DayStats, type Progress } from '../lib/db';
import { typingQuestion } from '../lib/quiz';
import { recallVariant } from '../lib/recall';
import { buildQueue, shuffled } from '../lib/queue';
import { useStudySettings } from '../lib/settings';
import { dateKey, isHard, markKnown, schedule, type Rating } from '../lib/srs';
import { playChime, playCorrect, playWrong } from '../lib/sound';
import { useKeydown } from '../lib/useKeydown';
import { notifyProgress, toast } from '../lib/toast';
import { XP_GOAL_BONUS, awardXp, xpForRating } from '../lib/xp';
import { useProgress } from '../lib/useProgress';
import { href } from '../router';
import type { Word } from '../types';
import { NotFoundPage } from './NotFoundPage';

/** Po kolika zapomenutích se karta považuje za „pijavici“ a ukáže se jí vysvětlení. */
const LEECH_LAPSES = 4;

interface RatingDef { id: Rating; label: string; tone: string }
const ratings: RatingDef[] = [
  { id: 'again', label: 'Neznal jsem', tone: 'bg-flag-600 text-white hover:bg-flag-500' },
  { id: 'good', label: 'Znal jsem', tone: 'bg-brand-600 text-white hover:bg-brand-500' },
];

export const StudyPage = ({ deckId, mode }: { deckId: string; mode: 'srs' | 'free' }) => {
  const hardDeck = deckId === 'hard';
  const deck = hardDeck ? { id: 'hard', title: 'Těžká slovíčka', words: [] as Word[] } : getDeck(deckId);
  const progress = useProgress();
  const voicesReady = useVoicesReady();
  if (!deck) return <NotFoundPage />;
  // Počkáme na načtení hlasů, aby se hned první karta přečetla.
  if (!progress || !voicesReady) return <Loading />;
  return <Session key={`${mode}-${deckId}`} title={deck.title} deckId={deckId} words={hardDeck ? unlockedWords(progress.tests).filter((w) => isHard(progress.cards.get(w.id))) : deckId === 'all' ? unlockedWords(progress.tests) : deck.words} mode={mode} progress={progress} />;
};

interface SessionProps {
  title: string;
  deckId: string;
  words: Word[];
  mode: 'srs' | 'free';
  progress: Progress;
}

const Session = ({ deckId, words, mode, progress }: SessionProps) => {
  const [settings] = useStudySettings();
  const srs = mode === 'srs';
  /** Těžká slovíčka: projíždí se celý balíček každý den bez ohledu na termín; plán mění jen „Neznal jsem“ a „Už umím“. */
  const hardDeck = deckId === 'hard';
  const cards = useRef(progress.cards); // průběžně aktualizovaný stav karet
  const days = useRef(progress.days);
  const [bonusNew, setBonusNew] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);

  const initialQueue = (bonus: number): { queue: Word[]; dueCount: number; newCount: number } => {
    const now = Date.now();
    if (hardDeck) return { queue: shuffled(words), dueCount: words.length, newCount: 0 };
    if (!srs) return { queue: settings.shuffle ? shuffled(words) : [...words], dueCount: 0, newCount: 0 };
    // Žádný denní limit: nová slova se nabízejí po dávkách, dokud nějaká zbývají.
    const allowance = settings.newPerDay + bonus;
    const { due, fresh } = buildQueue(words, cards.current, allowance, now, settings.shuffle);
    return { queue: [...due, ...fresh], dueCount: due.length, newCount: fresh.length };
  };

  const [init, setInit] = useState(() => initialQueue(0));
  const [queue, setQueue] = useState<Word[]>(init.queue);
  const [flipped, setFlipped] = useState(false);
  const introduced = useRef(new Set<string>()); // nové karty, které už uživatel viděl v „učím se“ kroku
  const [counts, setCounts] = useState<Record<Rating, number>>({ again: 0, hard: 0, good: 0, easy: 0 });
  const total = init.queue.length;
  const current = queue[0];
  // Nová karta se nejdřív jen ukáže (bez hodnocení); po prohlédnutí se vrátí na konec fronty už jako zkouška.
  const learning = srs && !!current && !cards.current.has(current.id) && !introduced.current.has(current.id);
  // Aktivní vybavování: u známých slov se místo otočení karty píše odpověď (nebo diktát).
  const [recallAns, setRecallAns] = useState<Answer | null>(null);
  const [noTyping, setNoTyping] = useState(false);
  const variant = srs && !noTyping && current && !learning ? recallVariant(current, cards.current.get(current.id), settings.recall, dateKey(Date.now())) : null;
  const recallQ = useMemo(() => (variant && current ? typingQuestion(current, allWords(), variant, `r-${current.id}`) : null), [current?.id, variant]);
  const done = useMemo(() => total - new Set(queue.map((w) => w.id)).size, [queue, total]);
  const unseenLeft = words.filter((w) => !cards.current.has(w.id)).length;

  // Výslovnost se přehraje jednou, když se portugalština poprvé objeví (otočení karty ji nepouští znovu).
  const ptVisible = settings.direction === 'pt-cs' || flipped || learning;
  useEffect(() => {
    if (current && !variant && ptVisible) speak(current.pt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.id, ptVisible, !!variant]);
  useEffect(() => stopSpeaking, []);

  // Pojistka proti dvojímu hodnocení téže karty (dva rychlé stisky před překreslením).
  const locked = useRef(false);
  locked.current = false; // při každém překreslení se odemkne
  useEffect(() => {
    if (recallAns) (recallAns.correct ? playCorrect : playWrong)();
  }, [recallAns]);
  const rate = (r: Rating, fromRecall = false, known = false) => {
    if (!current || (!flipped && !fromRecall && !known) || locked.current) return;
    locked.current = true;
    const now = Date.now();
    if (srs) {
      const prev = cards.current.get(current.id);
      // V balíčku těžkých slov dobré odpovědi plán neposouvají (ať se interval nenafukuje denním opakováním).
      if (known || !hardDeck || r === 'again') {
        const next = known ? markKnown(prev, current.id, now) : schedule(prev, current.id, r, now);
        cards.current.set(current.id, next);
        void saveCard(next);
      }
      const key = dateKey(now);
      const day: DayStats = { ...(days.current.get(key) ?? { date: key, reviews: 0, again: 0, newCards: 0 }) };
      day.reviews += 1;
      if (r === 'again') day.again += 1;
      if (!prev) day.newCards += 1;
      days.current.set(key, day);
      const award = awardXp(days.current, now, xpForRating[r], settings.dailyGoal);
      days.current.set(key, award.day);
      void saveDay(award.day);
      setSessionXp((x) => x + award.gained);
      if (award.goalJustReached) toast({ emoji: '🎯', title: `Denní cíl splněn! +${XP_GOAL_BONUS} XP` });
      notifyProgress();
    }
    setCounts((c) => ({ ...c, [r]: c[r] + 1 }));
    // „Znovu“ vrátí kartu na konec dnešní fronty (do SRS se zapíše i termín za 10 min).
    setQueue((q) => (r === 'again' ? [...q.slice(1), q[0]!] : q.slice(1)));
    if (queue.length === 1 && r !== 'again') playChime(); // poslední karta: fanfára přímo z klepnutí (iOS)
    setFlipped(false);
    setRecallAns(null);
  };

  const skipKnown = () => rate('good', false, true);

  const learnNext = () => {
    if (!current) return;
    introduced.current.add(current.id);
    setQueue((q) => [...q.slice(1), q[0]!]);
    setFlipped(false);
  };

  const restart = (bonus = bonusNew) => {
    const next = initialQueue(bonus);
    setInit(next);
    setQueue(next.queue);
    setFlipped(false);
    setCounts({ again: 0, hard: 0, good: 0, easy: 0 });
    setSessionXp(0);
    introduced.current = new Set();
  };

  const learnMore = () => {
    const bonus = bonusNew + 10;
    setBonusNew(bonus);
    restart(bonus);
  };

  useKeydown((e) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || e.metaKey || e.ctrlKey) return;
    if (variant) {
      if (e.key === 'Enter' && !e.repeat && recallAns) {
        e.preventDefault();
        rate(recallAns.correct ? 'good' : 'again', true);
      }
      return;
    }
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (learning) { learnNext(); return; }
      setFlipped((f) => (current ? !f : f));
    } else if (['1', '2'].includes(e.key)) {
      if (flipped && !learning) {
        const r = ratings[Number(e.key) - 1];
        if (r) rate(r.id);
      }
    }
    else if (e.key.toLowerCase() === 'p' && current) speak(current.pt);
  });

  const sessionDone = total > 0 && !current;
  const nothingToDo = total === 0;

  return (
    <div class="mx-auto max-w-xl">
      <SessionBar exitTo="/practice" confirm={!sessionDone && !nothingToDo} progress={total > 0 ? Math.min(1, done / total) : undefined}
        counter={total > 0 ? `${done} / ${total}` : undefined} note={srs ? 'Co jsi už ohodnotil(a), zůstane uložené.' : 'Volné procvičování se neukládá.'} />
      <VoiceWarning />

      {!srs && <p class="mb-3 text-xs text-muted">Volné procvičování (pokrok se neukládá)</p>}

      {hardDeck && total > 0 && <p class="mb-3 text-xs text-muted">Těžká slovíčka: zapomenutá nebo zatím nejistá. Projdi je klidně každý den. Až slovo zvládneš, tlačítko „Už umím“ ho z tohoto balíčku vyřadí.</p>}

      {srs && total > 0 && (
        <p class="mb-3 text-sm text-ink-soft">
          {init.dueCount > 0 && <>K opakování: <b>{init.dueCount}</b></>}{init.dueCount > 0 && init.newCount > 0 && ' · '}{init.newCount > 0 && <>nové: <b>{init.newCount}</b></>}
        </p>
      )}

      {current && variant && recallQ && (
        <div>
          <div class="rounded-3xl border border-line bg-surface p-5 shadow-soft">
            <TypingQuestion key={recallQ.id} q={recallQ} answer={recallAns} onAnswer={setRecallAns} />
          </div>
          {recallAns ? (
            <BottomBar tone={recallAns.correct ? 'right' : 'wrong'}>
              <p class="mb-2 font-bold">{recallAns.correct ? (recallAns.note ?? '✅ Správně!') : '❌ Zatím ne.'}</p>
              <button type="button" onClick={() => rate(recallAns.correct ? 'good' : 'again', true)} class={bigBtn}>Další</button>
            </BottomBar>
          ) : (
            <div class="mt-3 flex flex-wrap gap-x-4 gap-y-1">
              <button type="button" onClick={() => setNoTyping(true)} class="text-xs text-muted underline">Dnes bez psaní (jen otáčet karty)</button>
              <button type="button" onClick={skipKnown} class="text-xs text-muted underline">Už umím, odložit</button>
            </div>
          )}
        </div>
      )}

      {current && !variant && (
        <>
          <Flashcard key={current.id + (learning ? '-new' : '')} word={current} flipped={flipped || learning} direction={settings.direction} onFlip={() => setFlipped((f) => !f)} />
          {srs && flipped && (cards.current.get(current.id)?.lapses ?? 0) >= LEECH_LAPSES && (
            <div class="mt-3 rounded-xl border border-gold-400/60 bg-gold-400/10 p-3 text-sm">
              <p><b>Těžké slovíčko.</b> Zapomněl(a) ses ho už {cards.current.get(current.id)!.lapses}×. Zkus si ho spojit s obrázkem, vlastní větou nebo podobným českým slovem.</p>
              {hasInfo(current) && <div class="mt-2"><WordInfo word={current} /></div>}
            </div>
          )}
          {learning ? (
            <>
              <p class="mt-4 rounded-xl border border-gold-400/60 bg-gold-400/10 p-3 text-sm"><b>Nové slovíčko.</b> Prohlédni si ho a poslechni výslovnost. Za chvíli se tě na něj zeptám.</p>
              <BottomBar>
                <button type="button" onClick={learnNext} class={bigBtn}>Rozumím, dál</button>
                <button type="button" onClick={skipKnown} class="mt-2 w-full rounded-xl border border-line-strong px-4 py-2.5 text-sm font-semibold">Už umím, přeskočit na měsíc</button>
              </BottomBar>
            </>
          ) : flipped ? (
            <BottomBar>
              <div class="grid grid-cols-2 gap-2">
                {ratings.map((r) => (
                  <button key={r.id} type="button" onClick={() => rate(r.id)} class={`min-h-14 rounded-xl px-2 py-3 text-base font-bold shadow-soft ${r.tone}`}>
                    {r.label}
                  </button>
                ))}
              </div>
              {srs && <button type="button" onClick={skipKnown} class="mt-2 w-full text-sm text-muted underline">Už umím, odložit na měsíc</button>}
            </BottomBar>
          ) : (
            <BottomBar><button type="button" onClick={() => setFlipped(true)} class={bigBtn}>Otočit</button></BottomBar>
          )}
        </>
      )}

      {(sessionDone || nothingToDo) && (
        <div class="relative rounded-3xl border border-line bg-surface p-8 text-center">
          {sessionDone && <Celebrate full />}
          <div class="text-5xl" aria-hidden="true">{sessionDone ? '🎉' : '✅'}</div>
          <h2 class="mt-3 text-xl font-bold">{sessionDone ? 'Hotovo! Muito bem!' : 'Tady už máš všechno zopakované'}</h2>
          {sessionDone ? (
            counts.again + counts.good + counts.hard + counts.easy > 0 && (
              <p class="mt-2 text-sm text-ink-soft">Znal(a) jsi {counts.good + counts.hard + counts.easy} z {counts.again + counts.good + counts.hard + counts.easy} karet</p>
            )
          ) : (
            <p class="mt-2 text-sm text-ink-soft">Chceš si procvičit víc? Vyber, jak chceš pokračovat.</p>
          )}
          {srs && sessionXp > 0 && <p class="mt-2 text-sm font-semibold text-brand-700 dark:text-brand-100">+{sessionXp} XP ⭐</p>}
          <div class="mt-6 flex flex-col items-stretch gap-3 sm:flex-row sm:justify-center">
            {srs && unseenLeft > 0 && (
              <button type="button" onClick={learnMore} class="rounded-xl bg-brand-700 px-4 py-2.5 font-semibold text-white hover:bg-brand-600">
                Učit dalších {Math.min(10, unseenLeft)} nových
              </button>
            )}
            {!srs && (
              <button type="button" onClick={() => restart()} class="rounded-xl bg-brand-700 px-4 py-2.5 font-semibold text-white hover:bg-brand-600">Znovu celý balíček</button>
            )}
            {srs && (
              <a href={href(`/free/${deckId}`)} class={`rounded-xl px-4 py-2.5 font-semibold ${unseenLeft > 0 ? 'border border-line-strong' : 'bg-brand-700 text-white hover:bg-brand-600'}`}>Procvičit znovu</a>
            )}
            <a href={href('/quiz/quick')} class="rounded-xl border border-line-strong px-4 py-2.5 font-semibold">⚡ Rychlý kvíz</a>
          </div>
        </div>
      )}
    </div>
  );
};
