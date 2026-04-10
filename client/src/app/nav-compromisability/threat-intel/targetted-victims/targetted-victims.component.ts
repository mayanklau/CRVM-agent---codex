import { Component } from '@angular/core';
import { environment } from '../../../../environments/environment.development';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { LoaderService } from '../../../services/loader.service';
import { CommonService } from '../../../services/common.service';

@Component({
  selector: 'app-targetted-victims',
  templateUrl: './targetted-victims.component.html',
  styleUrl: './targetted-victims.component.scss',
})
export class TargettedVictimsComponent {
    activeTab: number = 0;
    display: boolean = false;
    linkToNavigate: string = '';
    navDetails:any;
    endpoint = `${environment.openCtiURl}/graphql`;
    token = environment.openCtiAuth;
    description: string = '';
    marking: any;
    author: any;
    status: any;
    revoked: string = '-';
    originalCreated: any;
    modificationDate: any;
    platformCreation: any;
    standardId: any;
    createrName:any;
    label:any;
    latestContainers: any;
    latestRelationShips: any;
    entities: any;
  
    constructor(
      private http: HttpClient,
      private loaderService: LoaderService,
      private commonService: CommonService,
    ) {
      this.navDetails = JSON.parse(this.commonService.getItem('nav-details') || '{}'); 
    }

  ngOnInit() {
    // this.getBasicInformation();
    this.getDetails();
    this.getContainers();
    this.getRelationShips();
  }

  getDetails() {
    this.loaderService.show();
    const payload = {
      query: `query RootSectorQuery(
              $id: String!
            ) {
              sector(id: $id) {
                id
                standard_id
                entity_type
                name
                x_opencti_aliases
                x_opencti_graph_data
                stixCoreObjectsDistribution(field: "entity_type", operation: count) {
                  label
                  value
                }
                ...Sector_sector
                ...SectorKnowledge_sector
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
            
            fragment SectorDetails_sector on Sector {
              id
              description
              isSubSector
              ...SectorSubSectors_sector
              ...SectorParentSectors_sector
            }
            
            fragment SectorKnowledge_sector on Sector {
              id
              name
              x_opencti_aliases
            }
            
            fragment SectorParentSectors_sector on Sector {
              id
              parentSectors {
                edges {
                  node {
                    id
                    name
                    description
                  }
                }
              }
            }
            
            fragment SectorSubSectors_sector on Sector {
              id
              name
              parent_types
              entity_type
              subSectors {
                edges {
                  types
                  node {
                    id
                    name
                    description
                    parent_types
                  }
                }
              }
            }
            
            fragment Sector_sector on Sector {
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
              x_opencti_aliases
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
              ...SectorDetails_sector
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
        const data = response.data.sector;
        this.description = data.description;
        this.marking = data.objectMarking[0].definition;
        this.status = data.status;
        this.author = data.createdBy.name;
        this.revoked = data.revoked ? 'Yes' : 'No';
        this.createrName = data.creators[0].name;
        this.standardId = data.standard_id;
        this.originalCreated = new Date(data.created).toLocaleString('en-US', {
          month: 'long',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        });
        this.modificationDate = new Date(data.modified).toLocaleString(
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
        this.platformCreation = new Date(data.created_at).toLocaleString(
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
        }
        `,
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
        }
        `,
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
              entity_type: string;
              to: any;
              fromType: any;
              toType: any;
              from: { x_mitre_id: any; observable_value: string; name: any };
              created_at: string | number | Date;
            };
          }) => ({
            fromType: item.node?.entity_type || 'N/A',
            toType: item.node?.fromType || 'N/A',
            name: item.node?.from?.name || 'N/A',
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

  getLabelStyle(label: any) {
    return {
      'font-size': '1.7vh',
      padding: '1vh',
      'border-radius': '0.5vh',
      color: `#${label}`,
      border: `0.2vh solid #${label}`,
      width: 'fit-content',
      margin: '0.5vh',
    };
  }
}
