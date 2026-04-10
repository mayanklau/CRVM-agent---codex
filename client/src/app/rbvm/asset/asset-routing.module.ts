import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AssetScoreComponent } from './asset-score/asset-score.component';
import { AssetListComponent } from './asset-list/asset-list.component';

const routes: Routes = [
  { path: '', component: AssetScoreComponent },
  // { path: ':type', component: AssetListComponent },
  { path: 'asset-type/:type', component: AssetListComponent },
  { path: 'asset-os/:type', component: AssetListComponent },
  { path: 'hardware-complexity/:type', component: AssetListComponent },
  { path: 'hardware-location/:type', component: AssetListComponent },
  { path: 'user-interaction/:type', component: AssetListComponent },
  { path: 'privileges/:type', component: AssetListComponent },
  { path: 'asset-data-class/:type', component: AssetListComponent },
  { path: 'department-details/:type', component: AssetListComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AssetRiskRoutingModule {}
