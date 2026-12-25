import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { KukuMenu } from './kuku-menu';

function setup(query: { dan?: string; order?: string } = {}) {
  TestBed.configureTestingModule({ imports: [KukuMenu], providers: [provideRouter([])] });
  const router = TestBed.inject(Router);
  const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
  const f = TestBed.createComponent(KukuMenu);
  if (query.dan) f.componentRef.setInput('dan', query.dan);
  if (query.order) f.componentRef.setInput('order', query.order);
  f.detectChanges();
  return { f, navigate };
}

const el = (f: ComponentFixture<KukuMenu>) => f.nativeElement as HTMLElement;
const button = (f: ComponentFixture<KukuMenu>, label: string) => {
  const b = [...el(f).querySelectorAll('button')].find((x) => x.textContent?.trim().startsWith(label));
  if (!b) throw new Error(`ボタン「${label}」が ない`);
  return b as HTMLButtonElement;
};
const click = (f: ComponentFixture<KukuMenu>, label: string) => {
  button(f, label).click();
  f.detectChanges();
};
const pressed = (f: ComponentFixture<KukuMenu>) =>
  [...el(f).querySelectorAll('.dan')].filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.textContent?.trim());
const checked = (f: ComponentFixture<KukuMenu>) =>
  el(f).querySelector('.order[aria-checked="true"] .order-name')?.textContent?.trim();

describe('KukuMenu', () => {
  it('はじめて ひらくと だんは えらばれておらず、はじめる は おせない', () => {
    const { f } = setup();
    expect(el(f).querySelectorAll('.dan').length).toBe(9);
    expect(pressed(f)).toEqual([]);
    expect(button(f, 'はじめる').disabled).toBe(true);
    expect(checked(f)).toBe('のぼり');
  });

  it('だんを おすたびに えらぶ・はずす が きりかわる', () => {
    const { f } = setup();
    click(f, '3のだん');
    expect(pressed(f)).toEqual(['3のだん']);
    expect(button(f, 'はじめる').disabled).toBe(false);
    click(f, '3のだん');
    expect(pressed(f)).toEqual([]);
    expect(button(f, 'はじめる').disabled).toBe(true);
  });

  it('ぜんぶ で 9 つ えらばれ、もういちど おすと ぜんぶ はずれる', () => {
    const { f } = setup();
    click(f, 'ぜんぶ');
    expect(pressed(f).length).toBe(9);
    click(f, 'ぜんぶ');
    expect(pressed(f)).toEqual([]);
  });

  it('だん 1 つ なら のぼり・くだり・ばらばら を えらべる', () => {
    const { f } = setup();
    click(f, '3のだん');
    for (const o of ['のぼり', 'くだり', 'ばらばら']) expect(button(f, o).disabled).toBe(false);
    click(f, 'くだり');
    expect(checked(f)).toBe('くだり');
    expect(el(f).textContent).not.toContain('2つ いじょう');
  });

  it('だん 2 つ いじょうは ばらばら だけで、ちゅういが でる。1 つに もどすと まえの じゅんばん', () => {
    const { f } = setup();
    click(f, '3のだん');
    click(f, 'くだり');
    click(f, '5のだん');
    expect(checked(f)).toBe('ばらばら');
    expect(button(f, 'のぼり').disabled).toBe(true);
    expect(button(f, 'くだり').disabled).toBe(true);
    expect(el(f).textContent).toContain('2つ いじょう えらぶと ばらばら に なるよ');
    click(f, '5のだん');
    expect(checked(f)).toBe('くだり');
  });

  it('はじめる で、えらんだ だん と じゅんばんの 出題画面へ', () => {
    const { f, navigate } = setup();
    click(f, '3のだん');
    click(f, 'くだり');
    click(f, 'はじめる');
    expect(navigate).toHaveBeenLastCalledWith(['/kuku/play'], { queryParams: { dan: '3', order: 'down' } });

    click(f, '2のだん');
    click(f, 'はじめる');
    expect(navigate).toHaveBeenLastCalledWith(['/kuku/play'], { queryParams: { dan: '2,3' } });
  });

  it('URL の dan と order から、えらんでいた じょうたいに もどる', () => {
    const { f } = setup({ dan: '3', order: 'down' });
    expect(pressed(f)).toEqual(['3のだん']);
    expect(checked(f)).toBe('くだり');
  });

  it('えらぶたびに URL を あわせる（りれきは ふやさない）', () => {
    const { f, navigate } = setup();
    click(f, '4のだん');
    expect(navigate).toHaveBeenLastCalledWith([], { queryParams: { dan: '4', order: 'up' }, replaceUrl: true });
  });

  it('‹ メニュー で もとの メニューへ', () => {
    const { f } = setup();
    expect(el(f).querySelector('.back')?.getAttribute('href')).toBe('/');
  });
});
