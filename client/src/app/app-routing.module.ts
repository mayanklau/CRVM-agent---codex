import { Component, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ErrorComponent } from './shared/components/error/error.component';
import { LoginComponent } from './auth/login/login.component';
import {
  authGuard,
  systemAdminGuard,
  systemTechnicianGuard,
  permissionGuard,
} from './auth/auth.guard';

//-------- RBVM Components-----
import { RbvmLayoutComponent } from './rbvm/shared/layout/rbvm-layout.component';
import { ThreatGraphComponent } from './rbvm/threat-graph/threat-graph.component';
import { IntegrationsComponent } from './rbvm/integrations/integrations.component';
import { CreateWorkflowComponent } from './rbvm/workflow/create-workflow/create-workflow.component';
import { WorkflowComponent } from './rbvm/workflow/workflow.component';
import { WorkflowInternalComponent } from './rbvm/workflow/workflow-internal/workflow-internal.component';
import { UnauthorizedComponent } from './shared/components/unauthorized/unauthorized.component';
import { ReportsComponent } from './rbvm/reports/reports.component';
import { VulnerabilitySeverityComponent } from './rbvm/vulnerability/vulnerability-severity/vulnerability-severity.component';
import { PatchesComponent } from './rbvm/patches/patches.component';
import { RansomwareComponent } from './rbvm/ransomware/ransomware.component';
import { SearchComponent } from './rbvm/search-page/search/search.component';
import { Mindmap2Component } from './rbvm/mindmap/mindmap2/mindmap2.component';
import { RiskscoreLandingComponent } from './rbvm/riskscore-landing/riskscore-landing.component';
import { DefenceMitreComponent } from './rbvm/defence-mitre/defence-mitre.component';
import { ATDMindmapComponent } from './rbvm/mindmap/atd-mindmap/atd-mindmap.component';
import { LicensedetailComponent } from './rbvm/shared/layout/settings/licensedetail/licensedetail.component';
import { UserdetailsComponent } from './rbvm/shared/layout/settings/userdetails/userdetails.component';
import { ChatbotComponent } from './rbvm/ai/chatbot/chatbot.component';
import { AtlasSearchComponent } from './rbvm/atlas-mitre/atlas-search/atlas-search.component';
// import { FormulaComponent } from './rbvm/formula/formula.component';
import { AiTabComponent } from './rbvm/ai-tab/ai-tab.component';
import { RiskAcceptanceComponent } from './rbvm/risk-acceptance/risk-acceptance.component';
import { CytwinCalculatorComponent } from './rbvm/cytwin-calculator/cytwin-calculator.component';
import { CreateWorkflowInternalComponent } from './rbvm/workflow/workflow-internal/create-workflow-internal/create-workflow-internal.component';
import { AdminPanelComponent } from './rbvm/admin-panel/admin-panel.component';
import { ScanapproveComponent } from './rbvm/scanapprove/scanapprove.component';
import { RiskApprovalComponent } from './rbvm/risk-acceptance/risk-approval/risk-approval.component';
import { MyTicketsComponent } from './rbvm/workflow/workflow-internal/my-tickets/my-tickets.component';
import { UserRiskNotificationComponent } from './rbvm/risk-acceptance/user-risk-notification/user-risk-notification.component';
import { WorkflowListsComponent } from './rbvm/workflow-internal/workflow-lists/workflow-lists.component';
import { TechnicianPanelComponent } from './rbvm/technician-panel/technician-panel.component';
import { ZonesComponent } from './rbvm/zones/zones.component';
import { NetworkGraphComponent } from './rbvm/threat-graph/network-graph/network-graph.component';
import { ScandetailsuserComponent } from './rbvm/scandetailsuser/scandetailsuser.component';
import { SlaOverviewComponent } from './rbvm/sla/sla-overview/sla-overview.component';
import { ZoneSeparationComponent } from './rbvm/zone-separation/zone-separation.component';

