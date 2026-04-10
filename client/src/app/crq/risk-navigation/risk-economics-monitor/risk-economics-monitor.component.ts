import {
  Component,
  AfterViewInit,
  ElementRef,
  ViewChild,
  OnInit,
} from '@angular/core';
import * as d3 from 'd3';
import { ChartData, ChartOptions } from 'chart.js';
import { LoaderService } from '../../../services/loader.service';
import { CommonService } from '../../../services/common.service';
import { HttpClient } from '@angular/common/http';
import { scan, Subscription } from 'rxjs';
import { MessageService } from 'primeng/api';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { colorMappingVulnerability, colorMappingBorder } from '../../../rbvm/shared/constants/colorMapping';
import { CrqFlowPopupComponent } from '../crq-flow-popup/crq-flow-popup.component';

interface MetricData {
  label: string;
  value: any | null;
  tooltip: string;
  full?:string;
  recommendation?: string;
}


@Component({
  selector: 'app-risk-economics-monitor',
  templateUrl: './risk-economics-monitor.component.html',
  styleUrl: './risk-economics-monitor.component.scss',
})
export class RiskEconomicsMonitorComponent implements OnInit {

  rosi: MetricData = {
    label: 'ROSI',
    full: '(Return on Security Investment)',
    value: 0,
    tooltip: 'Current security spend does not generate positive ROI in the short term.',
    recommendation: 'Target controls that reduce SecurityCost without compromising ALEA',
  };

  raRosi: MetricData = {
    label: 'RaROSI',
    full: '(Risk-adjusted ROSI)',
    value: 20,
    tooltip: 'Controls are not efficient enough (low TPL) to justify costs.',
    recommendation: 'Controls are not cost-effective after risk adjustment. Replace or redesign controls.',
  };

  cpre:MetricData = {
    label: 'CPRE',
    full:'(Cyber Protection Risk Exposure)',
    value: 2.0,
    tooltip: 'Reflects residual financial risk after controls,controls are effective, but not eliminating all risk',
    recommendation: 'Reduce Vulnerabilites , if vulnerabilities increase, CPRE rises',
  }

  raroc: MetricData = {
    label: 'RAROC',
    full: '(Risk-Adjusted Return on Capital)',
    value: null,
    tooltip: 'Capital is not being used efficiently for risk mitigation.',
    recommendation: 'Invest in higher-return controls or alternative risk-transfer methods (e.g., insurance).',
  };

  cyRaroc: MetricData = {
    label: 'Average CyRAROC',
    full: '(Cyber Risk-adjusted Return on Capital)',
    value: null,
    tooltip: 'Poor investment outcome under real-world threat pressure',
    recommendation: 'Improve controls & reduce complexity or reconsider spend',
  };

