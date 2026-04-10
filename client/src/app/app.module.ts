import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { CommonModule, DatePipe } from '@angular/common';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { AppCommonModule } from './app.common.module';
import { AppRoutingModule } from './app-routing.module';
import { NgxGaugeModule } from 'ngx-gauge';
import { AppComponent } from './app.component';
import { AssetDiscoveryComponent } from './sbom/asset-discovery/asset-discovery.component';
import { ActiveIotDiscoveryComponent } from './sbom/asset-discovery/active-iot-discovery/active-iot-discovery.component';
import { PassiveIotDiscoveryComponent } from './sbom/asset-discovery/passive-iot-discovery/passive-iot-discovery.component';


/**
 * PrimgNg Imports
 */
import { InputOtpModule } from 'primeng/inputotp';
import { ToastModule } from 'primeng/toast';
import { SplitButtonModule } from 'primeng/splitbutton';
import { DialogService } from 'primeng/dynamicdialog';
import { OrganizationChartModule } from 'primeng/organizationchart';
import { TerminalService } from 'primeng/terminal';
import { ConfirmationService, MessageService } from 'primeng/api';
import { StepperModule } from 'primeng/stepper';
import { DropdownModule } from 'primeng/dropdown';
import { MultiSelectModule } from 'primeng/multiselect';
import { TooltipModule } from 'primeng/tooltip';
import { TableModule } from 'primeng/table';
import { TabViewModule } from 'primeng/tabview';
import { TabMenuModule } from 'primeng/tabmenu';
import { BreadcrumbModule } from 'primeng/breadcrumb';


/**
 * PrimeNg Ends
 */

/**
 * Auth
 */

import { LoginComponent } from './auth/login/login.component';
import { AuthInterceptor } from './auth/auth-interceptor.interceptor';
import { UserAgreementComponent } from './auth/user-agreement/user-agreement.component';
import { ClickwrapAgreementComponent } from './auth/clickwrap-agreement/clickwrap-agreement.component';

/**
 * Auth Ends
 */

/**
 * Settings
 */

import { SettingsComponent } from './rbvm/shared/layout/settings/settings.component';
import { LicensedetailComponent } from './rbvm/shared/layout/settings/licensedetail/licensedetail.component';
import { UserdetailsComponent } from './rbvm/shared/layout/settings/userdetails/userdetails.component';

/**
 * Settings Ends
 */

//----RBVM-----
import { RbvmLayoutComponent } from './rbvm/shared/layout/rbvm-layout.component';
import { NavbarComponent } from './rbvm/shared/layout/nav/nav.component';
import { FooterComponent } from './rbvm/shared/layout/footer/footer.component';
import { HeaderComponent } from './rbvm/shared/layout/header/header.component';
import { DetailPopupComponent } from './rbvm/detail-popup/detail-popup.component';
import { ThreatGraphComponent } from './rbvm/threat-graph/threat-graph.component';
import { CveComponent } from './rbvm/cve/cve.component';
import { IntegrationsComponent } from './rbvm/integrations/integrations.component';
import { CreateWorkflowComponent } from './rbvm/workflow/create-workflow/create-workflow.component';
import { WorkflowComponent } from './rbvm/workflow/workflow.component';
import { ReportsComponent } from './rbvm/reports/reports.component';
import { VulnerabilitySeverityComponent } from './rbvm/vulnerability/vulnerability-severity/vulnerability-severity.component';
import { PatchesComponent } from './rbvm/patches/patches.component';
import { RansomwareComponent } from './rbvm/ransomware/ransomware.component';
import { CveDetailsComponent } from './rbvm/vulnerability/cve-details/cve-details.component';
import { VulnerabilitiesComponent } from './rbvm/vulnerability/vulnerabilities/vulnerabilities.component';
import { VulnerabilityListComponent } from './rbvm/vulnerability/vulnerability-list/vulnerability-list.component';
// import { SearchComponent } from './rbvm/search/search.component';
import { SearchComponent } from './rbvm/search-page/search/search.component';
import { AssetListComponent } from './rbvm/asset/asset-list/asset-list.component';
import { AssetScoreComponent } from './rbvm/asset/asset-score/asset-score.component';
import { Mindmap2Component } from './rbvm/mindmap/mindmap2/mindmap2.component';
import { PopupComponentComponent } from './rbvm/popup-component/popup-component.component';
import { SortControlComponent } from './rbvm/shared/sort-control/sort-control.component';
import { RiskscoreLandingComponent } from './rbvm/riskscore-landing/riskscore-landing.component';
import { ImpactListComponent } from './rbvm/impact/impact-list/impact-list.component';
import { TechniqueMindmapComponent } from './rbvm/mindmap/technique-mindmap/technique-mindmap.component';

