import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgPrimeModule } from '../../../app.ngprime.module';
import { SharedModule } from '../../../shared/shared.module';
import { AppCommonModule } from '../../../app.common.module';

import { CrqThreatRoutingModule } from './crq-threat-routing.module';

import { SecurityControlMappingComponent } from './security-control-mapping/security-control-mapping.component';
import { HeatMapComponent } from './heat-map/heat-map.component';
import { AddControlThreatComponent } from './security-control-mapping/add-control-threat/add-control-threat.component';
import { ThreatImpactComponent } from './threat-impact/threat-impact.component';


@NgModule({
  declarations: [
    SecurityControlMappingComponent,
    HeatMapComponent,
    AddControlThreatComponent,
    ThreatImpactComponent,
  ],
  imports: [
    CommonModule,
    CrqThreatRoutingModule,
    NgPrimeModule,
    SharedModule,
    AppCommonModule
  ],
  exports: [
    SecurityControlMappingComponent,
    HeatMapComponent,
    AddControlThreatComponent,
    ThreatImpactComponent,
  ]
})
export class CrqThreatModule { }
