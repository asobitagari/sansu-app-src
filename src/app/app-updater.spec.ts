import { Component, DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { SwUpdate, VersionEvent } from '@angular/service-worker';
import { Subject } from 'rxjs';
import { AppUpdater, RELOAD } from './app-updater';

@Component({ template: '' })
class Blank {}

class FakeSwUpdate {
  isEnabled = true;
  readonly versionUpdates = new Subject<VersionEvent>();
  readonly unrecoverable = new Subject<{ type: 'UNRECOVERABLE_STATE'; reason: string }>();
  checks = 0;
  fail = false;
  checkForUpdate(): Promise<boolean> {
    this.checks++;
    return this.fail ? Promise.reject(new Error('offline')) : Promise.resolve(false);
  }
}

const versionReady = (): VersionEvent => ({
  type: 'VERSION_READY',
  currentVersion: { hash: 'old' },
  latestVersion: { hash: 'new' },
});

async function setup(url = '/', enabled = true) {
  const sw = new FakeSwUpdate();
  sw.isEnabled = enabled;
  let reloads = 0;
  TestBed.configureTestingModule({
    providers: [
      provideRouter([
        { path: '', component: Blank },
        { path: 'play/:levelId', component: Blank },
        { path: 'kuku', component: Blank },
        { path: 'kuku/play', component: Blank },
      ]),
      { provide: SwUpdate, useValue: sw },
      { provide: RELOAD, useValue: () => reloads++ },
    ],
  });
  const router = TestBed.inject(Router);
  await router.navigateByUrl(url);
  TestBed.inject(AppUpdater).start();
  return { sw, router, reloads: () => reloads };
}

function setVisibility(state: DocumentVisibilityState): void {
  const doc = TestBed.inject(DOCUMENT);
  Object.defineProperty(doc, 'visibilityState', { configurable: true, get: () => state });
  doc.dispatchEvent(new Event('visibilitychange'));
}

describe('AppUpdater', () => {
  it('メニュー画面で 新しい版が とどくと すぐに さいよみこみする', async () => {
    const { sw, reloads } = await setup('/');
    sw.versionUpdates.next(versionReady());
    expect(reloads()).toBe(1);
  });

  it('もんだいを といている とちゅうでは まち、メニューに もどったら さいよみこみする', async () => {
    const { sw, router, reloads } = await setup('/play/add');
    sw.versionUpdates.next(versionReady());
    expect(reloads()).toBe(0);

    await router.navigateByUrl('/play/sub');
    expect(reloads()).toBe(0);

    await router.navigateByUrl('/');
    expect(reloads()).toBe(1);
  });

  it('九九の メニュー画面でも、新しい版が とどくと すぐに さいよみこみする', async () => {
    const { sw, reloads } = await setup('/kuku?dan=3&order=down');
    sw.versionUpdates.next(versionReady());
    expect(reloads()).toBe(1);
  });

  it('九九を といている とちゅうでは まち、九九の メニューに もどったら さいよみこみする', async () => {
    const { sw, router, reloads } = await setup('/kuku/play?dan=3&order=up');
    sw.versionUpdates.next(versionReady());
    expect(reloads()).toBe(0);

    await router.navigateByUrl('/kuku?dan=3&order=up');
    expect(reloads()).toBe(1);
  });

  it('あたらしい版が なければ、メニューに もどっても さいよみこみしない', async () => {
    const { sw, router, reloads } = await setup('/play/add');
    sw.versionUpdates.next({ type: 'NO_NEW_VERSION_DETECTED', version: { hash: 'old' } });
    await router.navigateByUrl('/');
    expect(reloads()).toBe(0);
  });

  it('前面に もどったら あたらしい版を かくにんする（しっぱいしても エラーに しない）', async () => {
    const { sw } = await setup('/');
    setVisibility('hidden');
    expect(sw.checks).toBe(0);
    setVisibility('visible');
    expect(sw.checks).toBe(1);

    sw.fail = true;
    setVisibility('visible');
    await Promise.resolve();
    expect(sw.checks).toBe(2);
  });

  it('回復できない じょうたいに なったら、どの画面でも すぐに さいよみこみする', async () => {
    const { sw, reloads } = await setup('/play/carry');
    sw.unrecoverable.next({ type: 'UNRECOVERABLE_STATE', reason: 'broken' });
    expect(reloads()).toBe(1);
  });

  it('Service Worker が むこうなら なにもしない', async () => {
    const { sw, reloads } = await setup('/', false);
    sw.versionUpdates.next(versionReady());
    setVisibility('visible');
    expect(reloads()).toBe(0);
    expect(sw.checks).toBe(0);
  });
});
