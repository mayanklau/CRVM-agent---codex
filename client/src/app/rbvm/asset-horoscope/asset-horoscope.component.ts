import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  Input,
  OnDestroy,
  OnInit,
  ViewChild,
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
import * as echarts from 'echarts';
import { MessageService, TreeNode } from 'primeng/api';
import ForceGraph, { GraphData, NodeObject } from 'force-graph';
import { TieredMenu } from 'primeng/tieredmenu';
import { MenuItem } from 'primeng/api';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-asset-horoscope',
  templateUrl: './asset-horoscope.component.html',
  styleUrl: './asset-horoscope.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssetHoroscopeComponent implements OnInit, OnDestroy {
  private _apiLocks: Map<string, boolean> = new Map();
  private _apiCache: Map<string, { expires: number; data: any }> = new Map();
  @ViewChild('downloadMenu') downloadMenu!: TieredMenu;
  @ViewChild('chart', { static: false }) private chartContainer?: ElementRef;
  flagPopup: boolean = false;
  isChartGraph: boolean = true;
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
  sourceOfOrigin: string = '';
  type: any;
  treeData: TreeNode[] = [];
  buttonFlag: boolean = false;
  patchSeverityData: any;
  patchSeverityDetails: any;
  hostVulnData: any = 0;
  hostSeverityDetails: any;
  hostRiskData: any;
  markerConfig: any;
  hostRiskDetails: any;
  hostSeverityData: any[] = [];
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
  patchSeverity: any = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  };

  kevSeverity: any = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  };

  vulnSeverity: any = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    none: 0,
  };
  cveId: any;
  isLoading: boolean = true;
  data: any;
  cveDetails: any;
  showSidebar: any;
  prioritizedIp: any;
  cveGroupDetails: any;
  selectedAsset: any[] = [];
  private _subscriptions: Subscription[] = [];
  scanner: string = 'tenable';
  public searchIP: string = '10.20.40.13';
  myChart: any;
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
  tableData: any;
  totalRecord: any;
  case: any;
  showCheckBoxes: any;
  selectedPatches: any[] = [];
  comproData: any;
  chartDataSeverity: any;
  chartDataPatch: any;
  chartDataKev: any;
  listTitle: any;
  menuItems: MenuItem[] = [];

  parseFloat = parseFloat;
  assetIp: any;
  isStatus(value: string): boolean {
    const parsedValue = parseFloat(value);
    return parsedValue > 0;
  }
  cyvarValue: any;
  cyrarocValue: any;
  cpreValue: any;
  cceiValue: any;
  ccsrValue: any;
  scoiValue: any;
  arosi: any;
  rarosiAgainstValue: any;
  npvValue: any;
  rarosiValue: any;
  rarocValue: any;
  scannerSeverity: any;
  vulnScore: any;
  envScore: any;
  cpmRiskScore: any;
  lightTheme: boolean = false;
  totalSeverityCount: number = 0;
  totalPatchSeverityCount: any;
  totalKevSeverityCount: any;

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

  private callApiOnce<T>(
    key: string,
    observableFactory: () => any,
    onSuccess: (res: T) => void,
    onError?: (err: any) => void,
    cacheMs: number = 30_000
  ) {
    const now = Date.now();
    const cached = this._apiCache.get(key);
    if (cached && cached.expires > now) {
      try {
        onSuccess(cached.data);
      } catch (e) {}
      return;
    }

    if (this._apiLocks.get(key)) {
      return;
    }

    this._apiLocks.set(key, true);

    const obs = observableFactory();
    const sub = obs.subscribe(
      (res: any) => {
        try {
          this._apiCache.set(key, { expires: now + cacheMs, data: res });
          onSuccess(res);
        } finally {
          this._apiLocks.delete(key);
        }
      },
      (err: any) => {
        this._apiLocks.delete(key);
        if (onError) onError(err);
      }
    );
    this._subscriptions.push(sub);
  }

  constructor(
    private commonService: CommonService,
    private route: ActivatedRoute,
    private loaderService: LoaderService,
    private router: Router,
    private dialogService: DialogService,
    private changeDetection: ChangeDetectorRef,
    private themeSeverice: ThemeService,
    private messageService: MessageService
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
    this.route.queryParams.subscribe((params) => {
      this.pathParam = params['pathParam'];
      this.riskScoreLandingIntializer();
    });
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
    this._subscriptions.push(zoneScannerSub);
    let themeSub = this.themeSeverice.themeSubject.subscribe((res: any) => {
      this.lightTheme = res === 'light-theme';
    });
    this._subscriptions.push(themeSub);
  }

  riskScoreLandingIntializer() {
    this.sourceOfOrigin = this.pathParam;
    this.getAssetDetails();
    this.getPatchSeverity();
    this.getHostVulnCount();
    this.getHostNetSeverityCount();
    this.loadHostVulnList();
    this.getHostPatchCount();
    this.getRecommendationByIp();
    this.getRansomwareCount();
    this.getKevCount();
    this.getKevSeverity();
    this.getCweCount();
    this.getComproDetails();
    this.fetchDataAndCreateChart();
    this.getGraph();
    this.getScoresByIp();
    this.getPrioritizedDetail();
  }

  initializeBasedOnIp() {
    this.sourceOfOrigin = this.pathParam;
    this.getPatchSeverity();
    this.getHostVulnCount();
    this.getHostNetSeverityCount();
    this.loadHostVulnList();
    this.getHostPatchCount();
    this.getRecommendationByIp();
    this.getRansomwareCount();
    this.getKevCount();
    this.getKevSeverity();
    this.getCweCount();
    this.getComproDetails();
    this.fetchDataAndCreateChart();
    this.getGraph();
  }

  getScoresByIp() {
    this.loaderService.hide();
    const key = `crqScores:${this.zoneId}:${this.scannerId}:${this.pathParam}`;
    this.callApiOnce<any>(
      key,
      () =>
        this.commonService.commonApiMethod('assetUrl', 'GET', 'crqScores', {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
          hostIp: this.pathParam,
        }),
      (res: any) => {
        this.loaderService.hide();
        this.cyvarValue = res?.payload[0]?.CyVaR?.Description;
        this.ccsrValue = res?.payload[0]?.CCSR?.Description;
        this.cpreValue = res?.payload[0]?.CPRE?.Description;
        this.cceiValue = res?.payload[0]?.CCEI?.Description;
        this.scoiValue = res?.payload[0]?.SCOI?.Description;
        this.cyrarocValue = res?.payload[0]?.CyRAROC?.Description;
        this.rarosiValue = res?.payload[0]?.RaROSI?.Description;
        this.rarosiAgainstValue =
          res?.payload[0]?.ROSI_Against_Expected_Loss?.Description;
        this.npvValue = res?.payload[0]?.NPV_Final_Result_3_Years?.Description;
        this.rarocValue = res?.payload[0]?.RAROC?.Description;
      },
      (err: any) => {
        this.loaderService.hide();
        this.cyvarValue = 'Please Validate the Data';
        this.ccsrValue = 'Please Validate the Data';
        this.cpreValue = 'Please Validate the Data';
        this.cceiValue = 'Please Validate the Data';
        this.scoiValue = 'Please Validate the Data';
        this.cyrarocValue = 'Please Validate the Data';
        this.rarosiValue = 'Please Validate the Data';
        this.rarosiAgainstValue = 'Please Validate the Data';
        this.npvValue = 'Please Validate the Data';
        this.rarocValue = 'Please Validate the Data';
      }
    );
  }

  ngAfterViewInit(): void {
    if (this.chartContainer) {
      this.myChart = echarts.init(this.chartContainer.nativeElement);
      this.fetchDataAndCreateChart();
    }
  }

  fetchDataAndCreateChart(): void {
    this.isLoading = true;
    const key = `riskLifeCycleSearchByIP:${this.zoneId}:${this.scannerId}:${this.sourceOfOrigin}`;
    this.callApiOnce<any>(
      key,
      () =>
        this.commonService.commonApiMethod(
          'assetUrl',
          'GET',
          'riskLifeCycleSearchByIP',
          {
            zoneId: this.zoneId,
            scannerId: this.scannerId,
            hostip: this.sourceOfOrigin,
          }
        ),
      (data: any) => {
        this.isLoading = false;
        this.treeData = this.orgChart(data.payload);
        this.changeDetection.detectChanges();
      },
      (error: any) => {
        this.isLoading = false;
      }
    );
  }

  orgChart(payload: any): TreeNode[] {
    const chartData: TreeNode[] = [];

    const rootNode: TreeNode = {
      label: this.sourceOfOrigin,
      expanded: true,
      children: [],
    };

    for (const vulnerability in payload) {
      const attackTechniques = payload[vulnerability];

      const vulnerabilityNode: TreeNode = {
        label: vulnerability,
        expanded: true,
        children: [],
      };

      for (const attackTechnique in attackTechniques) {
        const defendTechniques = attackTechniques[attackTechnique];

        const attackTechniqueNode: TreeNode = {
          label: attackTechnique,
          expanded: true,
          children: [],
        };

        defendTechniques.forEach((defendTechnique: any) => {
          const defendTechniqueNode: TreeNode = {
            label: defendTechnique.defendTechniqueName,
            children: [],
          };
          attackTechniqueNode.children?.push(defendTechniqueNode);
        });
        vulnerabilityNode.children?.push(attackTechniqueNode);
      }
      rootNode.children?.push(vulnerabilityNode);
    }
    chartData.push(rootNode);
    return chartData;
  }

  getPrioritizedDetail() {
    const key = `prioritizedIp:${this.zoneId}:${this.scannerId}`;
    this.callApiOnce<any>(
      key,
      () =>
        this.commonService.commonApiMethod('assetUrl', 'GET', 'prioritizedIp', {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
        }),
      (res: any) => {
        this.buttonFlag = true;
        this.assetDetail = res?.result?.data[0];
        this.sourceOfOrigin = this.assetDetail?.IpAddress;
        this.initializeBasedOnIp();
        this.changeDetection.markForCheck();
        this.loaderService.hide();
        this.scannerSeverity = this.getGaugeOption(
          this.assetDetail.ScannerScore,
          10,
          ''
        );
        this.vulnScore = this.getGaugeOption(
          this.assetDetail.VulDiscoveryScore,
          10,
          ''
        );
        this.envScore = this.getGaugeOption(
          this.assetDetail.AssetScore,
          10,
          ''
        );
        this.cpmRiskScore = this.getGaugeOption(
          this.assetDetail.CyTwinRiskScore,
          10,
          ''
        );
      },
      (err: any) => {
        this.loaderService.hide();
      }
    );
  }

  getPatchSeverity() {
    this.loaderService.show();
    const key = `patcheSeverityCount:${this.zoneId}:${this.scannerId}:${this.sourceOfOrigin}`;
    this.callApiOnce<any>(
      key,
      () =>
        this.commonService.commonApiMethod(
          'assetUrl',
          'GET',
          'patcheSeverityCount',
          {
            zoneId: this.zoneId,
            scannerId: this.scannerId,
            hostip: this.sourceOfOrigin,
          }
        ),
      (res: any) => {
        this.patchSeverityData = res.payload;
        this.chartDataPatch = this.patchSeverityData.map((item: any) => ({
          name: item.Severity,
          value: item.Count,
          color: colorMappingVulnerability[item.Severity] || '#cccccc',
        }));
        this.loaderService.hide();
        const patchCriticalCount = res.payload[0] ? res.payload[0].Count : 0;
        const patchHighCount = res.payload[1] ? res.payload[1].Count : 0;
        const patchMediumCount = res.payload[2] ? res.payload[2].Count : 0;
        const patchLowCount = res.payload[3] ? res.payload[3].Count : 0;
        const patchNegligibleCount = res.payload[4] ? res.payload[4].Count : 0;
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
        this.totalPatchSeverityCount = this.patchSeverityData.reduce(
          (sum: any, item: { Count: any }) => sum + item.Count,
          0
        );

        const values: number[] = this.patchSeverityData.map(
          (item: any) => item.Count
        );
        const backgroundColor: string[] = this.patchSeverityData.map(
          (item: any) => colorMappingVulnerability[item.Severity] || '#cccccc'
        );
        if (allCountsZero) {
          this.patchSeverityDetails = { message: 'No Patches available' };
        } else {
          this.patchOptions = {
            tooltip: { trigger: 'item' },
            legend: { show: false, top: '5%', left: 'center' },
            series: [
              {
                name: 'Patch',
                type: 'pie',
                label: { show: true, fontSize: 10 },
                avoidLabelOverlap: true,
                radius: ['80%', '65%'],
                startAngle: 360,
                endAngle: 0,
                data: labels.map((label, index) => ({
                  value: values[index],
                  name: label,
                  itemStyle: { color: backgroundColor[index] },
                  label: { color: backgroundColor[index] },
                })),
              },
            ],
          };
        }
        this.changeDetection.markForCheck();
      },
      (err: any) => {
        this.loaderService.hide();
        this.patchSeverityDetails = { message: 'No Patches available' };
      }
    );
  }

  getAESList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'prioritizedAssetList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe((res: any) => {
        this.loaderService.hide();
        this.dialogService.open(DetailPopupComponent, {
          header: 'Prioritised Asset List',
          data: {
            type: 'prioritized-asset-list',
            details: res.result,
            totalRecords: res.result?.length,
          },
          width: '90vw',
          contentStyle: { overflow: 'auto' },
        });
      });
  }

  getHostVulnCount() {
    this.loaderService.show();
    const key = `totalVulnerabilityCount:${this.zoneId}:${this.scannerId}:${this.sourceOfOrigin}`;
    this.callApiOnce<any>(
      key,
      () =>
        this.commonService.commonApiMethod(
          'assetUrl',
          'GET',
          'totalVulnerabilityCount',
          {
            zoneId: this.zoneId,
            scannerId: this.scannerId,
            hostip: this.sourceOfOrigin,
          }
        ),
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
    const key = `totalPatchCount:${this.zoneId}:${this.scannerId}:${this.sourceOfOrigin}`;
    this.callApiOnce<any>(
      key,
      () =>
        this.commonService.commonApiMethod(
          'assetUrl',
          'GET',
          'totalPatchCount',
          {
            zoneId: this.zoneId,
            scannerId: this.scannerId,
            hostip: this.sourceOfOrigin,
          }
        ),
      (res: any) => {
        this.hostPatchData = res.payload.length > 0 ? res.payload[0].Count : 0;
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
    const key = `summaryForAsset:${this.zoneId}:${this.scannerId}:${this.sourceOfOrigin}`;
    this.callApiOnce<any>(
      key,
      () =>
        this.commonService.commonApiMethod(
          'assetUrl',
          'GET',
          'summaryForAsset',
          {
            zoneId: this.zoneId,
            scannerId: this.scannerId,
            hostip: this.sourceOfOrigin,
          }
        ),
      (res: any) => {
        this.recommendationData = res.payload;
        this.changeDetection.markForCheck();
        this.loaderService.hide();
      },
      (err: any) => {
        this.loaderService.hide();
      }
    );
  }

  patchSeverityDetailedData(event: any) {
    const severity =
      this.patchSeverityDetails.labels[event.element.index].split(':')[0];
    this.router.navigate([
      `/rbvm/vulnerabilities/kev/detail/${
        this.sourceOfOrigin
      }/${severity.toLowerCase()}/patched`,
    ]);
  }

  getHostNetSeverityCount() {
    this.loaderService.show();
    const key = `vulnerabilitySeverityCount${this.zoneId}${this.scannerId}${this.sourceOfOrigin}`;

    this.callApiOnce<any>(
      key,
      () =>
        this.commonService.commonApiMethod(
          'assetUrl',
          'GET',
          'vulnerabilitySeverityCount',
          {
            zoneId: this.zoneId,
            scannerId: this.scannerId,
            hostip: this.sourceOfOrigin,
          }
        ),
      (res: any) => {
        this.hostSeverityData = res.payload;
        this.loaderService.hide();
        this.totalSeverityCount = this.hostSeverityData.reduce(
          (sum: number, item: any) => sum + (item.Count || 0),
          0
        );

        this.chartDataSeverity = this.hostSeverityData.map((item) => ({
          name: item.Severity,
          value: item.Count || 0,
          color: colorMappingVulnerability[item.Severity] || '#cccccc',
        }));

        const allCountsZero = this.hostSeverityData.every(
          (item) => (item.Count || 0) === 0
        );

        if (allCountsZero) {
          this.hostSeverityDetails = { message: 'No vulnerabilities found.' };
        } else {
          const labels = this.hostSeverityData.map(
            (item) => `${item.Severity} (${item.Count || 0})`
          );
          const values = this.hostSeverityData.map((item) => item.Count || 0);
          const backgroundColor = this.hostSeverityData.map(
            (item) => colorMappingVulnerability[item.Severity] || '#cccccc'
          );

          this.vulnerabilityOptions = {
            tooltip: { trigger: 'item' },
            legend: { show: false, top: 5, left: 'center' },
            series: [
              {
                name: 'Vulnerabilities',
                type: 'pie',
                label: { show: true, fontSize: 10 },
                avoidLabelOverlap: true,
                radius: ['80%', '65%'],
                startAngle: 360,
                endAngle: 0,
                data: labels.map((label, index) => ({
                  value: values[index],
                  name: label,
                  itemStyle: { color: backgroundColor[index] },
                  label: { color: backgroundColor[index] },
                })),
              },
            ],
          };
        }

        this.changeDetection.markForCheck();
        this.changeDetection.detectChanges();
      },
      (err: any) => {
        this.loaderService.hide();
        this.hostSeverityData = [];
        this.totalSeverityCount = 0;
        this.hostSeverityDetails = { message: 'No vulnerabilities found.' };
        this.changeDetection.markForCheck();
      }
    );
  }

  getSeverityCount(data: any[], severity: string): number {
    if (!data || !Array.isArray(data)) return 0;
    const item = data.find((x) => x.Severity === severity);
    return item ? item.Count : 0;
  }

  getSeverityPercentage(data: any[], severity: string): number {
    if (!data || !Array.isArray(data)) return 0;

    const total = data.reduce((sum, x) => sum + x.Count, 0);
    if (total === 0) return 0;

    const item = data.find((x) => x.Severity === severity);
    const count = item ? item.Count : 0;

    return (count / total) * 100;
  }

  getKevCount() {
    this.loaderService.show();
    const key = `totalKevCount:${this.zoneId}:${this.scannerId}:${this.sourceOfOrigin}`;
    this.callApiOnce<any>(
      key,
      () =>
        this.commonService.commonApiMethod('assetUrl', 'GET', 'totalKevCount', {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
          hostip: this.sourceOfOrigin,
        }),
      (res: any) => {
        this.totalKevCount = res.payload.length > 0 ? res.payload[0].Count : 0;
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
    const key = `totalRansomwareCount:${this.zoneId}:${this.scannerId}:${this.sourceOfOrigin}`;
    this.callApiOnce<any>(
      key,
      () =>
        this.commonService.commonApiMethod(
          'assetUrl',
          'GET',
          'totalRansomwareCount',
          {
            zoneId: this.zoneId,
            scannerId: this.scannerId,
            hostip: this.sourceOfOrigin,
          }
        ),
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
    const key = `totalCweCount:${this.zoneId}:${this.scannerId}:${this.sourceOfOrigin}`;
    this.callApiOnce<any>(
      key,
      () =>
        this.commonService.commonApiMethod('assetUrl', 'GET', 'totalCweCount', {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
          hostip: this.sourceOfOrigin,
        }),
      (res: any) => {
        this.totalCweCount = res.payload.length > 0 ? res.payload[0].Count : 0;
        this.changeDetection.markForCheck();
        this.loaderService.hide();
      },
      (err: any) => {
        this.loaderService.hide();
      }
    );
  }

  getComproDetails() {
    const requestBody = {
      hostip: this.sourceOfOrigin,
      zoneId: this.zoneId,
      scannerId: this.scannerId,
      pageNumber: 1,
      pageSize: 20,
    };
    const key = `attackDefendList:${requestBody.zoneId}:${requestBody.scannerId}:${requestBody.hostip}`;
    this.callApiOnce<any>(
      key,
      () =>
        this.commonService.commonApiMethod(
          'assetUrl',
          'GET',
          'attackDefendList',
          requestBody
        ),
      (res: any) => {
        const item =
          res?.payload && res.payload.length > 0 ? res.payload[0] : null;
        if (item) {
          this.comproData = item;
          const cveStr = item.cveIDs || '';
          (this.comproData as any).cveList = cveStr
            .split(',')
            .map((s: string) => s.trim())
            .filter((s: string) => s.length > 0);
        } else {
          this.comproData = null;
        }

        this.changeDetection.markForCheck();
        this.loaderService.hide();
      },
      (err: any) => {}
    );
  }

  getAssetDetails() {
    this.loaderService.show();
    const key = `assetDetails:${this.zoneId}:${this.scannerId}:${this.sourceOfOrigin}`;
    this.callApiOnce<any>(
      key,
      () =>
        this.commonService.commonApiMethod(
          'assetUrl',
          'GET',
          'assetDetails',
          { zoneId: this.zoneId, scannerId: this.scannerId },
          {},
          this.sourceOfOrigin
        ),
      (res: any) => {
        this.assetIp = res.result[0];
        this.changeDetection.markForCheck();
        this.loaderService.hide();
      },
      (err: any) => {
        this.loaderService.hide();
      }
    );
  }

  getKevSeverity() {
    this.loaderService.show();
    const key = `kevBySeverityByHostIp:${this.zoneId}:${this.scannerId}:${this.sourceOfOrigin}`;
    this.callApiOnce<any>(
      key,
      () =>
        this.commonService.commonApiMethod(
          'assetUrl',
          'GET',
          'kevBySeverityByHostIp',
          {
            zoneId: this.zoneId,
            scannerId: this.scannerId,
            hostip: this.sourceOfOrigin,
          }
        ),
      (res: any) => {
        this.kevSeverityData = res.payload;
        this.chartDataKev = this.kevSeverityData.map((item: any) => ({
          name: item.Severity,
          value: item.Count,
          color: colorMappingVulnerability[item.Severity] || '#cccccc',
        }));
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
        if (allCountsZero) {
          this.kevSeverityDetails = { message: 'No KEV available' };
        } else {
          this.kevOptions = {
            tooltip: { show: false, trigger: 'item' },
            legend: { show: false, top: '5%', left: 'center' },
            series: [
              {
                name: 'KEV',
                type: 'pie',
                label: { show: true, fontSize: 10, overflow: 'break' },
                avoidLabelOverlap: true,
                radius: ['80%', '65%'],
                startAngle: 360,
                endAngle: 0,
                data: labels.map((label, index) => ({
                  value: values[index],
                  name: label,
                  itemStyle: { color: backgroundColor[index] },
                  label: { color: backgroundColor[index] },
                })),
              },
            ],
          };
        }
        this.changeDetection.markForCheck();
      },
      (err: any) => {
        this.loaderService.hide();
        this.kevSeverityDetails = { message: 'No KEV available' };
      }
    );
  }

  severityDetailedData(event: any) {
    const severity =
      this.hostSeverityDetails.labels[event.element.index].split(':')[0];
    this.router.navigate([
      `/rbvm/vulnerabilities/kev/detail/${
        this.sourceOfOrigin
      }/${severity.toLowerCase()}`,
    ]);
  }

  loadHostVulnList() {
    this.loaderService.show();
    const key = `vulnerabilityList:${this.zoneId}:${this.scannerId}:${this.sourceOfOrigin}:${this.pageNumber}:${this.pageSize}`;
    this.callApiOnce<any>(
      key,
      () =>
        this.commonService.commonApiMethod(
          'assetUrl',
          'GET',
          'vulnerabilityList',
          {
            zoneId: this.zoneId,
            scannerId: this.scannerId,
            hostip: this.sourceOfOrigin,
            pageNumber: this.pageNumber,
            pageSize: this.pageSize,
          }
        ),
      (data: any) => {
        this.fullHostVulnerabilitiesList = data?.payload;
        this.loaderService.hide();
        this.totalRecords = data?.netCount;
        this.changeDetection.markForCheck();
      },
      (err: any) => {
        this.loaderService.hide();
      }
    );
  }

  getGraph() {
    const sourceIP = this.sourceOfOrigin;
    const payload = {
      subnetIpCIDR: '8.8.8.8',
      sourceIP: sourceIP,
      destinationIP: '8.8.8.8',
    };
    const key = `networkTopology:${sourceIP}`;
    this.callApiOnce<any>(
      key,
      () =>
        this.commonService.commonApiMethod(
          'netUrl',
          'POST',
          'networkTopology',
          {},
          payload
        ),
      (response: any) => {
        const graphData = response.result['destination'];
        const hops = response.result['hops'];
        this.createSingleGraph(graphData);
      },
      (err: any) => {
        console.log(err);
      }
    );
  }

  createSingleGraph(graphData: GraphData) {
    if (document.getElementById(`graph`) as HTMLElement) {
      const myGraph = ForceGraph();
      myGraph(document.getElementById(`graph`) as HTMLElement)
        .width(170)
        .height(100)
        .nodeRelSize(2)
        .nodeAutoColorBy('IpAddress')
        .linkColor(() => 'rgba(45, 66, 255, 0.6)')
        .linkDirectionalParticles(1)
        .zoom(0.8)
        .linkDirectionalArrowLength(2)
        .graphData(graphData);
    }
  }

  onPageChange(event: any) {
    this.pageNumber = event.first / event.rows + 1;
    this.pageSize = event.rows;
    this.loadHostVulnList();
  }

  vulnList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'vulnerabilityList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.sourceOfOrigin,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe((res: any) => {
        this.flagPopup = true;
        this.loaderService.hide();
        this.dialogService.open(DetailPopupComponent, {
          header: `Vulnerability List`,
          data: {
            type: 'vulnlist',
            details: res.payload,
            totalRecords: res.netCount,
            ipAddress: this.sourceOfOrigin,
          },
          width: '90vw',
          contentStyle: { overflow: 'auto' },
        });
      });
  }

  showVulnerabilities(): void {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'prioritizedAssetList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        pageNumber: this.pageNumber,
        pageSize: 50,
      })
      .subscribe(
        (res: any) => {
          const vulndata = res.result || res.payload || [];

          this.dialogService.open(DetailPopupComponent, {
            header: 'Prioritized Vulnerability',
            data: {
              type: 'prioritized',
              details: vulndata,
              totalRecords: vulndata.length,
            },
            width: '90vw',
            contentStyle: { overflow: 'auto' },
          });

          this.totalRecords = vulndata.length;
          this.loaderService.hide();
        },
        (err: any) => {
          this.loaderService.hide();
        }
      );
  }

  patchbyseverity() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'patchesList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.sourceOfOrigin,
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
            ipAddress: this.sourceOfOrigin,
          },
          width: '90vw',
          contentStyle: { overflow: 'auto' },
        });
      });
  }

  kevbyseverity() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'kevList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.sourceOfOrigin,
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
            ipAddress: this.sourceOfOrigin,
            totalRecords: res.netCount,
          },
          width: '90vw',
          contentStyle: { overflow: 'auto' },
        });
      });
  }

  ransomwareList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'ransomwareList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.sourceOfOrigin,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe((res: any) => {
        this.loaderService.hide();
        this.dialogService.open(DetailPopupComponent, {
          header: 'Ransomeware List',
          data: {
            type: 'ransomwareList',
            details: res.payload,
            totalRecords: res.netCount,
            ipAddress: this.sourceOfOrigin,
          },
          width: '90vw',
          contentStyle: { overflow: 'auto' },
        });
      });
  }

  cweList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'cweList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.sourceOfOrigin,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe((res: any) => {
        this.loaderService.hide();
        this.dialogService.open(DetailPopupComponent, {
          header: 'CWE List',
          data: {
            type: 'cweList',
            details: res.payload,
            totalRecords: res.netCount,
          },
          width: '90vw',
          contentStyle: { overflow: 'auto' },
        });
      });
  }

  getSeverityForVulnChart(event: any) {
    const count = this.getSeverityCount(this.hostSeverityData, event);

    if (count === 0) {
      this.messageService.add({
        key: 'exportToast',
        severity: 'warn',
        summary: 'No Data',
        detail: `${event} KEVs not available`,
      });
      this.changeDetection.detectChanges();
      return;
    }
    this.severity = event;
    this.case = 'vulnlistseverity';
    this.getDetails(this.severity);
  }

  vulnListBySeverity(severity: any) {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'vulnerabilityList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.sourceOfOrigin,
        severity: severity,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe((res: any) => {
        this.loaderService.hide();
        this.dialogService.open(DetailPopupComponent, {
          header: `Vulnerability List - ${severity}`,
          data: {
            type: 'vulnlistseverity',
            details: res.payload,
            tableData: res.payload, // Used for Excel export
            totalRecords: res.netCount,
            ipAddress: this.sourceOfOrigin,
          },
          width: '90vw',
          contentStyle: { overflow: 'auto' },
        });
      });
  }

  getSeverityForPatchChart(event: any) {
    const count = this.getSeverityCount(this.patchSeverityData, event);

    if (count === 0) {
      this.messageService.add({
        key: 'exportToast',
        severity: 'warn',
        summary: 'No Data',
        detail: `${event} patches not available`,
      });
      this.changeDetection.detectChanges();
      return;
    }

    this.severity = event;
    this.case = 'patchlistseverity';
    this.getDetails(this.severity);
  }

  patchListBySeverity(severity: any) {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'patchesList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.sourceOfOrigin,
        severity: severity,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe({
        next: (res: any) => {
          this.loaderService.hide();
          this.dialogService.open(DetailPopupComponent, {
            header: `Patch List - ${severity}`,
            data: {
              type: 'patchlistseverity',
              details: res.payload,
              tableData: res.payload,
              totalRecords: res.netCount,
              ipAddress: this.sourceOfOrigin,
              severity: severity,
            },
            width: '90vw',
            contentStyle: { overflow: 'auto' },
          });
        },
        error: () => {
          this.loaderService.hide();
        },
      });
  }

  getSeverityForkevChart(event: any) {
    const count = this.getSeverityCount(this.kevSeverityData, event);

    if (count === 0) {
      this.messageService.add({
        key: 'exportToast',
        severity: 'warn',
        summary: 'No Data',
        detail: `${event} KEVs not available`,
      });
      this.changeDetection.detectChanges();
      return;
    }

    this.severity = event;
    this.case = 'kevlistseverity';
    this.getDetails(this.severity);
  }

  kevListBySeverity(severity: any) {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'kevList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.sourceOfOrigin,
        severity: severity,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe((res: any) => {
        this.loaderService.hide();
        this.dialogService.open(DetailPopupComponent, {
          header: `Vulnerability List - ${severity}`,
          data: {
            type: 'vulnlistseverity',
            details: res.payload,
            tableData: res.payload,
            totalRecords: res.netCount,
            ipAddress: this.sourceOfOrigin,
          },
          width: '90vw',
          contentStyle: { overflow: 'auto' },
        });
      });
  }

  getDetails(severity: any) {
    switch (this.case) {
      case 'vulnlistseverity':
        this.vulnListBySeverity(severity);
        break;
      case 'patchlistseverity':
        this.patchListBySeverity(severity);
        break;
      case 'kevlistseverity':
        this.kevListBySeverity(severity);
        break;
      default:
        break;
    }
  }

  goBack() {
    this.showTable = false;
  }

  showPopup() {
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
  }

  routeToCveDetail(cveID: any) {
    this.cveId = cveID;
    this.getSidebarDetails();
    this.getSidebarExploitCode();
    this.getSidebarRansomDetails();
    this.getSidebarAttackDefend();
  }

  routeToTitleDetail(name: any) {
    this.vulnerabilityTitle = name;
    this.getSidebarDetails();
    this.getSidebarExploitCode();
    this.getSidebarRansomDetails();
    this.getSidebarAttackDefend();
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
        },
        (err) => {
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

  getCssVariableValue(variableName: string): string {
    return getComputedStyle(document.documentElement)
      .getPropertyValue(variableName)
      .trim();
  }

  getColorForValue(normalizedValue: number): string {
    const gaugeColors: [number, string][] = [
      [0.4, this.getCssVariableValue('--blue-500')],
      [0.6, this.getCssVariableValue('--green-500')],
      [0.8, this.getCssVariableValue('--orange-300')],
      [1.0, this.getCssVariableValue('--red-500')],
    ];

    let selectedColor = gaugeColors[gaugeColors.length - 1][1];

    for (let i = 0; i < gaugeColors.length; i++) {
      if (normalizedValue <= gaugeColors[i][0]) {
        selectedColor = gaugeColors[i][1];
        break;
      }
    }

    return selectedColor;
  }

  getGaugeOption(value: number, max: number, unit: string): any {
    const normalizedValue = value / max;
    const selectedColor = this.getColorForValue(normalizedValue);

    return {
      series: [
        {
          type: 'gauge',
          startAngle: -180,
          endAngle: 0,
          radius: '80%',
          center: ['50%', '75%'],
          min: 0,
          max: max,
          progress: {
            show: true,
            width: 6,
            itemStyle: {
              color: selectedColor,
            },
          },
          pointer: { show: false },
          axisLine: {
            lineStyle: {
              width: 3,
              color: [[1, '#33333E']],
            },
          },
          axisTick: { show: false },
          splitLine: { show: false },
          axisLabel: { show: false },
          anchor: { show: false },
          title: { show: false },
          detail: {
            valueAnimation: true,
            width: '10%',
            lineHeight: 40,
            offsetCenter: [0, '20%'],
            borderRadius: 8,
            fontSize: 10,
            formatter: unit === '%' ? '{value} %' : '{value}',
            color: this.lightTheme ? '#000' : 'white',
          },
          data: [{ value }],
        },
      ],
    };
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

  toggleDownloadMenu(event: Event) {
    this.downloadMenu.toggle(event);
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
        this.getDetails(this.severity);
      }
    }
  }

  exportToExcel() {
    if (!this.tableData || this.tableData.length === 0) {
      return;
    }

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
          rowData[`col_${i}`] = 'N/A'; // Prevent undefined errors
        }
      });
      return rowData;
    });

    // Add rows to worksheet
    exportData.forEach((row: any) => {
      worksheet.addRow(row);
    });

    // Generate Excel file and save
    workbook.xlsx.writeBuffer().then((buffer) => {
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      saveAs(blob, `ExportedData_${new Date().toISOString()}.xlsx`);
    });
  }

  downloadPDF(): void {
    const pdf = new jsPDF('p', 'mm', 'a4');
    let currentY = 0;

    const captureDiv = (): Promise<void> => {
      return new Promise((resolve) => {
        const data = document.getElementById('contentToExport');

        html2canvas(data!, {
          scrollX: 0,
          scrollY: -window.scrollY,
          useCORS: true,
        }).then((canvas) => {
          const imgData = canvas.toDataURL('image/png');
          const imgWidth = 210;
          const imgHeight = (canvas.height * imgWidth) / canvas.width;

          pdf.addImage(imgData, 'PNG', 0, currentY, imgWidth, imgHeight);
          currentY += imgHeight;
          resolve();
        });
      });
    };

    const captureTable = (): Promise<void> => {
      return new Promise<void>((resolve) => {
        const originalPageSize = this.pageSize;
        const totalRecords = this.totalRecords;

        // Temporarily increase page size to capture all records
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
          if (table) {
            html2canvas(table, {
              scrollX: 0,
              scrollY: -window.scrollY,
              useCORS: true,
            }).then((canvas) => {
              const imgWidth = 210;
              const imgHeight = (canvas.height * imgWidth) / canvas.width;
              const pageHeight = 297;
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

                if (currentHeight > 0) {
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
            });
          }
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
      });
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
