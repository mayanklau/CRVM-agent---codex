import { Component, AfterViewInit, ElementRef, ViewChild, OnInit} from '@angular/core';
import * as d3 from 'd3';
import { ChartData, ChartOptions } from 'chart.js';
import { LoaderService } from '../../../services/loader.service';
import { CommonService } from '../../../services/common.service';
import { HttpClient } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { colorMappingVulnerability, colorMappingBorder } from '../../../rbvm/shared/constants/colorMapping';

interface MetricData {
  label: string;
  value: any | null;
  tooltip: string;
  recommendation?: string;
}

@Component({
  selector: 'app-loss-exposure-metrices',
  templateUrl: './loss-exposure-metrices.component.html',
  styleUrl: './loss-exposure-metrices.component.scss'
})
export class LossExposureMetricesComponent implements OnInit {

  ActualLossMagnitude: MetricData = {
    label: 'Actual Loss Magnitude',
    value: null,
    tooltip: '',
  };

  expectedLossMagnitude: MetricData = {
    label: 'Expected Loss Magnitude',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  totalALE: MetricData = {
    label: 'Total ALE (Annualized Loss Expectancy)',
    value: null,
    tooltip: '',
    recommendation: '',
  };
  
  aleBefore: MetricData = {
    label: 'Annualized Loss Expectancy Before',
    value: null,
    tooltip: '',
    recommendation: '',
  };
  
  aleAfter: MetricData = {
    label: 'Annualized Loss Expectancy After',
    value: null,
    tooltip: '',
    recommendation: '',
  };
  
  residualRisk: MetricData = {
    label: 'Total Residual Risk',
    value: null,
    tooltip: '',
    recommendation: '',
  };
  
  totalSLE: MetricData = {
    label: 'Single Loss Expectancy',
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
  
  ipAddress: string = '';
  previousScanRefNumber: any;
  private _subscriptions: Subscription[] = [];
  isIpFiltered: boolean = false;
  isFocused:boolean = false;
  isHovered:boolean = false;
  zoneId: number = 1;
  scannerId: number = 1;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  topMetrics: any[] = [];

  

  threatMetrics = [
    { axis: 'Threat Impact Score', value: 0.7 },
    { axis: 'Threat Exposure Score', value: 0.6 },
    { axis: 'Asset Criticality Index', value: 0.8 },
    { axis: 'ResilienceScore', value: 0.65 },
    { axis: 'Threat Protection Level', value: 0.75 }
  ];

  bubbleData = [
    { threat: 'Ransomware', control: 'Backup & Recovery', probability: 1, impact: 2 },
    { threat: 'Credential Theft', control: 'MFA & IAM', probability: 2, impact: 3 },
    { threat: 'Insider Threats', control: 'UEBA & DLP', probability: 2, impact: 1 },
    { threat: 'Supply Chain Attacks', control: 'Vendor Risk Mgmt', probability: 3, impact: 3 }
  ];

  weightedRiskData = [
    { ip: '10.20.40.15', risk: 84 },
    { ip: '10.20.40.14', risk: 79 },
    { ip: '10.20.40.16', risk: 72 },
    { ip: '10.20.40.1', risk: 70 },
    { ip: '10.20.40.37', risk: 68 },
    { ip: '10.20.40.36', risk: 63 },
    { ip: '10.20.40.30', risk: 59 },
    { ip: '10.20.40.28', risk: 57 },
    { ip: '10.20.40.7', risk: 55 },
    { ip: '10.20.40.16', risk: 53 }
  ];

   weightedRiskChartData = {
    labels: this.weightedRiskData.map(d => d.ip),
    datasets: [
      {
        label: 'Weighted Risk',
        data: this.weightedRiskData.map(d => d.risk),
        backgroundColor: '#880808'
      }
    ]
  };
  
  weightedRiskChartOptions: ChartOptions<'bar'> = {
    indexAxis: 'y',
    responsive: true,
    plugins: {
      legend: {
        labels: {
          
        }
      }
    },
    scales: {
      x: {
        ticks: {
          
        },
        grid: {
          
        }
      },
      y: {
        ticks: {
          
        },
        grid: {
          color: '#33333e'
        }
      }
    }
  };  
  
  incidentTrendData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Incidents',
        data: [4, 7, 6, 5, 9, 8],
        fill: false,
        borderColor: '#FFCD00',
        backgroundColor: '#FFCD00',
        tension: 0.4
      }
    ]
  };
  
  incidentChartOptions = {
    plugins: {
      legend: {
        labels: { color: '#a1a1aa' }
      }
    },
    scales: {
      x: {
        ticks: { color: '#a1a1aa' },
        grid: { color: '#33333e' }
      },
      y: {
        ticks: { color: '#a1a1aa' },
        grid: { color: '#33333e' }
      }
    }
  };
  totalAssetCount: any;
  gaugeMetrics: any;
  cardMetrics: any;
  groupedBarOptions: any;
  groupedBardata: any;
  lineData: any;
  lineOptions: any;
  pieOptions: any;
  pieData: any;

  constructor(
      private loaderService: LoaderService,
      private commonService: CommonService,
      private http: HttpClient
  ) { 

    this.pieData = {
      labels: ['A', 'B', 'C'],
      datasets: [
          {
              data: [540, 325, 702],
              backgroundColor: [
                colorMappingVulnerability['Critical'],
                colorMappingVulnerability['Medium'],
                colorMappingVulnerability['Low']
              ],
              hoverBackgroundColor: [
                colorMappingVulnerability['Critical'],
                colorMappingVulnerability['Medium'],
                colorMappingVulnerability['Low']
              ],
              borderColor: [
                colorMappingBorder['Critical'],
                colorMappingBorder['Medium'],
                colorMappingBorder['Low']
              ],
              borderWidth: 1,
          }
      ]
    };

    this.pieOptions = {
      plugins: {
          legend: {
              display: false,
              labels: {
                  usePointStyle: true,
              }
          }
      },
    };

    this.lineData = {
      labels: ['January', 'February', 'March', 'April', 'May', 'June', 'July'],
      datasets: [
          {
              label: 'First Dataset',
              data: [65, 59, 80, 81, 56, 55, 40],
              fill: false,
              borderColor: '#2fc9c7',
              tension: 0.4
          },
          {
              label: 'Second Dataset',
              data: [28, 48, 40, 19, 86, 27, 90],
              fill: false,
              borderColor: '#1d8583',
              tension: 0.4
          }
      ] 
    };

    this.lineOptions = {
      maintainAspectRatio: false,
      aspectRatio: 0.6,
      plugins: {
        legend: {
          display: false,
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
            drawBorder: false,
          },
        },
      },
    };

    this.groupedBardata = {
      labels: ['January', 'February', 'March', 'April', 'May', 'June', 'July'],
      datasets: [
          {
              label: 'My First dataset',
              backgroundColor: colorMappingVulnerability['Medium'],
              borderColor: colorMappingBorder['Medium'],
              data: [65, 59, 80, 81, 56, 55, 40]
          },
          {
              label: 'My Second dataset',
              backgroundColor: colorMappingVulnerability['Low'],
              borderColor: colorMappingBorder['Low'],
              data: [28, 48, 40, 19, 86, 27, 90]
          }
      ]
  };

  this.groupedBarOptions = {
    indexAxis: 'y',
    maintainAspectRatio: false,
    aspectRatio: 0.8,
    plugins: {
      legend: {
        display: false,
        labels: {
          color: '#8a8a9b',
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
          drawBorder: false,
        },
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
        this.intializeLossExposure();
      }
    });
    this._subscriptions.push(zoneScannerSub);
  }

  intializeLossExposure() {
    this.fetchRiskMetrics();
    this.getAllCrqInfo();
  }
  
  fetchRiskMetrics(ip?: string): void {
    const params = ip ? { ipAddress: ip } : {};
    this.loaderService.show();
    this.commonService.commonApiMethod('crqUrl', 'GET', 'riskMetrics', params).subscribe(res => {
      this.loaderService.hide();
      const metrics = res.payload[0];
      this.totalSLE.value = metrics['Total SLE'].value;
      this.totalSLE.recommendation =  metrics['Total SLE'].recommendation;
      this.totalSLE.tooltip =  metrics['Total SLE'].interpretation;

      this.totalALE.value = metrics['Total ALE'].value;
      this.totalALE.tooltip =  metrics['Total ALE'].interpretation;
      this.totalALE.recommendation = metrics['Total ALE'].recommendation; 
      this.aleAfter.value = metrics['Total ALE After'].value;
      this.aleAfter.tooltip =  metrics['Total ALE After'].interpretation;
      this.aleAfter.recommendation =  metrics['Total ALE After'].recommendation;

      this.aleBefore.value = metrics['Total ALE Before'].value;
      this.aleBefore.recommendation =  metrics['Total ALE Before'].recommendation;
      this.aleBefore.tooltip =  metrics['Total ALE Before'].interpretation;

      this.resistanceStrength.value = metrics['Resistance_Strength'].value;
      this.resistanceStrength.recommendation =  metrics['Resistance_Strength'].recommendation;
      this.resistanceStrength.tooltip =  metrics['Resistance_Strength'].interpretation;
    },
    (err: any) => {
      this.loaderService.hide();
      this.totalSLE.value = 0;
      this.totalSLE.recommendation = '';
      this.totalALE.value = 0;
      this.totalALE.recommendation = '';
    });
  }

  getAllCrqInfo(): void {
    this.loaderService.show();
    this.commonService.commonApiMethod('rbvmUrl', 'GET', 'getCrqAllInfo', {
      zoneId: this.zoneId,
      scannerId: this.scannerId,
    }).subscribe(
        (res: any) => {
          this.loaderService.hide();     
          this.totalAssetCount = res.payload[0]?.totalNumberOfAssets || 0;
          this.ActualLossMagnitude.value = Number(res.payload[0]?.ActualLossMagnitude || 0).toLocaleString('en-US');
          this.expectedLossMagnitude.value = Number(res.payload[0]?.ExpectedLossMagnitude || 0).toLocaleString('en-US');
          this.loaderService.hide();
        },
        (err: any) => {
          this.loaderService.hide();
          this.aleAfter.value = 0;
          this.aleBefore.value = 0;
          this.ActualLossMagnitude.value = 0;
          this.expectedLossMagnitude.value = 0;
        }
      );
  }

  getIpCrqInfo(ip:string): void {
    this.loaderService.show();
    this.commonService.commonApiMethod('rbvmUrl', 'GET', 'getCrqAllInfo',{
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostIp:ip
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.totalAssetCount = res.payload[0]?.totalNumberOfAssets || 0;
          this.ActualLossMagnitude.value = Number(res.payload[0]?.ActualLossMagnitude || 0).toLocaleString('en-US');
          this.expectedLossMagnitude.value = Number(res.payload[0]?.ExpectedLossMagnitude || 0).toLocaleString('en-US');
        },
        (err: any) => {
          this.loaderService.hide();
          console.error('Error fetching CRQ info:', err);
          this.aleAfter.value = 0;
          this.aleBefore.value = 0;
          this.ActualLossMagnitude.value = 0;
          this.expectedLossMagnitude.value = 0;
        }
      );
  }
    
  
  getDelta(current: number, previous: number): { direction: 'up' | 'down' | 'neutral', percentChange: number } {
    if (previous === 0) return { direction: 'neutral', percentChange: 0 };
    const percentChange = ((current - previous) / previous) * 100;
    if (percentChange > 0) return { direction: 'up', percentChange };
    if (percentChange < 0) return { direction: 'down', percentChange };
    return { direction: 'neutral', percentChange: 0 };
  }

  formatHours(hours: number): string {
    if (!hours || isNaN(hours)) return '00:00:00';
    const totalSeconds = Math.floor(hours * 3600);
    const h = Math.floor(totalSeconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
    const s = (totalSeconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  }

  getRecommendationTail(rec: string): string {
    const parts = rec.split(',');
    return parts.length > 1 ? parts.slice(1).join(',').trim() : rec;
  }
  
  onSearch(): void {
    if (this.ipAddress && this.ipAddress.trim() !== '') {
      this.fetchRiskMetrics(this.ipAddress.trim());
      this.getIpCrqInfo(this.ipAddress.trim());
    } else {
      this.intializeLossExposure(); 
    }
  }

  clearSearch(): void {
    this.ipAddress = '';
    this.isIpFiltered = false;
    this.intializeLossExposure(); 
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }
  
}
