import { DOCUMENT, Injectable, InjectionToken, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { SwUpdate } from '@angular/service-worker';
import { filter } from 'rxjs';

/** ページを再読み込みする関数。テストで差し替えられるようにトークンにしている。 */
export const RELOAD = new InjectionToken<() => void>('RELOAD', {
  providedIn: 'root',
  factory: () => {
    const doc = inject(DOCUMENT);
    return () => doc.location.reload();
  },
});

/**
 * 新しい版が届いたら自動で切り替える。
 * 問題を解いている途中では切り替えず、メニュー画面（九九のメニュー画面も）にいるとき（または戻ったとき）に再読み込みする。
 */
@Injectable({ providedIn: 'root' })
export class AppUpdater {
  private readonly sw = inject(SwUpdate);
  private readonly router = inject(Router);
  private readonly doc = inject(DOCUMENT);
  private readonly reload = inject(RELOAD);
  private ready = false;

  start(): void {
    if (!this.sw.isEnabled) return;

    this.sw.versionUpdates.pipe(filter((e) => e.type === 'VERSION_READY')).subscribe(() => {
      this.ready = true;
      this.reloadIfOnMenu();
    });

    this.sw.unrecoverable.subscribe(() => this.reload());

    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe(() => this.reloadIfOnMenu());

    this.doc.addEventListener('visibilitychange', () => {
      if (this.doc.visibilityState === 'visible') {
        // オフラインなどで失敗しても、今の版のまま使えるので無視する
        this.sw.checkForUpdate().catch(() => {});
      }
    });
  }

  /** 再読み込みしてよい画面: メニュー画面と、九九のメニュー画面（選んだだんは URL に残る） */
  private reloadIfOnMenu(): void {
    const path = this.router.url.split(/[?#]/)[0];
    if (this.ready && (path === '/' || path === '/kuku')) {
      this.reload();
    }
  }
}
