import { Component, AfterViewInit, ElementRef, ViewChild, OnInit} from '@angular/core';
import * as d3 from 'd3';
import { ChartData, ChartOptions } from 'chart.js';
import { LoaderService } from '../../../services/loader.service';
import { CommonService } from '../../../services/common.service';
import { HttpClient } from '@angular/common/http';

interface MetricData {
  label: string;
  full?:string;
  value: number | null;
  tooltip: string;
  recommendation?: string;
}

@Component({
  selector: 'app-risk-return-metrices',
  templateUrl: './risk-return-metrices.component.html',
  styleUrl: './risk-return-metrices.component.scss'
})
export class RiskReturnMetricesComponent  implements OnInit {

  rosi: MetricData = {
    label: 'Average ROSI',
    full: '(Return on Security Investment)',
    value: null,
    tooltip: '',
  };

  raRosi: MetricData = {
    label: 'Average RaROSI',
    full: '(Risk-adjusted ROSI)',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  raroc: MetricData = {
    label: 'Average RAROC',
    full: '(Risk-Adjusted Return on Capital)',
    value: null,
    tooltip: '',
    recommendation: '',
  };

  cyRaroc: MetricData = {
    label: 'Average CyRAROC',
    full: '(Cyber Risk-adjusted Return on Capital)',
    value: null,
    tooltip: '',
    recommendation: '',
  };
  
  riskScore: MetricData = {
    label: 'Average Risk Score',
    value: null,
    tooltip: '',
    recommendation: '',
  };
  
  scoi: MetricData = {
    label: 'Average SCOI',
    full: '(Security Control Optimization Index)',
    value: null,
    tooltip: '',
    recommendation: '',
  };
  
  sie: MetricData = {
    label: 'Average SIE',
    full: '(Security Investment Efficiency)',
    value: null,
    tooltip: '',
    recommendation: '',
  };
  
  resilience: MetricData = {
    label: 'Average Resilience',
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

  weightedRisk: MetricData = {
    label: 'Weighted Cyber Risk',
    value: null,
    tooltip: 'Measures cyber threats by likelihood and impact, adjusted for relevance.',
    recommendation: '',
  };

  savingRatio: MetricData = {
    label: 'Cybersecurity Saving',
    value: null,
    tooltip: 'Cost reductions or financial benefits gained by preventing cyber incidents, reducing risk exposure',
    recommendation: '',
  };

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
  riskVsScoiData: any;
  riskVsScoiOptions: any;
  sieOverTimeData: any;
  sieOverTimeOptions: any;
  resilienceByCategoryData: any;
  resilienceByCategoryOptions: any;
  gaugeMetrics: any;
  cardMetrics: any;

  constructor(
      private loaderService: LoaderService,
      private commonService: CommonService,
      private http: HttpClient
  ){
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
          backgroundColor: (d:any) => `rgba(${255 - d.raw.sie}, 100, ${d.raw.sie}, 0.6)`
        }
      ]
    };
    
