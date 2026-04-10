import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AssetListComponent } from './asset-list/asset-list.component';
import { AssetRiskRoutingModule } from './asset-routing.module';
import { AssetScoreComponent } from './asset-score/asset-score.component';
import { AppCommonModule } from '../../app.common.module';

@NgModule({
  declarations: [],
  imports: [CommonModule, AppCommonModule, AssetRiskRoutingModule],
})
export class AssetModule {}
