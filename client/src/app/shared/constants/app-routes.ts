export const AppRoutes = {
  LOGIN: 'login',
  UNAUTHORIZED: 'unauthorized',
  ERROR: '**',

  CYTWIN: {
    BASE: 'cytwin',
    DASHBOARD: 'landing-page',

    AI_TAB: {
      BASE: 'ai-tab',
      AI: 'ai',
    },

    AI: {
      BASE: 'ai-red-teaming',
      POSTURE: 'posture-management',
      COMPLIANCE: 'ai-compliance',
      MODEL_INSIGHTS: 'model-insights',
      RESPONSIBLE_AI: 'responsible-ai',
      INFRA_POSTURE: 'infraposture-overview',
      SOFTWARE_INFRA_RISK: 'software-infra-risk',
    },

    WORKFLOW_EXTERNAL: 'workflow-external',

    WORKFLOW_INTERNAL: {
      BASE: 'workflow-internal',
      MY_TICKETS: 'my-tickets',
      CREATE_TICKET: 'create-ticket',
      ALL_REQUESTS: 'all-requests',
      TICKET_DETAILS: 'ticket-details/:id',
      BY_PRIORITY: ':priority',
      BY_STATUS: 'status/:status',
      BY_DEPARTMENT: 'department/:departmentId',
    },

    SETTINGS: {
      BASE: 'application-settings',
      USER_DETAILS: 'user-details',
      ACCEPT_RISK: 'accept-risk',
      TICKET_PANEL: 'ticket-panel',
      SCAN_APPROVAL: 'scan-approval',
      MENU: 'menu-items',
      ROLES_PERM: 'roles',
      USERS: 'users',
      USER_APPROVAL: 'user-approval',
      LICENSE_INFO: 'license-info',
      CHANGE_CRED: 'change-cred',
    },

    VULNERABILITY_VISIBILITY: {
      BASE: 'vulnerability-visibility',
      VULNERABILITIES: 'vulnerabilities',
      PATCHES: 'patches',
      HIGH_RISK_ASSET: 'high-risk-asset',
      RANSOMWARE: 'ransomware',
    },

    THREAT_VISIBILITY: {
      BASE: 'threat-visibility',
      THREAT_INTEL: 'threat-intelligence',
      THREAT_CONTROL: 'threat-control',
      HEAT_MAP: 'heat-map',
      IMPACT_THREATS: 'impact-due-to-threats',
    },

    MITRE_VISIBILITY: {
      BASE: 'mitre-visibility',
      ATTACK_MITRE: 'attack-mitre',
      DEFEND_MITRE: 'defend-mitre',
      ATLAS_MITRE: 'atlas-mitre',
      CREF_NAVIGATOR: 'cref-navigator',
    },

    ATTACK_VISIBILITY: {
      BASE: 'attack-visibility',
      ASSET_EXPOSURE: 'asset-exposure',
      SBOM: 'sbom',
      HEAT_MAP: 'heat-map',
      ATTACK_KG: {
        BASE: 'attack-knowledge-graph',
        GRAPH: 'knowledge-graph',
        PATH_ANALYSIS: 'attack-path-analysis',
      },
      COMPROMISABILITY: 'compromisability',
    },

    ASSET_VISIBILITY: {
      BASE: 'asset-visibility',
      SLA: 'sla',
      LIFECYCLE: 'risk-based-life-cycle',
      ZONES: 'zones',
      RISK_ACCEPTANCE: 'risk-acceptance',
    },

    ASSETS: 'assets',
    AUTO_DISCOVERY: 'auto-discovery',
    IP: 'ip',
    INTEGRATIONS: 'integrations',
    NOTIFICATION: 'notification',
    ADMIN_PANEL: 'admin-panel',
    SCANNER_APPROVE: 'scanner-approve',
    MENU_ITEMS_LIST: 'listmenu-items',
    USERS: 'users',
    USER_SCAN_DETAILS: 'user-scan-details',
    ANALYST_PANEL: 'analyst-panel',
    ZONE_SEPARATION: 'zone-separation',
    SEARCH: 'search',
    INFO: 'info',

    COMPLIANCE: {
      BASE: 'compliance',
      DPDP: 'compliance-dpdp',
    },

    REPORTS: 'reports',
    CREATE_WORKFLOW: 'workflow/create',
    CALCULATOR: 'cytwin-calculation',

    CRQ: {
      BASE: 'crq',
      DASHBOARD: 'dashboard',
      RISK_METRICS: 'risk-metrics',
      FINANCIAL_METRICS: 'financial-metrics',
      IMPACT_THREATS: 'impact-due-to-threats',
      THREAT_CONTROL: 'threat-control',
      HEAT_MAP: 'heat-map',
      KPI: 'kpi',
    },

    OQ: {
      BASE: 'oq',
      METRICS: 'metrics',
      METRICS_2: 'metrics-2',
      METRICS_3: 'metrics-3',
    },

    EXPOSURE: 'exposure',
    PERFORMANCE_ANALYZER: 'performance-analyzer',
    ASSET_HOROSCOPE: 'asset-horoscope',
    ATTACK_SURFACE: 'attack-surface',

    //---- Miscellaneous direct routes---
    THREAT_VULN_DETAILS: 'threat-vuln-details',
    ACTIVE_THREATS: 'active-threats',
    TARGET_VICTIMS: 'target-victims',
    MALWARE: 'malware',
    INDICATORS: 'indicators',
    NAVIGATOR: 'navigator',
    THREAT_GRAPH: 'threat-graph',
    NETWORK_GRAPH: 'network-graph',
    ZONES: 'zones',
    RISK_ACCEPTANCE: 'risk-acceptance',
    ASSET_EDIT: 'asset-edit',
  },
};

export function buildCytwinPath(...segments: string[]): string {
  return [AppRoutes.CYTWIN.BASE, ...segments].join('/');
}
