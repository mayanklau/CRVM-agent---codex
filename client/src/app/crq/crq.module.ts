import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgPrimeModule } from '../app.ngprime.module';
import { SharedModule } from '../shared/shared.module';
import { AppCommonModule } from '../app.common.module';
import { CrqThreatModule } from '../shared/modules/crq-threat/crq-threat.module';

import { ExecutiveDashboardComponent } from './executive-dashboard/executive-dashboard.component';
import { CrqDashboardComponent } from './risk-navigation/crq-dashboard/crq-dashboard.component';
import { AssetRiskMonitorComponent } from './risk-navigation/asset-risk-monitor/asset-risk-monitor.component';
import { RiskEconomicsMonitorComponent } from './risk-navigation/risk-economics-monitor/risk-economics-monitor.component';
import { KpiMetricsComponent } from './risk-navigation/kpi-metrics/kpi-metrics.component';
import { BuRiskAnalysisComponent } from './risk-navigation/bu-risk-analysis/bu-risk-analysis.component';
import { CrqMitreComponent } from './risk-navigation/crq-mitre/crq-mitre.component';
import { CrqAttackTtpComponent } from './risk-navigation/crq-mitre/crq-attack-ttp/crq-attack-ttp.component';
import { CrqMitreNodeComponent } from './risk-navigation/crq-mitre/crq-mitre-node/crq-mitre-node.component';
import { RiskNavigationComponent } from './risk-navigation/risk-navigation.component';
import { TimeBasedMetricesComponent } from './risk-navigation/time-based-metrices/time-based-metrices.component';
import { RiskReturnMetricesComponent } from './risk-navigation/risk-return-metrices/risk-return-metrices.component';
import { LossExposureMetricesComponent } from './risk-navigation/loss-exposure-metrices/loss-exposure-metrices.component';
import { ControlCapitalMetricesComponent } from './risk-navigation/control-capital-metrices/control-capital-metrices.component';
import { CrqWorkflowComponent } from './../crq/crq-workflow/crq-workflow.component';
import { ExecDashboardComponent } from './exec-dashboard/exec-dashboard.component';
import { CrqSimulationComponent } from './../crq/risk-navigation/crq-simulation/crq-simulation.component';
import { CrqFlowPopupComponent } from './../crq/risk-navigation/crq-flow-popup/crq-flow-popup.component';

import { CrqRoutingModule } from './crq-routing.module';


@NgModule({
  declarations: [
    ExecutiveDashboardComponent,
    CrqDashboardComponent,
    AssetRiskMonitorComponent,
    RiskEconomicsMonitorComponent,
    KpiMetricsComponent,
    BuRiskAnalysisComponent,
    CrqMitreComponent,
    CrqAttackTtpComponent,
    CrqMitreNodeComponent,
    RiskNavigationComponent,
    TimeBasedMetricesComponent,
    RiskReturnMetricesComponent,
    LossExposureMetricesComponent,
    ControlCapitalMetricesComponent,
    CrqWorkflowComponent,
    ExecDashboardComponent,
    CrqSimulationComponent,
    CrqFlowPopupComponent,
  ],
  imports: [
    CommonModule,
    AppCommonModule,
    NgPrimeModule,
    SharedModule,
    CrqRoutingModule,
    CrqThreatModule,
  ]
})
export class CrqModule { }