  economicCapital: MetricData = {
    label: 'Economic Capital',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  csr: MetricData = {
    label: 'CSR',
    value: null,
    tooltip: 'For every $1 spent on compensatory controls, $0.47 is saved annually in reduced losses',
    recommendation: 'Target ratio >1.0 for high ROI (e.g., by reducing control costs or increasing ALE savings)',
    full: '(Cybersecurity Savings Ratio)'
  };

  sie: MetricData = {
    label: 'Average SIE',
    full: '(Security Investment Efficiency)',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  npv: MetricData = {
    label: 'NPV',
    value: null,
    tooltip: 'Investments are costly upfront but aim for long-term resilience',
    recommendation: 'If ALE savings over 5 years > NPV, the investment is justified',
    full: '(Net Present Value)',
  };

  valRiskBefore: MetricData = {
    label: 'Cybersecurity Value-at-Risk (Before)',
    value: null,
    tooltip: 'High exposure - >15% of asset value',
    recommendation: 'Critical financial risk. Reduce exposure via strict controls',
  };

  valRiskAfter: MetricData = {
    label: 'Cybersecurity Value-at-Risk (After)',
    value: null,
    tooltip: 'Moderate exposure - 5-15% of asset value',
    recommendation: 'Significant potential loss. Implement risk transfer (e.g., cyber insurance)',
  };

  aleBefore: MetricData = {
    label: 'Annualized Loss Expectancy Before',
    value: null,
    tooltip: 'Needs mitigation - 5-20% of asset value',
    recommendation: 'Moderate financial exposure. Implement cost-effective controls (e.g., backups, redundancy)',
  };
  
  aleAfter: MetricData = {
    label: 'Annualized Loss Expectancy After',
    value: null,
    tooltip: 'Acceptable risk - <5% of asset value',
    recommendation: 'Low financial impact annually. Maintain existing security posture',
  };

  resistanceStrengthPercentage:any= 6;
  totalEconomicCapital: string = '';
  totalSecurityCost: string = '';
  totalCapitalSecuruty: string = '';
  totalCompensatoryControlNumbers: number = 0;
  totalCompensatoryControlAmount: string = '';
  totalNumberOfPastIncidents: number = 0;

  ipAddress: string = '';
  isIpFiltered: boolean = false;
  isFocused: boolean = false;
  isHovered: boolean = false;
  zoneId: number = 1;
  scannerId: number = 1;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  previousScanRefNumber: any;
  private _subscriptions: Subscription[] = [];
  probabilityImpactData: any;
  bubbleChartOptions: any;
  stackedBarOptions: any;
  stackedBardata: any;
  pieData: any;
  pieOptions: any;
  lineData: any;
  lineOptions: any;
  barOptions: any;
  cyVarValues: any;
  ref!: DynamicDialogRef;
  categoryOptions: any[]=[];
  selectedCategory: any;


  constructor(
    private loaderService: LoaderService,
    private commonService: CommonService,
    private http: HttpClient,
    private messageService: MessageService,
    private dialogService: DialogService
  ) {
    const probImpactData = [
      { Threat: 'Ransomware', Control: 'Backup & Recovery', Score: 9 },
      { Threat: 'Credential Theft', Control: 'MFA', Score: 5 },
      { Threat: 'Phishing', Control: 'Email Filtering', Score: 7 },
      { Threat: 'Zero Day', Control: 'EDR', Score: 6 },
      { Threat: 'Supply Chain', Control: 'Third Party Risk Mgmt', Score: 4 },
      { Threat: 'Insider Threat', Control: 'UEBA', Score: 3 },
      { Threat: 'AI-Powered Attack', Control: 'Anomaly Detection', Score: 6 },
    ];

    this.cyVarValues = {
      labels: ['Before', 'After'],
      datasets: [
        {
          label: 'Cyvar Comparison',
          data: [40, 65], 
          backgroundColor: '#1275C1',
          barThickness: 3,
          borderRadius: 6
        }
      ]
    };

    this.barOptions = {
      indexAxis: 'y',
      plugins: {
        legend: {
          display: false,
          color: '#8a8a9b',
          font: {
            family: '"ey_interstate", sans-serif',
            size: (2 * window.innerHeight) / 100,
            weight: 500,
          },
        },
      },
      onHover: function (event: any, chartElement: any) {
        const point = chartElement.length;
        event.native.target.style.cursor = point ? 'pointer' : 'default';
      },
      scales: {
        x: {
          grid: {
            display: false,
            drawBorder: false,
          },
          ticks: {
            color: '#8a8a9b',
            font: {
              family: '"ey_interstate", sans-serif',
              size: (2 * window.innerHeight) / 100,
              weight: 500,
            },
          },
        },
        y: {
          grid: {
            display: false,
            drawBorder: false,
          },
          ticks: {
            color: '#8a8a9b',
            font: {
              family: '"ey_interstate", sans-serif',
              size: (2 * window.innerHeight) / 100,
              weight: 500,
            },
          },
        },
      },
    };

    this.probabilityImpactData = {
      datasets: probImpactData.map((item, index) => ({
        label: item.Threat,
        data: [
          {
            x: item.Score,
            y: index + 1,
            r: 10,
            threat: item.Threat,
            control: item.Control,
          },
        ],
        backgroundColor: 'rgba(18, 117, 193, 0.5)',
        borderColor: '#1275c1',
      })),
    };

    this.bubbleChartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          title: {
            display: false,
            text: 'Effectiveness Score',
          },
          min: 0,
          max: 10,
        },
        y: {
          title: {
            display: false,
            text: 'Threats',
          },
          ticks: {
            stepSize: 1,
            callback: (value: number) =>
              probImpactData[value - 1]?.Threat || '',
          },
          min: 0,
          max: probImpactData.length + 1,
        },
      },
      plugins: {
        tooltip: {
          callbacks: {
            label: (context: any) => {
              const d = context.raw;
              return `${d.threat} (${d.control}): ${d.x}/10`;
            },
          },
        },
        legend: {
          display: false,
        },
      },
    };