    this.riskVsScoiOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        tooltip: {
          callbacks: {
            label: (context:any) => {
              const { x, y, asset, sie } = context.raw;
              return `${asset}: Risk Score ${x}, SCOI ${y}, SIE ${sie}`;
            }
          }
        },
        legend: { display: false }
      },
      scales: {
        x: { title: { display: true, text: 'Risk Score' }, min: 0, max: 10 },
        y: { title: { display: true, text: 'SCOI' }, min: 0, max: 100 }
      }
    };

    this.sieOverTimeData = {
      labels: ['Q1', 'Q2', 'Q3', 'Q4'],
      datasets: [
        {
          label: 'Asset A',
          data: [90, 85, 80, 75],
          borderColor: '#b26100',
          fill: false
        },
        {
          label: 'Asset B',
          data: [60, 65, 63, 68],
          borderColor: '#1d8583',
          fill: false
        }
      ]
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
      }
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
        }
      ]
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
  }
  
  ngOnInit(): void {
    this.fetchRiskMetrics();
  }

  fetchRiskMetrics(ip?: string): void {
    this.loaderService.show();
    const params = ip ? { ipAddress: ip } : {};
    this.commonService.commonApiMethod('crqUrl', 'GET', 'riskMetrics', params).subscribe(res => {
      const metrics = res.payload[0];
      this.rosi.value =  metrics['Average ROSI'].value
      this.rosi.tooltip =  metrics['Average ROSI'].interpretation
      this.rosi.recommendation =  metrics['Average ROSI'].recommendation

      this.raRosi.value =  metrics['Average RaROSI'].value
      this.raRosi.tooltip =  metrics['Average RaROSI'].interpretation
      this.raRosi.recommendation =  metrics['Average RaROSI'].recommendation

      this.raroc.value =  metrics['Average RAROC'].value
      this.raroc.tooltip =  metrics['Average RAROC'].interpretation
      this.raroc.recommendation =  metrics['Average RAROC'].recommendation

      this.cyRaroc.value =  metrics['Average CyRAROC'].value
      this.cyRaroc.tooltip =  metrics['Average CyRAROC'].interpretation
      this.cyRaroc.recommendation =  metrics['Average CyRAROC'].recommendation

      this.riskScore.value =  metrics['Average Risk Score'].value
      this.riskScore.tooltip =  metrics['Average Risk Score'].interpretation
      this.riskScore.recommendation =  metrics['Average Risk Score'].recommendation

      this.scoi.value =  metrics['Average SCOI'].value
      this.scoi.tooltip =  metrics['Average SCOI'].interpretation
      this.scoi.recommendation =  metrics['Average SCOI'].recommendation

      this.resilience.value =  metrics['Average Resilience'].value
      this.resilience.tooltip =  metrics['Average Resilience'].interpretation
      this.resilience.recommendation =  metrics['Average Resilience'].recommendation

      this.roiIndex.value =  metrics['Average Security ROI Index'].value
      this.roiIndex.tooltip =  metrics['Average Security ROI Index'].interpretation
      this.roiIndex.recommendation =  metrics['Average Security ROI Index'].recommendation

      this.valRiskAfter.value =  metrics['Total CyVaR After'].value
      this.valRiskAfter.tooltip =  metrics['Total CyVaR After'].interpretation
      this.valRiskAfter.recommendation =  metrics['Total CyVaR After'].recommendation

      this.valRiskBefore.value =  metrics['Total CyVaR Before'].value
      this.valRiskBefore.tooltip =  metrics['Total CyVaR Before'].interpretation
      this.valRiskBefore.recommendation =  metrics['Total CyVaR Before'].recommendation
      
      this.savingRatio.value =  metrics['Cybersecurity Savings Ratio'];
      this.weightedRisk.value =  metrics['Average WCR'].value;

      this.sie.value =  metrics['Average SIE'].value
      this.sie.tooltip =  metrics['Average SIE'].interpretation
      this.sie.recommendation =  metrics['Average SIE'].recommendation

      this.loaderService.hide();
      },
      (err: any) => {
        this.loaderService.hide();
        console.error('Error fetching Risk metrics:', err);
      }
    );
  }
  
  getRecommendationTail(rec: string): string {
    const parts = rec.split(',');
    return parts.length > 1 ? parts.slice(1).join(',').trim() : rec;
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
  
  onSearch(): void {
    if (this.ipAddress && this.ipAddress.trim() !== '') {
      this.rosi.label = 'ROSI';
      this.raRosi.label = 'RaROSI'
      this.raroc.label = 'RAROC'
      this.cyRaroc.label = 'CyRAROC'
      this.riskScore.label = 'Risk Score'
      this.scoi.label = 'SCOI'
      this.sie.label = 'SIE'
      this.resilience.label = 'Resilience'
      this.roiIndex.label = 'Security ROI Index'
      this.fetchRiskMetrics(this.ipAddress.trim());
    } else {
      this.resetLabels();
      this.fetchRiskMetrics();
    }
  }

  clearSearch(): void {
    this.ipAddress = '';
    this.isIpFiltered = false;
    this.resetLabels();
    this.fetchRiskMetrics();
  }

  resetLabels(){
    this.rosi.label = 'Average ROSI';
    this.raRosi.label = 'Average RaROSI'
    this.raroc.label = 'Average RAROC'
    this.cyRaroc.label = 'Average CyRAROC'
    this.riskScore.label = 'Average Risk Score'
    this.scoi.label = 'Average SCOI'
    this.sie.label = 'Average SIE'
    this.resilience.label = 'Average Resilience'
    this.roiIndex.label = 'Average Security ROI Index'
  }
  
}

