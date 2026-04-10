import {
  Component,
  ElementRef,
  HostListener,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../../environments/environment.development';
import * as d3 from 'd3';
import { damp } from 'three/src/math/MathUtils';
import { LoaderService } from '../../../services/loader.service';
import { CommonService } from '../../../services/common.service';

interface Node {
  id: string;
  name: string;
  x?: number;
  y?: number;
  fx?: number;
  fy?: number;
}

interface Link {
  source: Node;
  target: Node;
}

@Component({
  selector: 'app-threat-report',
  templateUrl: './threat-report.component.html',
  styleUrl: './threat-report.component.scss',
})
export class ThreatReportComponent {
  @ViewChild('graphContainer1', { static: true })
  private graphContainer!: ElementRef;
  nodes: any[] = [];
  links: any[] = [];
  private svg!: d3.Selection<SVGSVGElement, unknown, null, undefined>;
  private g!: d3.Selection<SVGGElement, unknown, null, undefined>;
  private linkGroup!: d3.Selection<SVGGElement, unknown, null, undefined>;
  private nodeGroup!: d3.Selection<SVGGElement, unknown, null, undefined>;
  private width = 1500;
  private height = 900;
  private simulation: any;
  activeTab: number = 0;
  entitiesDistribution: any;
  barOptions: any;
  distribution: any;
  options: any;
  label: any;
  display: boolean = false;
  linkToNavigate: string = '';
  entities: any[] = [];
  description: string = '';
  reportTypes: any;
  publicationDate: any;
  marking: any;
  author: any;
  status: any;
  revoked: string = '-';
  originalCreated: any;
  modificationDate: any;
  platformCreation: any;
  standardId: any;
  createrName: any;
  correlatedReports: any;
  navDetails:any;
  constructor(
    private http: HttpClient,
    private loaderService: LoaderService,
    private commonService: CommonService,
  ) {
    this.navDetails = JSON.parse(this.commonService.getItem('nav-details') || '{}'); 
    this.distribution = {
      labels: [
        'strongly disagree',
        'disagree',
        'neutral',
        'agree',
        'strongly agree',
      ],
      datasets: [
        {
          display: false,
          borderColor: '#00ffff',
          pointBackgroundColor: '#00ffff',
          pointBorderColor: '#00ffff',
          pointHoverBackgroundColor: '#00ffff',
          pointHoverBorderColor: '#00ffff',
          data: [0, 1, 0, 0, 0],
          borderWidth: 1,
        },
      ],
    };

    this.options = {
      plugins: {
        legend: {
          display: false,
          position: 'top',
        },
      },
      scales: {
        r: {
          grid: {
            color: 'gray',
          },
          ticks: {
            color: '#a1a1aa',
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
            color: '#d8d8d8',
            font: {
              weight: 500,
              size: 12,
            },
          },
        },
        y: {
          ticks: {
            color: '#d8d8d8',
            font: {
              weight: 500,
              size: 12,
            },
          },
        },
      },
    };
  }
  endpoint = `${environment.openCtiURl}/graphql`;
  token = environment.openCtiAuth;
  private data: any;

  ngAfterViewInit(): void {
    this.createSvg();
    this.createGraph();
  }

  @HostListener('window:resize', ['$event'])
  onResize(): void {
    this.adjustSize();
    this.createSvg();
    this.createGraph();
  }

  ngOnInit() {
    this.getDashboardData();
  }

  openDialogLink(link: string) {
    this.linkToNavigate = link;
    this.display = true;
  }

  closeDialogLink() {
    this.display = false;
  }

  goToLink() {
    if (!/^https?:\/\//i.test(this.linkToNavigate)) {
      this.linkToNavigate = 'http://' + this.linkToNavigate;
    }
    window.open(this.linkToNavigate, '_blank');
    this.closeDialogLink();
  }

  getDashboardData() {
    this.getBasicInformation();
    this.getEntityInformation();
    this.getExternalRefs();
    this.getKnowledgeGraph();
  }

  getBasicInformation() {
    this.loaderService.show();
    const payload = {
      query: `query RootReportQuery(
        $id: String!
      ) {
        report(id: $id) {
          id
          standard_id
          entity_type
          name
          currentUserAccessRight
          ...Report_report
          ...ReportDetails_report
          ...ReportKnowledge_report
          ...ContainerHeader_container
          ...ContainerStixDomainObjects_container
          ...ContainerStixCyberObservables_container
          ...StixCoreObjectContent_stixCoreObject
          ...FileImportViewer_entity
          ...FileExportViewer_entity
          ...FileExternalReferencesViewer_entity
          ...WorkbenchFileViewer_entity
        }
        connectorsForExport {
          ...StixCoreObjectFilesAndHistory_connectorsExport
          id
        }
        connectorsForImport {
          ...StixCoreObjectFilesAndHistory_connectorsImport
          id
        }
      }
      
      fragment ContainerHeader_container on Container {
        __isContainer: __typename
        id
        draftVersion {
          draft_id
          draft_operation
        }
        entity_type
        standard_id
        confidence
        created
        creators {
          id
          name
          entity_type
        }
        currentUserAccessRight
        authorized_members {
          id
          name
          entity_type
          access_right
        }
        ... on Report {
          name
        }
        ... on Grouping {
          name
        }
        ... on Case {
          __isCase: __typename
          name
        }
        ... on Feedback {
          name
        }
        ... on Task {
          name
        }
        ... on CaseIncident {
          name
        }
        ... on CaseRfi {
          name
        }
        ... on CaseRft {
          name
        }
        ... on Note {
          attribute_abstract
          content
        }
        ... on Opinion {
          opinion
        }
        ... on ObservedData {
          name
          first_observed
          last_observed
        }
        createdBy {
          __typename
          id
        }
        objectMarking {
          id
          definition_type
          definition
          x_opencti_order
          x_opencti_color
        }
      }
      
      fragment ContainerStixCyberObservables_container on Container {
        __isContainer: __typename
        id
        ... on Report {
          name
        }
        ... on Grouping {
          name
        }
        ... on Note {
          attribute_abstract
          content
        }
        ... on Opinion {
          opinion
        }
        ... on ObservedData {
          name
          first_observed
          last_observed
        }
        ...ContainerHeader_container
        objects {
          edges {
            types
            node {
              __typename
              ... on BasicObject {
                __isBasicObject: __typename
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
        }
      }
      
      fragment ContainerStixDomainObjectLine_node on StixDomainObject {
        __isStixDomainObject: __typename
        id
        standard_id
        entity_type
        parent_types
        created_at
        ... on AttackPattern {
          name
          x_mitre_id
        }
        ... on Campaign {
          name
        }
        ... on CourseOfAction {
          name
        }
        ... on ObservedData {
          name
        }
        ... on Report {
          name
        }
        ... on Grouping {
          name
        }
        ... on Note {
          attribute_abstract
          content
        }
        ... on Opinion {
          opinion
        }
        ... on Individual {
          name
        }
        ... on Organization {
          name
        }
        ... on Sector {
          name
        }
        ... on System {
          name
        }
        ... on Indicator {
          name
        }
        ... on Infrastructure {
          name
        }
        ... on IntrusionSet {
          name
        }
        ... on Position {
          name
        }
        ... on City {
          name
        }
        ... on AdministrativeArea {
          name
        }
        ... on Country {
          name
        }
        ... on Region {
          name
        }
        ... on Malware {
          name
        }
        ... on MalwareAnalysis {
          result_name
        }
        ... on ThreatActor {
          __isThreatActor: __typename
          name
        }
        ... on Tool {
          name
        }
        ... on Vulnerability {
          name
        }
        ... on Incident {
          name
        }
        ... on Event {
          name
        }
        ... on Channel {
          name
        }
        ... on Narrative {
          name
        }
        ... on Language {
          name
        }
        ... on DataComponent {
          name
        }
        ... on DataSource {
          name
        }
        ... on Case {
          __isCase: __typename
          name
        }
        ... on Task {
          name
        }
        objectLabel {
          id
          value
          color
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
        containersNumber {
          total
        }
      }
      
      fragment ContainerStixDomainObjects_container on Container {
        __isContainer: __typename
        id
        ... on Report {
          name
        }
        ... on Grouping {
          name
        }
        ... on Note {
          attribute_abstract
          content
        }
        ... on Opinion {
          opinion
        }
        ... on ObservedData {
          name
          first_observed
          last_observed
        }
        ...ContainerHeader_container
        objects {
          edges {
            types
            node {
              __typename
              ... on BasicObject {
                __isBasicObject: __typename
                id
              }
              ...ContainerStixDomainObjectLine_node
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
        }
      }
      
      fragment FileExportViewer_entity on StixCoreObject {
        __isStixCoreObject: __typename
        id
        exportFiles(first: 500) {
          edges {
            node {
              id
              ...FileLine_file
              __typename
            }
            cursor
          }
          pageInfo {
            endCursor
            hasNextPage
          }
        }
      }
      
      fragment FileExternalReferencesViewer_entity on StixCoreObject {
        __isStixCoreObject: __typename
        id
        entity_type
        externalReferences {
          edges {
            node {
              source_name
              url
              description
              importFiles(first: 500) {
                edges {
                  node {
                    id
                    lastModified
                    ...FileLine_file
                    metaData {
                      mimetype
                    }
                    __typename
                  }
                  cursor
                }
                pageInfo {
                  endCursor
                  hasNextPage
                }
              }
              id
            }
          }
        }
      }
      
      fragment FileImportViewer_entity on StixCoreObject {
        __isStixCoreObject: __typename
        id
        entity_type
        importFiles(first: 500) {
          edges {
            node {
              id
              ...FileLine_file
              metaData {
                mimetype
              }
              __typename
            }
            cursor
          }
          pageInfo {
            endCursor
            hasNextPage
          }
        }
      }
      
      fragment FileLine_file on File {
        id
        name
        uploadStatus
        lastModified
        lastModifiedSinceMin
        metaData {
          mimetype
          list_filters
          external_reference_id
          file_markings
          messages {
            timestamp
            message
          }
          errors {
            timestamp
            message
          }
          labels
        }
        ...FileWork_file
      }
      
      fragment FileWork_file on File {
        id
        works {
          id
          connector {
            name
            id
          }
          user {
            name
            id
          }
          received_time
          tracking {
            import_expected_number
            import_processed_number
          }
          messages {
            timestamp
            message
          }
          errors {
            timestamp
            message
          }
          status
          timestamp
        }
      }
      
      fragment ImportWorkbenchesContentFileLine_file on File {
        id
        entity_type
        name
        uploadStatus
        lastModified
        lastModifiedSinceMin
        metaData {
          mimetype
          list_filters
          labels
          labels_text
          messages {
            timestamp
            message
          }
          errors {
            timestamp
            message
          }
          creator {
            name
            id
          }
        }
      }
      
      fragment ReportDetails_report on Report {
        id
        published
        report_types
        description
        relatedContainers(first: 10, orderBy: published, orderMode: desc, types: ["Report"], viaTypes: ["Indicator", "Stix-Cyber-Observable"]) {
          edges {
            node {
              __typename
              id
              entity_type
              ... on Report {
                name
                description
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
              }
            }
          }
        }
      }
      
      fragment ReportKnowledge_report on Report {
        id
        editContext {
          name
          focusOn
        }
        ...ContainerHeader_container
      }
      
      fragment Report_report on Report {
        id
        standard_id
        entity_type
        x_opencti_stix_ids
        spec_version
        revoked
        x_opencti_reliability
        confidence
        created
        modified
        created_at
        updated_at
        createdBy {
          __typename
          __isIdentity: __typename
          id
          name
          entity_type
          x_opencti_reliability
        }
        creators {
          id
          name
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
        objectAssignee {
          id
          name
          entity_type
        }
        objectParticipant {
          id
          name
          entity_type
        }
        status {
          id
          order
          template {
            name
            color
            id
          }
        }
        workflowEnabled
        currentUserAccessRight
        ...ReportDetails_report
        ...ContainerHeader_container
      }
      
      fragment StixCoreObjectContent_stixCoreObject on StixCoreObject {
        __isStixCoreObject: __typename
        id
        entity_type
        objectMarking {
          id
          definition_type
          definition
          x_opencti_order
          x_opencti_color
        }
        ... on Report {
          name
          description
          contentField: content
          content_mapping
          editContext {
            name
            focusOn
          }
        }
        ... on Case {
          __isCase: __typename
          name
          description
          contentField: content
          content_mapping
          editContext {
            name
            focusOn
          }
        }
        ... on Grouping {
          name
          description
          contentField: content
          content_mapping
          editContext {
            name
            focusOn
          }
        }
        importFiles(first: 500) {
          edges {
            node {
              id
              name
              uploadStatus
              lastModified
              lastModifiedSinceMin
              metaData {
                mimetype
                list_filters
                file_markings
                messages {
                  timestamp
                  message
                }
                errors {
                  timestamp
                  message
                }
              }
              __typename
            }
            cursor
          }
          pageInfo {
            endCursor
            hasNextPage
          }
        }
        exportFiles(first: 500) {
          edges {
            node {
              id
              name
              uploadStatus
              lastModified
              lastModifiedSinceMin
              metaData {
                mimetype
                file_markings
              }
              ...FileLine_file
              __typename
            }
            cursor
          }
          pageInfo {
            endCursor
            hasNextPage
          }
        }
        ... on Container {
          __isContainer: __typename
          contentsFromTemplate(first: 500) {
            edges {
              node {
                id
                name
                uploadStatus
                lastModified
                lastModifiedSinceMin
                objectMarking {
                  id
                  representative {
                    main
                  }
                }
                metaData {
                  mimetype
                  list_filters
                  file_markings
                  messages {
                    timestamp
                    message
                  }
                  errors {
                    timestamp
                    message
                  }
                }
                __typename
              }
              cursor
            }
            pageInfo {
              endCursor
              hasNextPage
            }
          }
          templates {
            id
            name
            content
            template_widgets_ids
          }
        }
        externalReferences {
          edges {
            node {
              source_name
              url
              description
              importFiles(first: 500) {
                edges {
                  node {
                    id
                    name
                    uploadStatus
                    lastModified
                    lastModifiedSinceMin
                    metaData {
                      mimetype
                      list_filters
                      external_reference_id
                      messages {
                        timestamp
                        message
                      }
                      errors {
                        timestamp
                        message
                      }
                    }
                  }
                }
              }
              id
            }
          }
        }
      }
      
      fragment StixCoreObjectFilesAndHistory_connectorsExport on Connector {
        id
        name
        active
        connector_scope
        updated_at
      }
      
      fragment StixCoreObjectFilesAndHistory_connectorsImport on Connector {
        id
        name
        active
        only_contextual
        connector_scope
        updated_at
        configurations {
          id
          name
          configuration
        }
      }
      
      fragment WorkbenchFileViewer_entity on StixCoreObject {
        __isStixCoreObject: __typename
        id
        entity_type
        pendingFiles(first: 500) {
          edges {
            node {
              id
              ...ImportWorkbenchesContentFileLine_file
              metaData {
                mimetype
              }
              __typename
            }
            cursor
          }
          pageInfo {
            endCursor
            hasNextPage
          }
        }
      }`,

      variables: {
        id: this.navDetails.id,
      },
    };

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.token}`,
    });
    // API call
    this.commonService.commonApiMethod('openCtiURl', 'POST', 'graphQl', {}, payload, '', headers ).subscribe({
      next: (response: any) => {
        const report = response.data.report;
        this.description = report.description;
        this.reportTypes = report.report_types;
        this.publicationDate = new Date(report.published).toLocaleString(
          'en-US',
          {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true,
          }
        );
        this.marking = report.objectMarking[0].definition;
        this.author = report.createdBy.name;
        this.status = report.status.template.name;
        this.revoked = report.revoked ? 'Yes' : 'No';
        this.originalCreated = new Date(report.created).toLocaleString(
          'en-US',
          {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true,
          }
        );
        this.modificationDate = new Date(report.modified).toLocaleString(
          'en-US',
          {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true,
          }
        );
        this.platformCreation = new Date(report.created_at).toLocaleString(
          'en-US',
          {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true,
          }
        );
        this.standardId = report.standard_id;
        this.createrName = report.creators[0].name;
        this.label = report.objectLabel;
        this.correlatedReports = report.relatedContainers.edges
          .filter(
            (item: { node: { id: string } }) =>
              item.node.id !== this.navDetails.id
          )
          .map(
            (item: {
              node: {
                entity_type: any;
                name: any;
                published: any;
                createdBy: { name: any };
                objectMarking: any[];
              };
            }) => ({
              entity_type: item.node.entity_type,
              name: item.node.name,
              published: new Date(item.node.published).toLocaleDateString(
                'en-US',
                {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                }
              ),
              createdBy: item.node.createdBy?.name || '-',
              objectMarking: item.node.objectMarking.map(
                (mark) => mark.definition
              ),
            })
          );
      },
      error: (error) => {
        this.loaderService.hide();
      },
      complete: () => {
        this.loaderService.hide();
      },
    });
  }

  getEntityInformation() {
    this.loaderService.show();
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
        field: 'entity_type',
        operation: 'count',
        startDate: null,
        endDate: null,
        dateAttribute: 'first_seen',
        isTo: true,
        limit: 10,
        fromOrToId: null,
        elementWithTargetTypes: null,
        fromId: this.navDetails.id,
        fromRole: null,
        fromTypes: null,
        toId: null,
        toRole: null,
        toTypes: ['Stix-Core-Object'],
        relationship_type: 'object',
        confidences: null,
        search: null,
        filters: {
          mode: 'and',
          filters: [
            {
              key: 'relationship_type',
              values: ['object'],
              operator: 'eq',
              mode: 'or',
            },
          ],
          filterGroups: [],
        },
        dynamicFrom: {
          mode: 'and',
          filters: [],
          filterGroups: [],
        },
        dynamicTo: {
          mode: 'and',
          filters: [],
          filterGroups: [],
        },
      },
    };

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.token}`,
    });
    // API call
    this.commonService.commonApiMethod('openCtiURl', 'POST', 'graphQl', {}, payload, '', headers ).subscribe({
      next: (response: any) => {
        const labels = response.data.stixRelationshipsDistribution.map(
          (item: { label: any }) => item.label
        );
        const data = response.data.stixRelationshipsDistribution.map(
          (item: { value: any }) => item.value
        );
        this.entitiesDistribution = {
          labels: labels,
          datasets: [
            {
              label: 'Number Of Relationships',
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
              data: data,
              barThickness: 10,
              border: 2,
              borderRadius: 6,
            },
          ],
        };
      },
      error: (error) => {
        this.loaderService.hide();
      },
      complete: () => {
        this.loaderService.hide();
      },
    });
  }

  getExternalRefs() {
    this.loaderService.show();
    const payload = {
      query: `query StixCoreObjectExternalReferencesLinesQuery(
        $count: Int!
        $id: String!
      ) {
        ...StixCoreObjectExternalReferencesLines_data_44vElo
      }
      
      fragment FileLine_file on File {
        id
        name
        uploadStatus
        lastModified
        lastModifiedSinceMin
        metaData {
          mimetype
          list_filters
          external_reference_id
          file_markings
          messages {
            timestamp
            message
          }
          errors {
            timestamp
            message
          }
          labels
        }
        ...FileWork_file
      }
      
      fragment FileWork_file on File {
        id
        works {
          id
          connector {
            name
            id
          }
          user {
            name
            id
          }
          received_time
          tracking {
            import_expected_number
            import_processed_number
          }
          messages {
            timestamp
            message
          }
          errors {
            timestamp
            message
          }
          status
          timestamp
        }
      }
      
      fragment StixCoreObjectExternalReferencesLines_data_44vElo on Query {
        stixCoreObject(id: $id) {
          __typename
          id
          externalReferences(first: $count) {
            edges {
              node {
                id
                source_name
                description
                url
                hash
                entity_type
                external_id
                fileId
                jobs(first: 100) {
                  id
                  timestamp
                  connector {
                    id
                    name
                  }
                  messages {
                    timestamp
                    message
                  }
                  errors {
                    timestamp
                    message
                  }
                  status
                }
                connectors(onlyAlive: false) {
                  id
                  connector_type
                  name
                  active
                  updated_at
                }
                importFiles(first: 500) {
                  edges {
                    node {
                      id
                      lastModified
                      ...FileLine_file
                      metaData {
                        mimetype
                        external_reference_id
                      }
                    }
                  }
                }
                __typename
              }
              cursor
            }
            pageInfo {
              endCursor
              hasNextPage
            }
          }
        }
        connectorsForImport {
          id
          name
          active
          connector_scope
          updated_at
          configurations {
            id
            name
            configuration
          }
        }
      }`,
      variables: {
        count: 200,
        id: this.navDetails.id,
      },
    };

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.token}`,
    });
    // API call
    this.commonService.commonApiMethod('openCtiURl', 'POST', 'graphQl', {}, payload, '', headers ).subscribe({
      next: (response: any) => {
        const extractedData =
          response.data.stixCoreObject.externalReferences.edges.map(
            (edge: {
              node: {
                external_id: any;
                source_name: any;
                url: any;
              };
            }) => ({
              name: edge.node.external_id
                ? edge.node.source_name + `(${edge.node.external_id})`
                : edge.node.source_name,
              link: edge.node.url,
            })
          );
        this.entities = extractedData;
      },
      error: (error) => {
        this.loaderService.hide();
      },
      complete: () => {
        this.loaderService.hide();
      },
    });
  }

  getKnowledgeGraph() {
    this.loaderService.show();
    const payload = {
      query: `query ContainerHeaderObjectsQuery(
          $id: String!
        ) {
          container(id: $id) {
            __typename
            id
            x_opencti_graph_data
            confidence
            createdBy {
              __typename
              __isIdentity: __typename
              id
              name
              entity_type
            }
            creators {
              id
            }
            objectMarking {
              id
              definition_type
              definition
              x_opencti_order
              x_opencti_color
            }
            objects(all: true) {
              edges {
                types
                node {
                  __typename
                  ... on BasicObject {
                    __isBasicObject: __typename
                    id
                    entity_type
                    parent_types
                  }
                  ... on StixCoreObject {
                    __isStixCoreObject: __typename
                    created_at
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
                  }
                  ... on StixDomainObject {
                    __isStixDomainObject: __typename
                    is_inferred
                    created
                  }
                  ... on AttackPattern {
                    name
                    x_mitre_id
                    id
                  }
                  ... on Campaign {
                    name
                    first_seen
                    last_seen
                    id
                  }
                  ... on ObservedData {
                    name
                    id
                  }
                  ... on CourseOfAction {
                    name
                    id
                  }
                  ... on Note {
                    attribute_abstract
                    content
                    id
                  }
                  ... on Opinion {
                    opinion
                    id
                  }
                  ... on Report {
                    name
                    published
                    id
                  }
                  ... on Grouping {
                    name
                    id
                  }
                  ... on Individual {
                    name
                    id
                  }
                  ... on Organization {
                    name
                    id
                  }
                  ... on Sector {
                    name
                    id
                  }
                  ... on System {
                    name
                    id
                  }
                  ... on Indicator {
                    name
                    valid_from
                    id
                  }
                  ... on Infrastructure {
                    name
                    id
                  }
                  ... on IntrusionSet {
                    name
                    first_seen
                    last_seen
                    id
                  }
                  ... on Position {
                    name
                    id
                  }
                  ... on City {
                    name
                    id
                  }
                  ... on AdministrativeArea {
                    name
                    id
                  }
                  ... on Country {
                    name
                    id
                  }
                  ... on Region {
                    name
                    id
                  }
                  ... on Malware {
                    name
                    first_seen
                    last_seen
                    id
                  }
                  ... on ThreatActor {
                    __isThreatActor: __typename
                    name
                    first_seen
                    last_seen
                  }
                  ... on Tool {
                    name
                    id
                  }
                  ... on Vulnerability {
                    name
                    id
                  }
                  ... on Incident {
                    name
                    first_seen
                    last_seen
                    id
                  }
                  ... on Event {
                    name
                    description
                    start_time
                    stop_time
                    id
                  }
                  ... on Channel {
                    name
                    description
                    id
                  }
                  ... on Narrative {
                    name
                    description
                    id
                  }
                  ... on Language {
                    name
                    id
                  }
                  ... on DataComponent {
                    name
                    id
                  }
                  ... on DataSource {
                    name
                    id
                  }
                  ... on Case {
                    __isCase: __typename
                    name
                  }
                  ... on Task {
                    name
                    id
                  }
                  ... on Feedback {
                    name
                    id
                  }
                  ... on CaseIncident {
                    name
                    id
                  }
                  ... on StixCyberObservable {
                    __isStixCyberObservable: __typename
                    observable_value
                  }
                  ... on StixFile {
                    observableName: name
                    id
                  }
                  ... on Label {
                    value
                    color
                    id
                  }
                  ... on MarkingDefinition {
                    definition
                    x_opencti_color
                    id
                  }
                  ... on KillChainPhase {
                    kill_chain_name
                    phase_name
                    id
                  }
                  ... on ExternalReference {
                    url
                    source_name
                    id
                  }
                  ... on BasicRelationship {
                    __isBasicRelationship: __typename
                    id
                    entity_type
                    parent_types
                  }
                  ... on StixCoreRelationship {
                    relationship_type
                    start_time
                    stop_time
                    confidence
                    created
                    is_inferred
                    from {
                      __typename
                      ... on BasicObject {
                        __isBasicObject: __typename
                        id
                        entity_type
                        parent_types
                      }
                      ... on BasicRelationship {
                        __isBasicRelationship: __typename
                        id
                        entity_type
                        parent_types
                      }
                      ... on StixCoreRelationship {
                        relationship_type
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
                      ... on Sector {
                        id
                      }
                      ... on Software {
                        id
                      }
                      ... on Status {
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
                    to {
                      __typename
                      ... on BasicObject {
                        __isBasicObject: __typename
                        id
                        entity_type
                        parent_types
                      }
                      ... on BasicRelationship {
                        __isBasicRelationship: __typename
                        id
                        entity_type
                        parent_types
                      }
                      ... on StixCoreRelationship {
                        relationship_type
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
                      ... on Sector {
                        id
                      }
                      ... on Software {
                        id
                      }
                      ... on Status {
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
                    created_at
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
                    id
                  }
                  ... on StixRefRelationship {
                    relationship_type
                    start_time
                    stop_time
                    confidence
                    is_inferred
                    from {
                      __typename
                      ... on BasicObject {
                        __isBasicObject: __typename
                        id
                        entity_type
                        parent_types
                      }
                      ... on BasicRelationship {
                        __isBasicRelationship: __typename
                        id
                        entity_type
                        parent_types
                      }
                      ... on StixCoreRelationship {
                        relationship_type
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
                      ... on Sector {
                        id
                      }
                      ... on Software {
                        id
                      }
                      ... on Status {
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
                    to {
                      __typename
                      ... on BasicObject {
                        __isBasicObject: __typename
                        id
                        entity_type
                        parent_types
                      }
                      ... on BasicRelationship {
                        __isBasicRelationship: __typename
                        id
                        entity_type
                        parent_types
                      }
                      ... on StixCoreRelationship {
                        relationship_type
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
                      ... on Sector {
                        id
                      }
                      ... on Software {
                        id
                      }
                      ... on Status {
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
                    created_at
                    objectMarking {
                      id
                      definition_type
                      definition
                      x_opencti_order
                      x_opencti_color
                    }
                    id
                  }
                  ... on StixSightingRelationship {
                    relationship_type
                    first_seen
                    last_seen
                    confidence
                    created
                    is_inferred
                    from {
                      __typename
                      ... on BasicObject {
                        __isBasicObject: __typename
                        id
                        entity_type
                        parent_types
                      }
                      ... on BasicRelationship {
                        __isBasicRelationship: __typename
                        id
                        entity_type
                        parent_types
                      }
                      ... on StixCoreRelationship {
                        relationship_type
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
                      ... on Sector {
                        id
                      }
                      ... on Software {
                        id
                      }
                      ... on Status {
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
                    to {
                      __typename
                      ... on BasicObject {
                        __isBasicObject: __typename
                        id
                        entity_type
                        parent_types
                      }
                      ... on BasicRelationship {
                        __isBasicRelationship: __typename
                        id
                        entity_type
                        parent_types
                      }
                      ... on StixCoreRelationship {
                        relationship_type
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
                      ... on Sector {
                        id
                      }
                      ... on Software {
                        id
                      }
                      ... on Status {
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
                    created_at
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
                    id
                  }
                  ... on Artifact {
                    id
                  }
                  ... on AutonomousSystem {
                    id
                  }
                  ... on BankAccount {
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
                  ... on Hostname {
                    id
                  }
                  ... on IPv4Addr {
                    id
                  }
                  ... on IPv6Addr {
                    id
                  }
                  ... on MacAddr {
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
                  ... on NetworkTraffic {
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
                  ... on Process {
                    id
                  }
                  ... on PublicDashboard {
                    id
                  }
                  ... on Software {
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
            }
          }
        }`,
      variables: {
        id: this.navDetails.id,
      },
    };

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.token}`,
    });
    // API call
    this.commonService.commonApiMethod('openCtiURl', 'POST', 'graphQl', {}, payload, '', headers ).subscribe({
      next: (response: any) => {
        this.data = response.data.container.objects.edges;

        const nodes: Node[] = this.data.map((edge: any) => edge.node);
        const links: Link[] = this.data
          .filter((edge: any) => edge.node.from && edge.node.to) // Filter out edges with missing from/to
          .map((edge: any) => ({
            source: nodes.find((node) => node.id === edge.node.from.id)!,
            target: nodes.find((node) => node.id === edge.node.to.id)!,
          }));

        // Filter nodes to include only those that are part of the links
        const nodeIds = new Set(
          links.flatMap((link) => [link.source.id, link.target.id])
        );
        const filteredNodes = nodes.filter((node) => nodeIds.has(node.id));
        this.links = links;
        this.nodes = filteredNodes;
        this.createGraph();
      },
      error: (error) => {
        this.loaderService.hide();
      },
      complete: () => {
        this.loaderService.hide();
      },
    });
  }

  private adjustSize(): void {
    const container = this.graphContainer.nativeElement;
    this.width = container.clientWidth || 800;
    this.height = container.clientHeight || 500;
  }

  getNodeColor(entityType: string): string {
    switch (entityType) {
      case 'Indicator':
        return '#b69007';
      case 'Malware':
        return '#d68100';
      case 'Attack-Pattern':
        return '#827717';
      case 'StixFile':
        return '#0cad3d';
      case 'Intrusion-Set':
        return '#ff5622';
      case 'Country':
        return '#283593';
      case 'Organization':
        return '#0c5c98';
      default:
        return '#4CB727';
    }
  }

  private createSvg(): void {
    const container = this.graphContainer.nativeElement;
    d3.select(container).select('svg').remove(); // Remove existing SVG before re-rendering

    this.svg = d3
      .select(container)
      .append('svg')
      .attr('width', '100%')
      .attr('height', '100%')
      .attr('viewBox', `0 0 ${this.width} ${this.height}`)
      .attr('preserveAspectRatio', 'xMidYMid meet');

    this.g = this.svg.append('g'); // Group to hold all elements

    // Create separate groups for links and nodes
    this.linkGroup = this.g.append('g').attr('class', 'links');
    this.nodeGroup = this.g.append('g').attr('class', 'nodes');
    // FIX: Properly type the zoom behavior
    const zoomBehavior = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 3]) // Zoom scale between 50% and 300%
      .on('zoom', (event) => this.g.attr('transform', event.transform));

    this.svg.call(zoomBehavior as any);
  }

  private createGraph(): void {
    if (!this.nodes.length || !this.links.length) return;

    this.simulation = d3
      .forceSimulation(this.nodes)
      .force(
        'link',
        d3
          .forceLink(this.links)
          .id((d: any) => d.id)
          .distance(100)
      )
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(this.width / 2, this.height / 2));

    const link = this.linkGroup
      .selectAll('.link')
      .data(this.links)
      .join('line')
      .attr('class', 'link')
      .attr('stroke', '#0FBCFF')
      .attr('stroke-width', 1)
      .attr('stroke-opacity', 0.9);

    const node = this.nodeGroup
      .selectAll<SVGGElement, any>('.node')
      .data(this.nodes)
      .join('g')
      .attr('class', 'node')
      .call(
        d3
          .drag<SVGGElement, unknown>()
          .on('start', (event: any, d: any) => this.dragStarted(event, d))
          .on('drag', (event: any, d: any) => this.dragged(event, d))
          .on('end', (event: any, d: any) => this.dragEnded(event, d))
      );

    node
      .append('circle')
      .attr('r', 8)
      .attr('fill', (d: any) => this.getNodeColor(d.entity_type))
      .attr('stroke', 'white')
      .attr('stroke-width', 2);

    node
      .append('text')
      .attr('dx', 12)
      .attr('dy', '.35em')
      .text((d: any) => {
        const name = d.name || d.observable_value || '';
        return name.length > 15 ? name.substring(0, 15) + '...' : name;
      })
      .attr('fill', (d: any) => this.getNodeColor(d.entity_type))
      .style('font-size', '12px');

    this.simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      node.attr('transform', (d: any) => `translate(${d.x}, ${d.y})`);
    });
  }

  private dragStarted(event: any, d: any): void {
    if (!event.active) this.simulation.alphaTarget(0.3).restart();
    d.fx = d.x;
    d.fy = d.y;
  }

  private dragged(event: any, d: any): void {
    d.fx = event.x;
    d.fy = event.y;
  }

  private dragEnded(event: any, d: any): void {
    if (!event.active) this.simulation.alphaTarget(0);
    d.fx = null;
    d.fy = null;
  }

  getLabelStyle(label: any) {
    return {
      'font-size': '1.7vh',
      padding: '1vh',
      'border-radius': '0.5vh',
      color: label,
      border: '0.2vh solid ' + label,
      width: 'fit-content',
      margin: '0.5vh',
    };
  }

  ngOnDestroy(): void {
    localStorage.removeItem('nav-details');
  }
}
