import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { KUKU_MIXED_COUNT, KUKU_ORDER_LABEL, KukuOrder, kukuQuery, parseDans } from '../math/problems';

const ORDERS: KukuOrder[] = ['up', 'down', 'random'];
const DANS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

/** 九九のメニュー画面: だんと じゅんばんを選んで はじめる */
@Component({
  selector: 'app-kuku-menu',
  imports: [RouterLink],
  template: `
    <main class="page">
      <header class="bar">
        <a class="back" routerLink="/" aria-label="もとの メニューへ もどる">‹ メニュー</a>
        <h1 class="title">かけざん（九九）</h1>
      </header>

      <section class="block" aria-labelledby="dan-label">
        <h2 id="dan-label" class="label">だんを えらぶ</h2>
        <div class="dans">
          @for (d of dans; track d) {
            <button type="button" class="chip dan" [class.on]="isOn(d)" [attr.aria-pressed]="isOn(d)" (click)="toggle(d)">
              {{ d }}のだん
            </button>
          }
        </div>
        <button type="button" class="chip all" [class.on]="allOn()" [attr.aria-pressed]="allOn()" (click)="toggleAll()">
          ぜんぶ
        </button>
      </section>

      <section class="block" aria-labelledby="order-label">
        <h2 id="order-label" class="label">じゅんばん</h2>
        <div class="orders" role="radiogroup" aria-labelledby="order-label">
          @for (o of orders; track o) {
            <button
              type="button"
              role="radio"
              class="order"
              [class.on]="shownOrder() === o"
              [attr.aria-checked]="shownOrder() === o"
              [disabled]="mixed() && o !== 'random'"
              (click)="choose(o)"
            >
              <span class="dot" aria-hidden="true"></span>
              <span class="order-name">{{ orderLabel[o] }}</span>
              <span class="order-hint">{{ hint(o) }}</span>
            </button>
          }
        </div>
        @if (mixed()) {
          <p class="note">2つ いじょう えらぶと ばらばら に なるよ</p>
        }
      </section>

      <button type="button" class="btn start" [disabled]="selected().length === 0" (click)="start()">はじめる</button>
      <p class="count">
        @if (selected().length === 0) {
          だんを えらんでね
        } @else {
          {{ mixed() ? mixedCount : 9 }}もん
        }
      </p>
    </main>
  `,
  styles: `
    .title {
      margin: 0;
      font-size: 1.25rem;
    }
    .block {
      margin: 8px 0 20px;
    }
    .label {
      margin: 0 0 10px;
      font-size: 1rem;
      color: var(--muted);
    }
    .dans {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
    }
    .chip {
      min-height: 56px;
      border: 2px solid var(--line);
      border-radius: 14px;
      background: var(--surface);
      color: var(--text);
      font: inherit;
      font-size: clamp(1rem, 4.6vw, 1.2rem);
      font-weight: 800;
      white-space: nowrap;
      cursor: pointer;
    }
    .chip.on {
      border-color: var(--kuku);
      background: var(--kuku);
      color: #fff;
    }
    .all {
      width: 100%;
      margin-top: 10px;
    }
    .orders {
      display: grid;
      gap: 8px;
    }
    .order {
      display: flex;
      align-items: center;
      gap: 12px;
      min-height: 52px;
      padding: 0 16px;
      border: 2px solid var(--line);
      border-radius: 14px;
      background: var(--surface);
      color: var(--text);
      font: inherit;
      text-align: left;
      cursor: pointer;
    }
    .order.on {
      border-color: var(--kuku);
      background: var(--kuku-soft);
    }
    .order:disabled {
      opacity: 0.45;
      cursor: default;
    }
    .dot {
      flex: none;
      width: 20px;
      height: 20px;
      border: 3px solid var(--line);
      border-radius: 50%;
    }
    .order.on .dot {
      border: 6px solid var(--kuku);
    }
    .order-name {
      font-size: 1.15rem;
      font-weight: 800;
    }
    .order-hint {
      margin-left: auto;
      color: var(--muted);
      font-size: 0.95rem;
      font-weight: 700;
      white-space: nowrap;
    }
    .note {
      margin: 10px 0 0;
      color: var(--kuku);
      font-weight: 800;
    }
    .start {
      width: 100%;
      min-height: 64px;
      border-color: var(--kuku);
      background: var(--kuku);
      color: #fff;
      font-size: 1.4rem;
    }
    .start:disabled {
      border-color: var(--line);
      background: var(--chip);
      color: var(--muted);
      cursor: default;
    }
    .count {
      margin: 8px 0 0;
      text-align: center;
      color: var(--muted);
      font-weight: 700;
    }
  `,
})
export class KukuMenu implements OnInit {
  /** URL のクエリ（戻ってきたときや再読み込みで、選んでいたものを復元する） */
  readonly dan = input<string>();
  readonly order = input<string>();

  private readonly router = inject(Router);

  protected readonly dans = DANS;
  protected readonly orders = ORDERS;
  protected readonly orderLabel = KUKU_ORDER_LABEL;
  protected readonly mixedCount = KUKU_MIXED_COUNT;

  /** 選んでいるだん（小さい順） */
  protected readonly selected = signal<number[]>([]);
  /** だん 1 つのときのじゅんばん。2 つ以上にしても書き換えない（1 つに戻したら元に戻るように） */
  private readonly singleOrder = signal<KukuOrder>('up');

  protected readonly mixed = computed(() => this.selected().length >= 2);
  protected readonly allOn = computed(() => this.selected().length === DANS.length);
  protected readonly shownOrder = computed<KukuOrder>(() => (this.mixed() ? 'random' : this.singleOrder()));

  ngOnInit(): void {
    this.selected.set(parseDans(this.dan()) ?? []);
    const o = this.order();
    if (o === 'up' || o === 'down' || o === 'random') this.singleOrder.set(o);
  }

  protected isOn(d: number): boolean {
    return this.selected().includes(d);
  }

  protected toggle(d: number): void {
    this.selected.update((s) => (s.includes(d) ? s.filter((x) => x !== d) : [...s, d].sort((x, y) => x - y)));
    this.syncUrl();
  }

  protected toggleAll(): void {
    this.selected.set(this.allOn() ? [] : [...DANS]);
    this.syncUrl();
  }

  protected choose(o: KukuOrder): void {
    if (this.mixed()) return;
    this.singleOrder.set(o);
    this.syncUrl();
  }

  /** じゅんばんの横に出す例（だん 1 つならそのだんで） */
  protected hint(o: KukuOrder): string {
    const d = this.selected().length === 1 ? this.selected()[0] : 3;
    if (o === 'up') return `${d}×1 → ${d}×9`;
    if (o === 'down') return `${d}×9 → ${d}×1`;
    return 'じゅんばんを まぜる';
  }

  protected start(): void {
    if (this.selected().length === 0) return;
    this.router.navigate(['/kuku/play'], { queryParams: kukuQuery({ dans: this.selected(), order: this.shownOrder() }) });
  }

  /** 選んでいるものを URL に合わせる（履歴は増やさない） */
  private syncUrl(): void {
    const dans = this.selected();
    const queryParams = dans.length === 0 ? { order: this.singleOrder() } : { dan: dans.join(','), order: this.singleOrder() };
    this.router.navigate([], { queryParams, replaceUrl: true });
  }
}
