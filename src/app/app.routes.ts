import { Routes } from '@angular/router';
import { Home } from './pages/home';
import { KukuMenu } from './pages/kuku-menu';
import { Play } from './pages/play';

export const routes: Routes = [
  { path: '', component: Home, title: 'さんすう れんしゅう' },
  { path: 'play/:levelId', component: Play, title: 'れんしゅう | さんすう れんしゅう' },
  { path: 'kuku', component: KukuMenu, title: 'かけざん（九九） | さんすう れんしゅう' },
  { path: 'kuku/play', component: Play, title: 'かけざん（九九） | さんすう れんしゅう' },
  { path: '**', redirectTo: '' },
];
