import {
  LEVELS,
  Problem,
  allKuku,
  findLevel,
  kukuQuery,
  kukuTitle,
  makeKukuRound,
  makeRound,
  parseKuku,
} from './problems';

const key = (p: Problem) => `${p.a}${p.op}${p.b}`;
const level = (id: string) => findLevel(id)!;

describe('問題の範囲', () => {
  it('たしざん１（くりあがらない）: 1けた + 1けた で、こたえが 9 いか', () => {
    const all = level('add').all();
    expect(all.length).toBe(36);
    for (const p of all) {
      expect(p.op).toBe('+');
      expect(p.a).toBeGreaterThanOrEqual(1);
      expect(p.b).toBeGreaterThanOrEqual(1);
      expect(p.answer).toBe(p.a + p.b);
      expect(p.answer).toBeLessThanOrEqual(9);
    }
  });

  it('ひきざん１: 1けた − 1けた で、こたえが マイナスに ならない', () => {
    const all = level('sub').all();
    expect(all.length).toBe(45);
    for (const p of all) {
      expect(p.op).toBe('-');
      expect(p.a).toBeLessThanOrEqual(9);
      expect(p.b).toBeGreaterThanOrEqual(1);
      expect(p.answer).toBe(p.a - p.b);
      expect(p.answer).toBeGreaterThanOrEqual(0);
    }
  });

  it('たしざん２（くりあがり あり）: 1けた + 1けた で、こたえが 10 いじょう', () => {
    const all = level('carry').all();
    expect(all.length).toBe(45);
    for (const p of all) {
      expect(p.op).toBe('+');
      expect(p.a).toBeLessThanOrEqual(9);
      expect(p.b).toBeLessThanOrEqual(9);
      expect(p.answer).toBeGreaterThanOrEqual(10);
    }
  });

  it('ひきざん２: 10 − 1けた の 9 とおり', () => {
    const all = level('sub10').all();
    expect(all.map(key)).toEqual(['10-1', '10-2', '10-3', '10-4', '10-5', '10-6', '10-7', '10-8', '10-9']);
    for (const p of all) expect(p.answer).toBe(10 - p.b);
  });
});

describe('メニューの名前', () => {
  it('ならびと 名前が たしざん１・ひきざん１・たしざん２・ひきざん２', () => {
    expect(LEVELS.map((l) => [l.id, l.title])).toEqual([
      ['add', 'たしざん１'],
      ['sub', 'ひきざん１'],
      ['carry', 'たしざん２'],
      ['sub10', 'ひきざん２'],
    ]);
  });
});

describe('makeRound', () => {
  const tens = LEVELS.filter((l) => l.id !== 'sub10').map((l) => [l.id, l] as const);
  it.each(tens)('%s: 10もん で、おなじ もんだいが ない', (_, lv) => {
    for (let n = 0; n < 500; n++) {
      const round = makeRound(lv);
      expect(round.length).toBe(10);
      expect(new Set(round.map(key)).size).toBe(10);
    }
  });

  it('ひきざん２: 9もん で、9 とおりが 1 かいずつ でる', () => {
    const orders = new Set<string>();
    for (let n = 0; n < 200; n++) {
      const round = makeRound(level('sub10'));
      expect(round.length).toBe(9);
      expect(new Set(round.map(key)).size).toBe(9);
      orders.add(round.map(key).join(','));
    }
    expect(orders.size).toBeGreaterThan(1);
  });

  it('乱数が いつも 0 でも 重ならない', () => {
    const round = makeRound(level('add'), 10, () => 0);
    expect(new Set(round.map(key)).size).toBe(10);
  });
});