    this.stackedBardata = {
      labels: [],
      datasets: [
        {
          type: 'bar',
          label: 'CyRAROC',
          backgroundColor: colorMappingVulnerability['High'],
          borderColor: colorMappingBorder['High'],
          barThickness: 40,
          borderWidth: 1,
          data: [],
        },
        {
          type: 'bar',
          label: 'RaROC',
          backgroundColor: colorMappingVulnerability['High'],
          borderColor: colorMappingBorder['High'],
          barThickness: 40,
          borderWidth: 1,
          data: [],
        },
        {
          type: 'bar',
          label: 'RaROSI',
          backgroundColor: colorMappingVulnerability['Medium'],
          borderColor: colorMappingBorder['Medium'],
          barThickness: 40,
          borderWidth: 1,
          data: [],
        },
        {
          type: 'bar',
          label: 'ROSI',
          backgroundColor: colorMappingVulnerability['Low'],
          borderColor: colorMappingBorder['Low'],
          barThickness: 40,
          borderWidth: 1,
          data: [],
        },
      ],
    };

    this.stackedBarOptions = {
      maintainAspectRatio: false,
      aspectRatio: 0.8,
      plugins: {
        tooltip: {
          mode: 'index',
          intersect: false,
        },
        legend: {
          display: false,
        },
      },
      scales: {
        x: {
          title: {
            display: true,
            text: 'Business units',
          },
          stacked: true,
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
          title: {
            display: true,
            text: 'Metrics',
          },
          stacked: true,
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

    this.pieData = {
      labels: [],
      datasets: [
        {
          data: [],
          backgroundColor: [
            colorMappingVulnerability['Critical'],
            colorMappingVulnerability['High'],
            colorMappingVulnerability['Medium'],
            colorMappingVulnerability['Low'],
            colorMappingVulnerability['Negligible']
          ],
          hoverBackgroundColor: [
            colorMappingVulnerability['Critical'],
            colorMappingVulnerability['High'],
            colorMappingVulnerability['Medium'],
            colorMappingVulnerability['Low'],
            colorMappingVulnerability['Negligible']
          ],
          borderColor: [
            colorMappingBorder['Critical'],
            colorMappingVulnerability['High'],
            colorMappingBorder['Medium'],
            colorMappingBorder['Low'],
            colorMappingVulnerability['Negligible']
          ],
          borderWidth: 1,
        },
      ],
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
  }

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
        this.getCategories();
      }
    });
    this._subscriptions.push(zoneScannerSub);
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
          console.log(categories)
         
        },
        (err: any) => {

        }
      );
  }


  getDashboardData() {
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'getMasterResult', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        category: this.selectedCategory
      })
      .subscribe(
        (res: any) => {
          this.aleBefore.value = res?.payload?.ale?.score;
          this.aleBefore.tooltip = res?.payload?.ale?.interpretation;
          this.aleBefore.recommendation = res?.payload?.ale?.recommendation;

          this.aleAfter.value = res?.payload?.alea?.score;
          this.aleAfter.tooltip = res?.payload?.alea?.interpretation;
          this.aleAfter.recommendation = res?.payload?.alea?.recommendation;

          this.valRiskBefore.value = res?.payload?.cyVarBefore?.score;
          this.valRiskBefore.tooltip = res?.payload?.cyVarBefore?.interpretation;
          this.valRiskBefore.recommendation = res?.payload?.cyVarBefore?.recommendation;

          this.valRiskAfter.value = res?.payload?.cyVarAfter?.score;
          this.valRiskAfter.tooltip = res?.payload?.cyVarAfter?.interpretation;
          this.valRiskAfter.recommendation = res?.payload?.cyVarAfter?.recommendation;

          this.rosi.value = res?.payload?.rosi?.score * 100;
          this.rosi.tooltip = res?.payload?.rosi?.interpretation;
          this.rosi.recommendation = res?.payload?.rosi?.recommendation;

          this.raRosi.value = res?.payload?.raRosi?.score * 100;
          this.raRosi.tooltip = res?.payload?.raRosi?.interpretation;
          this.raRosi.recommendation = res?.payload?.raRosi?.recommendation;

          this.raroc.value = res?.payload?.raRoc?.score * 100;
          this.raroc.tooltip = res?.payload?.raRoc?.interpretation;
          this.raroc.recommendation = res?.payload?.raRoc?.recommendation;

          this.cpre.value = res?.payload?.cpre?.score;
          this.cpre.tooltip = res?.payload?.cpre?.interpretation;
          this.cpre.recommendation = res?.payload?.cpre?.recommendation;

          this.csr.value = res?.payload?.cybersecuritySavingRatio?.score * 100;
          this.csr.tooltip = res?.payload?.cybersecuritySavingRatio?.interpretation;
          this.csr.recommendation = res?.payload?.cybersecuritySavingRatio?.recommendation;

          this.npv.value = res?.payload?.npv?.score;
          this.npv.tooltip = res?.payload?.npv?.interpretation;
          this.npv.recommendation = res?.payload?.npv?.recommendation;

        },
        (err: any) => {

        }
      );
  }

