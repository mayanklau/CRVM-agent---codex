import { Component, AfterViewInit, ElementRef, ViewChild, OnInit} from '@angular/core';
import * as d3 from 'd3';
import { LoaderService } from '../../../services/loader.service';
import { CommonService } from '../../../services/common.service';
import { HttpClient } from '@angular/common/http';
import { Subscription } from 'rxjs';

interface MetricData {
  label: string;
  value: number | null | string;
  tooltip: string;
  recommendation?: string;
}


@Component({
  selector: 'app-time-based-metrices',
  templateUrl: './time-based-metrices.component.html',
  styleUrl: './time-based-metrices.component.scss'
})
export class TimeBasedMetricesComponent  implements OnInit {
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
  
  mttc: MetricData = {
    label: 'MTTC',
    value: null,
    tooltip: '',
    recommendation: '',
  };
  
  mttd: MetricData = {
    label: 'MTTD',
    value: null,
    tooltip: '',
    recommendation: '',
  };
  
  mttr: MetricData = {
    label: 'MTTR',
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
  
  breach: MetricData = {
    label: 'Cybersecurity Breach Probability',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  totalAssetValue:MetricData = {
    label: 'Total Asset Value',
    value: null,
    tooltip: '',
    recommendation: '',
  }
  
  opImpact:MetricData = {
    label: 'Operational Impact',
    value: null,
    tooltip: '',
    recommendation: '',
  }

  controlsBefore = {
    critical:null,
    high:null,
    low:null,
    medium:null
  }

  controlsAfter = {
    critical:null,
    high:null,
    low:null,
    medium:null
  }

  ipAddress: string = '';
  isIpFiltered: boolean = false;
  isFocused:boolean = false;
  isHovered:boolean = false;
  globalMttc: string = '01:23:45';
  globalMttd: string = '00:43:23';
  globalMttr: string = '01:21:56';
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
        backgroundColor: '#ea011d',
        barThickness: 3,
        borderRadius: 6,
      }
    ]
  };
  
  weightedRiskChartOptions = {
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
  
  incidentTrendData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Incidents',
        data: [4, 7, 6, 5, 9, 8],
        fill: false,
        borderColor: '#1d8583',
        backgroundColor: '#1d8583',
        tension: 0.4
      }
    ]
  };

  totalAssetCount: any;
  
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
  gaugeMetrics: any;
  cardMetrics: any;

  constructor(
      private loaderService: LoaderService,
      private commonService: CommonService,
      private http: HttpClient
  ){
    
  this.lineChartOptions =  {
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
  
    }
  }
  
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

    this.threatMetrics = {
      labels: [
        'Threat Impact Score',
        'Threat Exposure Score',
        'Asset Criticality Index',
        'ResilienceScore',
        'Threat Protection Level'
      ],
      datasets: [
        {
          label: 'Threat Metrics',
          data: [0.7, 0.6, 0.8, 0.65, 0.75],
          backgroundColor: 'rgba(18, 117, 193, 0.3)',
          borderColor: '#1275c1',
          pointBackgroundColor: '#1275c1',
          pointBorderColor: '#fff',
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: '#1275c1',
          borderWidth: 2
        }
      ]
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
            backdropColor: 'transparent'
          },
          grid: {
            color: '#444'
          },
          pointLabels: {
            color: '#a1a1aa',
            font: {
              size: 10
            }
          }
        }
      },
      plugins: {
        legend: {
          display: false,
        }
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
        this.initializeTimeBased();
      }
    });
    this._subscriptions.push(zoneScannerSub);
  }

  initializeTimeBased() {
    this.totalAssets.label = 'Total Assets'
    this.totalYear.label = 'Total Year'
    this.totalObservedPeriod.label = 'Total Observed Period'
    this.totalAssetValue.label = 'Total Asset Value'
    this.cpre.label = 'Total CPRE (Cyber Protection Risk Exposure)'
    this.fetchRiskMetrics(); 
    this.getAllCrqInfo();
    this.getRiskCounts();
  }
  
  fetchRiskMetrics(ip?: string): void {
    const params = ip ? { ipAddress: ip } : {};
    this.commonService.commonApiMethod('crqUrl', 'GET', 'riskMetrics', params).subscribe(res => {
      const metrics = res.payload[0];

      this.cpre.value = metrics['Total CPRE'].value;
      this.cpre.tooltip = metrics['Total CPRE'].interpretation;
      this.cpre.recommendation = metrics['Total CPRE'].recommendation
      
      this.totalAssetValue.value =  metrics['Total Asset Value'];

      this.opImpact.value = Math.trunc(metrics['Operational Impact'].value * 100) / 100;
      this.opImpact.tooltip = metrics['Operational Impact'].interpretation;
      this.opImpact.recommendation = metrics['Operational Impact'].recommendation;

      this.breach.value = Math.trunc(metrics['Breach Probability'].value * 100) / 100;
      this.breach.tooltip = metrics['Breach Probability'].interpretation;
      this.breach.recommendation = metrics['Breach Probability'].recommendation
    },
    (err: any) => {
      this.loaderService.hide();
      console.error('Error fetching total asset count:', err);
    });
  }

  getAllCrqInfo(): void {
    this.loaderService.show();
    this.commonService.commonApiMethod('rbvmUrl', 'GET', 'getCrqAllInfo', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.totalAssets.value = res.payload[0]?.TotalAsset || 0;
          this.totalYear.value =  this.formatValue(Number(res.payload[0]?.TotalYear)) || 0;
          this.totalObservedPeriod.value = this.formatValue(Number(res.payload[0]?.TotalObservedPeriod)) || 0;
        },
        (err: any) => {
          this.loaderService.hide();
          console.error('Error fetching CRQ info:', err);
        }
      );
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
          const assetValue = Number(res.payload[0]?.AssetValue || 0);
          this.totalAssetValue.value = `$${assetValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
          this.totalYear.value =  this.formatValue(res.payload[0]?.TotalYear) || 0;
          this.totalObservedPeriod.value = this.formatValue(res.payload[0]?.TotalObservedPeriod) || 0;
        },
        (err: any) => {
          this.loaderService.hide();
          console.error('Error fetching CRQ info:', err);
        }
      );
  }

  getRiskCounts(){
      this.loaderService.show();
      this.commonService.commonApiMethod('crqUrl', 'GET', 'getRiskCounts').subscribe(res => {
        this.loaderService.hide();
        this.controlsBefore = res.payload.before_controls;
        this.controlsAfter = res.payload.after_controls;
      },
      (err: any) => {
        this.loaderService.hide();
        console.error('Error fetching CRQ info:', err);
      });  
  }
  
  getRecommendationTail(rec: string): string {
    const parts = rec.split(',');
    return parts.length > 1 ? parts.slice(1).join(',').trim() : rec;
  }

  formatHours(hours: number): string {
    if (!hours || isNaN(hours)) return '00:00:00';
    const totalSeconds = Math.floor(hours * 3600);
    const h = Math.floor(totalSeconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
    const s = (totalSeconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  }
  
  onSearch(): void {
    if (this.ipAddress && this.ipAddress.trim() !== '') {
      this.totalAssets.label = 'Assets'
      this.totalYear.label = 'Year'
      this.totalObservedPeriod.label = 'Observed Period'
      this.totalAssetValue.label = 'Asset Value'
      this.cpre.label = 'CPRE (Cyber Protection Risk Exposure)'
      this.fetchRiskMetrics(this.ipAddress.trim());
      this.getIpCrqInfo(this.ipAddress.trim());
    } else {
      this.initializeTimeBased(); 
    }
  }

  clearSearch(): void {
    this.ipAddress = '';
    this.isIpFiltered = false;
    this.initializeTimeBased();
  }

  formatValue(value: number): string {
    return value % 1 === 0 ? value.toFixed(0) : Math.trunc(value * 100) / 100 + '';
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }
  
}