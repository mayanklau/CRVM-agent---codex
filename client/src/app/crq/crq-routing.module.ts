import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { permissionGuard } from "../auth/auth.guard";

import { ExecutiveDashboardComponent } from './executive-dashboard/executive-dashboard.component';
import { RiskNavigationComponent } from './risk-navigation/risk-navigation.component';
import { CrqDashboardComponent } from './risk-navigation/crq-dashboard/crq-dashboard.component';
import { AssetRiskMonitorComponent } from './risk-navigation/asset-risk-monitor/asset-risk-monitor.component';
import { RiskEconomicsMonitorComponent } from './risk-navigation/risk-economics-monitor/risk-economics-monitor.component';
import { ThreatImpactComponent } from '../shared/modules/crq-threat/threat-impact/threat-impact.component';
import { SecurityControlMappingComponent } from '../shared/modules/crq-threat/security-control-mapping/security-control-mapping.component';
import { HeatMapComponent } from '../shared/modules/crq-threat/heat-map/heat-map.component';
import { KpiMetricsComponent } from './risk-navigation/kpi-metrics/kpi-metrics.component';
import { CrqMitreComponent } from './risk-navigation/crq-mitre/crq-mitre.component';
import { ExecDashboardComponent } from './exec-dashboard/exec-dashboard.component';


const routes: Routes = [
      {
        path: '',
        component: RiskNavigationComponent,
        canActivate: [permissionGuard],
        children: [
          {
            path: 'crq-exec',
            component: ExecutiveDashboardComponent,
            canActivate: [permissionGuard],
          },
          {
            path: 'dashboard',
            component: CrqDashboardComponent,
            canActivate: [permissionGuard],
          },
          {
            path: 'risk-metrics',
            component: AssetRiskMonitorComponent,
            canActivate: [permissionGuard],
          },
          {
            path: 'financial-metrics',
            component: RiskEconomicsMonitorComponent,
            canActivate: [permissionGuard],
          },
          {
            path: 'impact-due-to-threats',
            component: ThreatImpactComponent,
            canActivate: [permissionGuard],
          },
          {
            path: 'threat-control',
            component: SecurityControlMappingComponent,
            canActivate: [permissionGuard],
          },
          {
            path: 'heat-map',
            component: HeatMapComponent,
            canActivate: [permissionGuard],
          },
          {
            path: 'kpi',
            component: KpiMetricsComponent,
            canActivate: [permissionGuard],
          },
          {
            path: 'mitre',
            component: CrqMitreComponent,
            canActivate: [permissionGuard],
          },
          {
            path: 'CyVaR-trends',
            component: ExecDashboardComponent,
            canActivate: [permissionGuard],
          },
        ],
      },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CrqRoutingModule { }
