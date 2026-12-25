import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Home } from './home';

describe('Home', () => {
  function setup() {
    TestBed.configureTestingModule({ imports: [Home], providers: [provideRouter([])] });
    const f = TestBed.createComponent(Home);
    f.detectChanges();
    return f.nativeElement as HTMLElement;
  }

  it('メニューに 5 つの れんしゅうの しゅるいが ならぶ', () => {
    const btns = [...setup().querySelectorAll('.menu-btn')];
    expect(btns.map((b) => b.querySelector('.menu-title')?.textContent?.trim())).toEqual([
      'たしざん１',
      'ひきざん１',
      'たしざん２',
      'ひきざん２',
      'かけざん（九九）',
    ]);
    expect(btns[4].querySelector('.menu-example')?.textContent).toContain('3 × 4');
  });

  it('1〜4 は 出題画面へ、かけざん（九九）は 九九の メニューへ', () => {
    const links = [...setup().querySelectorAll('.menu-btn')].map((a) => a.getAttribute('href'));
    expect(links).toEqual(['/play/add', '/play/sub', '/play/carry', '/play/sub10', '/kuku']);
  });
});
