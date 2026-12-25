import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Play } from './play';

function setup(levelId = 'add') {
  TestBed.configureTestingModule({ imports: [Play], providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(Play);
  fixture.componentRef.setInput('levelId', levelId);
  fixture.detectChanges();
  return fixture;
}

function setupKuku(dan: string, order?: string) {
  TestBed.configureTestingModule({ imports: [Play], providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(Play);
  fixture.componentRef.setInput('dan', dan);
  if (order) fixture.componentRef.setInput('order', order);
  fixture.detectChanges();
  return fixture;
}

const el = (f: ComponentFixture<Play>) => f.nativeElement as HTMLElement;
const text = (f: ComponentFixture<Play>) => el(f).textContent ?? '';
function click(f: ComponentFixture<Play>, label: string): void {
  const btn = [...el(f).querySelectorAll('button')].find((b) => b.textContent?.includes(label));
  if (!btn) throw new Error(`ボタン「${label}」が ない`);
  btn.click();
  f.detectChanges();
}

describe('Play', () => {
  it('はじめは こたえが かくれていて、「こたえを みる」で でる', () => {
    const f = setup();
    expect(el(f).querySelector('.answer-box')?.textContent?.trim()).toBe('?');
    expect(text(f)).not.toContain('あってた');

    click(f, 'こたえを みる');
    const answer = Number(el(f).querySelector('.answer-box')?.textContent);
    const [a, , b] = [...el(f).querySelectorAll('.formula span')].map((s) => Number(s.textContent));
    expect(answer).toBe(a + b);
    expect(text(f)).toContain('あってた');
    expect(text(f)).toContain('まちがってた');
  });

  it('あってた・まちがってた を えらぶと つぎの もんだいへ すすむ', () => {
    const f = setup();
    expect(el(f).querySelector('.progress')?.textContent).toContain('1 / 10');
    click(f, 'こたえを みる');
    click(f, 'あってた');
    expect(el(f).querySelector('.progress')?.textContent).toContain('2 / 10');
    expect(el(f).querySelector('.answer-box')?.textContent?.trim()).toBe('?');
  });

  it('10もん おわると けっかと まちがえた もんだいが でる', () => {
    const f = setup('sub');
    const wrong: string[] = [];
    for (let i = 0; i < 10; i++) {
      click(f, 'こたえを みる');
      if (i % 3 === 0) {
        wrong.push(el(f).querySelector('.formula')!.textContent!.replace(/\s+/g, ''));
        click(f, 'まちがってた');
      } else {
        click(f, 'あってた');
      }
    }
    expect(text(f)).toContain('10もん ちゅう 6もん あってた');
    const items = [...el(f).querySelectorAll('.review li')].map((li) =>
      li.textContent!.replace(/\s+/g, ''),
    );
    expect(items).toEqual(wrong);

    click(f, 'もういちど');
    expect(el(f).querySelector('.progress')?.textContent).toContain('1 / 10');
  });

  it('ひきざん２ は 9もん で おわる', () => {
    const f = setup('sub10');
    expect(el(f).querySelector('.progress')?.textContent).toContain('1 / 9');
    for (let i = 0; i < 9; i++) {
      expect(el(f).querySelector('.formula')!.textContent!.replace(/\s+/g, '')).toMatch(/^10−[1-9]=\?$/);
      click(f, 'こたえを みる');
      click(f, i === 0 ? 'まちがってた' : 'あってた');
    }
    expect(text(f)).toContain('9もん ちゅう 8もん あってた');
  });

  it('ぜんぶ あってたら まちがえた もんだいの いちらんは でない', () => {
    const f = setup('carry');
    for (let i = 0; i < 10; i++) {
      click(f, 'こたえを みる');
      click(f, 'あってた');
    }
    expect(text(f)).toContain('ぜんぶ あってた');
    expect(el(f).querySelector('.review')).toBeNull();
  });

  describe('九九', () => {
    const formula = (f: ComponentFixture<Play>) => el(f).querySelector('.formula')!.textContent!.replace(/\s+/g, '');
    const href = (f: ComponentFixture<Play>, sel: string) => el(f).querySelector(sel)?.getAttribute('href');
    const menuLink = (f: ComponentFixture<Play>) =>
      [...el(f).querySelectorAll('a')].find((a) => a.textContent?.includes('メニューへ'))?.getAttribute('href');

    it('3のだん のぼり: みだしが でて、3×1 から じゅんに 9もん、けっかは 9もん ちゅう', () => {
      const f = setupKuku('3', 'up');
      expect(el(f).querySelector('.level-name')?.textContent).toContain('3のだん（のぼり）');
      expect(el(f).querySelector('.progress')?.textContent).toContain('1 / 9');
      for (let i = 1; i <= 9; i++) {
        expect(formula(f)).toBe(`3×${i}=?`);
        click(f, 'こたえを みる');
        expect(el(f).querySelector('.answer-box')?.textContent?.trim()).toBe(String(3 * i));
        click(f, i === 2 ? 'まちがってた' : 'あってた');
      }
      expect(text(f)).toContain('9もん ちゅう 8もん あってた');
      expect(el(f).querySelector('.review li')?.textContent?.replace(/\s+/g, '')).toBe('3×2=6');
    });

    it('くだり は 3×9 から はじまる', () => {
      const f = setupKuku('3', 'down');
      expect(formula(f)).toBe('3×9=?');
    });

    it('だん 2 つ いじょうは 10もん で、みだしは かけざん 2・3・5のだん', () => {
      const f = setupKuku('2,3,5');
      expect(el(f).querySelector('.level-name')?.textContent).toContain('かけざん 2・3・5のだん');
      expect(el(f).querySelector('.progress')?.textContent).toContain('1 / 10');
      for (let i = 0; i < 10; i++) {
        expect(formula(f)).toMatch(/^[235]×[1-9]=\?$/);
        click(f, 'こたえを みる');
        click(f, 'あってた');
      }
      expect(text(f)).toContain('ぜんぶ あってた');
    });

    it('メニュー と メニューへ は、えらんでいた だん と じゅんばんの 九九の メニューへ もどる', () => {
      const f = setupKuku('3', 'down');
      expect(href(f, '.back')).toBe('/kuku?dan=3&order=down');
      for (let i = 0; i < 9; i++) {
        click(f, 'こたえを みる');
        click(f, 'あってた');
      }
      expect(menuLink(f)).toBe('/kuku?dan=3&order=down');
    });

    it('もういちど は おなじ せってい（3のだん のぼり）で 1もんめから', () => {
      const f = setupKuku('3', 'up');
      for (let i = 0; i < 9; i++) {
        click(f, 'こたえを みる');
        click(f, 'あってた');
      }
      click(f, 'もういちど');
      expect(el(f).querySelector('.progress')?.textContent).toContain('1 / 9');
      expect(formula(f)).toBe('3×1=?');
    });

    it('九九 いがいの しゅるいの もどりさきは もとの メニュー', () => {
      const f = setup('add');
      expect(href(f, '.back')).toBe('/');
    });

    it('ただしくない URL では もんだいを ださず、九九の メニューへ もどす', () => {
      TestBed.configureTestingModule({ imports: [Play], providers: [provideRouter([])] });
      const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
      const f = TestBed.createComponent(Play);
      f.componentRef.setInput('dan', '0');
      f.componentRef.setInput('order', 'up');
      f.detectChanges();
      expect(el(f).querySelector('.formula')).toBeNull();
      expect(navigate).toHaveBeenLastCalledWith(['/kuku'], { queryParams: {}, replaceUrl: true });
    });

    it('だんは ただしいが じゅんばんが ただしくないときは、だんを えらんだ じょうたいで もどす', () => {
      TestBed.configureTestingModule({ imports: [Play], providers: [provideRouter([])] });
      const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
      const f = TestBed.createComponent(Play);
      f.componentRef.setInput('dan', '3');
      f.componentRef.setInput('order', 'xyz');
      f.detectChanges();
      expect(navigate).toHaveBeenLastCalledWith(['/kuku'], { queryParams: { dan: '3' }, replaceUrl: true });
    });
  });
});
