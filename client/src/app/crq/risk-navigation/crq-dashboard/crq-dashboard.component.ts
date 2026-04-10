import { Component, OnInit, SimpleChanges } from '@angular/core';
import { LoaderService } from '../../../services/loader.service';
import { CommonService } from '../../../services/common.service';
import { Subscription } from 'rxjs';
import { MessageService } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ThemeService } from '../../../services/theme.service';
interface MetricData {
  label: string;
  value: number | null | string;
  full?: string;
  tooltip: string;
  recommendation?: string;
}
@Component({
  selector: 'app-crq-dashboard',
  templateUrl: './crq-dashboard.component.html',
  styleUrl: './crq-dashboard.component.scss',
})
export class CrqDashboardComponent implements OnInit {
  private _subscriptions: Subscription[] = [];

  totalAssets: MetricData = {
    label: 'Total Assets',
    value: null,
    tooltip: '',
    recommendation: 'For MTTR >24h, improve recovery procedures and automation',
  };

  totalObservedPeriod: MetricData = {
    label: 'Total Observed Period',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  totalYear: MetricData = {
    label: 'Total Year',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  cpre: MetricData = {
    label: 'Total CPRE (Cyber Protection Risk Exposure)',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  totalAssetValue: MetricData = {
    label: 'Total Asset Value',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  opImpact: MetricData = {
    label: 'Operational Impact',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  aro: MetricData = {
    label: 'Average ARO',
    value: null,
    tooltip: 'Low frequency but attack still possible',
    recommendation: 'Monitor semi-annually and prepare fallback plan',
  };

  weightedRisk: MetricData = {
    label: 'Weighted Cyber Risk',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  totalSecurityCost: MetricData = {
    label: 'Security Cost',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  valRiskBefore: MetricData = {
    label: 'Cybersecurity Value-at-Risk (Before)',
    value: null,
    tooltip: 'Some exposure; acceptable but needs monitoring',
    recommendation:
      'Implement Basic controls and Logging & conduct awareness programs',
  };

  valRiskAfter: MetricData = {
    label: 'Cybersecurity Value-at-Risk (After)',
    value: null,
    tooltip: 'Minimal risk to financial value',
    recommendation: 'Conduct Routine monitoring and patching',
  };

  aleBefore: MetricData = {
    label: 'Annualized Loss Expectancy Before',
    value: 50,
    tooltip: 'Needs mitigation - 5-20% of asset value',
    recommendation:
      'Moderate financial exposure. Implement cost-effective controls (e.g., backups, redundancy).',
  };

  aleAfter: MetricData = {
    label: 'Annualized Loss Expectancy After',
    value: 19.2,
    tooltip: 'Acceptable risk - <5% of asset value',
    recommendation:
      'Low financial impact annually. Maintain existing security posture',
  };

  npv: MetricData = {
    label: 'Total NPV (Net Present Value)',
    value: null,
    tooltip: 'Low-cost efficiency',
    recommendation: 'Reassess depreciation or consider compensatory controls',
  };

  residualRisk: MetricData = {
    label: 'Total Residual Risk',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  rosi: MetricData = {
    label: 'ROSI',
    full: '(Return on Security Investment)',
    value: null,
    tooltip: 'Negative ROI — security control cost more than it saved',
    recommendation: 'Reconsider or redesign the control',
  };

  raRosi: MetricData = {
    label: 'RaROSI',
    full: '(Risk-adjusted ROSI)',
    value: 14.5,
    tooltip: 'Low ROI post-adjustment – over-invested in secured areas',
    recommendation: 'Reallocate budget or optimize current controls',
  };

  raroc: MetricData = {
    label: 'RAROC',
    full: '(Risk-Adjusted Return on Capital)',
    value: 21.4,
    tooltip:
      'The current strategy is unsustainable in its current form. It is eroding stakeholder value at an accelerated pace, and immediate corrective action is required',
    recommendation: 'Stop or completely redesign cybersecurity investment',
  };

  csr: MetricData = {
    label: 'CSR',
    full: '(CyberSecurity Savings Ratio)',
    value: 0.04,
    tooltip: '',
    recommendation: '',
  };

  controlsBefore!: any;
  controlsAfter!: any;

  lightTheme: boolean = false;
  totalEconomicCapital: string = '';
  ipAddress: string = '';
  isIpFiltered: boolean = false;
  isFocused: boolean = false;
  isHovered: boolean = false;
  zoneId: number = 1;
  scannerId: number = 1;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  topMetrics: any[] = [];
  lineChartOptions: any;
  radarChartOptions: any;
  probabilityImpactData: any;
  bubbleChartOptions: any;
  previousScanRefNumber: any;
  threatMetrics: any;
  displayModal = false;
  selectedRiskTitle = '';
  listData: any[] = [];
  totalRecords: number = 0;
  showCheckBoxes: boolean = false;
  selectedPatches: any[] = [];
  pageNumber: number = 1;
  pageSize: number = 10;
  isBusiness: boolean = false;
  showPopup = false;
  totalObservedPeriodCalc: number = 0;
  numberOfPastIncidents: number = 0;
  hovering = false;
  hoverTimeout: any;
  tableData: any;
  buName: any;
  pieOptions: any;
  totalSegments: number = 10;
  filledSegments: number = 5;
  segments: { isFilled: boolean; height: string }[] = [];
  private segmentHeights: number[] = [1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6];
  totalAssetCount: number = 0;
  gaugeMetrics: any;
  cardMetrics: any;
  preControl: any;
  postControl: any;
  assetWiseData: any;
  guageOption!: any;
  csrValue = 0.04;
  rarocValue = 3.4;
  rarosiValue = 0.26;
  rosiValue = 66;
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
  businessUnits: any[] = [];
  items: any[] = [];

  constructor(
    private loaderService: LoaderService,
    private commonService: CommonService,
    private themeSeverice: ThemeService,
    private messageService: MessageService
  ) {
    this.preControl = {
      labels: ['Critical', 'High', 'Medium', 'Low'],
      datasets: [
        {
          data: [1, 10, 10, 1],
          backgroundColor: ['#ff4136', '#ee8300', '#1275c1', '#197335'],
          hoverBackgroundColor: ['#ff4136', '#ee8300', '#1275c1', '#197335'],
          borderWidth: 0,
        },
      ],
    };
    this.postControl = {
      labels: ['Critical', 'High', 'Medium', 'Low'],
      datasets: [
        {
          data: [0, 1, 6, 15],
          backgroundColor: ['#ff4136', '#ee8300', '#1275c1', '#197335'],
          hoverBackgroundColor: ['#ff4136', '#ee8300', '#1275c1', '#197335'],
          borderWidth: 0,
        },
      ],
    };
    this.guageOption = {
      series: [
        {
          type: 'gauge',
          startAngle: 200,
          endAngle: -20,
          radius: '100%',
          min: 0,
          max: 1,
          splitNumber: 1,
          progress: {
            show: true,
            width: 6,
            itemStyle: {
              color: '#1275C1',
            },
          },
          pointer: {
            show: false,
          },
          axisLine: {
            lineStyle: {
              width: 6,
              color: [[1, '#23232F']],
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
          title: {
            show: false,
          },
          detail: {
            valueAnimation: true,
            width: '10%',
            lineHeight: 10,
            borderRadius: 4,
            offsetCenter: [0, '15%'],
            fontSize: 15,
            fontWeight: 'bolder',
            formatter: '{value}',
            color: this.lightTheme ? '#000' : 'white',
          },
          data: [
            {
              value: 0.4,
            },
          ],
        },
      ],
    };
  }

  ngOnInit(): void {
    this.rosi.value = 33.9;
    this.csr.value = 40;
    this.themeSeverice.themeSubject.subscribe((res: any) => {
      this.lightTheme = res === 'light-theme';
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
        this.initializeDashboard();
      }
    });
    this._subscriptions.push(zoneScannerSub);
  }

  initializeDashboard() {
    this.updateSegments();
    this.getRiskCounts();
    this.intializeValue();
    this.getDashboardData();
    this.getBusinessUnitData();
  }

  getBusinessUnitData() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'getBuisnessData', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.businessUnits = res.payload.map((unit: any) => ({
            ...unit,
            resilienceGauge: this.getGaugeOption(unit.resilienceScore * 100, 100, '%'),
            riskGauge: this.getGaugeOption(unit.riskScore, 1, ''),
          }));
          this.loaderService.hide();
        },
        (error) => {
          this.loaderService.hide();
        }
      );
  }

  intializeValue() {
    this.enterpriseGuage = this.getGaugeOption(19, 100, '%');
    this.enterpriseRisk = this.getGaugeOption(0.38, 1, '');
    this.healthcareGuage = this.getGaugeOption(12, 100, '%');
    this.healthcareRisk = this.getGaugeOption(0.42, 1, '');
    this.digitaleGuage = this.getGaugeOption(28, 100, '%');
    this.digitalRisk = this.getGaugeOption(0.31, 1, '');
    this.insuranceGuage = this.getGaugeOption(22, 100, '%');
    this.insuranceRisk = this.getGaugeOption(0.35, 1, '');
    this.enablingGuage = this.getGaugeOption(35, 100, '%');
    this.enablingRisk = this.getGaugeOption(0.27, 1, '');
    this.analyticsGuage = this.getGaugeOption(41, 100, '%');
    this.analyticsRisk = this.getGaugeOption(0.23, 1, '');
  }

  getDashboardData() {
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'getMasterResult', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        category: 'ORG'
      })
      .subscribe(
        (res: any) => {
          this.totalAssetCount = res?.payload?.totalAsset?.count;
          this.rosi.value = res?.payload?.rosi?.score * 100;
          this.rosi.recommendation = res?.payload?.rosi?.recommendation;
          this.rosi.tooltip = res?.payload?.rosi?.interpretation;
          this.raRosi.value = res?.payload?.raRosi?.score * 100;
          this.raRosi.recommendation = res?.payload?.raRosi?.recommendation;
          this.raRosi.tooltip = res?.payload?.raRosi?.interpretation;
          this.raroc.value = res?.payload?.raRoc?.score * 100;
          this.raroc.recommendation = res?.payload?.raRoc?.recommendation;
          this.raroc.tooltip = res?.payload?.raRoc?.interpretation;
          this.csr.value = res?.payload?.cybersecuritySavingRatio?.score * 100;
          this.npv.value = res?.payload?.npv?.score
          this.valRiskBefore.value = res?.payload?.cyVarBefore?.score
          this.aleBefore.value = res?.payload?.ale?.score
          this.aleBefore.recommendation = res?.payload?.ale?.recommendation;
          this.aleBefore.tooltip = res?.payload?.ale?.interpretation;
          this.aleAfter.value = res?.payload?.alea?.score;
          this.aleAfter.recommendation = res?.payload?.alea?.recommendation;
          this.aleAfter.tooltip = res?.payload?.alea?.interpretation;
          this.totalAssetValue.value = res?.payload?.assetValue?.totalAssetValue
          this.totalSecurityCost.value = res?.payload?.assetValue?.totalSecurityCost
        },
        (err: any) => {
          this.totalAssetCount = 0;
          this.rosi.value = 0;
          this.npv.value = 0;
          this.valRiskBefore.value = 0;
        }
      );
  }

  getRiskCounts() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'getSeverityCountAsset', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          const preControl = res?.payload?.preControl || {};
          const postControl = res?.payload?.postControl || {};
          const mapSeverityData = (
            data: any
          ): { Severity: string; Count: number }[] => {
            return Object.keys(data).map((severity) => ({
              Severity: severity.charAt(0).toUpperCase() + severity.slice(1),
              Count: data[severity]?.asset ?? 0,
            }));
          };
          this.controlsBefore = mapSeverityData(preControl);
          this.controlsAfter = mapSeverityData(postControl);
          this.loaderService.hide();
        },
        (error) => {
          console.error('Error fetching severity counts:', error);
          this.loaderService.hide();
        }
      );
  }

  // formatNumberShort(value: number): string {
  //   if (value === null || value === undefined || isNaN(value)) return '0';
  //   const absValue = Math.abs(value);
  //   if (absValue >= 1_000_000_000) {
  //     return (value / 1_000_000_000).toFixed(2) + ' B';
  //   } else if (absValue >= 1_000_000) {
  //     return (value / 1_000_000).toFixed(2) + ' M';
  //   } else if (absValue >= 1_000) {
  //     return (value / 1_000).toFixed(2) + ' K';
  //   } else {
  //     return value.toString();
  //   }
  // }

  formatNumberShort(value: number): string {
    if (value === null || value === undefined || isNaN(value)) return '0';
    const millionValue = value / 1_000_000;
    return millionValue.toFixed(2) + ' M';
  }

  updateSegments(): void {
    this.totalSegments = 10;
    this.segments = Array.from({ length: this.totalSegments }, (_, i) => {
      const heightIndex = i;
      const heightValue =
        this.segmentHeights[heightIndex] ||
        this.segmentHeights[this.segmentHeights.length - 1];
      return {
        isFilled: i < this.filledSegments,
        height: `${heightValue}vh`,
      };
    });
  }

  getAssetWiseData() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'crqAssetData', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.assetWiseData = res.payload.map((item: any) => ({
            ip: item.HostIP,
            description:
              'This is a demo description of the asset this is a very crucial asset which is important to the organizationvery much',
            assetValue: item.AssetValue,
            npv: item.NPV,
          }));
        },
        (err: any) => {
          this.loaderService.hide();
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error fetching CRQ info.',
          });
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
          startAngle: 90,
          endAngle: -270,
          radius: '100%',
          min: 0,
          max: max,
          progress: {
            show: true,
            width: 3,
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
            borderRadius: 8,
            offsetCenter: [0, '5%'],
            fontSize: 10,
            formatter: unit === '%' ? '{value} %' : '{value}',
            color: this.lightTheme ? '#000' : 'white',
          },
          data: [{ value }],
        },
      ],
    };
  }

  getProgressForBeforeSeverity(count: number): number {
    if (!this.totalAssetCount) return 0;
    return Math.round((count / this.totalAssetCount) * 100);
  }

  getProgressForAfterSeverity(count: number): number {
    if (!this.totalAssetCount) return 0;
    return Math.round((count / this.totalAssetCount) * 100);
  }

  getSeverityColorClass(severity: string): string {
    switch (severity) {
      case 'Critical':
        return 'progress-red';
      case 'High':
        return 'progress-orange';
      case 'Medium':
        return 'progress-blue';
      case 'Low':
        return 'progress-green';
      default:
        return '';
    }
  }

  getSafeProgressValue(value: string | number | null): number {
    const num = Number(value);
    if (isNaN(num) || value === null) {
      return 0;
    }
    return Math.max(0, Math.min(num, 100));
  }

  getProgressSeverityColorClass(score: number): string {
    if (score >= 70 && score <= 100) {
      return 'progress-green';
    } else if (score >= 50 && score < 70) {
      return 'progress-blue';
    } else if (score >= 30 && score < 50) {
      return 'progress-orange';
    } else if (score >= 0 && score < 30) {
      return 'progress-red';
    } else {
      return '';
    }
  }

  getRecommendationTail(rec: string): string {
    const parts = rec.split(',');
    return parts.length > 1 ? parts.slice(1).join(',').trim() : rec;
  }

  formatHours(hours: number): string {
    if (!hours || isNaN(hours)) return '00:00:00';
    const totalSeconds = Math.floor(hours * 3600);
    const h = Math.floor(totalSeconds / 3600)
      .toString()
      .padStart(2, '0');
    const m = Math.floor((totalSeconds % 3600) / 60)
      .toString()
      .padStart(2, '0');
    const s = (totalSeconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  }

  onSearch(): void {
    if (this.ipAddress && this.ipAddress.trim() !== '') {
      this.totalAssets.label = 'Assets';
      this.totalYear.label = 'Year';
      this.totalObservedPeriod.label = 'Observed Period';
      this.totalAssetValue.label = 'Asset Value';
      this.cpre.label = 'CPRE (Cyber Protection Risk Exposure)';
      // this.fetchRiskMetrics(this.ipAddress.trim());
      // this.getIpCrqInfo(this.ipAddress.trim());
    } else {
      // this.initializeTimeBased();
    }
  }

  clearSearch(): void {
    this.ipAddress = '';
    this.isIpFiltered = false;
    // this.initializeTimeBased();
  }

  formatValue(value: number): string {
    return value % 1 === 0
      ? value.toFixed(0)
      : Math.trunc(value * 100) / 100 + '';
  }

  showPreRiskModal(risk: string) {
    this.selectedRiskTitle = `Assets with ${risk} Risk [Pre - Control]`;
    this.listData = [];
    this.totalRecords = 0;
    this.fetchRiskSeverity(risk.toLocaleLowerCase(), 'pre');
    this.displayModal = true;
  }

  showPostRiskModal(risk: string) {
    this.selectedRiskTitle = `Assets with ${risk} Risk [Post - Control]`;
    this.listData = [];
    this.totalRecords = 0;
    this.fetchRiskSeverity(risk.toLocaleLowerCase(), 'post');
    this.displayModal = true;
  }

  onPageChange(event: any) {
    let currentPage = this.pageNumber;
    let currentPageSize = this.pageSize;
    this.pageNumber = event.first / event.rows + 1;
    this.pageSize = event.rows;
    if (this.pageNumber !== currentPage || this.pageSize !== currentPageSize) {
    }
  }

  fetchRiskSeverity(riskLevel: string, scoreType: string): void {
    this.loaderService.show();
    const params = { riskLevel: riskLevel, scoreType: scoreType };
    this.commonService
      .commonApiMethod('crqUrl', 'GET', 'riskSeverity', params)
      .subscribe(
        (res) => {
          const data = res.payload.data;
          const tableData = data.map(
            (item: { [x: string]: any; HostIP: any; SLE: any }) => ({
              ip: item.HostIP,
              weightedRisk: item['Weighted Cyber Risk'],
              sle: item.SLE,
            })
          );
          this.totalRecords = tableData.length;
          this.listData = tableData;
          this.loaderService.hide();
        },
        (err: any) => {
          this.loaderService.hide();
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error fetching Risk Severity.',
          });
        }
      );
  }

  showBuisnessPage(buName: any) {
    this.isBusiness = true;
    this.buName = buName;

    this.items = [
      {
        label: 'Dashboard',
        command: () => this.hideBuisnessPage()
      },
      {
        label: buName
      }
    ];
  }

  hideBuisnessPage() {
    this.isBusiness = false;
    this.items = [];
  }


  ngOnChanges(changes: SimpleChanges): void {
    if (changes['filledSegments'] || changes['totalSegments']) {
      this.updateSegments();
    }
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
