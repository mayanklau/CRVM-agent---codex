import {
  Component,
  ElementRef,
  Input,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { CommonService } from '../services/common.service';
import { LoaderService } from '../services/loader.service';
import { MessageService } from 'primeng/api';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { DetailPopupComponent } from '../rbvm/detail-popup/detail-popup.component';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { ThemeService } from '../services/theme.service';
import { graphic } from 'echarts';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment.development';
interface OsVulnerability {
  key: string;
  count: number;
}
@Component({
  selector: 'app-cxo-view',
  templateUrl: './cxo-view.component.html',
  styleUrl: './cxo-view.component.scss',
})
export class CxoViewComponent implements OnInit, OnDestroy {
  @ViewChild('captureElement', { static: false }) captureElement!: ElementRef;
  @Input() pathParam: any;
  previewImage: string | null = null;
  searchIP: any;
  reload: boolean = false;
  IPpage: boolean = false;
  globalCpmScore: any = 0;
  data: any;
  globalMttc: any;
  globalMttr: any;
  securityValue: number = 90;
  ITValue: number = 89;
  procurementValue: number = 70;
  networkValue: number = 68;
  totalRecords: any;
  options: any;
  barOptions: any;
  environmentGaugeChart: any;
  resilientGaugeChart: any;
  resilienceScore: number = 0;
  EnvScore: any = 0;

  doughnutChartData: any;
  doughnutChartData2: any;
  hideImg: boolean = true;
  hostVulnerabilityData: any;
  hostVulnerabilityDataAes: any;
  hostVulnerabilityDetails: any;
  hostKevData: any;
  topHostVulnDetails: any;
  hostCountData: any;
  vulnCountData: any = 0;
  vulnBySeverity = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    none: 0,
  };
  vulnBySeverityaes: any = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    none: 0,
  };
  aescount: any = 0;
  severity: any;
  pageNumber: number = 1;
  pageSize: number = 50;
  pieOptions: any;
  pieData: any;
  ransomData: any = 0;
  rce_pe: any;
  tenableAes: any;
  Alleviatedetails!: { labels: string[]; datasets: { data: any[] }[] };
  scanner: string = 'tenable';
  ref: DynamicDialogRef | undefined;
  presentqtr: any;
  previousqtr: any;
  lastqtr: any;
  active: number = 1;
  epssCount: any;
  CVSSV3Count: any;
  speed: number = 0;
  needleTransform: string = 'rotate(0deg)';
  cweCountData: any;
  owaspCweData: any;
  environmentDiscovery: any;
  cyTwinDiscovery: any;
  vulnerabilityDiscovery: any;
  areaData: any;
  areaOptions: any;
  globalVulnDiscScore: any = 0;
  vulnerabilityGaugeChart: any;
  aesBySeverity: any;
  lightTheme: boolean = false;
  previousScanRefNumber: any;
  displayInput: boolean = false;
  grypeSeverity: any = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  };
  tenableVulnSeverity: any = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  };
  tenableZone4VulnSeverity: any = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  };
  gaugeChart: any;
  zoneId: number = 1;
  scannerId: number = 1;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  dataChecker: boolean = false;
  prioritizedAssetCount: any;
  cytwinGuageOption: any;
  vulnguageOption: any;
  envguageOption: any;
  showPreview: boolean = false;
  totalAssetCount: any;
  mappedAssetCount: number = 0;
  enterpriseGuage: any;
  enterpriseRisk: any;
  healthcareGuage: any;
  healthcareRisk: any;
  digitaleGuage: any;
  digitalRisk: any;
  insuranceGuage: any;
  insuranceRisk: any;
  enablingGuage: any;
  enablingRisk: any;
  analyticsGuage: any;
  analyticsRisk: any;
  allThreats: number = 0;
  allControls: number = 0;
  totalExpolitCode: number = 0;
  patchNetData: number = 0;
  totalMissedSla: number = 0;
  domainName = environment.domainName || 'ey.com';
  leakedCredsCount: number = 0;
  subDomainCount: number = 0;
  owaspCount: number = 0;
  openTicketsCount: number = 0;
  closeTicketsCount: number = 0;
  wipTicketsCount: number = 0;
  totalMalware: number = 0;
  formattedDate =
    new Date(new Date().getTime() - 24 * 60 * 60 * 1000)
      .toISOString()
      .split('.')[0] + '+05:30';
  token = environment.openCtiAuth;
  osCountData: OsVulnerability[] = [];
  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    public dialogService: DialogService,
    public messageService: MessageService,
    private router: Router,
    private themeSeverice: ThemeService,
  ) {
    this.pieData = {
      labels: ['Primary Loss', 'Secondary Loss', 'Total Loss'],
      datasets: [
        {
          data: [33.33, 16.7, 50.0],
          backgroundColor: ['#0a558e', '#1275c1', '#33333e'],
          hoverBackgroundColor: ['#0f69ae', '#188ce5', '#3f3f4c'],
          borderWidth: 0,
        },
      ],
    };

    this.data = {
      labels: ['IT Operation', 'Procurement', 'Network', 'Security'],
      datasets: [
        {
          label: 'Operational Impact',
          backgroundColor: '#188ce5',
          borderColor: '#188ce5',
          data: [75, 65, 80, 88],
          barThickness: 3,
          borderRadius: 6,
          categoryPercentage: 0.5,
          barPercentage: 0.6,
        },
        {
          label: 'Financial Impact',
          backgroundColor: '#5f5f72',
          borderColor: '#5f5f72',
          data: [80, 70, 78, 85],
          barThickness: 3,
          borderRadius: 6,
          categoryPercentage: 0.5,
          barPercentage: 0.6,
        },
      ],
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
            color: '#8a8a9b',
            font: {
              family: '"ey_interstate", sans-serif',
              size: (2 * window.innerHeight) / 100,
              weight: 500,
            },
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
    };

    this.pieOptions = {
      cutout: '60%',
      plugins: {
        legend: {
          display: true,
          position: 'right',
          labels: {
            usePointStyle: true,
            font: {
              family: '"ey_interstate", sans-serif',
              size: (2 * window.innerHeight) / 100,
            },
            color: '#a1a1aa',
          },
          color: '#a1a1aa',
        },
      },
    };

    this.options = {
      maintainAspectRatio: false,
      aspectRatio: 0.6,
      indexAxis: 'x',
      plugins: {
        legend: {
          labels: {
            color: 'white',
            font: {
              size: 9,
            },
          },

          display: true,
          color: 'white',
        },
      },
      scales: {
        x: {
          ticks: {
            color: 'white',
            font: {
              size: 10,
            },
          },
          grid: {
            color: '#808080',
          },
        },
        y: {
          ticks: {
            color: 'white',
            font: {
              size: 9,
            },
          },
          grid: {
            color: '#808080',
          },
        },
      },
    };
  }

  private _subscriptions: Subscription[] = [];

  ngOnInit(): void {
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
        this.initializeDashboard();
      }
    });
    this._subscriptions.push(zoneScannerSub);
    let themeSub = this.themeSeverice.themeSubject.subscribe((res: any) => {
      this.lightTheme = res === 'light-theme';
      this.setGlobalCpmScore();
      this.setGlobalVulnDiscScore();
      this.setEnvironmentScore();
    });
    this._subscriptions.push(themeSub);
  }

  initializeDashboard() {
    this.getHostNetVulnerabilityCount();
    this.getTotalHostCount();
    this.getCvss3Count();
    this.getaescount();
    this.getTotalCWECount();
    this.getCpmScore();
    this.getglobalVulnscore();
    this.getenvironmentscore();
    this.getVulnerabilitySeverityCount();
    this.getVulnerabilitySeverityCountAes();
    this.loadRansomware();
    this.getKevCount();
    this.getEpssCount();
    this.getGlobalMttc();
    this.prioritizedAsset();
    this.getGlobalMttr();
    this.totalAssets();
    this.getSecurityParams();
    this.getExploitDBCount();
    this.loadPatches();
    this.missedSla();
    this.getLeakedCreds();
    this.getOwaspData();
    this.getSubDomain();
    this.loadTicketStatusCount();
    this.getOsVulnerabilityCount();
    this.getTotalMalwareCount();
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
        },
        error: (error) => {},
      });
  }

  loadPatches() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'totalPatchCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.patchNetData = res?.payload[0].Count;
        },
        (err: any) => {
          this.loaderService.hide();
          this.patchNetData = 0;
        },
      );
  }

  missedSla() {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'missedSla', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          const critical = res.payload?.[0]?.Critical || 0;
          const high = res.payload?.[1]?.High || 0;
          const medium = res.payload?.[2]?.Medium || 0;
          const low = res.payload?.[3]?.Low || 0;
          this.totalMissedSla = critical + high + medium + low;
        },
        (err: any) => {
          this.totalMissedSla = 0;
        },
      );
  }

  getSecurityParams() {
    this.loaderService.show();
    this.commonService
      .commonHttpMethod('GET', 'theatControl', false, {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.allThreats = res['totalCount'][0]['threats'];
          this.allControls = res['totalCount'][1]['controls'];
        },
        (err: any) => {
          this.loaderService.hide();
        },
      );
  }

  getExploitDBCount() {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'exploitDBCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.totalExpolitCode = res.payload[0].Count;
        },
        (err: any) => {
          this.totalExpolitCode = 0;
        },
      );
  }

  routeToVulnerability() {
    this.router.navigate([`/cytwin/vulnerabilities`]);
  }

  routeToThreatIntel() {
    this.router.navigate([
      `/cytwin/threat-visibility/threat-intelligence/malware`,
    ]);
  }

  routeToMappedAssetList() {
    this.router.navigate([`/cytwin/vulnerabilities/mappedHost`]);
  }

  routeToSubDomains() {
    this.router.navigate([`/cytwin/vulnerabilities/sub-domain`]);
  }

  routeToThreatControl() {
    this.router.navigate([`/cytwin/threat-visibility/threat-control`]);
  }

  routeToThreat() {
    this.router.navigate([`/cytwin/threat-graph`]);
  }

  getClass(value: number): string {
    if (value <= 5) {
      return 'low';
    } else if (value <= 10) {
      return 'moderate';
    } else if (value <= 15) {
      return 'high';
    } else if (value <= 20) {
      return 'very-high';
    } else {
      return 'extreme';
    }
  }

  getRiskLabel(value: any): string {
    if (value == null || isNaN(value)) return '';
    if (value < 4) return 'Low Risk';
    else if (value < 6) return 'Medium Risk';
    else if (value < 8) return 'High Risk';
    else return 'Critical Risk';
  }

  getResilienceLabel(value: any): string {
    if (value == null || isNaN(value)) return '';
    if (value < 2) return 'Low Risk';
    else if (value < 3.5) return 'Medium Risk';
    else if (value < 4) return 'High Risk';
    else return 'Critical Risk';
  }

  routeToCVE() {
    this.router.navigate(['/cytwin/vulnerabilities/cve']);
  }

  getCvss3Count() {
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'totalCVSSCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.CVSSV3Count = res?.payload[0]?.Count;
        },
        (err) => {
          this.CVSSV3Count = 0;
        },
      );
  }

  getEpssCount() {
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'totalEPSSCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.epssCount = res?.payload[0]?.Count;
        },
        (err) => {
          this.epssCount = 0;
        },
      );
  }

  getHostNetVulnerabilityCount() {
    this.vulnCountData = null;
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'totalVulnerabilityCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.vulnCountData = res.payload.mappedVulDataCount;
        },
        (err) => {
          this.vulnCountData = 0;
        },
      );
  }

  getOsVulnerabilityCount() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'osClassficationChartData', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.osCountData = res.result;
        },
        (err: any) => {
          this.loaderService.hide();
          this.osCountData = [];
        },
      );
  }

  getKevCount() {
    this.hostKevData = null;
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'totalKevCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.hostKevData = res.payload[0].Count;
        },
        (err: any) => {
          this.hostKevData = 0;
        },
      );
  }

  getTotalHostCount() {
    this.hostCountData = null;
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'hostCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.hostCountData = res.payload.mappedAssetCount;
        },
        (err: any) => {
          this.hostCountData = 0;
        },
      );
  }

  getTotalCWECount() {
    this.cweCountData = null;
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'totalCweCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.cweCountData = res.payload[0]?.Count;
        },
        (err) => {
          this.cweCountData = 0;
        },
      );
  }

  getaescount() {
    this.aescount = null;
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'totalAESCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.aescount = res.payload[0].Count;
        },
        (err: any) => {
          this.aescount = 0;
        },
      );
  }

  getCssVariableValue(variableName: string): string {
    return getComputedStyle(document.documentElement)
      .getPropertyValue(variableName)
      .trim();
  }

  getglobalVulnscore() {
    this.globalVulnDiscScore = null;
    let color = this.lightTheme ? '#b8b9be' : '#1e2742';
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'globalVulnDiscoveryScore', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.globalVulnDiscScore =
            res.payload[0].globalVulnerabilityDiscoveryScore;
          this.globalVulnDiscScore =
            !isNaN(+this.globalVulnDiscScore) && this.globalVulnDiscScore
              ? (+this.globalVulnDiscScore).toFixed(2)
              : 0;
          this.setGlobalVulnDiscScore();
        },
        (err: any) => {
          this.globalVulnDiscScore = 0;
          this.setGlobalVulnDiscScore();
        },
      );
  }

  setGlobalVulnDiscScore() {
    let globalVulnScore = Number(this.globalVulnDiscScore);
    let currentPercentage = globalVulnScore / 10;
    let gaugeColors: [number, string][] = [
      [0.4, this.getCssVariableValue('--blue-500')],
      [0.6, this.getCssVariableValue('--green-500')],
      [0.8, this.getCssVariableValue('--orange-300')],
      [1.0, this.getCssVariableValue('--red-500')],
    ];

    let selectedColor = gaugeColors[gaugeColors.length - 1][1];

    for (let i = 0; i < gaugeColors.length; i++) {
      if (currentPercentage <= gaugeColors[i][0]) {
        selectedColor = gaugeColors[i][1];
        break;
      }
    }
    this.vulnguageOption = {
      series: [
        {
          type: 'gauge',
          min: 0,
          max: 10,
          startAngle: 180,
          endAngle: 0,
          axisLine: {
            lineStyle: {
              width: 6,
              color: [
                [
                  currentPercentage,
                  {
                    type: 'linear',
                    x: 0,
                    y: 1,
                    x2: 1,
                    y2: 0,
                    colorStops: [
                      { offset: 0, color: '#13131b' },
                      { offset: 1, color: selectedColor },
                    ],
                  },
                ],
                [1, '#33333e'],
              ],
            },
          },
          pointer: {
            width: 5,
            length: '65%',
            itemStyle: {
              color: this.lightTheme ? '#000' : '#4e4e5d',
            },
          },
          axisTick: {
            show: true,
            splitNumber: 2,
            length: 4,
            distance: 4,
            lineStyle: {
              color: this.lightTheme ? '#666' : '#63677A',
              width: 1,
            },
          },
          splitLine: {
            distance: -10,
            length: 10,
            lineStyle: {
              color: this.lightTheme ? '#1B1B1B' : '#1a1a24',
              width: 0,
            },
          },
          axisLabel: {
            color: this.lightTheme ? '#000' : 'white',
            distance: -14,
            fontSize: (2 * window.innerHeight) / 100,
            formatter: (value: number): string =>
              value === 0 || value === 10 ? value.toString() : '',
          },
          detail: {
            fontSize: 20,
            valueAnimation: true,
            color: this.lightTheme ? '#000' : 'white',
          },
          data: [{ value: globalVulnScore }],
        },
      ],
    };
  }

  getCpmScore() {
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'globalCytwinScore', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.globalCpmScore = res.payload[0].globalCytwinRiskScore;
          this.globalCpmScore =
            !isNaN(+this.globalCpmScore) && this.globalCpmScore
              ? (+this.globalCpmScore).toFixed(2)
              : 0;
          this.setGlobalCpmScore();
        },
        (err: any) => {
          this.globalCpmScore = 0;
          this.setGlobalCpmScore();
        },
      );
  }

  setGlobalCpmScore() {
    let globalCPMScore = Number(this.globalCpmScore);
    let currentPercentage = globalCPMScore / 10;

    let gaugeColors: [number, string][] = [
      [0.4, this.getCssVariableValue('--blue-500')],
      [0.6, this.getCssVariableValue('--green-500')],
      [0.8, this.getCssVariableValue('--orange-500')],
      [1.0, this.getCssVariableValue('--red-500')],
    ];

    let selectedColor = gaugeColors[gaugeColors.length - 1][1];

    for (let i = 0; i < gaugeColors.length; i++) {
      if (currentPercentage <= gaugeColors[i][0]) {
        selectedColor = gaugeColors[i][1];
        break;
      }
    }

    this.cytwinGuageOption = {
      series: [
        {
          type: 'gauge',
          min: 0,
          max: 10,
          startAngle: 180,
          endAngle: 0,
          axisLine: {
            lineStyle: {
              width: 6,
              color: [
                [
                  currentPercentage,
                  {
                    type: 'linear',
                    x: 0,
                    y: 1,
                    x2: 1,
                    y2: 0,
                    colorStops: [
                      { offset: 0, color: '#13131b' },
                      { offset: 1, color: selectedColor },
                    ],
                  },
                ],
                [1, '#33333e'],
              ],
            },
          },
          pointer: {
            width: 5,
            length: '65%',
            itemStyle: {
              color: this.lightTheme ? '#000' : '#4e4e5d',
            },
          },
          axisTick: {
            show: true,
            splitNumber: 2,
            length: 4,
            distance: 4,
            lineStyle: {
              color: this.lightTheme ? '#666' : '#63677A',
              width: 1,
            },
          },
          splitLine: {
            distance: -10,
            length: 10,
            lineStyle: {
              color: this.lightTheme ? '#1B1B1B' : '#1a1a24',
              width: 0,
            },
          },
          axisLabel: {
            color: this.lightTheme ? '#000' : 'white',
            distance: -14,
            fontSize: (2 * window.innerHeight) / 100,
            formatter: (value: number): string =>
              value === 0 || value === 10 ? value.toString() : '',
          },
          detail: {
            fontSize: 20,
            valueAnimation: true,
            color: this.lightTheme ? '#000' : 'white',
          },
          data: [{ value: globalCPMScore }],
        },
      ],
    };
  }

  getenvironmentscore() {
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'envScore', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.EnvScore = res.result.envScore;
          this.EnvScore =
            !isNaN(+this.EnvScore) && this.EnvScore
              ? (+this.EnvScore).toFixed(2)
              : 0;
          this.setEnvironmentScore();
        },
        (err: any) => {
          this.EnvScore = 0;
          this.setEnvironmentScore();
        },
      );
  }

  setEnvironmentScore() {
    let envScore = Number(this.EnvScore);
    let currentPercentage = envScore / 10;

    const gaugeColors: [number, string][] = [
      [0.4, this.getCssVariableValue('--blue-500')],
      [0.6, this.getCssVariableValue('--green-500')],
      [0.8, this.getCssVariableValue('--orange-300')],
      [1.0, this.getCssVariableValue('--red-500')],
    ];

    let selectedColor = gaugeColors[gaugeColors.length - 1][1];
    for (let i = 0; i < gaugeColors.length; i++) {
      if (currentPercentage <= gaugeColors[i][0]) {
        selectedColor = gaugeColors[i][1];
        break;
      }
    }

    this.envguageOption = {
      series: [
        {
          type: 'gauge',
          min: 0,
          max: 10,
          startAngle: 180,
          endAngle: 0,
          axisLine: {
            lineStyle: {
              width: 6,
              color: [
                [
                  currentPercentage,
                  {
                    type: 'linear',
                    x: 0,
                    y: 1,
                    x2: 1,
                    y2: 0,
                    colorStops: [
                      { offset: 0, color: '#13131b' },
                      { offset: 1, color: selectedColor },
                    ],
                  },
                ],
                [1, '#33333e'],
              ],
            },
          },
          pointer: {
            width: 5,
            length: '65%',
            itemStyle: {
              color: this.lightTheme ? '#000' : '#4e4e5d',
            },
          },
          axisTick: {
            show: true,
            splitNumber: 2,
            length: 4,
            distance: 4,
            lineStyle: {
              color: this.lightTheme ? '#666' : '#63677A',
              width: 1,
            },
          },
          splitLine: {
            distance: -10,
            length: 10,
            lineStyle: {
              color: this.lightTheme ? '#1B1B1B' : '#1a1a24',
              width: 0,
            },
          },
          axisLabel: {
            color: this.lightTheme ? '#000' : 'white',
            distance: -14,
            fontSize: (2 * window.innerHeight) / 100,
            formatter: (value: number): string =>
              value === 0 || value === 10 ? value.toString() : '',
          },
          detail: {
            fontSize: 20,
            valueAnimation: true,
            color: this.lightTheme ? '#000' : 'white',
          },
          data: [{ value: envScore }],
        },
      ],
    };
  }

  getVulnerabilitySeverityCount() {
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'vulnerabilitySeverityCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.vulnBySeverity = {
            critical: res.payload[0]?.Count || 0,
            high: res.payload[1]?.Count || 0,
            medium: res.payload[2]?.Count || 0,
            low: res.payload[3]?.Count || 0,
            none: res.payload[4]?.Count || 0,
          };
        },
        (err) => {
          this.loaderService.hide();
          this.vulnBySeverity = {
            critical: 0,
            high: 0,
            medium: 0,
            low: 0,
            none: 0,
          };
        },
      );
  }

  getVulnerabilitySeverityCountAes() {
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'aesCountBySeverity', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.vulnBySeverityaes = {
            critical: res.payload[0]?.Count || 0,
            high: res.payload[1]?.Count || 0,
            medium: res.payload[2]?.Count || 0,
            low: res.payload[3]?.Count || 0,
            none: res.payload[4]?.Count || 0,
          };
        },
        (err) => {
          this.vulnBySeverityaes = {
            critical: 0,
            high: 0,
            medium: 0,
            low: 0,
            none: 0,
          };
          this.loaderService.hide();
        },
      );
  }

  presentQtr() {
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'presentQtr', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.presentqtr = res;
        },
        (err: any) => {
          this.presentqtr = [];
        },
      );
  }

  lastQtr() {
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'lastQtr', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.lastqtr = res;
        },
        (err: any) => {
          this.lastqtr = [];
        },
      );
  }

  previousQtr() {
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'previousQtr', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.previousqtr = res;
        },
        (err: any) => {
          this.previousqtr = [];
        },
      );
  }

  loadRansomware() {
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'totalRansomwareCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.ransomData = res.payload[0].netRansomwareDetections;
        },
        (err: any) => {
          this.ransomData = 0;
        },
      );
  }

  getGlobalMttc() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'globalMttc', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          const hours = res?.payload?.averageMttcDays || 0;
          this.globalMttc = this.convertHoursToHHMMSS(hours);
        },
        (err: any) => {
          this.loaderService.hide();
          this.globalMttc = '00:00:00';
        },
      );
  }

  getGlobalMttr() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'globalMttr', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          const hours = res.payload[0].MTTR || 0;
          this.globalMttr = this.convertHoursToHHMMSS(hours);
        },
        (err: any) => {
          this.loaderService.hide();
          this.globalMttr = '00:00:00';
        },
      );
  }

  convertHoursToHHMMSS(hours: number): string {
    const totalSeconds = Math.floor(hours * 3600);
    const hh = Math.floor(totalSeconds / 3600)
      .toString()
      .padStart(2, '0');
    const mm = Math.floor((totalSeconds % 3600) / 60)
      .toString()
      .padStart(2, '0');
    const ss = (totalSeconds % 60).toString().padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }

  getHostVulnerabilitySeverity(severity: any) {
    this.severity = severity;
    this.getHostVulnerabilitySeverityList(this.severity);
  }

  getHostVulnerabilitySeverityList(severity: any) {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'vulnerabilityList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        severity: severity,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe((res: any) => {
        const totalRecords = res.netCount;
        this.loaderService.hide();
        this.dialogService.open(DetailPopupComponent, {
          header: 'Host List By Severity',
          data: {
            type: 'vulnBySeverity',
            details: res.payload,
            totalRecords,
            severity: this.severity,
          },
          width: '90vw',
          contentStyle: { overflow: 'auto' },
        });
      });
  }

  getAesBySeverity(severity: any) {
    this.severity = severity;
    this.getAesBySeverityList(this.severity);
  }

  getAesBySeverityList(severity: any) {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'aesList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        severity: severity,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe((res: any) => {
        const totalRecords = res.netCount;
        this.loaderService.hide();
        this.dialogService.open(DetailPopupComponent, {
          header: 'CyTwin List By Severity',
          data: {
            type: 'aesListBySeverity',
            details: res.payload,
            totalRecords,
            severity: this.severity,
          },
          width: '90vw',
          contentStyle: { overflow: 'auto' },
        });
      });
  }

  performSearch() {
    if (this.displayInput) {
      this.switchtoRiskLanding();
    } else {
      this.displayInput = true;
    }
  }

  prioritizedAsset() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'prioritizedAssetCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.prioritizedAssetCount = res.payload[0].count;
        },
        (err: any) => {
          this.loaderService.hide();
          this.prioritizedAssetCount = 0;
        },
      );
  }

  totalAssets() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'hostCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.totalAssetCount = res.payload.uploadedAssetCount;
          this.mappedAssetCount = res.payload.mappedAssetCount;
        },
        (err: any) => {
          this.loaderService.hide();
          this.totalAssetCount = 0;
        },
      );
  }

  switchtoRiskLanding() {
    this.pathParam = this.searchIP;
    this.IPpage = true;
  }

  changePagetomain() {
    this.IPpage = false;
    this.setEnvironmentScore();
    this.setGlobalVulnDiscScore();
    this.setGlobalCpmScore();
  }

  previewPDF(): void {
    const data = document.getElementById('cxo');
    if (!data) {
      console.error('Element not found for PDF preview');
      return;
    }
    this.loaderService.show();
    html2canvas(this.captureElement.nativeElement, {
      backgroundColor: '#13131b',
      scale: 2,
      scrollX: 0,
      scrollY: -window.scrollY,
      useCORS: true,
    }).then((canvas) => {
      const titleCanvas = document.createElement('canvas');
      const titleCtx = titleCanvas.getContext('2d')!;
      titleCanvas.width = canvas.width;
      titleCanvas.height = 100;
      titleCtx.fillStyle = 'black';
      titleCtx.fillRect(0, 0, titleCanvas.width, titleCanvas.height);
      titleCtx.fillStyle = 'white';
      titleCtx.font = 'bold 40px Arial';
      titleCtx.textAlign = 'center';
      titleCtx.fillText('CXO Dashboard Preview', titleCanvas.width / 2, 60);
      const finalCanvas = document.createElement('canvas');
      finalCanvas.width = canvas.width;
      finalCanvas.height = canvas.height + titleCanvas.height;
      const finalCtx = finalCanvas.getContext('2d')!;
      finalCtx.drawImage(titleCanvas, 0, 0);
      finalCtx.drawImage(canvas, 0, titleCanvas.height);
      const imgData = finalCanvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;
      const imgHeight = (finalCanvas.height * imgWidth) / finalCanvas.width;
      let position = 0;
      let pageHeight = 297;
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      position -= pageHeight;
      while (Math.abs(position) < imgHeight) {
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        position -= pageHeight;
      }
      if (!this.captureElement) return;

      html2canvas(this.captureElement.nativeElement, {
        backgroundColor: '#13131b',
        scale: 2,
        scrollX: 0,
        scrollY: -window.scrollY,
        useCORS: true,
      }).then((canvas) => {
        this.previewImage = canvas.toDataURL('image/png');
      });
      this.loaderService.hide();
      this.showPreview = true;
    });
  }

  loadpage() {
    this.showPreview = false;
    this.commonService.downloadPDF('cxo', 'CXO Dashboard Report');
  }

  routeToAssetList() {
    this.router.navigate(['/cytwin/vulnerabilities/host']);
  }

  routeToPrioritizedAsset() {
    this.router.navigate(['/cytwin/vulnerabilities/assetList']);
  }

  routeToKev() {
    this.router.navigate(['/cytwin/vulnerabilities/kev']);
  }

  routeToPatch() {
    this.router.navigate(['/cytwin/vulnerabilities/patches']);
  }

  routeToHost() {
    this.router.navigate(['/cytwin/vulnerabilities/host']);
  }

  routeToCwe() {
    this.router.navigate(['/cytwin/vulnerabilities/cwe']);
  }

  routeToOwasp() {
    this.router.navigate(['/cytwin/vulnerabilities/owasp']);
  }

  routeToRansom() {
    this.router.navigate(['/cytwin/vulnerabilities/ransom']);
  }

  routeToExploit() {
    this.router.navigate(['/cytwin/vulnerabilities/exploit']);
  }

  routeToCVSS() {
    this.router.navigate(['cytwin/vulnerabilities/cvss']);
  }

  routeToEPSS() {
    this.router.navigate(['cytwin/vulnerabilities/epss']);
  }

  routeToAES() {
    this.router.navigate(['cytwin/vulnerabilities/aes']);
  }

  routeToPassword() {
    this.router.navigate(['cytwin/vulnerabilities/passwordLeaks']);
  }

  routeToOwaspVuln() {
    this.router.navigate(['cytwin/vulnerabilities/owaspAsm']);
  }

  routeToOpenTicket() {
    this.router.navigate(['cytwin/vulnerabilities/openTickets']);
  }

  routeToCloseTicket() {
    this.router.navigate(['cytwin/vulnerabilities/closeTickets']);
  }

  routeToResolvedTicket() {
    this.router.navigate(['cytwin/vulnerabilities/resolvedTickets']);
  }

  downloadPDF() {
    this.showPreview = false;
    this.messageService.add({
      key: 'downloadToast',
      severity: 'info',
      summary: 'Downloading...',
      detail: 'Your download is in progress.',
      sticky: true,
    });
    this.commonService
      .downloadPDF('cxo', 'CXO Dashboard Report')
      .then(() => {
        this.messageService.clear('downloadToast');
        this.messageService.add({
          key: 'downloadToast',
          severity: 'success',
          summary: 'Download Complete',
          detail: 'Your PDF has been downloaded successfully.',
          life: 3000,
        });
      })
      .catch((error) => {
        this.messageService.clear('downloadToast');
        this.messageService.add({
          key: 'downloadToast',
          severity: 'error',
          summary: 'Download Failed',
          detail: 'An error occurred while downloading the PDF.',
          life: 3000,
        });
      });
  }

  getLeakedCreds() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'leakedCredsCount', {
        domainName: this.domainName,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.leakedCredsCount = res?.payload[0].Count;
        },
        (err: any) => {
          this.loaderService.hide();
          this.leakedCredsCount = 0;
        },
      );
  }

  getSubDomain() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'domainEnum', {
        domainName: this.domainName,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.subDomainCount = res.netCount;
        },
        (err: any) => {
          this.loaderService.hide();
          this.subDomainCount = 0;
        },
      );
  }

  getOwaspData() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'owaspVulnCount', {
        domainName: this.domainName,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.owaspCount = res?.payload[0].Count;
        },
        (err: any) => {
          this.loaderService.hide();
          this.owaspCount = 0;
        },
      );
  }

  loadTicketStatusCount() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'loadTicketStatusCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          if (res.payload && res.payload.length) {
            res.payload.find((ticketCnt: any) => {
              if (ticketCnt.StatusName == 'Open') {
                this.openTicketsCount = ticketCnt.Count;
              }
            });
            res.payload.find((ticketCnt: any) => {
              if (ticketCnt.StatusName == 'Closed') {
                this.closeTicketsCount = ticketCnt.Count;
              }
            });
            res.payload.find((ticketCnt: any) => {
              if (ticketCnt.StatusName == 'Resolved') {
                this.wipTicketsCount = ticketCnt.Count;
              }
            });
          }
          this.loaderService.hide();
        },
        (error) => {
          this.loaderService.hide();
        },
      );
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
