import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  OP_LABEL,
  Problem,
  findLevel,
  kukuQuery,
  kukuTitle,
  makeKukuRound,
  makeRound,
  parseDans,
  parseKuku,
} from '../math/problems';

const ROUND_SIZE = 10;

/** 出題の設定: 見出し・1 回分の作り方・戻り先 */
interface Session {
  title: string;
  make: () => Problem[];
  backPath: string;
  backQuery: Record<string, string> | null;
}

@Component({
  selector: 'app-play',
  imports: [RouterLink],
  templateUrl: './play.html',
  styleUrl: './play.css',
})
export class Play implements OnInit {
  /** /play/:levelId のとき */
  readonly levelId = input<string>();
  /** /kuku/play?dan=…&order=… のとき */
  readonly dan = input<string>();
  readonly order = input<string>();

  private readonly router = inject(Router);

  protected readonly opLabel = OP_LABEL;

  /** 今の URL から決まる出題の設定。作れないときは undefined */
  protected readonly session = computed<Session | undefined>(() => {
    const id = this.levelId();
    if (id !== undefined) {
      const level = findLevel(id);
      if (!level) return undefined;
      return { title: level.title, make: () => makeRound(level, ROUND_SIZE), backPath: '/', backQuery: null };
    }
    const kuku = parseKuku(this.dan(), this.order());
    if (!kuku) return undefined;
    return { title: kukuTitle(kuku), make: () => makeKukuRound(kuku), backPath: '/kuku', backQuery: kukuQuery(kuku) };
  });

  protected readonly problems = signal<Problem[]>([]);
  protected readonly index = signal(0);
  protected readonly revealed = signal(false);
  /** 問題ごとの自己採点（あってた = true） */
  protected readonly marks = signal<boolean[]>([]);

  protected readonly current = computed(() => this.problems()[this.index()]);
  protected readonly finished = computed(
    () => this.problems().length > 0 && this.marks().length === this.problems().length,
  );
  protected readonly correctCount = computed(() => this.marks().filter(Boolean).length);
  protected readonly mistakes = computed(() => this.problems().filter((_, i) => this.marks()[i] === false));
  protected readonly message = computed(() => {
    const n = this.correctCount();
    if (n === this.problems().length) return 'ぜんぶ あってた！すごい！';
    if (n >= 7) return 'よく できました！';
    return 'がんばったね！';
  });

  ngOnInit(): void {
    if (!this.session()) {
      if (this.levelId() !== undefined) {
        this.router.navigateByUrl('/');
      } else {
        // 九九の URL が正しくないときは九九のメニューへ。だんが正しければ、選んだ状態で戻す
        const dans = parseDans(this.dan());
        this.router.navigate(['/kuku'], { queryParams: dans ? { dan: dans.join(',') } : {}, replaceUrl: true });
      }
      return;
    }
    this.start();
  }

  protected start(): void {
    this.problems.set(this.session()!.make());
    this.index.set(0);
    this.revealed.set(false);
    this.marks.set([]);
  }

  protected reveal(): void {
    this.revealed.set(true);
  }

  protected mark(correct: boolean): void {
    if (!this.revealed() || this.finished()) return;
    this.marks.update((m) => [...m, correct]);
    this.revealed.set(false);
    if (this.index() + 1 < this.problems().length) {
      this.index.update((i) => i + 1);
    }
  }
}