// import { CompromisabilityComponent } from './rbvm/compromisability/compromisability.component';
import { ZoneSegregationComponent } from './rbvm/zone-segregation/zone-segregation.component';
import { SankeyChartComponent } from './rbvm/sankey-chart/sankey-chart.component';
import { AssetVulnInfoComponent } from './rbvm/asset-vuln-info/asset-vuln-info.component';
// import { MitreVisibilityComponent } from './rbvm/compromisability/mitre-visibility/mitre-visibility.component';
import { AllRequestsComponent } from './rbvm/workflow/workflow-internal/all-requests/all-requests.component';
import { SubjectDetailComponent } from './rbvm/workflow/workflow-internal/subject-detail/subject-detail.component';
import { AssetScoreComponent } from './rbvm/asset/asset-score/asset-score.component';
import { RolesRbacComponent } from './rbvm/rbac/roles-rbac/roles-rbac.component';
import { RbacMenuComponent } from './rbvm/rbac/roles-rbac/rbac-menu/rbac-menu.component';
// import { CompDashboardComponent } from './rbvm/compromisability/comp-dashboard/comp-dashboard.component';
import { MitreNavigatorComponent } from './rbvm/mitre-navigator/mitre-navigator.component';
import { SecurityControlMappingComponent } from './shared/modules/crq-threat/security-control-mapping/security-control-mapping.component';
import { HeatMapComponent } from './shared/modules/crq-threat/heat-map/heat-map.component';
import { NavCompromisabilityComponent } from './nav-compromisability/nav-compromisability.component';
import { AssetVisibilityComponent } from './asset-visibility/asset-visibility.component';
import { VulnerabilityVisibilityComponent } from './vulnerability-visibility/vulnerability-visibility.component';
import { ThreatVisibilityComponent } from './threat-visibility/threat-visibility.component';
import { CxoViewComponent } from './cxo-view/cxo-view.component';
import { KnowledgeGraphIpComponent } from './nav-compromisability/knowledge-graph-ip/knowledge-graph-ip.component';
import { ThreatMalwareComponent } from './nav-compromisability/threat-intel/threat-malware/threat-malware.component';
import { AssetHoroscopeComponent } from './rbvm/asset-horoscope/asset-horoscope.component';
import { ThreatIndicatorsComponent } from './nav-compromisability/threat-intel/threat-indicators/threat-indicators.component';
import { AssetExposureComponent } from './nav-compromisability/asset-exposure/asset-exposure.component';
import { ThreatVulnComponent } from './nav-compromisability/threat-intel/threat-vuln/threat-vuln.component';
import { ActiveThreatsComponent } from './nav-compromisability/threat-intel/active-threats/active-threats.component';
import { TargettedVictimsComponent } from './nav-compromisability/threat-intel/targetted-victims/targetted-victims.component';
import { UsersComponent } from './rbvm/rbac/users/users.component';
import { AttackMitreComponent } from './rbvm/attack-mitre/attack-mitre.component';
import { AtlasMitreComponent } from './rbvm/atlas-mitre/atlas-mitre.component';
import { AttackSurfaceManagementComponent } from './nav-compromisability/attack-surface-management/attack-surface-management.component';
import { AttackLandscapeComponent } from './nav-compromisability/attack-landscape/attack-landscape.component';
import { CompromisabilityListComponent } from './nav-compromisability/compromisability-list/compromisability-list.component';
import { AttackPathComponent } from './nav-compromisability/attack-path/attack-path.component';
import { AttackIpComponent } from './nav-compromisability/attack-ip/attack-ip.component';
import { AutoDiscoveryComponent } from './nav-discovery/auto-discovery/auto-discovery.component';
import { ThreatIntelComponent } from './nav-compromisability/threat-intel/threat-intel.component';
import { ThreatImpactComponent } from './shared/modules/crq-threat/threat-impact/threat-impact.component';
import { SettingsComponent } from './rbvm/shared/layout/settings/settings.component';
import { UserApprovalComponent } from './rbvm/rbac/user-approval/user-approval.component';
import { ChangePasswordComponent } from './rbvm/shared/layout/change-password/change-password.component';
import { ApplicationAttackMatrixComponent } from './mitre/application-attack-matrix/application-attack-matrix.component';
import { ExploitCodeComponent } from './rbvm/vulnerability/exploit-code/exploit-code.component';
import { ConfigurationManagementComponent } from './nav-discovery/configuration-management/configuration-management.component';
import { NavDiscoveryComponent } from './nav-discovery/nav-discovery.component';
import { TapDiscoveryComponent } from './nav-discovery/tap-discovery/tap-discovery.component';
import { MitreVisibilityComponent } from './mitre/mitre-visibility/mitre-visibility.component';
import { PatchPostureComponent } from './nav-discovery/patch-posture/patch-posture.component';
import { AssumptionsComponent } from './crq/assumptions/assumptions.component';
import { InvEditorComponent } from './rbvm/integrations/inv-editor/inv-editor.component';
import { AuthCallbackComponent } from './auth/auth-callback/auth-callback.component';
import { SbomComponent } from './sbom/sbom.component';
import { CveComponent } from './rbvm/cve/cve.component';
import { SwitchDiscoveryComponent } from './switch-discovery/switch-discovery.component';
import { TechnicianDashboardComponent } from './technician-dashboard/technician-dashboard.component';
const routes: Routes = [
  {
    path: '',
    redirectTo: '/cytwin/landing-page',
    pathMatch: 'full',
  },
  {
    path: 'auth-callback',
    component: AuthCallbackComponent,
  },
  {
    path: 'login',
    component: LoginComponent,
  },
  {
    path: 'cytwin',
    component: RbvmLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'roles-new',
        component: RolesRbacComponent,
      },
      {
        path: 'patch-configuration',
        component: PatchPostureComponent,
      },
      {
        path: 'menu',
        component: RbacMenuComponent,
      },
      {
        path: 'asset-horoscope',
        component: AssetHoroscopeComponent,
      },
      {
        path: 'search-cve',
        component: CveComponent,
      },
      {
        path: 'menu-items',
        component: RbacMenuComponent,
      },
      {
        path: 'threat-vuln-details',
        component: ThreatVulnComponent,
      },
      {
        path: 'active-threats',
        component: ActiveThreatsComponent,
      },
      {
        path: 'target-victims',
        component: TargettedVictimsComponent,
      },
      {
        path: 'landing-page',
        component: CxoViewComponent,
      },
      {
        path: 'technician-dashboard',
        component: TechnicianDashboardComponent
      },
      {
        path: 'malware',
        component: ThreatMalwareComponent,
      },
      {
        path: 'indicators',
        component: ThreatIndicatorsComponent,
      },
      {
        path: 'patches',
        component: PatchesComponent,
      },
      {
        path: 'navigator',
        component: MitreNavigatorComponent,
      },
      {
        path: 'threat-graph',
        component: ThreatGraphComponent,
      },
      {
        path: 'network-graph',
        component: NetworkGraphComponent,
      },
      {
        path: 'sankey',
        component: SankeyChartComponent,
      },
      {
        path: 'zones',
        component: ZonesComponent,
      },
      {
        path: 'risk-acceptance',
        component: RiskAcceptanceComponent,
      },
      {
        path: 'assets',
        loadChildren: () =>
          import('./rbvm/asset/asset.module').then((m) => m.AssetModule),
        canActivate: [permissionGuard],
      },
      {
        path: 'auto-discovery',
        component: AutoDiscoveryComponent,
        canActivate: [permissionGuard],
      },
      { path: 'ip', component: KnowledgeGraphIpComponent },
      {
        path: 'integrations',
        component: IntegrationsComponent,
      },
      {
        path: 'notification',
        component: UserRiskNotificationComponent,
      },
      {
        path: 'admin-panel',
        component: AdminPanelComponent,
        canActivate: [systemAdminGuard],
      },
      {
        path: 'scanner-approve',
        component: ScanapproveComponent,
        canActivate: [systemAdminGuard],
      },
      {
        path: 'listmenu-items',
        component: RbacMenuComponent,
        canActivate: [systemAdminGuard],
      },
      {
        path: 'users',
        component: UsersComponent,
      },
      {
        path: 'user-scan-details',
        component: ScandetailsuserComponent,
      },
      {
        path: 'analyst-panel',
        component: TechnicianPanelComponent,
        canActivate: [systemTechnicianGuard],
      },
      {
        path: 'zone-separation',
        component: ZoneSeparationComponent,
      },
      {
        path: 'search',
        component: SearchComponent,
      },
      {
        path: 'info',
        component: AssetVulnInfoComponent,
      },
      {
        path: 'workflow-external',
        component: WorkflowComponent,
        canActivate: [permissionGuard],
      },
      {
        path: 'workflow-internal',
        component: WorkflowInternalComponent,
        canActivate: [permissionGuard],
        children: [
          {
            path: 'my-tickets',
            component: MyTicketsComponent,
          },
        ],
      },
      {
        path: 'my-tickets',
        component: MyTicketsComponent,
      },
      {
        path: 'discovery-insights',
        component: NavDiscoveryComponent,
        canActivate: [permissionGuard],
        children: [
          {
            path: 'auto-discovery',
            component: AutoDiscoveryComponent,
            canActivate: [permissionGuard],
          },
          {
            path: 'tap-discovery',
            component: TapDiscoveryComponent,
            canActivate: [permissionGuard],
          },
          {
            path: 'scope',
            component: ConfigurationManagementComponent,
            canActivate: [permissionGuard],
          },
          {
            path: 'switch-discovery',
            component: SwitchDiscoveryComponent,
            canActivate: [permissionGuard],
          },
        ],
      },
      {
        path: 'application-settings',
        component: SettingsComponent,
        canActivate: [permissionGuard],
        children: [
          {
            path: 'user-details',
            component: UserdetailsComponent,
            canActivate: [permissionGuard],
          },
          {
            path: 'accept-risk',
            component: RiskApprovalComponent,
            canActivate: [permissionGuard],
          },
          {
            path: 'ticket-panel',
            component: AdminPanelComponent,
            canActivate: [permissionGuard],
          },
          {
            path: 'scan-approval',
            component: ScanapproveComponent,
            canActivate: [permissionGuard],
          },
          {
            path: 'menu-items',
            component: RbacMenuComponent,
            canActivate: [permissionGuard],
          },
          {
            path: 'roles',
            component: RolesRbacComponent,
            canActivate: [permissionGuard],
          },
          {
            path: 'users',
            component: UsersComponent,
            canActivate: [permissionGuard],
          },
          {
            path: 'user-approval',
            component: UserApprovalComponent,
            canActivate: [permissionGuard],
          },
          {
            path: 'license-info',
            component: LicensedetailComponent,
            canActivate: [permissionGuard],
          },
          {
            path: 'change-cred',
            component: ChangePasswordComponent,
            canActivate: [permissionGuard],
          },
          {
            path: 'inv-editor',
            component: InvEditorComponent,
            canActivate: [permissionGuard],
          },
          {
            path: 'crq-assumptions',
            component: AssumptionsComponent,
            canActivate: [permissionGuard],
          },
        ],
      },
      {
        path: 'reports',
        component: ReportsComponent,
        canActivate: [permissionGuard],
      },
      {
        path: 'workflow/create',
        component: CreateWorkflowComponent,
      },
      {
        path: 'workflow-internal/all-requests',
        component: AllRequestsComponent,
      },
      {
        path: 'workflow-internal/ticket-details/:id',
        component: SubjectDetailComponent,
      },
      {
        path: 'workflow-internal/create-ticket',
        component: CreateWorkflowInternalComponent,
      },
      {
        path: 'workflow-internal/my-tickets',
        component: MyTicketsComponent,
      },
      {
        path: 'workflow-internal/:priority',
        component: WorkflowListsComponent,
      },
      {
        path: 'workflow-internal/status/:status',
        component: WorkflowListsComponent,
      },
      {
        path: 'workflow-internal/department/:departmentId',
        component: WorkflowListsComponent,
      },
      {
        path: 'cytwin-calculation',
        component: CytwinCalculatorComponent,
      },
      {
        path: 'search',
        component: SearchComponent,
      },
      {
        path: 'ai-tab',
        component: AiTabComponent,
        canActivate: [permissionGuard],
        children: [
          {
            path: 'ai',
            loadChildren: () =>
              import('./rbvm/ai/ai.module').then((m) => m.AiModule),
            canActivate: [permissionGuard],
          },
        ],
      },
      {
        path: 'crq',
        loadChildren: () =>
          import('../app/crq/crq.module').then((m) => m.CrqModule),
      },
      {
        path: 'asset-exposure',
        component: AssetExposureComponent,
        canActivate: [permissionGuard],
      },
      {
        path: 'sbom',
        component: SbomComponent,
      },
      {
        path: 'attack-visibility',
        component: NavCompromisabilityComponent,
        canActivate: [permissionGuard],
        children: [
          {
            path: 'heat-map',
            component: ZoneSegregationComponent,
            canActivate: [permissionGuard],
          },
          {
            path: 'attack-knowledge-graph',
            canActivate: [permissionGuard],
            children: [
              {
                path: '',
                redirectTo: 'knowledge-graph',
                pathMatch: 'full',
              },
              {
                path: 'knowledge-graph',
                component: AttackPathComponent,
                canActivate: [permissionGuard],
              },
              {
                path: 'attack-path-analysis',
                component: AttackIpComponent,
                canActivate: [permissionGuard],
              },
            ],
          },
          {
            path: 'compromisability',
            component: CompromisabilityListComponent,
            canActivate: [permissionGuard],
          },
        ],
      },
      {
        path: 'asset-exposure',
        component: AssetExposureComponent,
      },
      {
        path: 'attack-surface',
        component: AttackSurfaceManagementComponent,
      },
      {
        path: 'asset-visibility',
        component: AssetVisibilityComponent,
        canActivate: [permissionGuard],
        children: [
          {
            path: 'sla',
            component: SlaOverviewComponent,
            canActivate: [permissionGuard],
          },
          {
            path: 'risk-based-life-cycle',
            component: ATDMindmapComponent,
            canActivate: [permissionGuard],
          },
          {
            path: 'zones',
            component: ZonesComponent,
            canActivate: [permissionGuard],
          },
          {
            path: 'risk-acceptance',
            component: RiskAcceptanceComponent,
            canActivate: [permissionGuard],
          },
        ],
      },
      {
        path: 'vulnerabilities',
        loadChildren: () =>
          import('./rbvm/vulnerability/vulnerability.module').then(
            (m) => m.VulnerabilityModule,
          ),
        canActivate: [authGuard],
      },
      {
        path: 'vulnerabilities',
        loadChildren: () =>
          import('./rbvm/vulnerability/vulnerability.module').then(
            (m) => m.VulnerabilityModule,
          ),
        canActivate: [authGuard],
      },
      {
        path: 'vulnerability-visibility',
        component: VulnerabilityVisibilityComponent,
        canActivate: [permissionGuard],
        children: [
          {
            path: 'vulnerabilities',
            loadChildren: () =>
              import('./rbvm/vulnerability/vulnerability.module').then(
                (m) => m.VulnerabilityModule,
              ),
            canActivate: [permissionGuard],
          },
          {
            path: 'patches',
            component: PatchesComponent,
            canActivate: [permissionGuard],
          },
          {
            path: 'high-risk-asset',
            component: RiskscoreLandingComponent,
            canActivate: [permissionGuard],
          },
          {
            path: 'ransomware',
            component: RansomwareComponent,
            canActivate: [permissionGuard],
          },
          {
            path: 'exploit-code',
            component: ExploitCodeComponent,
            canActivate: [permissionGuard],
          },
        ],
      },
      {
        path: 'threat-visibility',
        component: ThreatVisibilityComponent,
        canActivate: [permissionGuard],
      },
      {
        path: 'threat-visibility',
        component: ThreatVisibilityComponent,
        canActivate: [permissionGuard],
        children: [
          {
            path: 'threat-intelligence/:type',
            component: ThreatIntelComponent,
            canActivate: [permissionGuard],
          },
          {
            path: 'threat-intelligence',
            component: ThreatIntelComponent,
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
            path: 'impact-due-to-threats',
            component: ThreatImpactComponent,
            canActivate: [permissionGuard],
          },
        ],
      },
      {
        path: 'mitre-visibility',
        component: MitreVisibilityComponent,
        canActivate: [permissionGuard],
        children: [
          {
            path: 'attack-mitre',
            component: AttackMitreComponent,
            canActivate: [permissionGuard],
          },
          {
            path: 'defend-mitre',
            component: DefenceMitreComponent,
            canActivate: [permissionGuard],
          },
        ],
      },
      {
        path: 'scope',
        component: ConfigurationManagementComponent,
      },
    ],
  },
  {
    path: 'unauthorized',
    component: UnauthorizedComponent,
    // canActivate: [userGuard],
  },

  { path: '**', component: ErrorComponent },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
