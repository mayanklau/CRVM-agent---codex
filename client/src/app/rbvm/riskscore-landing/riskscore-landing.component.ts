import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Input,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonService } from '../../services/common.service';
import { LoaderService } from '../../services/loader.service';
import { DetailPopupComponent } from '../detail-popup/detail-popup.component';
import { DialogService } from 'primeng/dynamicdialog';
import { PopupComponentComponent } from '../popup-component/popup-component.component';
import { colorMappingVulnerability } from '../shared/constants/colorMapping';
import { Subscription } from 'rxjs';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { asset } from '../shared/models/vulnerability-list';
import { saveAs } from 'file-saver';
import { MenuItem } from 'primeng/api';
import { TieredMenu } from 'primeng/tieredmenu';
import { ViewChild } from '@angular/core';
import * as ExcelJS from 'exceljs';
import { graphic } from 'echarts/core';
import { MessageService } from 'primeng/api';
import { ThemeService } from '../../services/theme.service';
@Component({
  selector: 'app-riskscore-landing',
  templateUrl: './riskscore-landing.component.html',
  styleUrls: ['./riskscore-landing.component.scss'], // Use 'styleUrls' instead of 'styleUrl'
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RiskscoreLandingComponent implements OnInit, OnDestroy {
  @ViewChild('downloadMenu') downloadMenu!: TieredMenu;

  menuItems: MenuItem[] = [];
  flagPopup: boolean = false;
  zoom = 5;

  thresholdConfig = {
    '0': { color: '#55BF3B' },
    '2': { color: '#0078c3' },
    '4': { color: '#f6b400' },
    '6': { color: '#DF5353' },
    '8': { color: '#9d0808' },
  };
  pageNumber: number = 1;
  pageSize: number = 50;
  severity: any;
  @Input() pathParam: any;
  addressNetwork: string = '';
  type: any;
  buttonFlag: boolean = false;
  patchSeverityData: any;
  patchSeverityDetails: any;
  hostVulnData: any = 0;
  hostSeverityDetails: any;
  hostRiskData: any;
  markerConfig: any;
  hostRiskDetails: any;
  hostSeverityData: any;
  fullHostVulnerabilitiesList: any[] = [];
  totalRecords: number = 0;
  rows: number = 10;
  hostPatchData: any = 0;
  recommendationData: any;
  assetDetail: any;
  ransomwareCount: any = 0;
  totalKevCount: any = 0;
  kevSeverityData: any;
  kevSeverityDetails: any;
  totalCweCount: any = 0;
  pieOptions: any;
  showPopupFlag: boolean = false;
  selectedWorkflowdata: any;
  anonymousGroupLead: any = 0;
  vulData: string[] = [
    'Critical',
    'High',
    'Medium',
    'Low',
    'Negligible',
    'Unknown',
    'None',
  ];
  patchData: string[] = [
    'Critical',
    'High',
    'Medium',
    'Low',
    'Negligible',
    'Unknown',
    'None',
  ];
  cveId: any;
  cveDetails: any;
  showSidebar: any;
  prioritizedIp: any;
  cveGroupDetails: any;
  selectedAsset: any[] = [];
  private _subscriptions: Subscription[] = [];
  scanner: string = 'tenable';
  vulnerabilityTitle: any;
  zoneId: number = 1;
  scannerId: number = 1;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  previousScanRefNumber: any;
  attackDefend: any;
  exploitCode: any;
  ransomwareData: any;
  kevOptions: any;
  vulnerabilityOptions: any;
  patchOptions: any;
  showTable: boolean = false;
  model: any;
  scannerName: string = 'tenable';
  tableData: any[] = [];
  totalRecord: any;
  case: any;
  showCheckBoxes: any;
  selectedPatches: any[] = [];
  isLoading: boolean = false;
  listTitle: string = '';
  cytwinGuage: any;
  envDiscoveryGuage: any;
  vulDiscoveryGuage: any;
  vulnerabiltyGuage: any;
  chartDataServerity: any;
  chartDataPatch: any;
  chartDataKev: any;
  lightTheme: boolean = false;
  fields: any[] = [
    { name: 'Host IP', code: 'IpAddress' },
    { name: 'Vulnerability Title', code: 'Name' },
    { name: 'Vulnerability Discovery Score', code: 'VulDiscoveryScore' },
    { name: 'Environmental Discovery Score', code: 'EnvScore' },
    { name: 'CPR Score', code: 'CytwinRiskScore' },
  ];
  selectedFields: any;
  orderBy: any[] = [
    { name: 'Ascending', code: 'ASC' },
    { name: 'Descending', code: 'DSC' },
  ];
  selectedOrder: any = this.orderBy[0];

  getClass(value: number): string {
    if (value <= 2.5) {
      return 'low';
    } else if (value <= 5) {
      return 'moderate';
    } else if (value <= 7.5) {
      return 'high';
    } else {
      return 'very-high';
    }
  }

  ngOnChanges() {
    this.loaderService.show();
    this.riskScoreLandingIntializer();
  }

  constructor(
    private commonService: CommonService,
    private route: ActivatedRoute,
    private loaderService: LoaderService,
    private router: Router,
    private dialogService: DialogService,
    private changeDetection: ChangeDetectorRef,
    private messageService: MessageService,
    private themeSeverice: ThemeService
  ) {
    this.pieOptions = {
      cutout: '70%',
      plugins: {
        legend: {
          display: false,
        },
      },
    };
  }

  public ngOnInit(): void {
    this.menuItems = [
      {
        label: 'Export to Excel',
        icon: 'pi pi-file-excel excel-icon',
        command: () => this.exportToExcel(),
      },
    ];
    this.commonService.currentScannerName.subscribe((source) => {
      this.scannerName = source;
    });
    let zoneScannerSub = this.commonService.currentZone.subscribe((zoneId) => {
      this.zoneId = zoneId;
      this.scannerId = Number(this.commonService.currentScanner);
      const newScanRefNumber = Number(this.commonService.currentRefNumber);
      if (
        newScanRefNumber !== this.previousScanRefNumber ||
        this.zoneId !== this.previousZoneId ||
        this.scannerId !== this.previousScannerId
      ) {
        this.previousScanRefNumber = newScanRefNumber;
        this.previousZoneId = this.zoneId;
        this.previousScannerId = this.scannerId;
        this.model =
          asset[
            this.scannerName === 'tenable'
              ? 'tenable'
              : this.scannerName === 'grype'
              ? 'grype'
              : 'qualys'
          ];
        this.riskScoreLandingIntializer();
      }
    });
    this.themeSeverice.themeSubject.subscribe((res: any) => {
      this.lightTheme = res === 'light-theme';
    });
    this._subscriptions.push(zoneScannerSub);
  }

  refreshRiskScoreData() {
    this.riskScoreLandingIntializer();
  }

  riskScoreLandingIntializer() {
    if (!this.pathParam) {
      this.getPrioritizedDetail();
    } else {
      this.addressNetwork = this.pathParam;
      this.getAssetDetails();
      this.getPatchSeverity();
      this.getHostVulnCount();
      // this.loadHostRiskScore();
      this.getHostNetSeverityCount();
      this.loadHostVulnList();
      this.getHostPatchCount();
      this.getRecommendationByIp();
      this.getRansomwareCount();
      this.getKevCount();
      this.getKevSeverity();
      this.getCweCount();
    }
  }

  initializeBasedOnIp() {
    this.getPatchSeverity();
    this.getHostVulnCount();
    // this.loadHostRiskScore();
    this.getHostNetSeverityCount();
    this.loadHostVulnList();
    this.getHostPatchCount();
    this.getRecommendationByIp();
    this.getRansomwareCount();
    this.getKevCount();
    this.getKevSeverity();
    this.getCweCount();
  }

  // getPrioritizedDetail() {
  //   this.commonService
  //     .commonApiMethod('assetUrl', 'GET', 'prioritizedIp', {
  //       zoneId: this.zoneId,
  //       scannerId: this.scannerId,
  //     })
  //     .subscribe(
  //       (res: any) => {
  //         this.buttonFlag = true;
  //         this.assetDetail = res?.result?.data[0];
  //         this.addressNetwork = this.assetDetail?.IpAddress;
  //         this.initializeBasedOnIp();
  //         this.changeDetection.markForCheck();
  //         this.loaderService.hide();
  //       },
  //       (err) => {
  //         this.loaderService.hide();
  //       }
  //     );
  // }

  onChangeField(event: any) {
    this.fullHostVulnerabilitiesList = [];
    this.loadHostVulnList(this.selectedFields.code, this.selectedOrder.code);
  }

  onClearField() {
    this.selectedFields = null;
    this.selectedOrder = null;
    this.loadHostVulnList();
  }

  getPrioritizedDetail() {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'prioritizedIp', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.buttonFlag = true;
          this.assetDetail = res?.result?.data[0];
          this.addressNetwork = this.assetDetail?.IpAddress;
          this.initializeBasedOnIp();

          const scores = {
            cyTwinRisk:
              this.assetDetail?.CyTwinRiskScore ||
              this.assetDetail?.AssetRisk ||
              0,
            assetScore: this.assetDetail?.AssetScore || 0,
            vulDiscovery:
              this.assetDetail?.vulDiscoveryScore ||
              this.assetDetail?.VulDiscoveryScore ||
              0,
            vulnerability:
              this.assetDetail?.VulnerabilityScore ||
              this.assetDetail?.ScannerScore ||
              0,
          };

          let currentPercentage = scores.cyTwinRisk / 10;

          let gaugeColors: [number, any][] = [
            [
              0.2,
              new graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 1, color: '#85b9fd' },
                { offset: 0, color: '#1275c1' },
              ]),
            ],
            [
              0.4,
              new graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 1, color: '#34ce63' },
                { offset: 0, color: '#1f893f' },
              ]),
            ],
            [
              0.6,
              new graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 1, color: '#ff9831' },
                { offset: 0, color: '#b26100' },
              ]),
            ],
            [
              0.8,
              new graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 1, color: '#ff9831' },
                { offset: 0, color: '#FFE600' },
              ]),
            ],
            [
              1.0,
              new graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 1, color: '#ff9783' },
                { offset: 0, color: '#ea011d' },
              ]),
            ],
          ];

          let selectedGradient = gaugeColors[gaugeColors.length - 1][1];

          for (let i = 0; i < gaugeColors.length; i++) {
            if (currentPercentage <= gaugeColors[i][0]) {
              selectedGradient = gaugeColors[i][1];
              break;
            }
          }

          let dynamicColors: [number, any][] = [
            [currentPercentage, selectedGradient],
            [1, 'rgb(56, 53, 53)'],
          ];

          this.cytwinGuage = {
            series: [
              {
                type: 'gauge',
                min: 0,
                max: 10,
                axisLine: {
                  lineStyle: {
                    width: 5,
                    color: dynamicColors,
                  },
                  roundCap: true,
                },
                pointer: {
                  show: false,
                },
                progress: {
                  show: true,
                  width: 5,
                  roundCap: true,
                  itemStyle: {
                    color: selectedGradient,
                  },
                },
                axisTick: {
                  show: false,
                },
                splitLine: {
                  show: false,
                },
                axisLabel: {
                  show: false,
                },
                anchor: {
                  show: false,
                },
                detail: {
                  fontSize: 20,
                  valueAnimation: true,
                  color: this.lightTheme ? '#000' : 'white',
                },
                data: [{ value: scores.cyTwinRisk }],
              },
            ],
          };

          this.changeDetection.markForCheck();
          this.loaderService.hide();
        },
        (err) => {
          this.loaderService.hide();
        }
      );
  }

  getPatchSeverity() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'patcheSeverityCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.addressNetwork,
      })
      .subscribe(
        (res: any) => {
          this.patchSeverityData = res.payload;
          this.loaderService.hide();
          const patchCriticalCount = res.payload[0] ? res.payload[0].Count : 0;
          const patchHighCount = res.payload[1] ? res.payload[1].Count : 0;
          const patchMediumCount = res.payload[2] ? res.payload[2].Count : 0;
          const patchLowCount = res.payload[3] ? res.payload[3].Count : 0;
          const patchNegligibleCount = res.payload[4]
            ? res.payload[4].Count
            : 0;
          const patchUnknownCount = res.payload[5] ? res.payload[5].Count : 0;
          const patchNoneCount = res.payload[6] ? res.payload[6].Count : 0;
          const allCountsZero =
            patchCriticalCount === 0 &&
            patchHighCount === 0 &&
            patchLowCount === 0 &&
            patchNegligibleCount === 0 &&
            patchUnknownCount === 0 &&
            patchNoneCount === 0 &&
            patchMediumCount === 0;
          const labels: string[] = this.patchSeverityData.map(
            (item: any) => `${item.Severity} (${item.Count})`
          );
          this.chartDataPatch = this.patchSeverityData.map((item: any) => {
            return {
              name: item.Severity,
              value: item.Count,
              color: colorMappingVulnerability[item.Severity] || '#cccccc',
            };
          });
          const values: number[] = this.patchSeverityData.map(
            (item: any) => item.Count
          );
          const backgroundColor: string[] = this.patchSeverityData.map(
            (item: any) => colorMappingVulnerability[item.Severity] || '#cccccc'
          );
          if (allCountsZero) {
            this.patchSeverityDetails = {
              message: 'No Patches available',
            };
          } else {
            this.patchOptions = {
              tooltip: {
                trigger: 'item',
              },
              legend: {
                show: false,
                top: '5%',
                left: 'center',
              },
              series: [
                {
                  name: 'Patch',
                  type: 'pie',
                  label: {
                    show: true,
                    // color: '#FFFFFF',
                    fontSize: 10,
                  },
                  avoidLabelOverlap: true,
                  // labelLine: {
                  //   lineStyle: {
                  //     color: '#FFFFFF',
                  //   },
                  // },
                  radius: ['80%', '65%'],
                  // center: ['40%', '50%'],
                  startAngle: 360,
                  endAngle: 0,
                  data: labels.map((label, index) => ({
                    value: values[index],
                    name: label,
                    itemStyle: { color: backgroundColor[index] },
                    label: {
                      color: backgroundColor[index],
                    },
                  })),
                },
              ],
            };
          }
          this.changeDetection.markForCheck();
        },
        (err: any) => {
          this.loaderService.hide();
          this.patchSeverityDetails = {
            message: 'No Patches available',
          };
        }
      );
  }

  getHostVulnCount() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'totalVulnerabilityCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.addressNetwork,
      })
      .subscribe(
        (res: any) => {
          this.hostVulnData = res.payload[0].Count;
          this.loaderService.hide();
          this.changeDetection.markForCheck();
        },
        (err: any) => {
          this.hostVulnData = 0;
          this.loaderService.hide();
          this.changeDetection.markForCheck();
        }
      );
  }

  getHostPatchCount() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'totalPatchCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.addressNetwork,
      })
      .subscribe(
        (res: any) => {
          this.hostPatchData =
            res.payload.length > 0 ? res.payload[0].Count : 0;
          this.loaderService.hide();
        },
        (err: any) => {
          this.hostPatchData = 0;
          this.loaderService.hide();
        }
      );
  }

  getRecommendationByIp() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'summaryForAsset', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.addressNetwork,
      })
      .subscribe((res: any) => {
        this.recommendationData = res.payload;
        this.changeDetection.markForCheck();
        this.loaderService.hide();
      });
  }

  patchSeverityDetailedData(event: any) {
    const severity =
      this.patchSeverityDetails.labels[event.element.index].split(':')[0];
    this.router.navigate([
      `/rbvm/vulnerabilities/kev/detail/${
        this.addressNetwork
      }/${severity.toLowerCase()}/patched`,
    ]);
  }

  getHostNetSeverityCount() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'vulnerabilitySeverityCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.addressNetwork,
      })
      .subscribe({
        next: (res: any) => {
          const payload = res.payload || [];
          this.hostSeverityData = payload;
          this.hostVulnData =
            res.totalCount ??
            res.netCount ??
            payload.reduce(
              (sum: number, item: any) => sum + (item?.Count || 0),
              0
            );

          // Check if all vulnerability counts are zero
          const allCountsZero = payload.every((item: any) => item.Count === 0);

          // Transform data for chart
          this.chartDataServerity = payload.map((item: any) => ({
            name: item.Severity,
            value: item.Count,
            color: colorMappingVulnerability[item.Severity] || '#cccccc',
          }));

          if (allCountsZero || payload.length === 0) {
            this.hostSeverityDetails = { message: 'No vulnerabilities found.' };
          } else {
            this.buildVulnerabilityChart();
          }

          this.changeDetection.markForCheck();
          this.loaderService.hide();
        },
        error: (err: any) => {
          this.loaderService.hide();
          this.hostSeverityDetails = { message: 'No vulnerabilities found.' };
          this.changeDetection.markForCheck();
        },
      });
  }

  private buildVulnerabilityChart() {
    const data = this.chartDataServerity.map(
      (item: { value: any; name: any; color: any }) => ({
        value: item.value,
        name: `${item.name} (${item.value})`,
        itemStyle: { color: item.color },
        label: { color: item.color },
      })
    );

    this.vulnerabilityOptions = {
      tooltip: { trigger: 'item' },
      legend: { show: false },
      series: [
        {
          name: 'Vulnerabilities',
          type: 'pie',
          label: { show: true, fontSize: 10 },
          avoidLabelOverlap: true,
          radius: ['65%', '80%'],
          startAngle: 360,
          endAngle: 0,
          data,
        },
      ],
    };
  }

  trackBySeverity(index: number, item: any): string {
    return item.name;
  }

  getKevCount() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'totalKevCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.addressNetwork,
      })
      .subscribe(
        (res: any) => {
          this.totalKevCount =
            res.payload.length > 0 ? res.payload[0].Count : 0;
          this.loaderService.hide();
        },
        (err: any) => {
          this.totalKevCount = 0;
          this.loaderService.hide();
        }
      );
  }

  getRansomwareCount() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'totalRansomwareCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.addressNetwork,
      })
      .subscribe(
        (res: any) => {
          this.ransomwareCount =
            res.payload.length > 0 ? res.payload[0].netRansomwareDetections : 0;
          this.anonymousGroupLead =
            res.payload.length > 0 ? res.payload[0].anonymousGroupLead : 0;
          this.loaderService.hide();
        },
        (err: any) => {
          this.loaderService.hide();
          this.ransomwareCount = 0;
          this.anonymousGroupLead = 0;
        }
      );
  }

  getCweCount() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'totalCweCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.addressNetwork,
      })
      .subscribe((res: any) => {
        this.totalCweCount = res.payload.length > 0 ? res.payload[0].Count : 0;
        this.changeDetection.markForCheck();
        this.loaderService.hide();
      });
  }

  getAssetDetails() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'GET',
        'assetDetails',
        { zoneId: this.zoneId, scannerId: this.scannerId },
        {},
        this.addressNetwork
      )
      .subscribe(
        (res: any) => {
          this.assetDetail = res.result[0];
          this.changeDetection.markForCheck();
          this.loaderService.hide();
        },
        (err) => {
          this.loaderService.hide();
        }
      );
  }

  getKevSeverity() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'kevBySeverityByHostIp', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.addressNetwork,
      })
      .subscribe(
        (res: any) => {
          this.kevSeverityData = res.payload;
          this.loaderService.hide();
          const kevCriticalCount = res.payload[0] ? res.payload[0].Count : 0;
          const kevHighCount = res.payload[1] ? res.payload[1].Count : 0;
          const kevMediumCount = res.payload[2] ? res.payload[2].Count : 0;
          const kevLowCount = res.payload[3] ? res.payload[3].Count : 0;
          const allCountsZero =
            kevCriticalCount === 0 &&
            kevHighCount === 0 &&
            kevLowCount === 0 &&
            kevMediumCount === 0;
          const labels: string[] = this.kevSeverityData.map(
            (item: any) => `${item.Severity} (${item.Count})`
          );
          const values: number[] = this.kevSeverityData.map(
            (item: any) => item.Count
          );
          const backgroundColor: string[] = this.kevSeverityData.map(
            (item: any) => colorMappingVulnerability[item.Severity] || '#cccccc'
          );
          this.chartDataKev = this.kevSeverityData.map((item: any) => {
            return {
              name: item.Severity,
              value: item.Count,
              color: colorMappingVulnerability[item.Severity] || '#cccccc',
            };
          });
          if (allCountsZero) {
            this.kevSeverityDetails = {
              message: 'No KEV available',
            };
          } else {
            this.kevOptions = {
              tooltip: {
                show: false,
                trigger: 'item',
              },
              legend: {
                show: false,
                top: '5%',
                left: 'center',
              },
              series: [
                {
                  name: 'KEV',
                  type: 'pie',
                  label: {
                    show: true,
                    fontSize: 10,
                    overflow: 'break',
                  },
                  avoidLabelOverlap: true,
                  // labelLine: {
                  //   lineStyle: {
                  //     color: '#FFFFFF',
                  //   },
                  // },
                  radius: ['80%', '65%'],
                  startAngle: 360,
                  endAngle: 0,
                  // silent: false,
                  data: labels.map((label, index) => ({
                    value: values[index],
                    name: label,
                    itemStyle: { color: backgroundColor[index] },
                    label: {
                      color: backgroundColor[index],
                    },
                  })),
                },
              ],
            };
          }
          this.changeDetection.markForCheck();
        },
        (err: any) => {
          this.loaderService.hide();
          this.kevSeverityDetails = {
            message: 'No KEV available',
          };
        }
      );
  }

  severityDetailedData(event: any) {
    const severity =
      this.hostSeverityDetails.labels[event.element.index].split(':')[0];
    this.router.navigate([
      `/rbvm/vulnerabilities/kev/detail/${
        this.addressNetwork
      }/${severity.toLowerCase()}`,
    ]);
  }

  loadHostVulnList(field?: String, order?: String) {
    this.loaderService.show();
    let payload: any = {
      zoneId: this.zoneId,
      scannerId: this.scannerId,
      hostip: this.addressNetwork,
      pageNumber: this.pageNumber,
      pageSize: this.pageSize,
    };

    if (field && field.trim() !== '' && order && order.trim() !== '') {
      payload.sortField = field;
      payload.sortOrder = order;
    }
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'hostVulnDetails', payload)
      .subscribe((data: any) => {
        this.fullHostVulnerabilitiesList = data?.payload;
        this.loaderService.hide();
        this.totalRecords = data?.netCount;
        this.changeDetection.markForCheck();
      });
  }

  onPageChange(event: any) {
    this.pageNumber = event.first / event.rows + 1;
    this.pageSize = event.rows;
    this.loadHostVulnList();
  }

  getAesList(): void {
    this.dialogService.open(DetailPopupComponent, {
      header: 'Prioritized Vulnerability',
      data: {
        type: 'aes',
      },
      width: '90vw',
      contentStyle: { overflow: 'auto' },
    });
  }

  getPrioritizedAssetList() {
    this.dialogService.open(DetailPopupComponent, {
      header: 'Prioritised Asset List',
      data: {
        type: 'prioritized-asset-list',
      },
      width: '90vw',
      contentStyle: { overflow: 'auto' },
    });
  }

  patchbyseverity() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'patchesList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.addressNetwork,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe((res: any) => {
        this.flagPopup = true;
        this.loaderService.hide();
        this.dialogService.open(DetailPopupComponent, {
          header: `Patch List`,
          data: {
            type: 'patchlist',
            details: res.payload,
            totalRecords: res.netCount,
            ipAddress: this.addressNetwork,
          },
          width: '90vw',
          contentStyle: { overflow: 'auto' },
        });
        this.commonService.scrollbyElement('targetDiv');
      });
  }

  kevbyseverity() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'kevList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.addressNetwork,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe((res: any) => {
        this.loaderService.hide();
        this.dialogService.open(DetailPopupComponent, {
          header: `KEV List`,
          data: {
            type: 'kevlist',
            details: res.payload,
            ipAddress: this.addressNetwork,
            totalRecords: res.netCount,
          },
          width: '90vw',
          contentStyle: { overflow: 'auto' },
        });
        this.commonService.scrollbyElement('targetDiv');
      });
  }

  getSeverityForVulnChart(event: any) {
    // this.severity = event.name.split(' ')[0];
    this.severity = event;
    this.case = 'vulnlistseverity';
    this.pageNumber = 1;
    this.tableData = [];
    this.getDetails();
    this.changeDetection.markForCheck();
    this.commonService.scrollbyElement('targetDiv');
    // this.vulnListBySeverity(this.severity);
  }

  getVulnTotalList() {
    this.severity = '';
    this.case = 'vulnlistseverity';
    this.pageNumber = 1;
    this.tableData = [];
    this.commonService.scrollbyElement('targetDiv');
    this.getDetails();
  }

  vulnListBySeverity(severity: any) {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'vulnerabilityList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.addressNetwork,
        severity: severity,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.isLoading = false;
          this.tableData = [...this.tableData, ...res.payload];
          this.totalRecord = res.netCount;
          this.showTable = true;
          if (severity == '') {
            this.listTitle = `Grouped Vulnerability List`;
          } else {
            this.listTitle = `Grouped Vulnerability List : ${severity}`;
          }
          this.changeDetection.detectChanges();
          setTimeout(() => {});
        },
        (err: any) => {
          this.isLoading = false;
          this.tableData = [];
          this.totalRecord = 0;
          this.showTable = false;
        }
      );
  }

  patchListBySeverity(severity: any) {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'patchesList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.addressNetwork,
        severity: severity,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.tableData = [...this.tableData, ...res.payload];
          this.totalRecord = res.netCount;
          this.showTable = true;
          if (severity == '') {
            this.listTitle = `Patch List`;
          } else {
            this.listTitle = `Patch List : ${severity}`;
          }
          setTimeout(() => {
            this.changeDetection.detectChanges();
          });
        },
        (err: any) => {
          this.isLoading = false;
          this.tableData = [];
          this.totalRecord = 0;
          this.showTable = false;
        }
      );
  }

  getSeverityForPatchChart(event: any) {
    // this.severity = event.name.split(' ')[0];
    this.severity = event;
    this.case = 'patchlistseverity';
    this.pageNumber = 1;
    this.tableData = [];
    this.getDetails();
    this.commonService.scrollbyElement('targetDiv');
    // this.patchListBySeverity(this.severity);
  }

  getPatchTotalList() {
    this.severity = '';
    this.case = 'patchlistseverity';
    this.pageNumber = 1;
    this.tableData = [];
    this.getDetails();
    this.commonService.scrollbyElement('targetDiv');
  }

  kevListBySeverity(severity: any) {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'kevList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.addressNetwork,
        severity: severity,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.tableData = [...this.tableData, ...res.payload];
          this.totalRecord = res.netCount;
          this.showTable = true;
          if (severity == '') {
            this.listTitle = `KEV List`;
          } else {
            this.listTitle = `KEV List : ${severity}`;
          }
          setTimeout(() => {
            this.changeDetection.detectChanges();
          });
        },
        (err: any) => {
          this.isLoading = false;
          this.tableData = [];
          this.totalRecord = 0;
          this.showTable = false;
        }
      );
  }

  getSeverityForkevChart(event: any) {
    // this.severity = event.name.split(' ')[0];
    this.severity = event;
    this.case = 'kevlistseverity';
    this.pageNumber = 1;
    this.tableData = [];
    this.getDetails();
    this.commonService.scrollbyElement('targetDiv');
    // this.kevListBySeverity(this.severity);
  }

  getKevTotalList() {
    this.severity = '';
    this.case = 'kevlistseverity';
    this.pageNumber = 1;
    this.tableData = [];
    this.getDetails();
    this.commonService.scrollbyElement('targetDiv');
  }

  cweList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'cweList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.addressNetwork,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.loaderService.hide();
          this.tableData = [...this.tableData, ...res.payload];
          this.totalRecord = res.netCount;
          this.showTable = true;
          this.listTitle = 'CWE List';
          setTimeout(() => {
            this.changeDetection.detectChanges();
          });
        },
        (err: any) => {
          this.isLoading = false;
          this.tableData = [];
          this.totalRecord = 0;
          this.showTable = false;
        }
      );
  }

  getCweList() {
    this.case = 'cweList';
    this.pageNumber = 1;
    this.tableData = [];
    this.getDetails();
    this.commonService.scrollbyElement('targetDiv');
  }

  ransomwareList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'ransomwareList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.addressNetwork,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.loaderService.hide();
          this.tableData = [...this.tableData, ...res.payload];
          this.totalRecord = res.netCount;
          this.showTable = true;
          this.listTitle = 'Ransomware List';
          this.changeDetection.detectChanges();
          setTimeout(() => {});
        },
        (err: any) => {
          this.isLoading = false;
          this.tableData = [];
          this.totalRecord = 0;
          this.showTable = false;
        }
      );
  }

  getRansomwareList() {
    this.case = 'ransomwareList';
    this.pageNumber = 1;
    this.tableData = [];
    this.getDetails();
    this.commonService.scrollbyElement('targetDiv');
  }

  getDetails() {
    // this.tableData = [];
    switch (this.case) {
      case 'vulnlistseverity':
        this.vulnListBySeverity(this.severity);
        break;
      case 'patchlistseverity':
        this.patchListBySeverity(this.severity);
        break;
      case 'kevlistseverity':
        this.kevListBySeverity(this.severity);
        break;
      case 'cweList':
        this.cweList();
        break;
      case 'ransomwareList':
        this.ransomwareList();
        break;
      default:
        break;
    }
    this.changeDetection.detectChanges();
  }

  onScroll(event: any) {
    const scrollPosition = event.target.scrollTop;
    const scrollHeight = event.target.scrollHeight;
    const clientHeight = event.target.clientHeight;

    if (this.isLoading) {
      return;
    }

    if (scrollPosition + clientHeight >= scrollHeight - 50) {
      if (this.tableData.length < this.totalRecord) {
        this.pageNumber++;
        this.getDetails();
      }
    }
  }

  goBack() {
    this.showTable = false;
  }

  showPopup() {
    if (!this.selectedPatches || this.selectedPatches.length === 0) {
      this.messageService.add({
        key: 'checkbox',
        severity: 'warn',
        summary: 'Warning',
        detail: 'You must select at least one item to create a ticket.',
      });
      return;
    }
    this.dialogService
      .open(PopupComponentComponent, {
        header: 'Select Parameters',
        width: '40vw',
        height: '57vh',
        closable: true,
        data: {
          selectedPatches: this.selectedPatches,
        },
      })
      .onClose.subscribe(() => {
        this.showCheckBoxes = false;
      });
  }

  showCheckBox() {
    this.showCheckBoxes = true;
    this.selectedPatches = [];
  }

  routeToCveDetail(cveID: any) {
    this.cveId = cveID;
    this.getSidebarDetails();
    this.getSidebarExploitCode();
    this.getSidebarRansomDetails();
    this.getSidebarAttackDefend();
    this.changeDetection.markForCheck();
  }

  routeToTitleDetail(name: any) {
    this.vulnerabilityTitle = name;
    this.getSidebarDetails();
    this.getSidebarExploitCode();
    this.getSidebarRansomDetails();
    this.getSidebarAttackDefend();
    this.changeDetection.markForCheck();
  }

  getSidebarDetails() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'sideBarDetailsRansomware', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        vulgroupname: this.vulnerabilityTitle,
        type: 'cve',
      })
      .subscribe(
        (res: any) => {
          this.cveGroupDetails = res?.payload;
          this.loaderService.hide();
          this.showSidebar = true;
          this.changeDetection.markForCheck();
        },
        (err) => {
          console.log(err);
          this.loaderService.hide();
        }
      );
  }

  getSidebarRansomDetails() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'sideBarDetailsRansomware', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        vulgroupname: this.vulnerabilityTitle,
        type: 'ransomware',
      })
      .subscribe(
        (res: any) => {
          this.ransomwareData = res?.payload;
          this.loaderService.hide();
          this.showSidebar = true;
          this.changeDetection.markForCheck();
        },
        (err) => {
          console.log(err);
          this.loaderService.hide();
        }
      );
  }

  getSidebarExploitCode() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'sideBarDetailsRansomware', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        vulgroupname: this.vulnerabilityTitle,
        type: 'exploitCode',
      })
      .subscribe(
        (res: any) => {
          this.exploitCode = res?.payload;
          this.loaderService.hide();
          this.showSidebar = true;
          this.changeDetection.markForCheck();
        },
        (err) => {
          console.log(err);
          this.loaderService.hide();
        }
      );
  }

  getSidebarAttackDefend() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'attackDefendByHostIp', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.pathParam,
      })
      .subscribe(
        (res: any) => {
          this.attackDefend = res?.payload;
          this.loaderService.hide();
          this.showSidebar = true;
          this.changeDetection.markForCheck();
        },
        (err) => {
          console.log(err);
          this.loaderService.hide();
        }
      );
  }

  getCveGroupDetails() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'vulnTitleSideBar', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        vulgroupname: this.vulnerabilityTitle,
      })
      .subscribe(
        (res: any) => {
          this.cveGroupDetails = res?.payload;
          this.loaderService.hide();
          this.showSidebar = true;
          this.changeDetection.markForCheck();
        },
        (err) => {
          console.log(err);
          this.loaderService.hide();
        }
      );
  }

  getCveDetails() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'cveDetails', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        cveid: this.cveId,
      })
      .subscribe(
        (res: any) => {
          this.cveDetails = res?.payload[0];
          this.loaderService.hide();
          this.showSidebar = true;
          this.changeDetection.markForCheck();
        },
        (err) => {
          this.loaderService.hide();
        }
      );
  }

  onSelectedData(data: any) {
    this.selectedWorkflowdata = data;
    this.navigateToWorkflow();
  }

  navigateToWorkflow() {
    const queryParams = {
      subject: `${this.assetDetail?.IpAddress}`,
    };
    this.router.navigate(['/cytwin/workflow/create'], { queryParams });
  }

  exportToExcel() {
    if (!this.tableData || this.tableData.length === 0) {
      console.warn('⚠ No data available for export.');
      return;
    }

    console.log('🚀 Exporting Data...');
    console.log('Table Headers:', this.model[this.case].tableHeaders);
    console.log(
      'Table Details (Expected Data Keys):',
      this.model[this.case].tableDetails
    );
    console.log(
      'Sample Table Data:',
      this.tableData.length > 0 ? this.tableData[0] : 'No data'
    );

    // Create a new workbook and worksheet
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Exported Data');

    // Define columns
    worksheet.columns = this.model[this.case].tableHeaders.map(
      (header: any, i: number) => ({
        header: header.tableHeader, // Display Name
        key: `col_${i}`, // Unique key for referencing row data
        width: 20,
      })
    );

    // Map table data to match worksheet column keys
    const exportData = this.tableData.map((row: any, index: number) => {
      let rowData: any = {};
      this.model[this.case].tableHeaders.forEach((header: any, i: number) => {
        const key = this.model[this.case].tableDetails[i]?.tableDetail;
        if (key && key in row) {
          rowData[`col_${i}`] = row[key]; // Match key used in worksheet.columns
        } else {
          console.warn(
            `⚠ Missing or incorrect field: '${key}' in row ${index}`,
            row
          );
          rowData[`col_${i}`] = 'N/A'; // Prevent undefined errors
        }
      });
      return rowData;
    });

    console.log('✅ Final Export Data:', exportData); // Debugging to verify before export

    // Add rows to worksheet
    exportData.forEach((row) => {
      worksheet.addRow(row);
    });

    // Generate Excel file and save
    workbook.xlsx.writeBuffer().then((buffer) => {
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      saveAs(blob, `ExportedData_${new Date().toISOString()}.xlsx`);
    });

    console.log('✅ Excel file exported successfully!');
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }

  toggleDownloadMenu(event: Event) {
    this.downloadMenu.toggle(event);
  }

  downloadPDF(): void {
    this.messageService.add({
      severity: 'info',
      summary: 'Download Started',
      detail: 'Preparing the PDF...',
    });

    const pdf = new jsPDF('p', 'mm', 'a4');
    let currentY = 0;
    const pageHeight = 297; // A4 height in mm

    const captureDiv = (): Promise<void> => {
      return new Promise((resolve, reject) => {
        const data = document.getElementById('contentToExport');

        if (!data) {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Content to export not found',
          });
          reject();
          return;
        }

        html2canvas(data, {
          scrollX: 0,
          scrollY: -window.scrollY,
          useCORS: true,
        })
          .then((canvas) => {
            const imgData = canvas.toDataURL('image/png');
            const imgWidth = 210;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;

            pdf.addImage(imgData, 'PNG', 0, currentY, imgWidth, imgHeight);
            currentY += imgHeight;
            resolve();
          })
          .catch(() => {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Failed to capture content',
            });
            reject();
          });
      });
    };

    const captureTable = (): Promise<void> => {
      return new Promise<void>((resolve, reject) => {
        const originalPageSize = this.pageSize;
        const totalRecords = this.totalRecords;

        this.pageSize = totalRecords;

        const event = {
          first: 0,
          rows: totalRecords,
          lazyEvent: {},
        };
        this.onPageChange(event);

        setTimeout(() => {
          const table = document.querySelector(
            '.p-datatable-wrapper'
          ) as HTMLElement;
          if (!table) {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Table not found',
            });
            reject();
            return;
          }

          html2canvas(table, {
            scrollX: 0,
            scrollY: -window.scrollY,
            useCORS: true,
          })
            .then((canvas) => {
              const imgWidth = 210;
              const imgHeight = (canvas.height * imgWidth) / canvas.width;
              const sliceHeight = 87;

              let currentHeight = 0;
              while (currentHeight < canvas.height) {
                const slicePixelHeight = Math.min(
                  (sliceHeight * canvas.height) / imgHeight,
                  canvas.height - currentHeight
                );

                const sliceCanvas = document.createElement('canvas');
                sliceCanvas.width = canvas.width;
                sliceCanvas.height = slicePixelHeight;
                const sliceCtx = sliceCanvas.getContext('2d')!;
                sliceCtx.drawImage(
                  canvas,
                  0,
                  currentHeight,
                  canvas.width,
                  slicePixelHeight,
                  0,
                  0,
                  sliceCanvas.width,
                  sliceCanvas.height
                );

                const imgData = sliceCanvas.toDataURL('image/png');
                const sliceMMHeight =
                  (slicePixelHeight * imgHeight) / canvas.height;

                if (currentY + sliceMMHeight > pageHeight) {
                  pdf.addPage();
                  currentY = 0;
                }

                pdf.addImage(
                  imgData,
                  'PNG',
                  0,
                  currentY,
                  imgWidth,
                  sliceMMHeight
                );
                currentY += sliceMMHeight;

                currentHeight += slicePixelHeight;
              }

              this.pageSize = originalPageSize;
              this.onPageChange({
                first: 0,
                rows: originalPageSize,
                lazyEvent: {},
              });

              resolve();
            })
            .catch(() => {
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'Failed to capture table',
              });
              reject();
            });
        }, 1000);
      });
    };

    const captureTablePages = async (): Promise<void> => {
      await captureTable();
    };

    captureDiv()
      .then(() => captureTablePages())
      .then(() => {
        pdf.save('AssetDetails.pdf');
        this.messageService.add({
          severity: 'success',
          summary: 'Download Complete',
          detail: 'PDF has been saved.',
        });
      })
      .catch(() => {
        this.messageService.add({
          severity: 'error',
          summary: 'Download Failed',
          detail: 'An error occurred.',
        });
      });
  }
}