onCategoryChange(event: any) {
  this.getDashboardData();
}


  getAllCrqInfo() {
    this.loaderService.show;
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'getCrqAllInfo', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.totalEconomicCapital = Number(
            res.payload?.[0]?.EconomicCapital ?? 0
          ).toLocaleString('en-US');
          this.totalSecurityCost = Number(
            res.payload?.[0]?.SecurityCost ?? 0
          ).toLocaleString('en-US');
          this.totalCapitalSecuruty = Number(
            res.payload?.[0]?.CapitalSecurity ?? 0
          ).toLocaleString('en-US');
          this.totalCompensatoryControlAmount = Number(
            res.payload?.[0]?.CompensatoryControlAmount ?? 0
          ).toLocaleString('en-US');
          this.totalCompensatoryControlNumbers =
            res.payload?.[0]?.TotalCompensatoryControlNumbers ?? 0;
          this.totalNumberOfPastIncidents =
            res.payload?.[0]?.NumberOfPastIncidents ?? 0;
        },
        (err: any) => {
          this.loaderService.hide();
          this.totalEconomicCapital = '0';
          this.totalSecurityCost = '0';
          this.totalCompensatoryControlAmount = '0';
          this.totalCompensatoryControlNumbers = 0;
          this.totalNumberOfPastIncidents = 0;
          this.totalCapitalSecuruty = '0';
        }
      );
  }

  getTotalRiskMetrics(ip?: string) {
    const params = ip ? { ipAddress: ip } : {};
    this.loaderService.show;
    this.commonService
      .commonApiMethod('crqUrl', 'GET', 'riskMetrics', params)
      .subscribe(
        (res: any) => {
          this.loaderService.hide();

          this.rosi.value = res.payload[0]['Average ROSI'].value;
          this.rosi.tooltip = res.payload[0]['Average ROSI'].interpretation;
          this.rosi.recommendation = res.payload[0]['Average ROSI'].recommendation;

          this.raRosi.value = res.payload[0]['Average RaROSI'].value;
          // this.raRosi.tooltip = res.payload[0]['Average RaROSI'].interpretation;
          // this.raRosi.recommendation = res.payload[0]['Average RaROSI'].recommendation;

          this.raroc.value = res.payload[0]['Average RAROC'].value;
          // this.raroc.tooltip = res.payload[0]['Average RAROC'].interpretation;
          // this.raroc.recommendation = res.payload[0]['Average RAROC'].recommendation;

          this.cyRaroc.value = res.payload[0]['Average CyRAROC'].value;
          // this.cyRaroc.tooltip = res.payload[0]['Average CyRAROC'].interpretation;
          // this.cyRaroc.recommendation = res.payload[0]['Average CyRAROC'].recommendation;

          this.sie.value = res.payload[0]['Average SIE'].value;
          this.sie.tooltip = res.payload[0]['Average SIE'].interpretation;
          this.sie.recommendation =
            res.payload[0]['Average SIE'].recommendation;
        },
        (err: any) => {
          this.loaderService.hide();
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error fetching Risk metrics.',
          });
        }
      );
  }

  getNpvAvg() {
    this.loaderService.show();
    this.commonService.commonApiMethod('crqUrl', 'GET', 'getNpvAvg').subscribe(
      (res) => {
        this.loaderService.hide();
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

  getNpvCounts(ip: string) {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('crqUrl', 'GET', 'getNpvCounts')
      .subscribe(
        (res) => {
          this.loaderService.hide();
          const data = res.payload;
          const matchedItem = data.find((item: any) => item.IpAddress === ip);
        },
        (err: any) => {
          this.loaderService.hide();
           this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error fetching Npv Counts.',
          });
        }
      );
  }

  getIpCrqInfo(ip:string): void {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'getCrqInfo', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostIp: ip,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.totalEconomicCapital = Number(res.payload?.[0]?.EconomicCapital ?? 0).toLocaleString('en-US');
          this.totalSecurityCost = Number(res.payload?.[0]?.SecurityCost ?? 0).toLocaleString('en-US');
          this.totalCapitalSecuruty = Number(res.payload?.[0]?.CapitalSecurity ?? 0).toLocaleString('en-US');
          this.totalCompensatoryControlAmount = Number(res.payload?.[0]?.CompensatoryControlAmount ?? 0).toLocaleString('en-US');
          this.totalCompensatoryControlNumbers = res.payload?.[0]?.TotalCompensatoryControlNumbers ?? 0;
          this.totalNumberOfPastIncidents = res.payload?.[0]?.NumberOfPastIncidents ?? 0;  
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

  getRiskAdjustedComparison() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'riskAdjustedComparison', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res) => {
          this.stackedBardata.labels = res.payload.businessUnit;
          this.stackedBardata.datasets[0].data = res.payload.data.map((item: { Avg_ROSI: any; }) => item.Avg_ROSI ?? 0);
          this.stackedBardata.datasets[1].data = res.payload.data.map((item: { Avg_RAROSI: any; }) => item.Avg_RAROSI ?? 0);
          this.stackedBardata.datasets[2].data = res.payload.data.map((item: { RAROC: any; }) => item.RAROC ?? 0);
          this.stackedBardata.datasets[3].data = res.payload.data.map((item: { CyrAROC: any; }) => item.CyrAROC ?? 0);
          this.stackedBardata = {...this.stackedBardata}
          this.loaderService.hide();
        },
        (err: any) => {
          // error block
          this.loaderService.hide();
        },
        () => {}
      );
  }

  getScoiDistribution() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'scoiDistribution', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res) => {
          this.pieData.labels = res.payload.businessUnits;
          this.pieData.datasets[0].data = res.payload.data.map((item: { Avg_Scoi: any; }) => item.Avg_Scoi ?? 0);
          this.pieData = {...this.pieData}
          this.loaderService.hide();
        },
        (err: any) => {
          // error block
          this.loaderService.hide();
        },
        () => {}
      );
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
      this.getTotalRiskMetrics(this.ipAddress.trim());
      this.getNpvCounts(this.ipAddress.trim());
      this.getIpCrqInfo(this.ipAddress.trim());
    } else {
      this.getAllCrqInfo();
      this.getTotalRiskMetrics();
      this.getNpvAvg();
    }
  }

  clearSearch(): void {
    this.ipAddress = '';
    this.isIpFiltered = false;
    this.getAllCrqInfo();
    this.getTotalRiskMetrics();
    this.getNpvAvg();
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

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