describe('九九', () => {
  const dan = (a: number) => Array.from({ length: 9 }, (_, i) => `${a}×${i + 1}`);

  it('1〜9 の だん の 81 とおりで、こたえは かけざん', () => {
    const all = allKuku();
    expect(all.length).toBe(81);
    expect(new Set(all.map(key)).size).toBe(81);
    for (const p of all) {
      expect(p.op).toBe('×');
      expect(p.a).toBeGreaterThanOrEqual(1);
      expect(p.a).toBeLessThanOrEqual(9);
      expect(p.b).toBeGreaterThanOrEqual(1);
      expect(p.b).toBeLessThanOrEqual(9);
      expect(p.answer).toBe(p.a * p.b);
    }
  });

  it('だん 1 つ・のぼり: 3×1 から 3×9 の じゅんに 9もん', () => {
    expect(makeKukuRound({ dans: [3], order: 'up' }).map(key)).toEqual(dan(3));
  });

  it('だん 1 つ・くだり: 3×9 から 3×1 の じゅんに 9もん', () => {
    expect(makeKukuRound({ dans: [3], order: 'down' }).map(key)).toEqual([...dan(3)].reverse());
  });

  it('だん 1 つ・ばらばら: 9もん が 1 かいずつ、じゅんばんは まいかい かわる', () => {
    const orders = new Set<string>();
    for (let n = 0; n < 200; n++) {
      const round = makeKukuRound({ dans: [3], order: 'random' }).map(key);
      expect([...round].sort()).toEqual([...dan(3)].sort());
      orders.add(round.join(','));
    }
    expect(orders.size).toBeGreaterThan(1);
  });

  it('だん 2 つ いじょう: えらんだ だん から 10もん、おなじ もんだいは ない', () => {
    const seen = new Set<string>();
    for (let n = 0; n < 300; n++) {
      const round = makeKukuRound({ dans: [2, 3, 5], order: 'random' });
      expect(round.length).toBe(10);
      expect(new Set(round.map(key)).size).toBe(10);
      for (const p of round) expect([2, 3, 5]).toContain(p.a);
      seen.add(round.map(key).join(','));
    }
    expect(seen.size).toBeGreaterThan(1);
  });

  it('だん 2 つ いじょうでは、のぼり を えらんでいても ばらばら', () => {
    const round = makeKukuRound({ dans: [2, 3], order: 'up' }, () => 0.5);
    expect(round.length).toBe(10);
  });

  it('URL の dan と order を よみとる', () => {
    expect(parseKuku('3', 'down')).toEqual({ dans: [3], order: 'down' });
    expect(parseKuku('5,2,3,2', undefined)).toEqual({ dans: [2, 3, 5], order: 'random' });
    expect(parseKuku('2,3', 'up')).toEqual({ dans: [2, 3], order: 'random' });
  });

  it('ただしくない URL は undefined', () => {
    expect(parseKuku(undefined, 'up')).toBeUndefined();
    expect(parseKuku('', 'up')).toBeUndefined();
    expect(parseKuku('0', 'up')).toBeUndefined();
    expect(parseKuku('10', 'up')).toBeUndefined();
    expect(parseKuku('3,x', 'up')).toBeUndefined();
    expect(parseKuku('3', undefined)).toBeUndefined();
    expect(parseKuku('3', 'xyz')).toBeUndefined();
  });

  it('みだし', () => {
    expect(kukuTitle({ dans: [3], order: 'up' })).toBe('3のだん（のぼり）');
    expect(kukuTitle({ dans: [3], order: 'down' })).toBe('3のだん（くだり）');
    expect(kukuTitle({ dans: [3], order: 'random' })).toBe('3のだん（ばらばら）');
    expect(kukuTitle({ dans: [2, 3, 5], order: 'random' })).toBe('かけざん 2・3・5のだん');
    expect(kukuTitle({ dans: [1, 2, 3, 4, 5, 6, 7, 8, 9], order: 'random' })).toBe('かけざん ぜんぶのだん');
  });

  it('URL の クエリに もどす（だん 1 つ のときだけ order）', () => {
    expect(kukuQuery({ dans: [3], order: 'down' })).toEqual({ dan: '3', order: 'down' });
    expect(kukuQuery({ dans: [2, 5], order: 'random' })).toEqual({ dan: '2,5' });
  });
});
