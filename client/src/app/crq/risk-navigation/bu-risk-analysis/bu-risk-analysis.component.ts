import { Component, AfterViewInit, ElementRef, ViewChild, OnInit, Input} from '@angular/core';
import { LoaderService } from '../../../services/loader.service';
import { CommonService } from '../../../services/common.service';
import { HttpClient } from '@angular/common/http';
import { min, Subscription } from 'rxjs';
import { MessageService } from 'primeng/api';
interface MetricData {
  label: string;
  value: number | null | string;
  full?:string;
  tooltip: string;
  recommendation?: string;
}
@Component({
  selector: 'app-bu-risk-analysis',
  templateUrl: './bu-risk-analysis.component.html',
  styleUrl: './bu-risk-analysis.component.scss'
})
export class BuRiskAnalysisComponent {

private _subscriptions: Subscription[] = [];
  
  totalAssets: MetricData = {
    label: 'Total Assets',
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

  totalSecurityCost: MetricData = {
    label: 'Security Cost',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  weightedRisk: MetricData = {
    label: 'Weighted Cyber Risk',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  economicCapital: MetricData = {
    label: 'Economic Capital',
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

  totalControls: number = 0;
  totalThreats: number = 0;

  quantitativeRiskScore: MetricData = {
    label: 'Quantitative Risk Score',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  resistanceStrength: MetricData = {
    label: 'Resistance Strength',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  valRiskBefore: MetricData = {
    label: 'Cybersecurity Value-at-Risk (Before)',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  valRiskAfter: MetricData = {
    label: 'Cybersecurity Value-at-Risk (After)',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  aleBefore: MetricData = {
    label: 'Annual Loss Expectancy (Before)',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  aleAfter: MetricData = {
    label: 'Annual Loss Expectancy (After)',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  // Asset Count by Risk Severity
  preControlRisk = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0
  };

  postControlRisk = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0
  };

  resilience: MetricData = {
    label: 'System Resilience',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  aro: MetricData = {
    label: 'ARO',
    full: 'Annual Rate of Occurrence',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  rosi: MetricData = {
    label: 'Return on Security Investment',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  breachProbability: MetricData = {
    label: 'Breach Probability',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  csr: MetricData = {
    label: 'CSR (Cyber Security Saving Ratio)',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  npv: MetricData = {
    label: 'Total NPV (Net Present Value)',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  cpre: MetricData = {
    label: 'Total CPRE (Cyber Protection Service Exposure)',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  raroc: MetricData = {
    label: 'RAROC (Risk Adjusted Return on Capital)',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  totalEconomicCapital: string = '';
  ipAddress: string = '';
  isIpFiltered: boolean = false;
  isFocused:boolean = false;
  isHovered:boolean = false;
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
  listData: any [] = [];
  totalRecords: number = 0;
  showCheckBoxes: boolean = false;
  selectedPatches: any[] = [];
  pageNumber: number = 1;
  pageSize: number = 10;
  isBusiness: boolean = false;
  showPopup = false;
  totalObservedPeriodCalc: number = 0;
  numberOfPastIncidents: number = 0;
  guageOption: any;
  totalAssetCount: number = 0;
  @Input() category: string = '';

  constructor(
    private loaderService: LoaderService,
    private commonService: CommonService,
    private http: HttpClient,
    private messageService: MessageService
  ){
  }

  ngOnInit(): void {
    console.log("Category", this.category);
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
        this.initializeTimeBased();
      }
    });
    this._subscriptions.push(zoneScannerSub);
  }

  initializeTimeBased() {
    this.getDashboardData();
  }

  getDashboardData() {
    
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'getMasterResult', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        category: this.category
      })
      .subscribe(
        (res: any) => {
          const payload = res?.payload;

          this.totalAssets.value = payload?.totalAsset?.count || 0;
          this.totalAssetValue.value = payload?.assetValue?.totalAssetValue || 0;
          this.totalSecurityCost.value = payload?.assetValue?.totalSecurityCost || 0;

          this.weightedRisk.value = payload?.weightedCyberRiskScore?.score 
            ? `${payload.weightedCyberRiskScore.score}/1` 
            : 'N/A';
          this.economicCapital.value = payload?.assetValue?.totalEconomicCapital || 0;
          this.opImpact.value = payload?.operationalImpact?.score || 0;

          this.totalControls = payload?.controlThreat?.totalControl || 0;
          this.totalThreats = payload?.controlThreat?.totalThreat || 0;

          this.quantitativeRiskScore.value = payload?.riskScore?.score || 0;
          this.quantitativeRiskScore.recommendation = payload?.riskScore?.recommendation;
          this.quantitativeRiskScore.tooltip = payload?.riskScore?.interpretation;

          this.setupGaugeChart(payload?.riskScore?.score || 0);

          this.resistanceStrength.value = payload?.resistanceStrength?.score || 0;
          this.resistanceStrength.recommendation = payload?.resistanceStrength?.recommendation;
          this.resistanceStrength.tooltip = payload?.resistanceStrength?.interpretation;

          this.valRiskBefore.value = payload?.cyVarBefore?.score || 0;
          this.valRiskBefore.recommendation = payload?.cyVarBefore?.recommendation;
          this.valRiskBefore.tooltip = payload?.cyVarBefore?.interpretation;

          this.valRiskAfter.value = payload?.cyVarAfter?.score || 0;
          this.valRiskAfter.recommendation = payload?.cyVarAfter?.recommendation;
          this.valRiskAfter.tooltip = payload?.cyVarAfter?.interpretation;

          this.aleBefore.value = payload?.ale?.score || 0;
          this.aleBefore.recommendation = payload?.ale?.recommendation;
          this.aleBefore.tooltip = payload?.ale?.interpretation;

          this.aleAfter.value = payload?.alea?.score || 0;
          this.aleAfter.recommendation = payload?.alea?.recommendation;
          this.aleAfter.tooltip = payload?.alea?.interpretation;

          // this.preControlRisk = {
          //   critical: payload?.preControlRisk?.critical || 163,
          //   high: payload?.preControlRisk?.high || 457,
          //   medium: payload?.preControlRisk?.medium || 637,
          //   low: payload?.preControlRisk?.low || 1757
          // };

          // this.postControlRisk = {
          //   critical: payload?.postControlRisk?.critical || 163,
          //   high: payload?.postControlRisk?.high || 457,
          //   medium: payload?.postControlRisk?.medium || 637,
          //   low: payload?.postControlRisk?.low || 1757
          // };

          this.resilience.value = payload?.resilience?.score || 0;
          this.resilience.recommendation = payload?.resilience?.recommendation;
          this.resilience.tooltip = payload?.resilience?.interpretation;

          this.aro.value = payload?.aro?.score || 0;
          this.aro.recommendation = payload?.aro?.recommendation;
          this.aro.tooltip = payload?.aro?.interpretation;

          this.rosi.value = payload?.rosi?.score 
            ? `${(payload.rosi.score * 100).toFixed(0)}%` 
            : '0%';
          this.rosi.recommendation = payload?.rosi?.recommendation;
          this.rosi.tooltip = payload?.rosi?.interpretation;

          this.breachProbability.value = payload?.cybersecurityBreachProbability?.score || 0;
          this.breachProbability.recommendation = payload?.cybersecurityBreachProbability?.recommendation;
          this.breachProbability.tooltip = payload?.cybersecurityBreachProbability?.interpretation;

          this.csr.value = payload?.cybersecuritySavingRatio?.score || 0;
          this.csr.recommendation = payload?.cybersecuritySavingRatio?.recommendation;
          this.csr.tooltip = payload?.cybersecuritySavingRatio?.interpretation;

          this.npv.value = payload?.npv?.score || 0;
          this.npv.recommendation = payload?.npv?.recommendation;
          this.npv.tooltip = payload?.npv?.interpretation;

          this.cpre.value = payload?.cpre?.score || 0;
          this.cpre.recommendation = payload?.cpre?.recommendation;
          this.cpre.tooltip = payload?.cpre?.interpretation;

          this.raroc.value = payload?.raRoc?.score || 0;
          this.raroc.recommendation = payload?.raRoc?.recommendation;
          this.raroc.tooltip = payload?.raRoc?.interpretation;
        },
        (err: any) => {
        }
      );
  }

  setupGaugeChart(score: number) {
    this.guageOption = {
      series: [
        {
          type: 'gauge',
          startAngle: 180,
          endAngle: 0,
          min: 0,
          max: 1,
          radius: '90%',
          center: ['50%', '58%'],  
          progress: {
            show: true,
            width: 14,
            itemStyle: { color: '#F24822' },
          },
          axisLine: {
            lineStyle: {
              width: 14,
              color: [[1, '#2E2E38']]
            }
          },
          pointer: { show: false },
          axisLabel: { show: false },
          axisTick: { show: false },
          splitLine: { show: false },
          title: {
            show: true,
            offsetCenter: [0, '-30%'],
            color: '#bfbfc8',  
            fontSize: 10,
            formatter: 'Good'
          },
          detail: {
            valueAnimation: true,
            color: '#fff',
            fontSize: 15,
            offsetCenter: [0, '0%']
          },
          data: [{ value: score }]
        }
      ]
    };
  }

  getProgressValue(score: any | null): any {
    if (score === null) return 0;
    return score * 100;
  }
}
