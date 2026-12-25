export type Op = '+' | '-' | '×';

export interface Problem {
  a: number;
  b: number;
  op: Op;
  answer: number;
}

/** 0 以上 1 未満を返す乱数関数。テストで差し替えられるよう引数で受け取る。 */
export type Rand = () => number;

export interface Level {
  id: string;
  title: string;
  example: string;
  /** この段階で出せる問題すべて */
  all: () => Problem[];
}

const add = (a: number, b: number): Problem => ({ a, b, op: '+', answer: a + b });
const sub = (a: number, b: number): Problem => ({ a, b, op: '-', answer: a - b });
const mul = (a: number, b: number): Problem => ({ a, b, op: '×', answer: a * b });

/** 1〜9 の 2 つの数の組み合わせのうち、条件に合うものすべてを作る */
function pairs(make: (a: number, b: number) => Problem, keep: (p: Problem) => boolean): Problem[] {
  const list: Problem[] = [];
  for (let a = 1; a <= 9; a++) {
    for (let b = 1; b <= 9; b++) {
      const p = make(a, b);
      if (keep(p)) list.push(p);
    }
  }
  return list;
}

export const LEVELS: Level[] = [
  {
    id: 'add',
    title: 'たしざん１',
    example: '3 + 4',
    all: () => pairs(add, (p) => p.answer <= 9),
  },
  {
    id: 'sub',
    title: 'ひきざん１',
    example: '8 − 5',
    all: () => pairs(sub, (p) => p.answer >= 0),
  },
  {
    id: 'carry',
    title: 'たしざん２',
    example: '7 + 6',
    all: () => pairs(add, (p) => p.answer >= 10),
  },
  {
    id: 'sub10',
    title: 'ひきざん２',
    example: '10 − 3',
    // 10 − 1 〜 10 − 9 の 9 通り。1 回分は 9 問になる（makeRound は数が足りなければ全部を返す）
    all: () => Array.from({ length: 9 }, (_, i) => sub(10, i + 1)),
  },
];

export function findLevel(id: string): Level | undefined {
  return LEVELS.find((l) => l.id === id);
}

/** pool からランダムに count 個を選ぶ（同じものは選ばない）。pool が少なければ全部を混ぜて返す。 */
function pick<T>(pool: T[], count: number, rand: Rand): T[] {
  const list = [...pool];
  // フィッシャー–イェーツで先頭 count 個だけ混ぜる
  for (let i = 0; i < Math.min(count, list.length); i++) {
    const j = i + Math.floor(rand() * (list.length - i));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list.slice(0, count);
}

/** 1 回分の問題を作る。同じ問題は出さない。出せる問題が count より少なければ、その全部を出す。 */
export function makeRound(level: Level, count = 10, rand: Rand = Math.random): Problem[] {
  return pick(level.all(), count, rand);
}

export const OP_LABEL: Record<Op, string> = { '+': '+', '-': '−', '×': '×' };

// ---- 九九（かけざん） ----

/** じゅんばん: のぼり（×1→×9）・くだり（×9→×1）・ばらばら */
export type KukuOrder = 'up' | 'down' | 'random';

export const KUKU_ORDER_LABEL: Record<KukuOrder, string> = {
  up: 'のぼり',
  down: 'くだり',
  random: 'ばらばら',
};

/** 九九の 1 回分の設定。dans は 1〜9 の小さい順で重なりなし */
export interface KukuSetting {
  dans: number[];
  order: KukuOrder;
}

/** だん 2 つ以上のときの問題数 */
export const KUKU_MIXED_COUNT = 10;

/** 1〜9 のだんのすべての問題（81 通り） */
export function allKuku(): Problem[] {
  return pairs(mul, () => true);
}

/**
 * 九九の 1 回分を作る。
 * だん 1 つ: そのだんの 9 問を、のぼり／くだり／ばらばらで。
 * だん 2 つ以上: 選んだだんの問題から、重なりなしでばらばらに 10 問（じゅんばんは使わない）。
 */
export function makeKukuRound(setting: KukuSetting, rand: Rand = Math.random): Problem[] {
  const { dans, order } = setting;
  const pool = dans.flatMap((a) => Array.from({ length: 9 }, (_, i) => mul(a, i + 1)));
  if (dans.length >= 2) return pick(pool, KUKU_MIXED_COUNT, rand);
  if (order === 'up') return pool;
  if (order === 'down') return pool.reverse();
  return pick(pool, pool.length, rand);
}

const isOrder = (v: unknown): v is KukuOrder => v === 'up' || v === 'down' || v === 'random';

/** URL のクエリの dan（例: "2,3,5"）を、1〜9 の小さい順・重なりなしのリストにする。正しくなければ undefined */
export function parseDans(dan: string | undefined | null): number[] | undefined {
  if (!dan) return undefined;
  const parts = dan.split(',');
  if (!parts.every((p) => /^[1-9]$/.test(p))) return undefined;
  return [...new Set(parts.map(Number))].sort((x, y) => x - y);
}

/**
 * URL のクエリ（dan・order）から九九の設定を作る。正しくなければ undefined。
 * だん 2 つ以上のときの order は使わないので、なくても、ほかの値でもよい（ばらばら扱い）。
 */
export function parseKuku(dan: string | undefined | null, order: string | undefined | null): KukuSetting | undefined {
  const dans = parseDans(dan);
  if (!dans) return undefined;
  if (dans.length >= 2) return { dans, order: 'random' };
  if (!isOrder(order)) return undefined;
  return { dans, order };
}

/** 出題画面の見出し: 「3のだん（のぼり）」「かけざん 2・3・5のだん」「かけざん ぜんぶのだん」 */
export function kukuTitle(setting: KukuSetting): string {
  const { dans, order } = setting;
  if (dans.length === 1) return `${dans[0]}のだん（${KUKU_ORDER_LABEL[order]}）`;
  if (dans.length === 9) return 'かけざん ぜんぶのだん';
  return `かけざん ${dans.join('・')}のだん`;
}

/** URL のクエリにする形（だん 1 つのときだけ order を入れる） */
export function kukuQuery(setting: KukuSetting): { dan: string; order?: KukuOrder } {
  return setting.dans.length === 1
    ? { dan: setting.dans.join(','), order: setting.order }
    : { dan: setting.dans.join(',') };
}
