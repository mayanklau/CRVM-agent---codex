import { Component, AfterViewInit, ElementRef, ViewChild, OnInit} from '@angular/core';
import { LoaderService } from '../../../services/loader.service';
import { CommonService } from '../../../services/common.service';
import { HttpClient } from '@angular/common/http';
import { MessageService } from 'primeng/api';
import { ThemeService } from '../../../services/theme.service';
import { Subscription } from 'rxjs';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { CrqFlowPopupComponent } from '../crq-flow-popup/crq-flow-popup.component';

interface MetricData {
  label: string;
  full?:string;
  value: any;
  tooltip: string;
  recommendation?: string;
}

@Component({
  selector: 'app-asset-risk-monitor',
  templateUrl: './asset-risk-monitor.component.html',
  styleUrl: './asset-risk-monitor.component.scss',
})
export class AssetRiskMonitorComponent implements OnInit {
  riskScore: MetricData = {
    label: 'Quantitative Risk Score',
    value: 6.9,
    tooltip: 'Moderate risk : Monitor/consider controls',
    recommendation: 'The risk is manageable but should be monitored for potential escalation. Review controls for gaps and consider incremental improvements',
  };

  resilience: MetricData = {
    label: 'Average Resilience Score',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  roiIndex: MetricData = {
    label: 'Average Security ROI Index',
    full: '(Return on Investment)',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  opImpact: MetricData = {
    label: 'Operational Impact',
    value: null,
    tooltip: 'Major operational disruption (e.g., production halt)',
    recommendation: 'Reduce RTO/RPO: Target RTO <12h and RPO <2h to cut impact to 19.2 hours',
  };

  resistanceStrength: MetricData = {
    label: 'Resistance Strength',
    value: 8,
    tooltip: 'Some defenses but not foolproof',
    recommendation: 'Boost to >85% by improving ThreatProtectionLevel (TPL) or reducing AssetReachability',
  };

  ccei: MetricData = {
    label: 'CCEI (Cyber Control Cost Efficiency Index)',
    value: null,
    tooltip: 'Inefficient',
    recommendation: 'Poor ROI. Reassess control effectiveness or implementation strategy.',
  };

  rrScore: MetricData = {
    label: 'Reduced Risk Score',
    value: 0.27,
    tooltip: 'Threats are well-managed, controls are strong.',
    recommendation: 'Maintain controls monitor quarterly',
  };

  cpre: MetricData = {
    label: 'Exposed Risk',
    value: 1.6,
    tooltip: '',
    recommendation: '',
  };

  wcr: MetricData = {
    label: 'WCR (Weighted Cyber Risk)',
    value: 0.48,
    tooltip: '',
    recommendation: '',
  };

  aro:MetricData = {
    label: 'ARO',
    full:'Annual Rate of Occurence',
    value: 2.0,
    tooltip: 'Low frequency but attack still possible',
    recommendation: 'Monitor semi-annually and prepare fallback plan',
  }

  breachProbability:MetricData = {
    label: 'Cybersecurity Breach probability',
    value: 15,
    tooltip: 'Moderate Risk',
    recommendation: 'Review security policies, patch vulnerabilities, and enhance monitoring',
  }

  ipAddress: string = '';
  isIpFiltered: boolean = false;
  isFocused: boolean = false;
  isHovered: boolean = false;
  globalMttc: string = '01:23:45';
  globalMttd: string = '00:43:23';
  globalMttr: string = '01:21:56';
  zoneId: number = 1;
  scannerId: number = 1;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  topMetrics: any[] = [];
  riskVsScoiData: any;
  riskVsScoiOptions: any;
  sieOverTimeData: any;
  sieOverTimeOptions: any;
  resilienceByCategoryData: any;
  resilienceByCategoryOptions: any;
  threatMetrics: any;
  radarChartOptions: any;
  barChartData:any;
  barOptions: any;
  tableData: any;
  avgRiskGuageOption: any;
  avgRiskScore:any;
  reducedRiskGuageOption: any;
  reducedRiskScore:any;
  lightTheme: boolean = false;
  businessUnitsData:any;
  ref!: DynamicDialogRef;
  categoryOptions: any[]=[];
  selectedCategory: any;

  constructor(
    private loaderService: LoaderService,
    private commonService: CommonService,
    private http: HttpClient,
    private messageService: MessageService,
    private themeService: ThemeService,
    private dialogService: DialogService
  ) {

    this.avgRiskScore = (this.riskScore?.value ?? 0);
    this.reducedRiskScore = (this.rrScore?.value ?? 0) * 100;
    const categories = ['Infra', 'App', 'Network', 'Cloud', 'Endpoint'];

    this.riskVsScoiData = {
      datasets: [
        {
          label: 'Assets',
          data: [
            { x: 8, y: 70, r: 10, asset: 'Asset A', sie: 90 },
            { x: 5, y: 55, r: 10, asset: 'Asset B', sie: 60 },
            { x: 3, y: 40, r: 10, asset: 'Asset C', sie: 30 },
            { x: 7, y: 65, r: 10, asset: 'Asset D', sie: 80 },
            { x: 6, y: 50, r: 10, asset: 'Asset E', sie: 45 },
          ],
          backgroundColor: (d: any) =>
            `rgba(${255 - d.raw.sie}, 100, ${d.raw.sie}, 0.6)`,
        },
      ],
    };

    this.barOptions = {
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
            barPercentage: 0.6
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

    this.barChartData = {
      labels: [],
      datasets: [
        {
          label: 'RTO (hr)',
          backgroundColor: '#1275c1',
          data: [],
          barThickness: 10,
          borderRadius: 6
        },
        {
          label: 'Operational Impact',
          backgroundColor: '#33333e',
          data: [],
          barThickness: 10,
          borderRadius: 6
        }
      ]
    };

    this.tableData = [
      {
        name: 'Server',
        rtoMetric: '2 hr',
        bi: '9',
        optMetric: '8'
      },
      {
        name: 'Endpoint',
        rtoMetric: '4 hr',
        bi: '6',
        optMetric: '7'
      },
      {
        name: 'Application',
        rtoMetric: '1 hr',
        bi: '10',
        optMetric: '9'
      },
      {
        name: 'Infra',
        rtoMetric: '3 hr',
        bi: '8',
        optMetric: '6'
      },
      {
        name: 'Data',
        rtoMetric: '5 hr',
        bi: '10',
        optMetric: '10'
      },
      {
        name: 'Security',
        rtoMetric: '2 hr',
        bi: '9',
        optMetric: '9'
      }
    ];

    this.riskVsScoiOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        tooltip: {
          callbacks: {
            label: (context: any) => {
              const { x, y, asset, sie } = context.raw;
              return `${asset}: Risk Score ${x}, SCOI ${y}, SIE ${sie}`;
            },
          },
        },
        legend: { display: false },
      },
      scales: {
        x: { title: { display: true, text: 'Risk Score' }, min: 0, max: 10 },
        y: { title: { display: true, text: 'SCOI' }, min: 0, max: 100 },
      },
    };

    this.sieOverTimeData = {
      labels: ['Q1', 'Q2', 'Q3', 'Q4'],
      datasets: [
        {
          label: 'Asset A',
          data: [90, 85, 80, 75],
          borderColor: '#b26100',
          fill: false,
        },
        {
          label: 'Asset B',
          data: [60, 65, 63, 68],
          borderColor: '#1d8583',
          fill: false,
        },
      ],
    };

    this.sieOverTimeOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
          labels: {
            color: '#8a8a9b',
            font: {
              family: '"ey_interstate", sans-serif',
              size: (2 * window.innerHeight) / 100,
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

    this.resilienceByCategoryData = {
      labels: categories,
      datasets: [
        {
          label: 'Resilience Score',
          backgroundColor: '#1275c1',
          data: [85, 70, 75, 60, 80],
          barThickness: 3,
          borderRadius: 6,
        },
      ],
    };
    this.resilienceByCategoryOptions = {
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
    };

    this.threatMetrics = {
      labels: [
        'Threat Impact Score',
        'Threat Exposure Score',
        'Asset Criticality Index',
        'ResilienceScore',
        'Threat Protection Level',
      ],
      datasets: [
        {
          label: 'Threat Metrics',
          data: [],
          backgroundColor: 'rgba(18, 117, 193, 0.3)',
          borderColor: '#1275c1',
          pointBackgroundColor: '#1275c1',
          pointBorderColor: '#fff',
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: '#1275c1',
          borderWidth: 2,
        },
      ],
    };

    this.radarChartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        r: {
          min: 0,
          max: 1,
          ticks: {
            stepSize: 0.2,
            color: '#888',
            backdropColor: 'transparent',
          },
          grid: {
            color: '#444',
          },
          pointLabels: {
            color: '#a1a1aa',
            font: {
              size: 10,
            },
          },
        },
      },
      plugins: {
        legend: {
          display: false,
        },
      },
    };
  }

  private _subscriptions: Subscription[] = [];

  ngOnInit(): void {
     let themeSub = this.themeService.themeSubject.subscribe((res: any) => {
      this.lightTheme = res === 'light-theme';
      this.setAvgRiskScore();
      this.setReducedRiskScore();
    });
    this._subscriptions.push(themeSub);
    this.getCategories();
    this.getBusinessRiskExposure();
  }

  get resistanceStrengthPercentage(): number {
    return this.resistanceStrength?.value != null ? this.resistanceStrength.value * 100 : 0;
  }

  set resistanceStrengthPercentage(val: number) {
    if (this.resistanceStrength) {
      this.resistanceStrength.value = val / 100;
    }
  }

setAvgRiskScore() {
  const globalAvgRiskScore = Number(this.avgRiskScore ?? 0);
  const percentage = globalAvgRiskScore /10;

  const dark = '#23232f';
  let activeColor = dark;
  let colorRanges: [number, string][];

  if (percentage <= 0.25) {
    activeColor = this.getCssVariableValue('--blue-500');
    colorRanges = [
      [0.25, activeColor],
      [0.5, dark],
      [0.75, dark],
      [1, dark],
    ];
  } else if (percentage <= 0.5) {
    activeColor = this.getCssVariableValue('--green-100');
    colorRanges = [
      [0.25, dark],
      [0.5, activeColor],
      [0.75, dark],
      [1, dark],
    ];
  } else if (percentage <= 0.75) {
    activeColor = this.getCssVariableValue('--orange-300');
    colorRanges = [
      [0.25, dark],
      [0.5, dark],
      [0.75, activeColor],
      [1, dark],
    ];
  } else {
    activeColor = this.getCssVariableValue('--red-500');
    colorRanges = [
      [0.25, dark],
      [0.5, dark],
      [0.75, dark],
      [1, activeColor],
    ];
  }

  this.avgRiskGuageOption = {
    backgroundColor: 'transparent',
    series: [
      {
        type: 'gauge',
        min: 0,
        max: 10,
        startAngle: 180,
        endAngle: 0,
        center: ['50%', '80%'],
        radius: '160%',
        axisLine: {
          lineStyle: {
            width: 11,
            color: colorRanges,
          },
        },
        pointer: {
          icon: 'path://M0,-20 L5,0 L0,5 L-5,0 Z',
          width: 6,
          length: '75%',
          offsetCenter: [0, '-4%'],
          itemStyle: {
            color: '#888',
          },
        },
        anchor: {
          show: true,
          showAbove: true,
          size: 10,
          offsetCenter: [0, '-4%'],
          itemStyle: {
            color: '#888',
            borderWidth: 2,
            borderColor: '#333',
          },
        },
        axisTick: { show: false },
        splitLine: { show: false },
        axisLabel: { show: false },
        title: { show: false },
        detail: { show: false },
        data: [{ value: globalAvgRiskScore }],
      },
    ],
  };
}

setReducedRiskScore() {
  const value = Number(this.reducedRiskScore ?? 0);
  const percentage = value / 100;

  const dark = '#23232f';
  let activeColor = dark;

  let colorRanges: [number, string][];

  if (percentage <= 0.25) {
    activeColor = this.getCssVariableValue('--blue-700'); // low
    colorRanges = [
      [0.25, activeColor],
      [0.5, dark],
      [0.75, dark],
      [1, dark],
    ];
  } else if (percentage <= 0.5) {
    activeColor = this.getCssVariableValue('--green-400'); // medium
    colorRanges = [
      [0.25, dark],
      [0.5, activeColor],
      [0.75, dark],
      [1, dark],
    ];
  } else if (percentage <= 0.75) {
    activeColor = this.getCssVariableValue('--orange-400'); // high
    colorRanges = [
      [0.25, dark],
      [0.5, dark],
      [0.75, activeColor],
      [1, dark],
    ];
  } else {
    activeColor = this.getCssVariableValue('--red-800'); // critical
    colorRanges = [
      [0.25, dark],
      [0.5, dark],
      [0.75, dark],
      [1, activeColor],
    ];
  }

  this.reducedRiskGuageOption = {
    backgroundColor: 'transparent',
    series: [
      {
        type: 'gauge',
        min: 0,
        max: 100,
        startAngle: 180,
        endAngle: 0,
        center: ['50%', '80%'],
        radius: '160%',

        axisLine: {
          lineStyle: {
            width: 11,
            color: colorRanges,
          },
        },

        pointer: {
          icon: 'path://M0,-20 L5,0 L0,5 L-5,0 Z',
          width: 6,
          length: '75%',
          offsetCenter: [0, '-4%'],
          itemStyle: {
            color: '#888',
          },
        },
        anchor: {
          show: true,
          showAbove: true,
          size: 10,
          offsetCenter: [0, '-4%'],
          itemStyle: {
            color: '#888',
            borderWidth: 2,
            borderColor: '#333',
          },
        },
        axisTick: { show: false },
        splitLine: { show: false },
        axisLabel: { show: false },
        title: { show: false },
        detail: { show: false },
        data: [{ value }],
      },
    ],
  };
}


  getCssVariableValue(variableName: string): string {
    return getComputedStyle(document.documentElement)
      .getPropertyValue(variableName)
      .trim();
  }

onCategoryChange(event: any) {
  this.getDashboardData();
}

  getCategories() {
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'crqGetCategories', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          const categories: string[] = res.payload.map((item:any) => item.category);
          this.categoryOptions = categories;
          this.selectedCategory = this.categoryOptions[0];
          this.getDashboardData();
        },
        (err: any) => {

        }
      );
  }

  getDashboardData() {
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'mainDashboardData', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        category: this.selectedCategory
      })
      .subscribe(
        (res: any) => {
          this.riskScore.value = res?.payload?.riskScore?.score;
          this.riskScore.tooltip = res?.payload?.riskScore?.interpretation;
          this.riskScore.recommendation = res?.payload?.riskScore?.recommendation;

          this.breachProbability.value = Math.round((res?.payload?.cybersecurityBreachProbability?.score ?? 0) * 100);
          this.breachProbability.tooltip = res?.payload?.cybersecurityBreachProbability?.interpretation;
          this.breachProbability.recommendation = res?.payload?.cybersecurityBreachProbability?.recommendation;

          this.opImpact.value = res?.payload?.operationalImpact?.score;
          this.opImpact.tooltip = res?.payload?.operationalImpact?.interpretation;
          this.opImpact.recommendation = res?.payload?.operationalImpact?.recommendation;

          this.resistanceStrength.value = res?.payload?.resistanceStrength?.score;
          this.resistanceStrength.tooltip = res?.payload?.resistanceStrength?.interpretation;
          this.resistanceStrength.recommendation = res?.payload?.resistanceStrength?.recommendation;

        },
        (err: any) => {

        }
      );
  }

    formatNumberShort(value: number): string {
    if (value === null || value === undefined || isNaN(value)) return '0';
    const millionValue = value / 1_000_000;
    return millionValue.toFixed(2) + ' M';
  }

    openCrqPopup(cardData: any) {
      this.ref = this.dialogService.open(CrqFlowPopupComponent, {
        header: `Simulation for ${cardData} Calculation`,
        width: '40%',
        styleClass: 'custom-crq-popup',
        data: {
          card: cardData
        },
      });
    }

  getBusinessRiskExposure() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'businessRiskExposure', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res) => {
          const data = res.payload
          const businessUnits: [] = data.map((item:any) => item.businessUnit);
          const rtoArray: number[] = data.map((item:any) => Number(parseFloat(item.RTO).toFixed(2)));
          const opIpmact: number[] = data.map((item:any) => Number(parseFloat(item.operationalImpact).toFixed(2)));
          this.initializeBuGraph(businessUnits,rtoArray,opIpmact)
          this.businessUnitsData = res.payload.map((item:any) => ({
            name: item.businessUnit,
            rtoMetric: parseFloat(item.RTO).toFixed(2),
            optMetric: item.operationalImpact,
            bi: parseFloat(item.impactHour).toFixed(2),
          }));
          this.loaderService.hide();
        },
        (err: any) => {
          // error block
          this.loaderService.hide();
        },
        () => {}
      );
  }

  initializeBuGraph(labels:any,rto:any,opImpact:any){
      this.barChartData = {
      labels: labels,
      datasets: [
        {
          label: 'RTO (hr)',
          backgroundColor: '#1275c1',
          data: rto,
          barThickness: 10,
          borderRadius: 6
        },
        {
          label: 'Operational Impact',
          backgroundColor: '#33333e',
          data: opImpact,
          barThickness: 10,
          borderRadius: 6
        }
      ]
    };
  }

  getRecommendationTail(rec: string): string {
    const parts = rec.split(',');
    return parts.length > 1 ? parts.slice(1).join(',').trim() : rec;
  }

  getDelta(
    current: number,
    previous: number
  ): { direction: 'up' | 'down' | 'neutral'; percentChange: number } {
    if (previous === 0) return { direction: 'neutral', percentChange: 0 };
    const percentChange = ((current - previous) / previous) * 100;
    if (percentChange > 0) return { direction: 'up', percentChange };
    if (percentChange < 0) return { direction: 'down', percentChange };
    return { direction: 'neutral', percentChange: 0 };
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
      this.riskScore.label = 'Risk Score';
      this.resilience.label = 'Resilience';
      this.roiIndex.label = 'Security ROI Index';
      // this.fetchRiskMetrics(this.ipAddress.trim());
    } else {
      this.resetLabels();
      // this.fetchRiskMetrics();
    }
  }

  clearSearch(): void {
    this.ipAddress = '';
    this.isIpFiltered = false;
    this.resetLabels();
    // this.fetchRiskMetrics();
  }

  resetLabels() {
    this.riskScore.label = 'Average Risk Score';
    this.resilience.label = 'Average Resilience';
    this.roiIndex.label = 'Average Security ROI Index';
  }
}

