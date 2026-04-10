import { AfterViewInit, Component, OnInit } from '@angular/core';
import { CommonService } from '../../services/common.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { LoaderService } from '../../services/loader.service';
import { ThemeService } from '../../services/theme.service';
// import { ExploitDetailsPopupComponent } from '../comp-dashboard/exploit-details-popup/exploit-details-popup.component';
import { DialogService } from 'primeng/dynamicdialog';
import * as d3 from 'd3';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../environments/environment.development';
import { MenuItem } from 'primeng/api';

@Component({
  selector: 'app-threat-intel',
  templateUrl: './threat-intel.component.html',
  styleUrl: './threat-intel.component.scss',
})
export class ThreatIntelComponent implements OnInit, AfterViewInit {
  map: any;
  activeTab: number = 0;
  hideImg: boolean = true;
  activeMalware: any;
  activeThreat: any;
  activeTargetVictim: any;
  areaOptions: any;
  barOptions: any;
  showDashboard: boolean = true;
  showReportsTable: boolean = false;
  showMalData: boolean = false;
  showIndicatorTable: boolean = false;
  endpoint = `${environment.openCtiURl}/graphql`;
  token = environment.openCtiAuth;
  totalReport: number = 0;
  color: any;
  lastDayReport: number = 0;
  totalMalware: number = 0;
  lastDayMalware: number = 0;
  totalIndicator: number = 0;
  lastDayIndicator: number = 0;
  activeVulnerabilities: any[] = [];
  cursor: string = '';
  totalRecords: any;
  items: MenuItem[] = [];

  showList: boolean = false;
  showDetails: boolean = false;
  showThreatReport: boolean = false;
  MalwareRep: boolean = false;
  IndicatorRep: boolean = false;
  ThreatVuln: boolean = false;
  ActiveThreat: boolean = false;
  TargetVictim: boolean = false;

  zoneId: number = 1;
  scannerId: number = 1;
  extraExportItems: MenuItem[] = [];

