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
import { colorMappingVulnerability, colorMappingBorder } from '../../../rbvm/shared/constants/colorMapping';

interface MetricData {
  label: string;
  value: any | null;
  tooltip: string;
  recommendation?: string;
}
@Component({
  selector: 'app-control-capital-metrices',
  templateUrl: './control-capital-metrices.component.html',
  styleUrl: './control-capital-metrices.component.scss',
})
export class ControlCapitalMetricesComponent implements OnInit {
  assetValue: MetricData = {
    label: 'Asset Value',
    value: null,
    tooltip: '',
  };

  cpre: MetricData = {
    label: 'Control Posture Risk Exposure',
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

  positiveNpv: MetricData = {
    label: 'Assets with Positive NPV',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  negativeNpv: MetricData = {
    label: 'Assets with Negative NPV',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  compensatoryValue: MetricData = {
    label: 'Total Compensatory Value',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  compensatoryControlsNumber: MetricData = {
    label: 'Total Compensatory Controls Number',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  potentialSavings: MetricData = {
    label: 'Potential Savings from Controls',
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

  securityCost: MetricData = {
    label: 'Security Cost',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  pastIncidents: MetricData = {
    label: 'Number of Past Incidents',
    value: null,
    tooltip: '',
    recommendation: '',
  };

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

  constructor(
    private loaderService: LoaderService,
    private commonService: CommonService,
    private http: HttpClient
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
  
    this.probabilityImpactData = {
      datasets: probImpactData.map((item, index) => ({
        label: item.Threat,
        data: [
          {
            x: item.Score,
            y: index + 1,
            r: 10,
            threat: item.Threat,
            control: item.Control
          }
        ],
        backgroundColor: 'rgba(18, 117, 193, 0.5)',
        borderColor: '#1275c1'
      }))
    };

    this.bubbleChartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          title: {
            display: false,
            text: 'Effectiveness Score'
          },
          min: 0,
          max: 10
        },
        y: {
          title: {
            display: false,
            text: 'Threats'
          },
          ticks: {
            stepSize: 1,
            callback: (value: number) => probImpactData[value - 1]?.Threat || ''
          },
          min: 0,
          max: probImpactData.length + 1
        }
      },
      plugins: {
        tooltip: {
          callbacks: {
            label: (context:any) => {
              const d = context.raw;
              return `${d.threat} (${d.control}): ${d.x}/10`;
            }
          }
        },
        legend: {
          display:false,
        }
      }
    };

    this.stackedBardata = {
      labels: ['January', 'February', 'March', 'April', 'May', 'June', 'July'],
      datasets: [
        {
          type: 'bar',
          label: 'High',
          backgroundColor: colorMappingVulnerability['High'],
          borderColor: colorMappingBorder['High'],
          borderWidth: 1,
          data: [21, 84, 24, 75, 37, 65, 34]
        },
        {
          type: 'bar',
          label: 'Medium',
          backgroundColor: colorMappingVulnerability['Medium'],
          borderColor: colorMappingBorder['Medium'],
          borderWidth: 1,
          data: [41, 52, 24, 74, 23, 21, 32]
        },
        {
          type: 'bar',
          label: 'Low',
          backgroundColor: colorMappingVulnerability['Low'],
          borderColor: colorMappingBorder['Low'],
          borderWidth: 1,
          data: [50, 25, 12, 48, 90, 76, 42]
        }
      ]
    };

    this.stackedBarOptions = {
      maintainAspectRatio: false,
      aspectRatio: 0.8,
      plugins: {
          tooltip: {
              mode: 'index',
              intersect: false
          },
          legend: {
              display: false,
          }
      },
      scales: {
        x: {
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
      }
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
        this.intializeControlCapital();
      }
    });
    this._subscriptions.push(zoneScannerSub);
  }

  intializeControlCapital() {
    this.getAllCrqInfo();
    this.getTotalRiskMetrics();
    this.getNpvAvg();
  }

  getAllCrqInfo() {
    this.loaderService.show;
    this.commonService.commonApiMethod('rbvmUrl', 'GET', 'getCrqAllInfo', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,}).subscribe(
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
    this.commonService.commonApiMethod('crqUrl', 'GET', 'riskMetrics', params).subscribe((res: any) => {
      this.loaderService.hide();
      const cpreRounded = Number(res.payload[0]['Total CPRE'].value).toFixed(2);
      const cpreValue = Number(cpreRounded).toLocaleString('en-US');
      this.cpre = {
        label: 'Control Posture Risk Exposure',
        value: cpreValue,
        tooltip: res.payload[0]['Total CPRE'].interpretation,
        recommendation: res.payload[0]['Total CPRE'].recommendation,
      };

      this.npv.value = res.payload[0]['Total NPV'].value
      this.npv.tooltip = res.payload[0]['Total NPV'].interpretation
      this.npv.recommendation = res.payload[0]['Total NPV'].recommendation 
      this.potentialSavings.value = res.payload[0]['Potential Savings from Controls'];

    }, (err: any) => {
      this.loaderService.hide();
      this.cpre = {
        label: 'Control Posture Risk Exposure',
        value: 0,
        tooltip: '',
        recommendation: '',
      };
      this.npv = {
        label: 'Net Present Value',
        value: 0,
        tooltip: '',
        recommendation: '',
      };
    })
  }

  getNpvAvg(){
    this.loaderService.show();
    this.commonService.commonApiMethod('crqUrl', 'GET', 'getNpvAvg').subscribe(res => {
      this.loaderService.hide();
      this.positiveNpv.value = res.payload.positive_avg_npv;
      this.negativeNpv.value = res.payload.negative_avg_npv;
    },
    (err: any) => {
      this.loaderService.hide();
      console.error('Error fetching CRQ info:', err);
    });  
  }

  getNpvCounts(ip: string){
    this.loaderService.show();
    this.commonService.commonApiMethod('crqUrl', 'GET', 'getNpvCounts').subscribe(res => {
      this.loaderService.hide();
      const data = res.payload; 
      const matchedItem = data.find((item: any) => item.IpAddress === ip);
      this.positiveNpv.value = matchedItem.Positive_NPV_Count;
      this.negativeNpv.value = matchedItem.Negative_NPV_Count;
    },
    (err: any) => {
      this.loaderService.hide();
      console.error('Error fetching CRQ info:', err);
    });  
  }

  getIpCrqInfo(ip:string): void {
    this.loaderService.show();
    this.commonService.commonApiMethod('rbvmUrl', 'GET', 'getCrqInfo',{
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostIp:ip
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
          console.error('Error fetching CRQ info:', err);
        }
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
      this.getTotalRiskMetrics()
      this.getNpvAvg();
    }
  }

  clearSearch(): void {
    this.ipAddress = '';
    this.isIpFiltered = false;
    this.getAllCrqInfo();
    this.getTotalRiskMetrics()
    this.getNpvAvg();
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
