import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component } from '@angular/core';
import { DialogService } from 'primeng/dynamicdialog';
import { CommonService } from '../../../services/common.service';
import { LoaderService } from '../../../services/loader.service';
import { ThemeService } from '../../../services/theme.service';
import { environment } from '../../../../environments/environment.development';
import { Router } from '@angular/router';

@Component({
  selector: 'app-threat-indicators',
  templateUrl: './threat-indicators.component.html',
  styleUrl: './threat-indicators.component.scss',
})
export class ThreatIndicatorsComponent {
  activeTab = 0;
  endpoint = `${environment.openCtiURl}/graphql`;
  token = environment.openCtiAuth;
  navDetails: any;
  id: string;
  pattern: any;
  validFrom: any;
  validUntil: any;
  score: any;
  detection: any;
  description: any;
  indicatorTypes: any;
  platforms: any;
  marking: any;
  author: any;
  reliability: any;
  originalCreation: any;
  modificationDate: any;
  platformCreation: any;
  patternType: any;
  processingStatus: any;
  revoked: any;
  label: any;
  createrName: any;
  stixId: any;
  latestRelationShips: any;
  latestContainers: any;

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    private themeSeverice: ThemeService,
    public dialogService: DialogService,
    private router: Router,
    private http: HttpClient
  ) {
    this.navDetails = JSON.parse(
      this.commonService.getItem('nav-details') || '{}'
    );
    this.id = 'a2fbe6a2-ead6-430a-a539-ce01578007ed';
  }

  ngOnInit() {
    this.getDashboard();
  }

  getDashboard() {
    this.detailsBasicInfo();
    this.getRelationShips();
    this.getContainers();
  }

  detailsBasicInfo() {
    this.loaderService.show();
    const payload = {
      query: `query RootIndicatorQuery(
              $id: String!
            ) {
              indicator(id: $id) {
                id
                standard_id
                entity_type
                name
                pattern
                ...Indicator_indicator
                ...IndicatorDetails_indicator
                ...FileImportViewer_entity
                ...FileExportViewer_entity
                ...FileExternalReferencesViewer_entity
                ...WorkbenchFileViewer_entity
                ...StixCoreObjectContent_stixCoreObject
              }
              connectorsForImport {
                ...FileManager_connectorsImport
                id
              }
              connectorsForExport {
                ...FileManager_connectorsExport
                id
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
            
            fragment FileManager_connectorsExport on Connector {
              id
              name
              active
              connector_scope
              updated_at
            }
            
            fragment FileManager_connectorsImport on Connector {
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
            
            fragment IndicatorDetails_indicator on Indicator {
              id
              description
              pattern
              valid_from
              valid_until
              x_opencti_score
              x_opencti_detection
              x_mitre_platforms
              indicator_types
              decay_base_score
              decay_base_score_date
              decay_history {
                score
                updated_at
              }
              decay_applied_rule {
                decay_rule_id
                decay_lifetime
                decay_pound
                decay_points
                decay_revoke_score
              }
              decayLiveDetails {
                live_score
                live_points {
                  score
                  updated_at
                }
              }
              decayChartData {
                live_score_serie {
                  updated_at
                  score
                }
              }
              objectLabel {
                id
                value
                color
              }
              killChainPhases {
                id
                entity_type
                kill_chain_name
                phase_name
                x_opencti_order
              }
              ...IndicatorObservables_indicator
            }
            
            fragment IndicatorObservables_indicator on Indicator {
              id
              name
              parent_types
              entity_type
              observables(first: 100) {
                edges {
                  node {
                    __typename
                    id
                    entity_type
                    parent_types
                    observable_value
                    created_at
                    updated_at
                  }
                }
                pageInfo {
                  globalCount
                }
              }
            }
            
            fragment Indicator_indicator on Indicator {
              id
              standard_id
              entity_type
              x_opencti_stix_ids
              spec_version
              revoked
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
              name
              pattern_type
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
              ...IndicatorDetails_indicator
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
        const indicator = response.data.indicator;
        this.pattern = indicator.pattern;
        this.validFrom = new Date(indicator.valid_from).toLocaleString(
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
        this.validUntil = new Date(indicator.valid_until).toLocaleString(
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
        this.score = indicator.x_opencti_score;
        this.detection = indicator.x_opencti_detection;
        this.description = indicator.description;
        this.indicatorTypes = indicator.indicator_types;
        this.marking = indicator.objectMarking[0].definition;
        this.author = indicator.createdBy.name;
        this.reliability = indicator.createdBy.x_opencti_reliability;
        this.originalCreation = new Date(indicator.created).toLocaleString(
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
        this.modificationDate = new Date(indicator.modified).toLocaleString(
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
        this.platformCreation = new Date(indicator.created_at).toLocaleString(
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
        this.patternType = indicator.pattern_type;
        this.processingStatus = indicator.status;
        this.revoked = indicator.revoked ? 'Yes' : 'No';
        this.label = indicator.objectLabel;
        this.createrName = indicator.creators[0].name;
        this.stixId = indicator.standard_id;
      },
      error: (error) => {
        this.loaderService.hide();
      },
      complete: () => {
        this.loaderService.hide();
      },
    });
  }

  getRelationShips() {
    this.loaderService.show();
    const payload = {
      query: `query SimpleStixObjectOrStixRelationshipStixCoreRelationshipsLinesPaginationQuery(
            $fromOrToId: [String]!
            $relationship_type: [String]
            $startTimeStart: DateTime
            $startTimeStop: DateTime
            $stopTimeStart: DateTime
            $stopTimeStop: DateTime
            $confidences: [Int]
            $orderBy: StixCoreRelationshipsOrdering
            $orderMode: OrderingMode
            $count: Int!
            $cursor: ID
          ) {
            ...SimpleStixObjectOrStixRelationshipStixCoreRelationshipsLines_data_1rvzbU
          }
          
          fragment SimpleStixObjectOrStixRelationshipStixCoreRelationshipLine_node on StixCoreRelationship {
            id
            entity_type
            parent_types
            relationship_type
            confidence
            start_time
            stop_time
            description
            is_inferred
            created_at
            x_opencti_inferences {
              rule {
                id
                name
              }
            }
            objectMarking {
              id
              definition_type
              definition
              x_opencti_order
              x_opencti_color
            }
            from {
              __typename
              ... on StixDomainObject {
                __isStixDomainObject: __typename
                id
                entity_type
                parent_types
                created_at
                updated_at
                objectLabel {
                  id
                  value
                  color
                }
              }
              ... on AttackPattern {
                name
                description
                x_mitre_id
                killChainPhases {
                  id
                  phase_name
                  x_opencti_order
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
                id
              }
              ... on Campaign {
                name
                description
                id
              }
              ... on CourseOfAction {
                name
                description
                id
              }
              ... on Individual {
                name
                description
                id
              }
              ... on Organization {
                name
                description
                id
              }
              ... on Sector {
                name
                description
                id
              }
              ... on System {
                name
                description
                id
              }
              ... on Indicator {
                name
                description
                id
                pattern_type
                pattern_version
                valid_from
                valid_until
                x_opencti_score
                x_opencti_main_observable_type
                created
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
              }
              ... on Infrastructure {
                name
                description
                id
              }
              ... on IntrusionSet {
                name
                description
                id
              }
              ... on Position {
                name
                description
                id
              }
              ... on City {
                name
                description
                id
              }
              ... on AdministrativeArea {
                name
                description
                id
              }
              ... on Country {
                name
                description
                id
              }
              ... on Region {
                name
                description
                id
              }
              ... on Malware {
                name
                description
                id
              }
              ... on MalwareAnalysis {
                result_name
                id
              }
              ... on ThreatActor {
                __isThreatActor: __typename
                name
                description
              }
              ... on Tool {
                name
                description
                id
              }
              ... on Vulnerability {
                name
                description
                id
              }
              ... on Incident {
                name
                description
                id
              }
              ... on Event {
                name
                description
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
              ... on Report {
                name
                id
              }
              ... on Grouping {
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
              ... on ObservedData {
                name
                id
              }
              ... on StixCyberObservable {
                __isStixCyberObservable: __typename
                id
                entity_type
                parent_types
                observable_value
                representative {
                  main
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
              }
              ... on BasicRelationship {
                __isBasicRelationship: __typename
                id
                entity_type
                parent_types
              }
              ... on StixCoreRelationship {
                relationship_type
                from {
                  __typename
                  ... on BasicObject {
                    __isBasicObject: __typename
                    id
                    entity_type
                  }
                  ... on BasicRelationship {
                    __isBasicRelationship: __typename
                    id
                  }
                  ... on StixCyberObservable {
                    __isStixCyberObservable: __typename
                    representative {
                      main
                    }
                  }
                  ... on StixDomainObject {
                    __isStixDomainObject: __typename
                    representative {
                      main
                    }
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
                to {
                  __typename
                  ... on BasicObject {
                    __isBasicObject: __typename
                    id
                    entity_type
                  }
                  ... on BasicRelationship {
                    __isBasicRelationship: __typename
                    id
                  }
                  ... on StixCyberObservable {
                    __isStixCyberObservable: __typename
                    representative {
                      main
                    }
                  }
                  ... on StixDomainObject {
                    __isStixDomainObject: __typename
                    representative {
                      main
                    }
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
              ... on Artifact {
                id
              }
              ... on AutonomousSystem {
                id
              }
              ... on BankAccount {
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
              ... on ExternalReference {
                id
              }
              ... on Feedback {
                id
              }
              ... on Group {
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
              ... on KillChainPhase {
                id
              }
              ... on Label {
                id
              }
              ... on MacAddr {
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
            fromId
            fromType
            to {
              __typename
              ... on StixDomainObject {
                __isStixDomainObject: __typename
                id
                entity_type
                parent_types
                created_at
                updated_at
                objectLabel {
                  id
                  value
                  color
                }
              }
              ... on AttackPattern {
                name
                description
                x_mitre_id
                killChainPhases {
                  id
                  phase_name
                  x_opencti_order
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
                id
              }
              ... on Campaign {
                name
                description
                id
              }
              ... on CourseOfAction {
                name
                description
                id
              }
              ... on Individual {
                name
                description
                id
              }
              ... on Organization {
                name
                description
                id
              }
              ... on Sector {
                name
                description
                id
              }
              ... on System {
                name
                description
                id
              }
              ... on Indicator {
                name
                description
                id
                pattern_type
                pattern_version
                valid_from
                valid_until
                x_opencti_score
                x_opencti_main_observable_type
                created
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
              }
              ... on Infrastructure {
                name
                description
                id
              }
              ... on IntrusionSet {
                name
                description
                id
              }
              ... on Position {
                name
                description
                id
              }
              ... on City {
                name
                description
                id
              }
              ... on AdministrativeArea {
                name
                description
                id
              }
              ... on Country {
                name
                description
                id
              }
              ... on Region {
                name
                description
                id
              }
              ... on Malware {
                name
                description
                id
              }
              ... on MalwareAnalysis {
                result_name
                id
              }
              ... on ThreatActor {
                __isThreatActor: __typename
                name
                description
              }
              ... on Tool {
                name
                description
                id
              }
              ... on Vulnerability {
                name
                description
                id
              }
              ... on Incident {
                name
                description
                id
              }
              ... on Event {
                name
                description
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
              ... on Report {
                name
                id
              }
              ... on Grouping {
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
              ... on ObservedData {
                name
                id
              }
              ... on StixCyberObservable {
                __isStixCyberObservable: __typename
                id
                entity_type
                parent_types
                observable_value
                representative {
                  main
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
              ... on Artifact {
                id
              }
              ... on AutonomousSystem {
                id
              }
              ... on BankAccount {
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
              ... on ExternalReference {
                id
              }
              ... on Feedback {
                id
              }
              ... on Group {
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
              ... on KillChainPhase {
                id
              }
              ... on Label {
                id
              }
              ... on MacAddr {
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
            toId
            toType
            killChainPhases {
              id
              phase_name
              x_opencti_order
            }
          }
          
          fragment SimpleStixObjectOrStixRelationshipStixCoreRelationshipsLines_data_1rvzbU on Query {
            stixCoreRelationships(fromOrToId: $fromOrToId, relationship_type: $relationship_type, startTimeStart: $startTimeStart, startTimeStop: $startTimeStop, stopTimeStart: $stopTimeStart, stopTimeStop: $stopTimeStop, confidences: $confidences, orderBy: $orderBy, orderMode: $orderMode, first: $count, after: $cursor) {
              edges {
                node {
                  ...SimpleStixObjectOrStixRelationshipStixCoreRelationshipLine_node
                  id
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
        fromOrToId: this.navDetails.id,
        relationship_type: 'stix-core-relationship',
        startTimeStart: null,
        startTimeStop: null,
        stopTimeStart: null,
        stopTimeStop: null,
        confidences: null,
        orderBy: 'created_at',
        orderMode: 'desc',
        count: 8,
        cursor: null,
      },
    };

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.token}`,
    });
    // API call
    this.commonService.commonApiMethod('openCtiURl', 'POST', 'graphQl', {}, payload, '', headers ).subscribe({
      next: (response: any) => {
        const data = response.data.stixCoreRelationships.edges;
        this.latestRelationShips = data.map(
          (item: {
            node: {
              fromType: any;
              toType: any;
              from: { observable_value: string; name: any };
              created_at: string | number | Date;
            };
          }) => ({
            fromType: item.node?.fromType || 'N/A',
            toType: item.node?.toType || 'N/A',
            name: item.node?.from?.observable_value || 'N/A',
            createdDate: new Date(item.node?.created_at).toLocaleDateString(
              'en-US',
              {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              }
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

  getContainers() {
    this.loaderService.show();
    const payload = {
      query: `query StixCoreObjectOrStixRelationshipLastContainersQuery(
            $first: Int
            $orderBy: ContainersOrdering
            $orderMode: OrderingMode
            $filters: FilterGroup
          ) {
            containers(first: $first, orderBy: $orderBy, orderMode: $orderMode, filters: $filters) {
              edges {
                node {
                  __typename
                  id
                  created
                  workflowEnabled
                  entity_type
                  status {
                    id
                    order
                    template {
                      name
                      color
                      id
                    }
                  }
                  creators {
                    id
                    name
                  }
                  ... on Note {
                    attribute_abstract
                    content
                    created
                  }
                  ... on Opinion {
                    opinion
                    created
                  }
                  ... on ObservedData {
                    name
                    first_observed
                    last_observed
                    objects(first: 1) {
                      edges {
                        node {
                          __typename
                          ... on StixCoreObject {
                            __isStixCoreObject: __typename
                            id
                            entity_type
                            parent_types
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
                          ... on AttackPattern {
                            name
                            description
                            x_mitre_id
                            id
                          }
                          ... on Campaign {
                            name
                            description
                            first_seen
                            last_seen
                            id
                          }
                          ... on Note {
                            attribute_abstract
                            id
                          }
                          ... on ObservedData {
                            name
                            first_observed
                            last_observed
                            id
                          }
                          ... on Opinion {
                            opinion
                            id
                          }
                          ... on Report {
                            name
                            description
                            id
                          }
                          ... on CourseOfAction {
                            name
                            description
                            id
                          }
                          ... on Individual {
                            name
                            description
                            id
                          }
                          ... on Organization {
                            name
                            description
                            id
                          }
                          ... on Sector {
                            name
                            description
                            id
                          }
                          ... on System {
                            name
                            description
                            id
                          }
                          ... on Indicator {
                            name
                            description
                            valid_from
                            id
                          }
                          ... on Infrastructure {
                            name
                            description
                            id
                          }
                          ... on IntrusionSet {
                            name
                            description
                            first_seen
                            last_seen
                            id
                          }
                          ... on Position {
                            name
                            description
                            id
                          }
                          ... on City {
                            name
                            description
                            id
                          }
                          ... on AdministrativeArea {
                            name
                            description
                            id
                          }
                          ... on Country {
                            name
                            description
                            id
                          }
                          ... on Region {
                            name
                            description
                            id
                          }
                          ... on Malware {
                            name
                            description
                            first_seen
                            last_seen
                            id
                          }
                          ... on ThreatActor {
                            __isThreatActor: __typename
                            name
                            description
                            first_seen
                            last_seen
                          }
                          ... on Tool {
                            name
                            description
                            id
                          }
                          ... on Vulnerability {
                            name
                            description
                            id
                          }
                          ... on Incident {
                            name
                            description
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
                          ... on StixCyberObservable {
                            __isStixCyberObservable: __typename
                            observable_value
                            x_opencti_description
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
                          ... on KillChainPhase {
                            id
                          }
                          ... on Label {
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
                          ... on MarkingDefinition {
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
                  ... on Report {
                    name
                  }
                  ... on Grouping {
                    name
                    created
                  }
                  ... on Case {
                    __isCase: __typename
                    name
                    created
                  }
                  ... on Task {
                    name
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
                }
              }
            }
          }`,
      variables: {
        first: 8,
        orderBy: 'created',
        orderMode: 'desc',
        filters: {
          mode: 'and',
          filters: [
            {
              key: 'entity_type',
              values: ['Report', 'Case', 'Observed-Data', 'Grouping', 'Task'],
            },
            {
              key: 'objects',
              values: [this.navDetails.id],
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
    this.commonService.commonApiMethod('openCtiURl', 'POST', 'graphQl', {}, payload, '', headers ).subscribe({
      next: (response: any) => {
        const data = response.data.containers.edges;
        this.latestContainers = data.map(
          (item: {
            node: {
              objectMarking: any;
              created: string | number | Date;
              createdBy: any;
              name: string;
              __typename: string;
            };
          }) => ({
            type: item.node?.__typename || 'N/A',
            name: item.node?.name || 'N/A',
            author: item.node?.createdBy?.name || 'N/A',
            objectMarking: item.node?.objectMarking[0].definition || 'N/A',
            createdDate: new Date(item.node?.created).toLocaleDateString(
              'en-US',
              {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              }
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