import { DefenceMitreComponent } from './rbvm/defence-mitre/defence-mitre.component';
import { ATDMindmapComponent } from './rbvm/mindmap/atd-mindmap/atd-mindmap.component';
import { AttackMitreComponent } from './rbvm/attack-mitre/attack-mitre.component';
import { MitreNodeComponent } from './rbvm/attack-mitre/mitre-node/mitre-node.component';
import { DefenceDetailPopupComponent } from './rbvm/defence-detail-popup/defence-detail-popup.component';
import { MitreDetailPopupComponent } from './rbvm/mitre-detail-popup/mitre-detail-popup.component';
import { DefenceMitreListComponent } from './rbvm/defence-mitre/defence-mitre-list/defence-mitre-list.component';
import { AttackdefenceComponent } from './rbvm/mindmap/attackdefence/attackdefence.component';
import { DefendNodeComponent } from './rbvm/defence-mitre/defend-node/defend-node.component';
import { SampleMindmapComponent } from './rbvm/mindmap/sample-mindmap/sample-mindmap.component';

import { IntegrationPopupComponent } from './rbvm/integrations/integration-popup/integration-popup.component';
import { ChatbotComponent } from './rbvm/ai/chatbot/chatbot.component';
import { AtlasMitreComponent } from './rbvm/atlas-mitre/atlas-mitre.component';
import { AtlasNodeComponent } from './rbvm/atlas-mitre/atlas-node/atlas-node.component';
import { AtlasSearchComponent } from './rbvm/atlas-mitre/atlas-search/atlas-search.component';
import { AtlasPopupComponent } from './rbvm/atlas-mitre/atlas-popup/atlas-popup.component';
import { AiModule } from './rbvm/ai/ai.module';
import { AiTabComponent } from './rbvm/ai-tab/ai-tab.component';
import { RiskAcceptanceComponent } from './rbvm/risk-acceptance/risk-acceptance.component';
import { UploadPreviewComponent } from './rbvm/upload-preview/upload-preview.component';
import { CytwinCalculatorComponent } from './rbvm/cytwin-calculator/cytwin-calculator.component';
import { WorkflowInternalComponent } from './rbvm/workflow/workflow-internal/workflow-internal.component';
import { CreateWorkflowInternalComponent } from './rbvm/workflow/workflow-internal/create-workflow-internal/create-workflow-internal.component';
import { AdminPanelComponent } from './rbvm/admin-panel/admin-panel.component';
import { RiskPopupComponent } from './rbvm/risk-acceptance/risk-popup/risk-popup.component';
import { RiskApprovalComponent } from './rbvm/risk-acceptance/risk-approval/risk-approval.component';
import { MyTicketsComponent } from './rbvm/workflow/workflow-internal/my-tickets/my-tickets.component';
import { UserRiskNotificationComponent } from './rbvm/risk-acceptance/user-risk-notification/user-risk-notification.component';
import { RiskRejectPopupComponent } from './rbvm/risk-acceptance/risk-reject-popup/risk-reject-popup.component';
import { TechnicianPanelComponent } from './rbvm/technician-panel/technician-panel.component';
import { WorkflowListsComponent } from './rbvm/workflow-internal/workflow-lists/workflow-lists.component';
import { ZonesComponent } from './rbvm/zones/zones.component';
import { NodeDetailComponent } from './rbvm/threat-graph/node-detail/node-detail.component';
import { NetworkGraphComponent } from './rbvm/threat-graph/network-graph/network-graph.component';
import { ScanapproveComponent } from './rbvm/scanapprove/scanapprove.component';
import { ScanDetailsComponent } from './rbvm/scanapprove/scan-details/scan-details.component';
import { ScandetailsuserComponent } from './rbvm/scandetailsuser/scandetailsuser.component';
import { UserscanlistingComponent } from './rbvm/scandetailsuser/userscanlisting/userscanlisting.component';
import { SlaOverviewComponent } from './rbvm/sla/sla-overview/sla-overview.component';
import { AttackttpPopupComponent } from './rbvm/attack-mitre/attackttp-popup/attackttp-popup.component';
import { ZoneSeparationComponent } from './rbvm/zone-separation/zone-separation.component';
// import { CompromisabilityComponent } from './rbvm/compromisability/compromisability.component';
// import { AttackLandscapeComponent } from './rbvm/compromisability/attack-landscape/attack-landscape.component';
// import { ZoneSegregationComponent } from './rbvm/zone-segregation/zone-segregation.component';
// import { CompromisabilityListComponent } from './rbvm/compromisability/compromisability-list/compromisability-list.component';
import { SankeyChartComponent } from './rbvm/sankey-chart/sankey-chart.component';
import { SlaListComponent } from './rbvm/sla/sla-list/sla-list.component';
import { AssetVulnInfoComponent } from './rbvm/asset-vuln-info/asset-vuln-info.component';
// import { MitreVisibilityComponent } from './rbvm/compromisability/mitre-visibility/mitre-visibility.component';
import { AllRequestsComponent } from './rbvm/workflow/workflow-internal/all-requests/all-requests.component';
import { SubjectDetailComponent } from './rbvm/workflow/workflow-internal/subject-detail/subject-detail.component';
// import { AttackPathComponent } from './rbvm/compromisability/attack-path/attack-path.component';
import { RolesRbacComponent } from './rbvm/rbac/roles-rbac/roles-rbac.component';
// import { AttackIpComponent } from './rbvm/compromisability/attack-ip/attack-ip.component';
import { RbacMenuComponent } from './rbvm/rbac/roles-rbac/rbac-menu/rbac-menu.component';
// import { CompDashboardComponent } from './rbvm/compromisability/comp-dashboard/comp-dashboard.component';
// import { ExploitDetailsPopupComponent } from './rbvm/compromisability/comp-dashboard/exploit-details-popup/exploit-details-popup.component';
import { MitreNavigatorComponent } from './rbvm/mitre-navigator/mitre-navigator.component';
import { NavCompromisabilityComponent } from './nav-compromisability/nav-compromisability.component';
import { AttackSurfaceManagementComponent } from './nav-compromisability/attack-surface-management/attack-surface-management.component';
import { AttackLandscapeComponent } from './nav-compromisability/attack-landscape/attack-landscape.component';
import { AttackPathListingComponent } from './nav-compromisability/attack-path/attack-path-listing/attack-path-listing.component';
import { AttackPathComponent } from './nav-compromisability/attack-path/attack-path.component';
import { AttackIpComponent } from './nav-compromisability/attack-ip/attack-ip.component';
import { AttackVisibilityComponent } from './nav-compromisability/attack-visibility/attack-visibility.component';
import { ZoneSegregationComponent } from './nav-compromisability/zone-segregation/zone-segregation.component';
import { CompromisabilityListComponent } from './nav-compromisability/compromisability-list/compromisability-list.component';
import { ThreatIntelComponent } from './nav-compromisability/threat-intel/threat-intel.component';
import { MitreVisibilityComponent } from './mitre/mitre-visibility/mitre-visibility.component';
import { ThreatVisibilityComponent } from './threat-visibility/threat-visibility.component';
import { VulnerabilityVisibilityComponent } from './vulnerability-visibility/vulnerability-visibility.component';
import { AssetVisibilityComponent } from './asset-visibility/asset-visibility.component';
import { IpDetailGraphComponent } from './nav-compromisability/attack-visibility/ip-detail-graph/ip-detail-graph.component';
import { ExploitDetailsPopupComponent } from './nav-compromisability/attack-visibility/exploit-details-popup/exploit-details-popup.component';
import { KnowledgeGraphIpComponent } from './nav-compromisability/knowledge-graph-ip/knowledge-graph-ip.component';
import { EditIncidentComponent } from './rbvm/workflow/workflow-internal/edit-incident/edit-incident.component';
import { CxoViewComponent } from './cxo-view/cxo-view.component';
import { ThreatReportComponent } from './nav-compromisability/threat-intel/threat-report/threat-report.component';
import { ThreatMalwareComponent } from './nav-compromisability/threat-intel/threat-malware/threat-malware.component';
import { AssetHoroscopeComponent } from './rbvm/asset-horoscope/asset-horoscope.component';
import { ThreatIndicatorsComponent } from './nav-compromisability/threat-intel/threat-indicators/threat-indicators.component';
import { ListComponent } from './rbvm/list/list.component';
import { AssetExposureComponent } from './nav-compromisability/asset-exposure/asset-exposure.component';
import { ThreatVulnComponent } from './nav-compromisability/threat-intel/threat-vuln/threat-vuln.component';
import { ActiveThreatsComponent } from './nav-compromisability/threat-intel/active-threats/active-threats.component';
import { TargettedVictimsComponent } from './nav-compromisability/threat-intel/targetted-victims/targetted-victims.component';
import { UsersComponent } from './rbvm/rbac/users/users.component';
import { PrivilegesComponent } from './rbvm/rbac/privileges/privileges.component';
import { UserApprovalComponent } from './rbvm/rbac/user-approval/user-approval.component';
import { HttpCancelInterceptor } from './services/http-cancel.interceptor';
import { AutoDiscoveryComponent } from './nav-discovery/auto-discovery/auto-discovery.component';
import { ChangePasswordComponent } from './rbvm/shared/layout/change-password/change-password.component';
import { AeListingComponent } from './nav-compromisability/asset-exposure/ae-listing/ae-listing.component';
import { FileDataMapperComponent } from './rbvm/integrations/file-data-mapper/file-data-mapper.component';
import { ApplicationAttackMatrixComponent } from './mitre/application-attack-matrix/application-attack-matrix.component';
import { ConfigurationManagementComponent } from './nav-discovery/configuration-management/configuration-management.component';
import { SharedModule } from './shared/shared.module';
import { SharedSearchModule } from './shared/shared-search.module';
import { ExploitCodeComponent } from './rbvm/vulnerability/exploit-code/exploit-code.component';
import { SwitchDiscoveryComponent } from './switch-discovery/switch-discovery.component';