  malwareAllData: any[] = [];
  reportAllData: any[] = [];
  indicatorAllData: any[] = [];
  targetedCountries: any[] = [];
  indicatorData = [];
  reportsData: any[] = [];
  malware: any[] = [];
  countries: any[] = [];
  formattedDate =
    new Date(new Date().getTime() - 24 * 60 * 60 * 1000)
      .toISOString()
      .split('.')[0] + '+05:30';
  first: number = 0;
  isLoading: boolean = false;
  activeThreatsData: any[] = [];
  TargetVictimData: any[] = [];
  type!: string;

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    private themeSeverice: ThemeService,
    public dialogService: DialogService,
    private router: Router,
    private route: ActivatedRoute,
    private http: HttpClient,
  ) {
    const apiResponse = [
      {
        id: '29a080a8-e1be-4b97-8f64-a52721d99d31',
        value: 'botnet_cc',
        color: '#c952a2',
      },
      {
        id: '5e59f45b-ab2c-4a24-83cd-f8433a185fa0',
        value: 'none',
        color: '#38af33',
      },
    ];
    this.color = apiResponse;

    this.areaOptions = {
      plugins: {
        legend: {
          display: false,
          position: 'right',
          labels: {
            usePointStyle: true,
            font: {
              size: (2 * window.innerHeight) / 100,
              color: '#a1a1aa',
            },
            color: '#a1a1aa',
          },
        },
      },
      scales: {
        r: {
          grid: {
            color: 'black',
          },
          ticks: {
            color: '#a1a1aa',
            font: {
              size: (2 * window.innerHeight) / 100,
              family: 'Arial',
              weight: 'bold',
            },
            backdropColor: 'transparent',
          },
        },
      },
    };

    this.barOptions = {
      indexAxis: 'y',
      maintainAspectRatio: false,
      aspectRatio: 1.3,
      plugins: {
        legend: {
          display: false,
          position: 'top',
          labels: {
            usePointStyle: true,
            font: {
              size: 9,
              color: '#a1a1aa',
            },
            color: '#a1a1aa',
          },
        },
      },
      scales: {
        x: {
          ticks: {
            color: '#8a8a9b',
            font: {
              family: '"ey_interstate", sans-serif',
              size: (2 * window.innerHeight) / 100,
              weight: 500,
            },
          },
          grid: {
            color: 'transparent',
            drawBorder: false,
          },
        },
        y: {
          ticks: {
            color: '#8a8a9b',
            font: {
              family: '"ey_interstate", sans-serif',
              size: (2 * window.innerHeight) / 100,
              weight: 500,
            },
          },
          grid: {
            color: '#1a1a24',
            drawBorder: false,
          },
        },
      },
      onHover: (event: any, chartElements: any) => {
        if (chartElements.length) {
          event.native.target.style.cursor = 'pointer';
        } else {
          event.native.target.style.cursor = 'default';
        }
      },
    };
  }

  ngAfterViewInit(): void {
    // this.createHeatmap();
  }

  ngOnInit() {
    // this.initializeMap();

    const url = this.router.url;
    const segments = url.split('/');
    this.type = segments[segments.length - 1];

    if (this.type === 'malware') this.showMalwareData();
    else if (this.type === 'reports') this.showReportTable();
    else this.getDashboard();
  }

  private buildExtraExportItems() {
    //const currentTab = this.dynamicTabs[this.activeTab]?.MenuName;
    const items: MenuItem[] = [];
    this.extraExportItems = items;
  }

  buildThreatIntelPayload = () => ({
    user_id: Number(this.commonService.getUserID()),
    zone_id: this.zoneId,
    scanner_id: this.scannerId,
  });

  getDashboard() {
    this.getTotalMalwareCount();
    this.getTotalReportCount();
    this.getTotalIndicatorCount();
    this.mostActiveThreats();
    this.mostTargetVictims();
    this.mostTargetMalware();
    this.mostActiveVulnerabilities();
    this.targetedCountires();
  }

  getTotalMalwareCount() {
    const payload = {
      query: `query StixCoreObjectsNumberNumberSeriesQuery(
        $dateAttribute: String
        $types: [String]
        $startDate: DateTime
        $endDate: DateTime
        $onlyInferred: Boolean
        $filters: FilterGroup
        $search: String
      ) {
        stixCoreObjectsNumber(dateAttribute: $dateAttribute, types: $types, startDate: $startDate, endDate: $endDate, onlyInferred: $onlyInferred, filters: $filters, search: $search) {
          total
          count
        }
      }`,
      variables: {
        dateAttribute: 'created_at',
        types: ['Stix-Core-Object'],
        startDate: null,
        endDate: this.formattedDate,
        onlyInferred: null,
        filters: {
          mode: 'and',
          filters: [
            {
              key: 'entity_type',
              values: ['Malware'],
            },
          ],
          filterGroups: [],
        },
        search: null,
      },
    };

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.token}`,
    });
    // API call
    this.commonService
      .commonApiMethod(
        'openCtiURl',
        'POST',
        'graphQl',
        {},
        payload,
        '',
        headers,
      )
      .subscribe({
        next: (response: any) => {
          this.totalMalware = response.data.stixCoreObjectsNumber.total;
          this.lastDayMalware =
            response.data.stixCoreObjectsNumber.total -
            response.data.stixCoreObjectsNumber.count;
        },
        error: (error) => {},
      });
  }

  getTotalReportCount() {
    const queryPayload = {
      query: `query StixCoreObjectsNumberNumberSeriesQuery(
        $dateAttribute: String
        $types: [String]
        $startDate: DateTime
        $endDate: DateTime
        $onlyInferred: Boolean
        $filters: FilterGroup
        $search: String
      ) {
        stixCoreObjectsNumber(dateAttribute: $dateAttribute, types: $types, startDate: $startDate, endDate: $endDate, onlyInferred: $onlyInferred, filters: $filters, search: $search) {
          total
          count
        }
      }`,
      variables: {
        dateAttribute: 'created_at',
        types: ['Stix-Core-Object'],
        startDate: null,
        endDate: this.formattedDate,
        onlyInferred: null,
        filters: {
          mode: 'and',
          filters: [
            {
              key: 'entity_type',
              values: ['Report'],
            },
          ],
          filterGroups: [],
        },
        search: null,
      },
    };

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.token}`,
    });
    // API call
    this.commonService
      .commonApiMethod(
        'openCtiURl',
        'POST',
        'graphQl',
        {},
        queryPayload,
        '',
        headers,
      )
      .subscribe({
        next: (response: any) => {
          this.totalReport = response.data.stixCoreObjectsNumber.total;
          this.lastDayReport =
            response.data.stixCoreObjectsNumber.total -
            response.data.stixCoreObjectsNumber.count;
        },
        error: (error) => {},
      });
  }

  getTotalIndicatorCount() {
    const payload = {
      query: `query StixCoreObjectsNumberNumberSeriesQuery(
        $dateAttribute: String
        $types: [String]
        $startDate: DateTime
        $endDate: DateTime
        $onlyInferred: Boolean
        $filters: FilterGroup
        $search: String
      ) {
        stixCoreObjectsNumber(dateAttribute: $dateAttribute, types: $types, startDate: $startDate, endDate: $endDate, onlyInferred: $onlyInferred, filters: $filters, search: $search) {
          total
          count
        }
      }`,
      variables: {
        dateAttribute: 'created_at',
        types: ['Stix-Core-Object'],
        startDate: null,
        endDate: this.formattedDate,
        onlyInferred: null,
        filters: {
          mode: 'and',
          filters: [
            {
              key: 'entity_type',
              values: ['Indicator'],
            },
          ],
          filterGroups: [],
        },
        search: null,
      },
    };

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.token}`,
    });
    // API call
    this.commonService
      .commonApiMethod(
        'openCtiURl',
        'POST',
        'graphQl',
        {},
        payload,
        '',
        headers,
      )
      .subscribe({
        next: (response: any) => {
          this.totalIndicator = response.data.stixCoreObjectsNumber.total;
          this.lastDayIndicator =
            response.data.stixCoreObjectsNumber.total -
            response.data.stixCoreObjectsNumber.count;
        },
        error: (error) => {},
      });
  }

  mostActiveThreats() {
    const payload = {
      query: `query StixRelationshipsHorizontalBarsDistributionQuery(
        $field: String!
        $operation: StatsOperation!
        $startDate: DateTime
        $endDate: DateTime
        $dateAttribute: String
        $isTo: Boolean
        $limit: Int
        $fromOrToId: [String]
        $elementWithTargetTypes: [String]
        $fromId: [String]
        $fromRole: String
        $fromTypes: [String]
        $toId: [String]
        $toRole: String
        $toTypes: [String]
        $relationship_type: [String]
        $confidences: [Int]
        $search: String
        $filters: FilterGroup
        $dynamicFrom: FilterGroup
        $dynamicTo: FilterGroup
      ) {
        stixRelationshipsDistribution(field: $field, operation: $operation, startDate: $startDate, endDate: $endDate, dateAttribute: $dateAttribute, isTo: $isTo, limit: $limit, fromOrToId: $fromOrToId, elementWithTargetTypes: $elementWithTargetTypes, fromId: $fromId, fromRole: $fromRole, fromTypes: $fromTypes, toId: $toId, toRole: $toRole, toTypes: $toTypes, relationship_type: $relationship_type, confidences: $confidences, search: $search, filters: $filters, dynamicFrom: $dynamicFrom, dynamicTo: $dynamicTo) {
          label
          value
          entity {
            __typename
            ... on BasicObject {
              __isBasicObject: __typename
              id
              entity_type
            }
            ... on BasicRelationship {
              __isBasicRelationship: __typename
              id
              entity_type
            }
            ... on StixObject {
              __isStixObject: __typename
              representative {
                main
              }
            }
            ... on StixRelationship {
              __isStixRelationship: __typename
              representative {
                main
              }
            }
            ... on Label {
              color
              id
            }
            ... on MarkingDefinition {
              x_opencti_color
              id
            }
            ... on Creator {
              name
              id
            }
            ... on Group {
              name
              id
            }
            ... on Status {
              template {
                name
                color
                id
              }
              id
            }
            ... on AdministrativeArea {
              id
            }
            ... on Artifact {
              id
            }
            ... on AttackPattern {
              id
            }
            ... on AutonomousSystem {
              id
            }
            ... on BankAccount {
              id
            }
            ... on Campaign {
              id
            }
            ... on CaseIncident {
              id
            }
            ... on CaseRfi {
              id
            }
            ... on CaseRft {
              id
            }
            ... on CaseTemplate {
              id
            }
            ... on Channel {
              id
            }
            ... on City {
              id
            }
            ... on Country {
              id
            }
            ... on CourseOfAction {
              id
            }
            ... on Credential {
              id
            }
            ... on CryptocurrencyWallet {
              id
            }
            ... on CryptographicKey {
              id
            }
            ... on CsvMapper {
              id
            }
            ... on DataComponent {
              id
            }
            ... on DataSource {
              id
            }
            ... on Directory {
              id
            }
            ... on DomainName {
              id
            }
            ... on EmailAddr {
              id
            }
            ... on EmailMessage {
              id
            }
            ... on EmailMimePartType {
              id
            }
            ... on EntitySetting {
              id
            }
            ... on Event {
              id
            }
            ... on ExternalReference {
              id
            }
            ... on Feedback {
              id
            }
            ... on Grouping {
              id
            }
            ... on Hostname {
              id
            }
            ... on IPv4Addr {
              id
            }
            ... on IPv6Addr {
              id
            }
            ... on Incident {
              id
            }
            ... on Indicator {
              id
            }
            ... on Individual {
              id
            }
            ... on Infrastructure {
              id
            }
            ... on IntrusionSet {
              id
            }
            ... on KillChainPhase {
              id
            }
            ... on Language {
              id
            }
            ... on MacAddr {
              id
            }
            ... on Malware {
              id
            }
            ... on MalwareAnalysis {
              id
            }
            ... on ManagerConfiguration {
              id
            }
            ... on MediaContent {
              id
            }
            ... on Mutex {
              id
            }
            ... on Narrative {
              id
            }
            ... on NetworkTraffic {
              id
            }
            ... on Note {
              id
            }
            ... on ObservedData {
              id
            }
            ... on Opinion {
              id
            }
            ... on Organization {
              id
            }
            ... on PaymentCard {
              id
            }
            ... on Persona {
              id
            }
            ... on PhoneNumber {
              id
            }
            ... on Position {
              id
            }
            ... on Process {
              id
            }
            ... on PublicDashboard {
              id
            }
            ... on Region {
              id
            }
            ... on Report {
              id
            }
            ... on Sector {
              id
            }
            ... on Software {
              id
            }
            ... on StixCoreRelationship {
              id
            }
            ... on StixFile {
              id
            }
            ... on StixRefRelationship {
              id
            }
            ... on StixSightingRelationship {
              id
            }
            ... on System {
              id
            }
            ... on Task {
              id
            }
            ... on Text {
              id
            }
            ... on ThreatActorGroup {
              id
            }
            ... on ThreatActorIndividual {
              id
            }
            ... on Tool {
              id
            }
            ... on TrackingNumber {
              id
            }
            ... on Url {
              id
            }
            ... on UserAccount {
              id
            }
            ... on UserAgent {
              id
            }
            ... on Vulnerability {
              id
            }
            ... on WindowsRegistryKey {
              id
            }
            ... on WindowsRegistryValueType {
              id
            }
            ... on Workspace {
              id
            }
            ... on X509Certificate {
              id
            }
          }
        }
      }`,
      variables: {
        field: 'internal_id',
        operation: 'count',
        startDate: '2024-10-23T00:00:00+05:30',
        endDate: null,
        dateAttribute: 'created_at',
        isTo: false,
        limit: 10,
        fromOrToId: null,
        elementWithTargetTypes: null,
        fromId: null,
        fromRole: null,
        fromTypes: null,
        toId: null,
        toRole: null,
        toTypes: null,
        relationship_type: null,
        confidences: null,
        search: null,
        filters: {
          mode: 'and',
          filters: [
            {
              key: 'fromTypes',
              mode: 'or',
              values: ['Threat-Actor', 'Intrusion-Set', 'Campaign'],
            },
            {
              key: 'entity_type',
              values: ['stix-core-relationship'],
            },
          ],
          filterGroups: [],
        },
        dynamicFrom: null,
        dynamicTo: null,
      },
    };

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.token}`,
    });
    // API call
    this.commonService
      .commonApiMethod(
        'openCtiURl',
        'POST',
        'graphQl',
        {},
        payload,
        '',
        headers,
      )
      .subscribe({
        next: (response: any) => {
          let labels: any[] = [];
          let data: any[] = [];
          let activeThreat: any[] = [];
          response.data.stixRelationshipsDistribution.forEach(
            (item: {
              entity: { id: any; representative: { main: any } };
              value: any;
            }) => {
              labels.push(item.entity.representative.main);
              data.push(item.value);
              activeThreat.push({
                id: item.entity.id,
                name: item.entity.representative.main,
              });
            },
          );

          this.activeThreatsData = activeThreat;

          this.activeThreat = {
            labels: labels,
            datasets: [
              {
                label: 'Number Of Relationships',
                backgroundColor: '#c70117',
                data: data,
                barThickness: 3,
                borderRadius: 6,
              },
            ],
          };
        },
        error: (error) => {},
      });
  }

  mostTargetVictims() {
    const payload = {
      query: `query StixRelationshipsHorizontalBarsDistributionQuery(
        $field: String!
        $operation: StatsOperation!
        $startDate: DateTime
        $endDate: DateTime
        $dateAttribute: String
        $isTo: Boolean
        $limit: Int
        $fromOrToId: [String]
        $elementWithTargetTypes: [String]
        $fromId: [String]
        $fromRole: String
        $fromTypes: [String]
        $toId: [String]
        $toRole: String
        $toTypes: [String]
        $relationship_type: [String]
        $confidences: [Int]
        $search: String
        $filters: FilterGroup
        $dynamicFrom: FilterGroup
        $dynamicTo: FilterGroup
      ) {
        stixRelationshipsDistribution(field: $field, operation: $operation, startDate: $startDate, endDate: $endDate, dateAttribute: $dateAttribute, isTo: $isTo, limit: $limit, fromOrToId: $fromOrToId, elementWithTargetTypes: $elementWithTargetTypes, fromId: $fromId, fromRole: $fromRole, fromTypes: $fromTypes, toId: $toId, toRole: $toRole, toTypes: $toTypes, relationship_type: $relationship_type, confidences: $confidences, search: $search, filters: $filters, dynamicFrom: $dynamicFrom, dynamicTo: $dynamicTo) {
          label
          value
          entity {
            __typename
            ... on BasicObject {
              __isBasicObject: __typename
              id
              entity_type
            }
            ... on BasicRelationship {
              __isBasicRelationship: __typename
              id
              entity_type
            }
            ... on StixObject {
              __isStixObject: __typename
              representative {
                main
              }
            }
            ... on StixRelationship {
              __isStixRelationship: __typename
              representative {
                main
              }
            }
            ... on Label {
              color
              id
            }
            ... on MarkingDefinition {
              x_opencti_color
              id
            }
            ... on Creator {
              name
              id
            }
            ... on Group {
              name
              id
            }
            ... on Status {
              template {
                name
                color
                id
              }
              id
            }
            ... on AdministrativeArea {
              id
            }
            ... on Artifact {
              id
            }
            ... on AttackPattern {
              id
            }
            ... on AutonomousSystem {
              id
            }
            ... on BankAccount {
              id
            }
            ... on Campaign {
              id
            }
            ... on CaseIncident {
              id
            }
            ... on CaseRfi {
              id
            }
            ... on CaseRft {
              id
            }
            ... on CaseTemplate {
              id
            }
            ... on Channel {
              id
            }
            ... on City {
              id
            }
            ... on Country {
              id
            }
            ... on CourseOfAction {
              id
            }
            ... on Credential {
              id
            }
            ... on CryptocurrencyWallet {
              id
            }
            ... on CryptographicKey {
              id
            }
            ... on CsvMapper {
              id
            }
            ... on DataComponent {
              id
            }
            ... on DataSource {
              id
            }
            ... on Directory {
              id
            }
            ... on DomainName {
              id
            }
            ... on EmailAddr {
              id
            }
            ... on EmailMessage {
              id
            }
            ... on EmailMimePartType {
              id
            }
            ... on EntitySetting {
              id
            }
            ... on Event {
              id
            }
            ... on ExternalReference {
              id
            }
            ... on Feedback {
              id
            }
            ... on Grouping {
              id
            }
            ... on Hostname {
              id
            }
            ... on IPv4Addr {
              id
            }
            ... on IPv6Addr {
              id
            }
            ... on Incident {
              id
            }
            ... on Indicator {
              id
            }
            ... on Individual {
              id
            }
            ... on Infrastructure {
              id
            }
            ... on IntrusionSet {
              id
            }
            ... on KillChainPhase {
              id
            }
            ... on Language {
              id
            }
            ... on MacAddr {
              id
            }
            ... on Malware {
              id
            }
            ... on MalwareAnalysis {
              id
            }
            ... on ManagerConfiguration {
              id
            }
            ... on MediaContent {
              id
            }
            ... on Mutex {
              id
            }
            ... on Narrative {
              id
            }
            ... on NetworkTraffic {
              id
            }
            ... on Note {
              id
            }
            ... on ObservedData {
              id
            }
            ... on Opinion {
              id
            }
            ... on Organization {
              id
            }
            ... on PaymentCard {
              id
            }
            ... on Persona {
              id
            }
            ... on PhoneNumber {
              id
            }
            ... on Position {
              id
            }
            ... on Process {
              id
            }
            ... on PublicDashboard {
              id
            }
            ... on Region {
              id
            }
            ... on Report {
              id
            }
            ... on Sector {
              id
            }
            ... on Software {
              id
            }
            ... on StixCoreRelationship {
              id
            }
            ... on StixFile {
              id
            }
            ... on StixRefRelationship {
              id
            }
            ... on StixSightingRelationship {
              id
            }
            ... on System {
              id
            }
            ... on Task {
              id
            }
            ... on Text {
              id
            }
            ... on ThreatActorGroup {
              id
            }
            ... on ThreatActorIndividual {
              id
            }
            ... on Tool {
              id
            }
            ... on TrackingNumber {
              id
            }
            ... on Url {
              id
            }
            ... on UserAccount {
              id
            }
            ... on UserAgent {
              id
            }
            ... on Vulnerability {
              id
            }
            ... on WindowsRegistryKey {
              id
            }
            ... on WindowsRegistryValueType {
              id
            }
            ... on Workspace {
              id
            }
            ... on X509Certificate {
              id
            }
          }
        }
      }`,
      variables: {
        field: 'internal_id',
        operation: 'count',
        startDate: '2024-10-23T00:00:00+05:30',
        endDate: null,
        dateAttribute: 'created_at',
        isTo: true,
        limit: 10,
        fromOrToId: null,
        elementWithTargetTypes: null,
        fromId: null,
        fromRole: null,
        fromTypes: null,
        toId: null,
        toRole: null,
        toTypes: null,
        relationship_type: null,
        confidences: null,
        search: null,
        filters: {
          mode: 'and',
          filters: [
            {
              key: 'toTypes',
              mode: 'or',
              values: ['Identity', 'Location', 'Event'],
            },
            {
              key: 'relationship_type',
              values: ['targets'],
            },
          ],
          filterGroups: [],
        },
        dynamicFrom: null,
        dynamicTo: null,
      },
    };

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.token}`,
    });
    // API call
    this.commonService
      .commonApiMethod(
        'openCtiURl',
        'POST',
        'graphQl',
        {},
        payload,
        '',
        headers,
      )
      .subscribe({
        next: (response: any) => {
          let labels: any[] = [];
          let data: any[] = [];
          let targetedVictims: any[] = [];
          response.data.stixRelationshipsDistribution.forEach(
            (item: {
              entity: {
                id: any;
                entity_type: string;
                representative: { main: any };
              };
              value: any;
            }) => {
              if (item.entity.entity_type === 'Sector') {
                labels.push(item.entity.representative.main);
                data.push(item.value);
                targetedVictims.push({
                  id: item.entity.id,
                  name: item.entity.representative.main,
                });
              }
            },
          );

          this.TargetVictimData = targetedVictims;

          this.activeTargetVictim = {
            labels: labels,
            datasets: [
              {
                label: 'Number Of Relationships',
                backgroundColor: '#17706f',
                data: data,
                barThickness: 3,
                borderRadius: 6,
              },
            ],
          };
        },
        error: (error) => {},
      });
  }

  mostTargetMalware() {
    const payload = {
      query: `query StixRelationshipsPolarAreaDistributionQuery(
        $field: String!
        $operation: StatsOperation!
        $startDate: DateTime
        $endDate: DateTime
        $dateAttribute: String
        $isTo: Boolean
        $limit: Int
        $fromOrToId: [String]
        $elementWithTargetTypes: [String]
        $fromId: [String]
        $fromRole: String
        $fromTypes: [String]
        $toId: [String]
        $toRole: String
        $toTypes: [String]
        $relationship_type: [String]
        $confidences: [Int]
        $search: String
        $filters: FilterGroup
        $dynamicFrom: FilterGroup
        $dynamicTo: FilterGroup
      ) {
        stixRelationshipsDistribution(field: $field, operation: $operation, startDate: $startDate, endDate: $endDate, dateAttribute: $dateAttribute, isTo: $isTo, limit: $limit, fromOrToId: $fromOrToId, elementWithTargetTypes: $elementWithTargetTypes, fromId: $fromId, fromRole: $fromRole, fromTypes: $fromTypes, toId: $toId, toRole: $toRole, toTypes: $toTypes, relationship_type: $relationship_type, confidences: $confidences, search: $search, filters: $filters, dynamicFrom: $dynamicFrom, dynamicTo: $dynamicTo) {
          label
          value
          entity {
            __typename
            ... on BasicObject {
              __isBasicObject: __typename
              id
              entity_type
            }
            ... on BasicRelationship {
              __isBasicRelationship: __typename
              id
              entity_type
            }
            ... on StixObject {
              __isStixObject: __typename
              representative {
                main
              }
            }
            ... on StixRelationship {
              __isStixRelationship: __typename
              representative {
                main
              }
            }
            ... on Creator {
              name
              id
            }
            ... on Group {
              name
              id
            }
            ... on Label {
              color
              id
            }
            ... on MarkingDefinition {
              x_opencti_color
              id
            }
            ... on Status {
              template {
                name
                color
                id
              }
              id
            }
            ... on AdministrativeArea {
              id
            }
            ... on Artifact {
              id
            }
            ... on AttackPattern {
              id
            }
            ... on AutonomousSystem {
              id
            }
            ... on BankAccount {
              id
            }
            ... on Campaign {
              id
            }
            ... on CaseIncident {
              id
            }
            ... on CaseRfi {
              id
            }
            ... on CaseRft {
              id
            }
            ... on CaseTemplate {
              id
            }
            ... on Channel {
              id
            }
            ... on City {
              id
            }
            ... on Country {
              id
            }
            ... on CourseOfAction {
              id
            }
            ... on Credential {
              id
            }
            ... on CryptocurrencyWallet {
              id
            }
            ... on CryptographicKey {
              id
            }
            ... on CsvMapper {
              id
            }
            ... on DataComponent {
              id
            }
            ... on DataSource {
              id
            }
            ... on Directory {
              id
            }
            ... on DomainName {
              id
            }
            ... on EmailAddr {
              id
            }
            ... on EmailMessage {
              id
            }
            ... on EmailMimePartType {
              id
            }
            ... on EntitySetting {
              id
            }
            ... on Event {
              id
            }
            ... on ExternalReference {
              id
            }
            ... on Feedback {
              id
            }
            ... on Grouping {
              id
            }
            ... on Hostname {
              id
            }
            ... on IPv4Addr {
              id
            }
            ... on IPv6Addr {
              id
            }
            ... on Incident {
              id
            }
            ... on Indicator {
              id
            }
            ... on Individual {
              id
            }
            ... on Infrastructure {
              id
            }
            ... on IntrusionSet {
              id
            }
            ... on KillChainPhase {
              id
            }
            ... on Language {
              id
            }
            ... on MacAddr {
              id
            }
            ... on Malware {
              id
            }
            ... on MalwareAnalysis {
              id
            }
            ... on ManagerConfiguration {
              id
            }
            ... on MediaContent {
              id
            }
            ... on Mutex {
              id
            }
            ... on Narrative {
              id
            }
            ... on NetworkTraffic {
              id
            }
            ... on Note {
              id
            }
            ... on ObservedData {
              id
            }
            ... on Opinion {
              id
            }
            ... on Organization {
              id
            }
            ... on PaymentCard {
              id
            }
            ... on Persona {
              id
            }
            ... on PhoneNumber {
              id
            }
            ... on Position {
              id
            }
            ... on Process {
              id
            }
            ... on PublicDashboard {
              id
            }
            ... on Region {
              id
            }
            ... on Report {
              id
            }
            ... on Sector {
              id
            }
            ... on Software {
              id
            }
            ... on StixCoreRelationship {
              id
            }
            ... on StixFile {
              id
            }
            ... on StixRefRelationship {
              id
            }
            ... on StixSightingRelationship {
              id
            }
            ... on System {
              id
            }
            ... on Task {
              id
            }
            ... on Text {
              id
            }
            ... on ThreatActorGroup {
              id
            }
            ... on ThreatActorIndividual {
              id
            }
            ... on Tool {
              id
            }
            ... on TrackingNumber {
              id
            }
            ... on Url {
              id
            }
            ... on UserAccount {
              id
            }
            ... on UserAgent {
              id
            }
            ... on Vulnerability {
              id
            }
            ... on WindowsRegistryKey {
              id
            }
            ... on WindowsRegistryValueType {
              id
            }
            ... on Workspace {
              id
            }
            ... on X509Certificate {
              id
            }
          }
        }
      }`,
      variables: {
        field: 'internal_id',
        operation: 'count',
        startDate: '2024-10-23T00:00:00+05:30',
        endDate: null,
        dateAttribute: 'created_at',
        isTo: false,
        limit: 10,
        fromOrToId: null,
        elementWithTargetTypes: null,
        fromId: null,
        fromRole: null,
        fromTypes: null,
        toId: null,
        toRole: null,
        toTypes: null,
        relationship_type: null,
        confidences: null,
        search: null,
        filters: {
          mode: 'and',
          filters: [
            {
              key: 'fromTypes',
              values: ['Malware'],
            },
            {
              key: 'entity_type',
              values: ['uses'],
            },
          ],
          filterGroups: [],
        },
        dynamicFrom: null,
        dynamicTo: null,
      },
    };

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.token}`,
    });
    // API call
    this.commonService
      .commonApiMethod(
        'openCtiURl',
        'POST',
        'graphQl',
        {},
        payload,
        '',
        headers,
      )
      .subscribe({
        next: (response: any) => {
          let labels: any[] = [];
          let data: any[] = [];
          response.data.stixRelationshipsDistribution.forEach(
            (item: {
              entity: { representative: { main: any } };
              value: any;
            }) => {
              labels.push(item.entity.representative.main);
              data.push(item.value);
            },
          );
          this.activeMalware = {
            datasets: [
              {
                data: data,
                backgroundColor: [
                  'rgba(0, 166, 207, 0.37)',
                  'rgba(37, 161, 142, 0.43)',
                  'rgba(206, 66, 87, 0.48)',
                  'rgba(255, 127, 81, 0.48)',
                  'rgba(246, 189, 96, 0.47)',
                  'rgba(244, 156, 187, 0.53)',
                  'rgba(173, 216, 230, 0.37)',
                  'rgba(144, 238, 144, 0.43)',
                  'rgba(250, 128, 114, 0.48)',
                  'rgba(240, 230, 140, 0.47)',
                ],
                borderWidth: 1,
                borderColor: [
                  '#00ccff',
                  '#04fbd6',
                  '#fd2242',
                  '#ff7f51',
                  '#f6bd60',
                  '#f49cbb',
                  '#add8e6',
                  '#90ee90',
                  '#fa8072',
                  '#f0e68c',
                ],
              },
            ],
            labels: labels,
          };
        },
        error: (error) => {},
      });
  }

  mostActiveVulnerabilities() {
    const payload = {
      query: `query StixRelationshipsDistributionListDistributionQuery(
        $field: String!
        $operation: StatsOperation!
        $startDate: DateTime
        $endDate: DateTime
        $dateAttribute: String
        $isTo: Boolean
        $limit: Int
        $fromOrToId: [String]
        $elementWithTargetTypes: [String]
        $fromId: [String]
        $fromRole: String
        $fromTypes: [String]
        $toId: [String]
        $toRole: String
        $toTypes: [String]
        $relationship_type: [String]
        $confidences: [Int]
        $search: String
        $filters: FilterGroup
        $dynamicFrom: FilterGroup
        $dynamicTo: FilterGroup
      ) {
        stixRelationshipsDistribution(field: $field, operation: $operation, startDate: $startDate, endDate: $endDate, dateAttribute: $dateAttribute, isTo: $isTo, limit: $limit, fromOrToId: $fromOrToId, elementWithTargetTypes: $elementWithTargetTypes, fromId: $fromId, fromRole: $fromRole, fromTypes: $fromTypes, toId: $toId, toRole: $toRole, toTypes: $toTypes, relationship_type: $relationship_type, confidences: $confidences, search: $search, filters: $filters, dynamicFrom: $dynamicFrom, dynamicTo: $dynamicTo) {
          label
          value
          entity {
            __typename
            ... on BasicObject {
              __isBasicObject: __typename
              id
              entity_type
            }
            ... on BasicRelationship {
              __isBasicRelationship: __typename
              id
              entity_type
            }
            ... on StixObject {
              __isStixObject: __typename
              representative {
                main
              }
            }
            ... on StixRelationship {
              __isStixRelationship: __typename
              representative {
                main
              }
            }
            ... on Creator {
              name
              id
            }
            ... on Group {
              name
              id
            }
            ... on Workspace {
              name
              type
              id
            }
            ... on AdministrativeArea {
              id
            }
            ... on Artifact {
              id
            }
            ... on AttackPattern {
              id
            }
            ... on AutonomousSystem {
              id
            }
            ... on BankAccount {
              id
            }
            ... on Campaign {
              id
            }
            ... on CaseIncident {
              id
            }
            ... on CaseRfi {
              id
            }
            ... on CaseRft {
              id
            }
            ... on CaseTemplate {
              id
            }
            ... on Channel {
              id
            }
            ... on City {
              id
            }
            ... on Country {
              id
            }
            ... on CourseOfAction {
              id
            }
            ... on Credential {
              id
            }
            ... on CryptocurrencyWallet {
              id
            }
            ... on CryptographicKey {
              id
            }
            ... on CsvMapper {
              id
            }
            ... on DataComponent {
              id
            }
            ... on DataSource {
              id
            }
            ... on Directory {
              id
            }
            ... on DomainName {
              id
            }
            ... on EmailAddr {
              id
            }
            ... on EmailMessage {
              id
            }
            ... on EmailMimePartType {
              id
            }
            ... on EntitySetting {
              id
            }
            ... on Event {
              id
            }
            ... on ExternalReference {
              id
            }
            ... on Feedback {
              id
            }
            ... on Grouping {
              id
            }
            ... on Hostname {
              id
            }
            ... on IPv4Addr {
              id
            }
            ... on IPv6Addr {
              id
            }
            ... on Incident {
              id
            }
            ... on Indicator {
              id
            }
            ... on Individual {
              id
            }
            ... on Infrastructure {
              id
            }
            ... on IntrusionSet {
              id
            }
            ... on KillChainPhase {
              id
            }
            ... on Label {
              id
            }
            ... on Language {
              id
            }
            ... on MacAddr {
              id
            }
            ... on Malware {
              id
            }
            ... on MalwareAnalysis {
              id
            }
            ... on ManagerConfiguration {
              id
            }
            ... on MarkingDefinition {
              id
            }
            ... on MediaContent {
              id
            }
            ... on Mutex {
              id
            }
            ... on Narrative {
              id
            }
            ... on NetworkTraffic {
              id
            }
            ... on Note {
              id
            }
            ... on ObservedData {
              id
            }
            ... on Opinion {
              id
            }
            ... on Organization {
              id
            }
            ... on PaymentCard {
              id
            }
            ... on Persona {
              id
            }
            ... on PhoneNumber {
              id
            }
            ... on Position {
              id
            }
            ... on Process {
              id
            }
            ... on PublicDashboard {
              id
            }
            ... on Region {
              id
            }
            ... on Report {
              id
            }
            ... on Sector {
              id
            }
            ... on Software {
              id
            }
            ... on Status {
              id
            }
            ... on StixCoreRelationship {
              id
            }
            ... on StixFile {
              id
            }
            ... on StixRefRelationship {
              id
            }
            ... on StixSightingRelationship {
              id
            }
            ... on System {
              id
            }
            ... on Task {
              id
            }
            ... on Text {
              id
            }
            ... on ThreatActorGroup {
              id
            }
            ... on ThreatActorIndividual {
              id
            }
            ... on Tool {
              id
            }
            ... on TrackingNumber {
              id
            }
            ... on Url {
              id
            }
            ... on UserAccount {
              id
            }
            ... on UserAgent {
              id
            }
            ... on Vulnerability {
              id
            }
            ... on WindowsRegistryKey {
              id
            }
            ... on WindowsRegistryValueType {
              id
            }
            ... on X509Certificate {
              id
            }
          }
        }
      }`,
      variables: {
        field: 'internal_id',
        operation: 'count',
        startDate: '2024-10-23T00:00:00+05:30',
        endDate: null,
        dateAttribute: 'created_at',
        isTo: true,
        limit: 8,
        fromOrToId: null,
        elementWithTargetTypes: null,
        fromId: null,
        fromRole: null,
        fromTypes: null,
        toId: null,
        toRole: null,
        toTypes: null,
        relationship_type: null,
        confidences: null,
        search: null,
        filters: {
          mode: 'and',
          filters: [
            {
              key: 'entity_type',
              values: ['targets'],
            },
            {
              key: 'toTypes',
              values: ['Vulnerability'],
            },
          ],
          filterGroups: [],
        },
        dynamicFrom: null,
        dynamicTo: null,
      },
    };

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.token}`,
    });
    // API call
    this.commonService
      .commonApiMethod(
        'openCtiURl',
        'POST',
        'graphQl',
        {},
        payload,
        '',
        headers,
      )
      .subscribe({
        next: (response: any) => {
          const newArray = response.data.stixRelationshipsDistribution.map(
            (item: {
              value: any;
              entity: { id: any; representative: { main: any } };
            }) => {
              return {
                value: item.value,
                name: item.entity.representative.main,
                id: item.entity.id,
              };
            },
          );
          this.activeVulnerabilities = newArray;
        },
        error: (error) => {},
      });
  }

  malwareList() {
    if (this.isLoading) return;
    this.isLoading = true;
    this.loaderService.show();
    const payload = {
      query: `query MalwaresRefetchQuery(
        $count: Int = 25
        $cursor: ID
        $filters: FilterGroup
        $orderBy: MalwaresOrdering = name
        $orderMode: OrderingMode = asc
        $search: String
      ) {
        ...MalwaresCards_data_2wN0PW
      }
      
      fragment MalwareCard_node on Malware {
        id
        name
        aliases
        entity_type
        description
        created
        modified
        is_family
        draftVersion {
          draft_id
          draft_operation
        }
        createdBy {
          __typename
          name
          id
        }
        objectMarking {
          id
          definition_type
          definition
          x_opencti_order
          x_opencti_color
        }
        objectLabel {
          id
          value
          color
        }
        malware_types
        targetedCountries: stixCoreRelationships(relationship_type: "targets", toTypes: ["Country"], first: 10, orderBy: created_at, orderMode: desc) {
          edges {
            node {
              to {
                __typename
                ... on Country {
                  name
                  id
                }
                ... on AdministrativeArea {
                  id
                }
                ... on Artifact {
                  id
                }
                ... on AttackPattern {
                  id
                }
                ... on AutonomousSystem {
                  id
                }
                ... on BankAccount {
                  id
                }
                ... on Campaign {
                  id
                }
                ... on CaseIncident {
                  id
                }
                ... on CaseRfi {
                  id
                }
                ... on CaseRft {
                  id
                }
                ... on CaseTemplate {
                  id
                }
                ... on Channel {
                  id
                }
                ... on City {
                  id
                }
                ... on CourseOfAction {
                  id
                }
                ... on Creator {
                  id
                }
                ... on Credential {
                  id
                }
                ... on CryptocurrencyWallet {
                  id
                }
                ... on CryptographicKey {
                  id
                }
                ... on CsvMapper {
                  id
                }
                ... on DataComponent {
                  id
                }
                ... on DataSource {
                  id
                }
                ... on Directory {
                  id
                }
                ... on DomainName {
                  id
                }
                ... on EmailAddr {
                  id
                }
                ... on EmailMessage {
                  id
                }
                ... on EmailMimePartType {
                  id
                }
                ... on EntitySetting {
                  id
                }
                ... on Event {
                  id
                }
                ... on ExternalReference {
                  id
                }
                ... on Feedback {
                  id
                }
                ... on Group {
                  id
                }
                ... on Grouping {
                  id
                }
                ... on Hostname {
                  id
                }
                ... on IPv4Addr {
                  id
                }
                ... on IPv6Addr {
                  id
                }
                ... on Incident {
                  id
                }
                ... on Indicator {
                  id
                }
                ... on Individual {
                  id
                }
                ... on Infrastructure {
                  id
                }
                ... on IntrusionSet {
                  id
                }
                ... on KillChainPhase {
                  id
                }
                ... on Label {
                  id
                }
                ... on Language {
                  id
                }
                ... on MacAddr {
                  id
                }
                ... on Malware {
                  id
                }
                ... on MalwareAnalysis {
                  id
                }
                ... on ManagerConfiguration {
                  id
                }
                ... on MarkingDefinition {
                  id
                }
                ... on MediaContent {
                  id
                }
                ... on Mutex {
                  id
                }
                ... on Narrative {
                  id
                }
                ... on NetworkTraffic {
                  id
                }
                ... on Note {
                  id
                }
                ... on ObservedData {
                  id
                }
                ... on Opinion {
                  id
                }
                ... on Organization {
                  id
                }
                ... on PaymentCard {
                  id
                }
                ... on Persona {
                  id
                }
                ... on PhoneNumber {
                  id
                }
                ... on Position {
                  id
                }
                ... on Process {
                  id
                }
                ... on PublicDashboard {
                  id
                }
                ... on Region {
                  id
                }
                ... on Report {
                  id
                }
                ... on Sector {
                  id
                }
                ... on Software {
                  id
                }
                ... on Status {
                  id
                }
                ... on StixCoreRelationship {
                  id
                }
                ... on StixFile {
                  id
                }
                ... on StixRefRelationship {
                  id
                }
                ... on StixSightingRelationship {
                  id
                }
                ... on System {
                  id
                }
                ... on Task {
                  id
                }
                ... on Text {
                  id
                }
                ... on ThreatActorGroup {
                  id
                }
                ... on ThreatActorIndividual {
                  id
                }
                ... on Tool {
                  id
                }
                ... on TrackingNumber {
                  id
                }
                ... on Url {
                  id
                }
                ... on UserAccount {
                  id
                }
                ... on UserAgent {
                  id
                }
                ... on Vulnerability {
                  id
                }
                ... on WindowsRegistryKey {
                  id
                }
                ... on WindowsRegistryValueType {
                  id
                }
                ... on Workspace {
                  id
                }
                ... on X509Certificate {
                  id
                }
              }
              id
            }
          }
        }
        targetedSectors: stixCoreRelationships(relationship_type: "targets", toTypes: ["Sector"], first: 10, orderBy: created_at, orderMode: desc) {
          edges {
            node {
              to {
                __typename
                ... on Sector {
                  name
                  id
                }
                ... on AdministrativeArea {
                  id
                }
                ... on Artifact {
                  id
                }
                ... on AttackPattern {
                  id
                }
                ... on AutonomousSystem {
                  id
                }
                ... on BankAccount {
                  id
                }
                ... on Campaign {
                  id
                }
                ... on CaseIncident {
                  id
                }
                ... on CaseRfi {
                  id
                }
                ... on CaseRft {
                  id
                }
                ... on CaseTemplate {
                  id
                }
                ... on Channel {
                  id
                }
                ... on City {
                  id
                }
                ... on Country {
                  id
                }
                ... on CourseOfAction {
                  id
                }
                ... on Creator {
                  id
                }
                ... on Credential {
                  id
                }
                ... on CryptocurrencyWallet {
                  id
                }
                ... on CryptographicKey {
                  id
                }
                ... on CsvMapper {
                  id
                }
                ... on DataComponent {
                  id
                }
                ... on DataSource {
                  id
                }
                ... on Directory {
                  id
                }
                ... on DomainName {
                  id
                }
                ... on EmailAddr {
                  id
                }
                ... on EmailMessage {
                  id
                }
                ... on EmailMimePartType {
                  id
                }
                ... on EntitySetting {
                  id
                }
                ... on Event {
                  id
                }
                ... on ExternalReference {
                  id
                }
                ... on Feedback {
                  id
                }
                ... on Group {
                  id
                }
                ... on Grouping {
                  id
                }
                ... on Hostname {
                  id
                }
                ... on IPv4Addr {
                  id
                }
                ... on IPv6Addr {
                  id
                }
                ... on Incident {
                  id
                }
                ... on Indicator {
                  id
                }
                ... on Individual {
                  id
                }
                ... on Infrastructure {
                  id
                }
                ... on IntrusionSet {
                  id
                }
                ... on KillChainPhase {
                  id
                }
                ... on Label {
                  id
                }
                ... on Language {
                  id
                }
                ... on MacAddr {
                  id
                }
                ... on Malware {
                  id
                }
                ... on MalwareAnalysis {
                  id
                }
                ... on ManagerConfiguration {
                  id
                }
                ... on MarkingDefinition {
                  id
                }
                ... on MediaContent {
                  id
                }
                ... on Mutex {
                  id
                }
                ... on Narrative {
                  id
                }
                ... on NetworkTraffic {
                  id
                }
                ... on Note {
                  id
                }
                ... on ObservedData {
                  id
                }
                ... on Opinion {
                  id
                }
                ... on Organization {
                  id
                }
                ... on PaymentCard {
                  id
                }
                ... on Persona {
                  id
                }
                ... on PhoneNumber {
                  id
                }
                ... on Position {
                  id
                }
                ... on Process {
                  id
                }
                ... on PublicDashboard {
                  id
                }
                ... on Region {
                  id
                }
                ... on Report {
                  id
                }
                ... on Software {
                  id
                }
                ... on Status {
                  id
                }
                ... on StixCoreRelationship {
                  id
                }
                ... on StixFile {
                  id
                }
                ... on StixRefRelationship {
                  id
                }
                ... on StixSightingRelationship {
                  id
                }
                ... on System {
                  id
                }
                ... on Task {
                  id
                }
                ... on Text {
                  id
                }
                ... on ThreatActorGroup {
                  id
                }
                ... on ThreatActorIndividual {
                  id
                }
                ... on Tool {
                  id
                }
                ... on TrackingNumber {
                  id
                }
                ... on Url {
                  id
                }
                ... on UserAccount {
                  id
                }
                ... on UserAgent {
                  id
                }
                ... on Vulnerability {
                  id
                }
                ... on WindowsRegistryKey {
                  id
                }
                ... on WindowsRegistryValueType {
                  id
                }
                ... on Workspace {
                  id
                }
                ... on X509Certificate {
                  id
                }
              }
              id
            }
          }
        }
        relatedIntrusionSets: stixCoreRelationships(relationship_type: "uses", fromTypes: ["Intrusion-Set"], first: 10, orderBy: created_at, orderMode: desc) {
          edges {
            node {
              from {
                __typename
                ... on IntrusionSet {
                  name
                  id
                }
                ... on AdministrativeArea {
                  id
                }
                ... on Artifact {
                  id
                }
                ... on AttackPattern {
                  id
                }
                ... on AutonomousSystem {
                  id
                }
                ... on BankAccount {
                  id
                }
                ... on Campaign {
                  id
                }
                ... on CaseIncident {
                  id
                }
                ... on CaseRfi {
                  id
                }
                ... on CaseRft {
                  id
                }
                ... on CaseTemplate {
                  id
                }
                ... on Channel {
                  id
                }
                ... on City {
                  id
                }
                ... on Country {
                  id
                }
                ... on CourseOfAction {
                  id
                }
                ... on Creator {
                  id
                }
                ... on Credential {
                  id
                }
                ... on CryptocurrencyWallet {
                  id
                }
                ... on CryptographicKey {
                  id
                }
                ... on CsvMapper {
                  id
                }
                ... on DataComponent {
                  id
                }
                ... on DataSource {
                  id
                }
                ... on Directory {
                  id
                }
                ... on DomainName {
                  id
                }
                ... on EmailAddr {
                  id
                }
                ... on EmailMessage {
                  id
                }
                ... on EmailMimePartType {
                  id
                }
                ... on EntitySetting {
                  id
                }
                ... on Event {
                  id
                }
                ... on ExternalReference {
                  id
                }
                ... on Feedback {
                  id
                }
                ... on Group {
                  id
                }
                ... on Grouping {
                  id
                }
                ... on Hostname {
                  id
                }
                ... on IPv4Addr {
                  id
                }
                ... on IPv6Addr {
                  id
                }
                ... on Incident {
                  id
                }
                ... on Indicator {
                  id
                }
                ... on Individual {
                  id
                }
                ... on Infrastructure {
                  id
                }
                ... on KillChainPhase {
                  id
                }
                ... on Label {
                  id
                }
                ... on Language {
                  id
                }
                ... on MacAddr {
                  id
                }
                ... on Malware {
                  id
                }
                ... on MalwareAnalysis {
                  id
                }
                ... on ManagerConfiguration {
                  id
                }
                ... on MarkingDefinition {
                  id
                }
                ... on MediaContent {
                  id
                }
                ... on Mutex {
                  id
                }
                ... on Narrative {
                  id
                }
                ... on NetworkTraffic {
                  id
                }
                ... on Note {
                  id
                }
                ... on ObservedData {
                  id
                }
                ... on Opinion {
                  id
                }
                ... on Organization {
                  id
                }
                ... on PaymentCard {
                  id
                }
                ... on Persona {
                  id
                }
                ... on PhoneNumber {
                  id
                }
                ... on Position {
                  id
                }
                ... on Process {
                  id
                }
                ... on PublicDashboard {
                  id
                }
                ... on Region {
                  id
                }
                ... on Report {
                  id
                }
                ... on Sector {
                  id
                }
                ... on Software {
                  id
                }
                ... on Status {
                  id
                }
                ... on StixCoreRelationship {
                  id
                }
                ... on StixFile {
                  id
                }
                ... on StixRefRelationship {
                  id
                }
                ... on StixSightingRelationship {
                  id
                }
                ... on System {
                  id
                }
                ... on Task {
                  id
                }
                ... on Text {
                  id
                }
                ... on ThreatActorGroup {
                  id
                }
                ... on ThreatActorIndividual {
                  id
                }
                ... on Tool {
                  id
                }
                ... on TrackingNumber {
                  id
                }
                ... on Url {
                  id
                }
                ... on UserAccount {
                  id
                }
                ... on UserAgent {
                  id
                }
                ... on Vulnerability {
                  id
                }
                ... on WindowsRegistryKey {
                  id
                }
                ... on WindowsRegistryValueType {
                  id
                }
                ... on Workspace {
                  id
                }
                ... on X509Certificate {
                  id
                }
              }
              id
            }
          }
        }
      }
      
      fragment MalwaresCards_data_2wN0PW on Query {
        malwares(search: $search, first: $count, after: $cursor, orderBy: $orderBy, orderMode: $orderMode, filters: $filters) {
          edges {
            node {
              id
              name
              description
              ...MalwareCard_node
              __typename
            }
            cursor
          }
          pageInfo {
            endCursor
            hasNextPage
            globalCount
          }
        }
      }`,
      variables: {
        count: 30,
        cursor: this.cursor,
        filters: {
          filterGroups: [],
          filters: [
            {
              key: 'entity_type',
              mode: 'or',
              operator: 'eq',
              values: ['Malware'],
            },
          ],
          mode: 'and',
        },
        orderBy: 'name',
        orderMode: 'asc',
        search: null,
      },
    };

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.token}`,
    });
    // API call
    this.commonService
      .commonApiMethod(
        'openCtiURl',
        'POST',
        'graphQl',
        {},
        payload,
        '',
        headers,
      )
      .subscribe({
        next: (response: any) => {
          let edges = response.data.malwares.edges;
          let malwares: any[] = [];
          edges.forEach((item: any) => {
            // to get intrusions
            let relatedIntrusions: any[] = [];
            item.node.relatedIntrusionSets.edges.forEach((edge: any) => {
              relatedIntrusions.push(edge.node.from.name);
            });
            // to get targeted countires
            let targetedSectors: any[] = [];
            item.node.targetedSectors.edges.forEach((edge: any) => {
              targetedSectors.push(edge.node.to.name);
            });
            // to get targeted sectors
            let targetedCountries: any[] = [];
            item.node.targetedCountries.edges.forEach((edge: any) => {
              targetedCountries.push(edge.node.to.name);
            });

            let malware = {
              name: item.node.name || '',
              id: item.node.id || '',
              date: item.node.modified || '',
              description: item.node.description || '',
              knownUs: item.node.aliases || [],
              intrusionSets: relatedIntrusions || [],
              targetedCountries: targetedCountries || [],
              targetedSectors: targetedSectors || [],
              labels: item.node.objectLabel || [],
            };
            malwares.push(malware);
          });
          // this.malwareAllData = malwares;
          this.malwareAllData = [...this.malwareAllData, ...malwares];
          this.cursor = response.data.malwares.pageInfo.endCursor;
          this.totalRecords = response.data.malwares.pageInfo.globalCount;
        },
        error: (error) => {
          this.loaderService.hide();
          this.isLoading = false;
        },
        complete: () => {
          // Executes once the Observable completes
          this.loaderService.hide();
          this.isLoading = false;
        },
      });
  }

  reportList() {
    if (this.isLoading) return;
    this.isLoading = true;
    this.loaderService.show();
    const payload = {
      query: `query ReportsLinesRefetchQuery(
        $count: Int = 25
        $cursor: ID
        $filters: FilterGroup
        $orderBy: ReportsOrdering = name
        $orderMode: OrderingMode = asc
        $search: String
      ) {
        ...ReportsLines_data_2wN0PW
      }
      
      fragment ReportsLine_node on Report {
        id
        entity_type
        name
        description
        published
        report_types
        draftVersion {
          draft_id
          draft_operation
        }
        createdBy {
          __typename
          __isIdentity: __typename
          id
          name
          entity_type
        }
        objectMarking {
          id
          definition_type
          definition
          x_opencti_order
          x_opencti_color
        }
        objectLabel {
          id
          value
          color
        }
        creators {
          id
          name
        }
        status {
          id
          order
          template {
            id
            name
            color
          }
        }
        workflowEnabled
        created_at
      }
      
      fragment ReportsLines_data_2wN0PW on Query {
        reports(search: $search, first: $count, after: $cursor, orderBy: $orderBy, orderMode: $orderMode, filters: $filters) {
          edges {
            node {
              id
              name
              published
              createdBy {
                __typename
                __isIdentity: __typename
                id
                name
                entity_type
              }
              objectMarking {
                id
                definition_type
                definition
                x_opencti_order
                x_opencti_color
              }
              ...ReportsLine_node
              __typename
            }
            cursor
          }
          pageInfo {
            endCursor
            hasNextPage
            globalCount
          }
        }
      }`,
      variables: {
        count: 25,
        cursor: this.cursor,
        filters: {
          filterGroups: [],
          filters: [
            {
              key: 'entity_type',
              mode: 'or',
              operator: 'eq',
              values: ['Report'],
            },
          ],
          mode: 'and',
        },
        orderBy: 'published',
        orderMode: 'desc',
        search: null,
      },
    };

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.token}`,
    });
    // API call
    this.commonService
      .commonApiMethod(
        'openCtiURl',
        'POST',
        'graphQl',
        {},
        payload,
        '',
        headers,
      )
      .subscribe({
        next: (response: any) => {
          let edges = response.data.reports.edges;
          let reports: any[] = [];
          edges.forEach((item: any) => {
            let report = {
              name: item.node.name || '',
              id: item.node.id || '',
              type: item.node.report_types[0] || '',
              author: item.node.createdBy.name || '',
              labels: item.node.objectLabel || [],
              date: item.node.published || '',
              status: item.node.status.template.name || '',
            };
            reports.push(report);
          });
          // this.reportAllData = reports;
          this.reportAllData = [...this.reportAllData, ...reports];
          this.cursor = response.data.reports.pageInfo.endCursor;
          this.totalRecords = response.data.reports.pageInfo.globalCount;
        },
        error: (error) => {
          this.loaderService.hide();
          this.isLoading = false;
        },
        complete: () => {
          // Executes once the Observable completes
          this.loaderService.hide();
          this.isLoading = false;
        },
      });
  }

  indicatorList() {
    if (this.isLoading) return;
    this.isLoading = true;
    this.loaderService.show();
    const payload = {
      query: `query IndicatorsLinesPaginationQuery(
        $search: String
        $count: Int!
        $cursor: ID
        $filters: FilterGroup
        $orderBy: IndicatorsOrdering
        $orderMode: OrderingMode
      ) {
        ...IndicatorsLines_data_2wN0PW
      }
      
      fragment IndicatorsLine_node on Indicator {
        id
        entity_type
        name
        pattern_type
        valid_from
        valid_until
        x_opencti_score
        x_opencti_main_observable_type
        created
        confidence
        draftVersion {
          draft_id
          draft_operation
        }
        createdBy {
          __typename
          __isIdentity: __typename
          id
          name
          entity_type
        }
        objectMarking {
          id
          definition_type
          definition
          x_opencti_order
          x_opencti_color
        }
        objectLabel {
          id
          value
          color
        }
        creators {
          id
          name
        }
      }
      
      fragment IndicatorsLines_data_2wN0PW on Query {
        indicators(search: $search, first: $count, after: $cursor, filters: $filters, orderBy: $orderBy, orderMode: $orderMode) {
          edges {
            node {
              id
              ...IndicatorsLine_node
              __typename
            }
            cursor
          }
          pageInfo {
            endCursor
            hasNextPage
            globalCount
          }
        }
      }`,
      variables: {
        count: 25,
        cursor: this.cursor,
        orderMode: 'desc',
        orderBy: '_score',
        filters: {
          mode: 'and',
          filters: [
            {
              key: 'entity_type',
              values: ['Indicator'],
              operator: 'eq',
              mode: 'or',
            },
          ],
          filterGroups: [],
        },
      },
    };

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.token}`,
    });
    // API call
    this.commonService
      .commonApiMethod(
        'openCtiURl',
        'POST',
        'graphQl',
        {},
        payload,
        '',
        headers,
      )
      .subscribe({
        next: (response: any) => {
          let edges = response.data.indicators.edges;
          let indicators: any[] = [];
          edges.forEach((item: any) => {
            let indicator = {
              patternType: item.node.pattern_type || '',
              id: item.node.id || '',
              name: item.node.name || '',
              author: item.node.createdBy.name || '',
              labels: item.node.objectLabel || [],
              date: item.node.valid_from || '',
            };
            indicators.push(indicator);
          });
          // this.indicatorAllData = indicators;
          this.indicatorAllData = [...this.indicatorAllData, ...indicators];
          this.cursor = response.data.indicators.pageInfo.endCursor;
          this.totalRecords = response.data.indicators.pageInfo.globalCount;
        },
        error: (error) => {
          this.loaderService.hide();
          this.isLoading = false;
        },
        complete: () => {
          // Executes once the Observable completes
          this.loaderService.hide();
          this.isLoading = false;
        },
      });
  }

  targetedCountires() {
    this.loaderService.show();
    const payload = {
      query: `query DashboardStixCoreRelationshipsDistributionQuery(
        $field: String!
        $operation: StatsOperation!
        $relationship_type: [String]
        $isTo: Boolean
        $toRole: String
        $toTypes: [String]
        $startDate: DateTime
        $endDate: DateTime
        $dateAttribute: String
        $limit: Int
      ) {
        stixCoreRelationshipsDistribution(field: $field, operation: $operation, relationship_type: $relationship_type, isTo: $isTo, toRole: $toRole, toTypes: $toTypes, startDate: $startDate, endDate: $endDate, dateAttribute: $dateAttribute, limit: $limit) {
          label
          value
          entity {
            __typename
            ... on BasicObject {
              __isBasicObject: __typename
              entity_type
            }
            ... on BasicRelationship {
              __isBasicRelationship: __typename
              entity_type
            }
            ... on StixObject {
              __isStixObject: __typename
              representative {
                main
              }
            }
            ... on StixRelationship {
              __isStixRelationship: __typename
              representative {
                main
              }
            }
            ... on Country {
              x_opencti_aliases
              latitude
              longitude
              id
            }
            ... on AdministrativeArea {
              id
            }
            ... on Artifact {
              id
            }
            ... on AttackPattern {
              id
            }
            ... on AutonomousSystem {
              id
            }
            ... on BankAccount {
              id
            }
            ... on Campaign {
              id
            }
            ... on CaseIncident {
              id
            }
            ... on CaseRfi {
              id
            }
            ... on CaseRft {
              id
            }
            ... on CaseTemplate {
              id
            }
            ... on Channel {
              id
            }
            ... on City {
              id
            }
            ... on CourseOfAction {
              id
            }
            ... on Creator {
              id
            }
            ... on Credential {
              id
            }
            ... on CryptocurrencyWallet {
              id
            }
            ... on CryptographicKey {
              id
            }
            ... on CsvMapper {
              id
            }
            ... on DataComponent {
              id
            }
            ... on DataSource {
              id
            }
            ... on Directory {
              id
            }
            ... on DomainName {
              id
            }
            ... on EmailAddr {
              id
            }
            ... on EmailMessage {
              id
            }
            ... on EmailMimePartType {
              id
            }
            ... on EntitySetting {
              id
            }
            ... on Event {
              id
            }
            ... on ExternalReference {
              id
            }
            ... on Feedback {
              id
            }
            ... on Group {
              id
            }
            ... on Grouping {
              id
            }
            ... on Hostname {
              id
            }
            ... on IPv4Addr {
              id
            }
            ... on IPv6Addr {
              id
            }
            ... on Incident {
              id
            }
            ... on Indicator {
              id
            }
            ... on Individual {
              id
            }
            ... on Infrastructure {
              id
            }
            ... on IntrusionSet {
              id
            }
            ... on KillChainPhase {
              id
            }
            ... on Label {
              id
            }
            ... on Language {
              id
            }
            ... on MacAddr {
              id
            }
            ... on Malware {
              id
            }
            ... on MalwareAnalysis {
              id
            }
            ... on ManagerConfiguration {
              id
            }
            ... on MarkingDefinition {
              id
            }
            ... on MediaContent {
              id
            }
            ... on Mutex {
              id
            }
            ... on Narrative {
              id
            }
            ... on NetworkTraffic {
              id
            }
            ... on Note {
              id
            }
            ... on ObservedData {
              id
            }
            ... on Opinion {
              id
            }
            ... on Organization {
              id
            }
            ... on PaymentCard {
              id
            }
            ... on Persona {
              id
            }
            ... on PhoneNumber {
              id
            }
            ... on Position {
              id
            }
            ... on Process {
              id
            }
            ... on PublicDashboard {
              id
            }
            ... on Region {
              id
            }
            ... on Report {
              id
            }
            ... on Sector {
              id
            }
            ... on Software {
              id
            }
            ... on Status {
              id
            }
            ... on StixCoreRelationship {
              id
            }
            ... on StixFile {
              id
            }
            ... on StixRefRelationship {
              id
            }
            ... on StixSightingRelationship {
              id
            }
            ... on System {
              id
            }
            ... on Task {
              id
            }
            ... on Text {
              id
            }
            ... on ThreatActorGroup {
              id
            }
            ... on ThreatActorIndividual {
              id
            }
            ... on Tool {
              id
            }
            ... on TrackingNumber {
              id
            }
            ... on Url {
              id
            }
            ... on UserAccount {
              id
            }
            ... on UserAgent {
              id
            }
            ... on Vulnerability {
              id
            }
            ... on WindowsRegistryKey {
              id
            }
            ... on WindowsRegistryValueType {
              id
            }
            ... on Workspace {
              id
            }
            ... on X509Certificate {
              id
            }
          }
        }
      }`,
      variables: {
        field: 'internal_id',
        operation: 'count',
        relationship_type: 'targets',
        isTo: true,
        toRole: 'targets_to',
        toTypes: ['Country'],
        startDate: '2024-10-24T00:00:00+05:30',
        dateAttribute: 'created_at',
        limit: 100,
      },
    };

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.token}`,
    });
    // API call
    this.commonService
      .commonApiMethod(
        'openCtiURl',
        'POST',
        'graphQl',
        {},
        payload,
        '',
        headers,
      )
      .subscribe({
        next: (response: any) => {
          let data = response.data.stixCoreRelationshipsDistribution;
          let countires: any[] = [];
          data.forEach((item: any) => {
            let Country = {
              latitude: item.entity.latitude || '',
              longitude: item.entity.longitude || '',
              intensity: item.value / 100 || '',
              name: item.entity.representative.main || '',
            };
            countires.push(Country);
          });
          this.countries = countires;
          this.createHeatmap();
        },
        error: (error) => {
          this.loaderService.hide();
        },
        complete: () => {
          this.loaderService.hide();
        },
      });
  }

  downloadpage() {
    this.commonService.downloadPDF(
      'threat-intel',
      'Threat Intelligence Dashboard',
    );
  }

  createHeatmap(): void {
    const container = document.getElementById('heatmap-container');

    if (!container) {
      console.error('Heatmap container not found!');
      return;
    }

    d3.select(container).selectAll('svg').remove();

    const width = container.clientWidth;
    const height = container.clientHeight;

    const svg = d3
      .select(container)
      .append('svg')
      .attr('viewBox', `0 0 ${width} ${height}`)
      .attr('preserveAspectRatio', 'xMidYMid meet')
      .classed('svg-content-responsive', true);
    const projection = d3
      .geoMercator()
      .center([0, 0])
      .scale(98)
      .translate([width / 2, height / 2]);

    const colorScale = d3.scaleSequential(d3.interpolateReds).domain([0, 1]);

    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 8])
      .on('zoom', (event) => {
        svg.selectAll('g').attr('transform', event.transform);
      });
    svg.call(zoom);

    d3.json(
      'https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson',
    )
      .then((geoData: any) => {
        const path = d3.geoPath().projection(projection);
        const group = svg.append('g');

        group
          .append('g')
          .selectAll('path')
          .data(geoData.features)
          .enter()
          .append('path')
          .attr('d', (d: any) => path(d))
          .style('fill', 'transparent')
          .style('stroke', '#0184ff')
          .style('stroke-width', 0.8);

        group
          .append('g')
          .selectAll('circle')
          .data(this.countries)
          .enter()
          .append('circle')
          .attr('cx', (d: any) => {
            const [x, y] = projection([d.longitude, d.latitude]) || [NaN, NaN];
            if (isNaN(x) || isNaN(y)) {
              console.error(
                `Invalid coordinates for ${d.name}:`,
                d.latitude,
                d.longitude,
              );
            }
            return x;
          })
          .attr('cy', (d: any) => {
            const [, y] = projection([d.longitude, d.latitude]) || [NaN, NaN];
            if (isNaN(y)) {
              console.error(
                `Invalid coordinates for ${d.name}:`,
                d.latitude,
                d.longitude,
              );
            }
            return y;
          })
          .attr('r', (d: any) => {
            const radius = 10 * d.intensity;
            if (isNaN(radius)) {
              console.error(`Invalid intensity for ${d.name}:`, d.intensity);
            }
            return radius;
          })
          .style('fill', (d: any) => colorScale(d.intensity))
          .style('fill-opacity', 0.7)
          .style('stroke', (d: any) => colorScale(d.intensity))
          .style('stroke-width', 1)
          .append('title')
          .text((d: any) => `${d.name}: ${d.intensity}`);
      })
      .catch((err) => {
        console.error('Error loading GeoJSON data:', err);
      });
  }

  getLabelStyle(label: any) {
    return {
      'font-size': '1.2vh',
      padding: '0.5vh',
      'border-radius': '0.5vh',
      color: label.color,
      border: '0.2vh solid ' + label.color,
      display: 'flex',
      'flex-direction': 'row',
      'justify-content': 'center',
      'align-items': 'center',
      margin: '0.5vh',
      'min-width': '3vw',
    };
  }

  showReportTable() {
    this.reportList();
    this.showReportsTable = true;
    this.showMalData = false;
    this.showIndicatorTable = false;
    this.showDashboard = false;
    this.changeDisplay('Reports');
  }
  NavtoReports(name: any, id: any) {
    let navigationDetails = { id: id, name: name };
    this.commonService.setItem(
      'nav-details',
      JSON.stringify(navigationDetails),
    );
    this.changeDisplay('ThreatReport', name);
  }

  showMalwareData() {
    this.malwareList();
    this.showMalData = true;
    this.showReportsTable = false;
    this.showDashboard = false;
    this.showIndicatorTable = false;
    this.changeDisplay('Malware');
  }

  navToVuln(name: any, id: any) {
    let navigationDetails = { id: id, name: name };
    this.commonService.setItem(
      'nav-details',
      JSON.stringify(navigationDetails),
    );
    this.changeDisplay('ThreatVuln', name);
  }

  changeDisplay(show: string, name?: string) {
    this.cursor = '';
    if (show === 'ThreatIntelDashboard') {
      if (this.type === 'malware') {
        this.type = '';
        this.router.navigate([`cytwin/threat-visibility/threat-intelligence`]);
        this.getDashboard();
      }
      this.showDashboard = true;
      this.showMalData = false;
      this.showReportsTable = false;
      this.showIndicatorTable = false;
      this.showThreatReport = false;
      this.MalwareRep = false;
      this.IndicatorRep = false;
      this.ThreatVuln = false;
      this.ActiveThreat = false;
      this.TargetVictim = false;
      this.targetedCountires();
      this.items = [];
    } else if (show === 'Malware') {
      this.showDashboard = false;
      this.showMalData = true;
      this.showReportsTable = false;
      this.showIndicatorTable = false;
      this.showThreatReport = false;
      this.MalwareRep = false;
      this.IndicatorRep = false;

      this.items = [
        {
          label: 'Dashboard',
          command: () => this.changeDisplay('ThreatIntelDashboard'),
        },
        {
          label: 'Malware',
          command: () => this.changeDisplay('Malware'),
        },
      ];
    } else if (show === 'Reports') {
      this.showDashboard = false;
      this.showMalData = false;
      this.showIndicatorTable = false;
      this.showReportsTable = true;
      this.showThreatReport = false;
      this.MalwareRep = false;
      this.IndicatorRep = false;

      this.items = [
        {
          label: 'Dashboard',
          command: () => this.changeDisplay('ThreatIntelDashboard'),
        },
        {
          label: 'Reports',
          command: () => this.changeDisplay('Reports'),
        },
      ];
    } else if (show === 'ThreatReport') {
      this.showDashboard = false;
      this.showMalData = false;
      this.showIndicatorTable = false;
      this.showReportsTable = false;
      this.showThreatReport = true;
      this.MalwareRep = false;
      this.IndicatorRep = false;

      this.items = [
        {
          label: 'Dashboard',
          command: () => this.changeDisplay('ThreatIntelDashboard'),
        },
        {
          label: 'Reports',
          command: () => this.changeDisplay('Reports'),
        },
        {
          label: name,
          command: () => this.changeDisplay('ThreatReport'),
        },
      ];
    } else if (show === 'Indicators') {
      this.showDashboard = false;
      this.showMalData = false;
      this.showReportsTable = false;
      this.showIndicatorTable = true;
      this.showThreatReport = false;
      this.MalwareRep = false;
      this.IndicatorRep = false;

      this.items = [
        {
          label: 'Dashboard',
          command: () => this.changeDisplay('ThreatIntelDashboard'),
        },
        {
          label: 'Indicators',
          command: () => this.changeDisplay('Indicators'),
        },
      ];
    } else if (show === 'MalwareRep') {
      this.showDashboard = false;
      this.showMalData = false;
      this.showReportsTable = false;
      this.showIndicatorTable = false;
      this.showThreatReport = false;
      this.MalwareRep = true;
      this.IndicatorRep = false;

      this.items = [
        {
          label: 'Dashboard',
          command: () => this.changeDisplay('ThreatIntelDashboard'),
        },
        {
          label: 'Malware',
          command: () => this.changeDisplay('Malware'),
        },
        {
          label: name,
          command: () => this.changeDisplay('MalwareRep'),
        },
      ];
    } else if (show === 'IndicatorRep') {
      this.showDashboard = false;
      this.showMalData = false;
      this.showReportsTable = false;
      this.showIndicatorTable = false;
      this.showThreatReport = false;
      this.MalwareRep = false;
      this.IndicatorRep = true;

      this.items = [
        {
          label: 'Dashboard',
          command: () => this.changeDisplay('ThreatIntelDashboard'),
        },
        {
          label: 'Indicator',
          command: () => this.changeDisplay('Indicators'),
        },
        {
          label: name,
          command: () => this.changeDisplay('IndicatorRep'),
        },
      ];
    } else if (show === 'ThreatVuln') {
      this.showDashboard = false;
      this.showMalData = false;
      this.showReportsTable = false;
      this.showIndicatorTable = false;
      this.showThreatReport = false;
      this.MalwareRep = false;
      this.IndicatorRep = false;
      this.ThreatVuln = true;

      this.items = [
        {
          label: 'Dashboard',
          command: () => this.changeDisplay('ThreatIntelDashboard'),
        },
        {
          label: 'Vulnerabilities',
          command: () => this.changeDisplay('ThreatIntelDashboard'),
        },
        {
          label: name,
          command: () => this.changeDisplay('ThreatVuln'),
        },
      ];
    } else if (show === 'ActiveThreat') {
      this.showDashboard = false;
      this.showMalData = false;
      this.showReportsTable = false;
      this.showIndicatorTable = false;
      this.showThreatReport = false;
      this.MalwareRep = false;
      this.IndicatorRep = false;
      this.ActiveThreat = true;

      this.items = [
        {
          label: 'Dashboard',
          command: () => this.changeDisplay('ThreatIntelDashboard'),
        },
        {
          label: 'Intrusion sets',
          command: () => this.changeDisplay('ThreatIntelDashboard'),
        },
        {
          label: name,
          command: () => this.changeDisplay('ActiveThreat'),
        },
      ];
    } else if (show === 'TargetVictim') {
      this.showDashboard = false;
      this.showMalData = false;
      this.showReportsTable = false;
      this.showIndicatorTable = false;
      this.showThreatReport = false;
      this.MalwareRep = false;
      this.IndicatorRep = false;
      this.TargetVictim = true;

      this.items = [
        {
          label: 'Dashboard',
          command: () => this.changeDisplay('ThreatIntelDashboard'),
        },
        {
          label: 'Sectors',
          command: () => this.changeDisplay('ThreatIntelDashboard'),
        },
        {
          label: name,
          command: () => this.changeDisplay('TargetVictim'),
        },
      ];
    }
  }

  updateBreadCrumb(item: MenuItem) {
    this.items = [
      {
        label: 'Dashboard',
        command: () => this.changeDisplay('ThreatIntelDashboard'),
      },
      {
        label: 'Reports',
        command: () => this.changeDisplay('Reports'),
      },
      item,
    ];
  }
  openMalwareRep(name: any, id: any) {
    let navigationDetails = { id: id, name: name };
    this.commonService.setItem(
      'nav-details',
      JSON.stringify(navigationDetails),
    );
    this.MalwareRep = true;
    this.changeDisplay('MalwareRep', name);
  }
  openIndicatorRep(name: any, id: any) {
    let navigationDetails = { id: id, name: name };
    this.commonService.setItem(
      'nav-details',
      JSON.stringify(navigationDetails),
    );
    this.IndicatorRep = true;
    this.changeDisplay('IndicatorRep', name);
  }
  showIndicatorData() {
    this.indicatorList();
    this.showIndicatorTable = true;
    this.showMalData = false;
    this.showReportsTable = false;
    this.showDashboard = false;
    this.changeDisplay('Indicators');
  }

  pageChange(event: any): void {
    this.first = event.first;
  }

  onScroll(event: any) {
    const scrollPosition = event.target.scrollTop;
    const scrollHeight = event.target.scrollHeight;
    const clientHeight = event.target.clientHeight;

    if (scrollPosition + clientHeight >= scrollHeight - 50) {
      if (this.showReportsTable) {
        if (this.reportAllData.length < this.totalRecords) {
          this.reportList();
        }
      }
      if (this.showIndicatorTable) {
        if (this.indicatorAllData.length < this.totalRecords) {
          this.indicatorList();
        }
      }

      if (this.showMalData) {
        if (this.malwareAllData.length < this.totalRecords) {
          this.malwareList();
        }
      }
    }
  }

  onBarClick(event: any) {
    if (event.element) {
      const clickedBarIndex = event.element.index;
      const datasetIndex = event.element.datasetIndex;

      const label = this.activeThreat.labels[clickedBarIndex];
      const datasetLabel = this.activeThreat.datasets[datasetIndex].label;

      let threatId = this.activeThreatsData.find(
        (item: { name: any }) => item.name === label,
      );
      let navigationDetails = { id: threatId.id, name: label };
      this.commonService.setItem(
        'nav-details',
        JSON.stringify(navigationDetails),
      );
      this.changeDisplay('ActiveThreat', label);
    }
  }

  onTargetBarClick(event: any) {
    if (event.element) {
      const clickedBarIndex = event.element.index;
      const datasetIndex = event.element.datasetIndex;

      const label = this.activeTargetVictim.labels[clickedBarIndex];
      const datasetLabel = this.activeTargetVictim.datasets[datasetIndex].label;

      let threatId = this.TargetVictimData.find(
        (item: { name: any }) => item.name === label,
      );

      let navigationDetails = { id: threatId.id, name: label };
      this.commonService.setItem(
        'nav-details',
        JSON.stringify(navigationDetails),
      );
      this.changeDisplay('TargetVictim', label);
    }
  }
}