import { NavDiscoveryComponent } from './nav-discovery/nav-discovery.component';
import { TapDiscoveryComponent } from './nav-discovery/tap-discovery/tap-discovery.component';
import { CrqThreatModule } from './shared/modules/crq-threat/crq-threat.module';
import { PatchPostureComponent } from './nav-discovery/patch-posture/patch-posture.component';
import { ConfigPopupComponent } from './nav-discovery/config-popup/config-popup.component';
import { AssumptionsComponent } from './crq/assumptions/assumptions.component';
import { InvEditorComponent } from './rbvm/integrations/inv-editor/inv-editor.component';

//==========================SBOM================================//
import { SbomComponent } from './sbom/sbom.component';
import { InventoryOverviewComponent } from './sbom/inventory-overview/inventory-overview.component';
import { SourceListingComponent } from './sbom/source-listing/source-listing.component';
import { DomainAsmComponent } from './nav-compromisability/asset-exposure/domain-asm/domain-asm.component';
import { TechnicianDashboardComponent } from './technician-dashboard/technician-dashboard.component';
@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    //----RBVM-----

    RbvmLayoutComponent,

    FooterComponent,
    NavbarComponent,
    HeaderComponent,
    AssetDiscoveryComponent,
    ActiveIotDiscoveryComponent,
    PassiveIotDiscoveryComponent,
    DetailPopupComponent,
    ThreatGraphComponent,
    IntegrationsComponent,
    CreateWorkflowComponent,
    WorkflowComponent,
    ReportsComponent,
    SwitchDiscoveryComponent,
    SortControlComponent,
    VulnerabilitySeverityComponent,
    PatchesComponent,
    RansomwareComponent,
    CveComponent,
    VulnerabilitiesComponent,
    VulnerabilityListComponent,
    CveDetailsComponent,
    SearchComponent,
    AssetScoreComponent,
    AssetListComponent,
    Mindmap2Component,
    PopupComponentComponent,
    RiskscoreLandingComponent,
    ImpactListComponent,
    TechniqueMindmapComponent,
    DefenceMitreComponent,
    ATDMindmapComponent,
    AttackMitreComponent,
    MitreNodeComponent,
    DefenceDetailPopupComponent,
    MitreDetailPopupComponent,
    DefenceMitreListComponent,
    AttackdefenceComponent,
    DefendNodeComponent,
    LicensedetailComponent,
    UserdetailsComponent,
    UserAgreementComponent,
    ClickwrapAgreementComponent,
    SampleMindmapComponent,
    // FormulaComponent,
    IntegrationPopupComponent,
    ChatbotComponent,
    AtlasMitreComponent,
    AtlasNodeComponent,
    AtlasSearchComponent,
    AtlasPopupComponent,
    AiTabComponent,
    RiskAcceptanceComponent,
    UploadPreviewComponent,
    CytwinCalculatorComponent,
    WorkflowInternalComponent,
    CreateWorkflowInternalComponent,
    AdminPanelComponent,
    RiskPopupComponent,
    RiskApprovalComponent,
    MyTicketsComponent,
    UserRiskNotificationComponent,
    RiskRejectPopupComponent,
    TechnicianPanelComponent,
    WorkflowListsComponent,
    ZonesComponent,
    NodeDetailComponent,
    NetworkGraphComponent,
    ScanapproveComponent,
    ScanDetailsComponent,
    ScandetailsuserComponent,
    UserscanlistingComponent,
    SlaOverviewComponent,
    AttackttpPopupComponent,
    ZoneSeparationComponent,
    IpDetailGraphComponent,
    ExploitDetailsPopupComponent,
    KnowledgeGraphIpComponent,
    // CompromisabilityComponent,
    // AttackLandscapeComponent,
    // ZoneSegregationComponent,
    // CompromisabilityListComponent,
    SankeyChartComponent,
    SlaListComponent,
    AssetVulnInfoComponent,
    // MitreVisibilityComponent,
    AllRequestsComponent,
    SubjectDetailComponent,
    // AttackPathComponent,
    RolesRbacComponent,
    // AttackIpComponent,
    RbacMenuComponent,
    // CompDashboardComponent,
    // ExploitDetailsPopupComponent,
    MitreNavigatorComponent,
    NavCompromisabilityComponent,
    AttackSurfaceManagementComponent,
    AttackLandscapeComponent,
    AttackPathComponent,
    AttackPathListingComponent,
    AttackIpComponent,
    AttackVisibilityComponent,
    ZoneSegregationComponent,
    CompromisabilityListComponent,
    ThreatIntelComponent,

    //CRVEM
    UsersComponent,
    MitreVisibilityComponent,
    ThreatVisibilityComponent,
    VulnerabilityVisibilityComponent,
    AssetVisibilityComponent,
    AttackMitreComponent,
    EditIncidentComponent,
    CxoViewComponent,
    ThreatReportComponent,
    ThreatMalwareComponent,
    AssetHoroscopeComponent,
    ThreatIndicatorsComponent,
    ListComponent,
    AssetExposureComponent,
    ThreatVulnComponent,
    ActiveThreatsComponent,
    TargettedVictimsComponent,
    PrivilegesComponent,
    UserApprovalComponent,
    AutoDiscoveryComponent,
    SettingsComponent,
    ChangePasswordComponent,
    AeListingComponent,
    FileDataMapperComponent,
    ApplicationAttackMatrixComponent,
    ExploitCodeComponent,
    ConfigurationManagementComponent,
    NavDiscoveryComponent,
    TapDiscoveryComponent,
    PatchPostureComponent,
    ConfigPopupComponent,
    AssumptionsComponent,
    InvEditorComponent,

    //Sbom
    SbomComponent,
    InventoryOverviewComponent,
    SourceListingComponent,
    DomainAsmComponent,
    TechnicianDashboardComponent,
  ],
  imports: [
    CommonModule,
    BrowserModule,
    BrowserAnimationsModule,
    HttpClientModule,
    AppCommonModule,
    AppRoutingModule,
    SharedModule,
    SharedSearchModule,
    CrqThreatModule,
    NgxGaugeModule,
    DragDropModule,
    OrganizationChartModule,
    DropdownModule,
    MultiSelectModule,
    TooltipModule,
    TableModule,
    TabViewModule,
    TabMenuModule,
    StepperModule,
    BreadcrumbModule,
    InputOtpModule,
    ToastModule,
    AiModule,
    SplitButtonModule,
  ],
  providers: [
    DatePipe,
    DialogService,
    MessageService,
    ConfirmationService,
    TerminalService,
    PopupComponentComponent,
    ConfirmationService,
    DialogService,
    provideAnimationsAsync(),
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true,
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpCancelInterceptor,
      multi: true,
    },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
