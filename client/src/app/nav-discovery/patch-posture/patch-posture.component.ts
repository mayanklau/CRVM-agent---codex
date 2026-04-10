import { Component } from '@angular/core';
import { CommonService } from '../../services/common.service';
import { MessageService } from 'primeng/api';
import { Subscription } from 'rxjs';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-patch-posture',
  templateUrl: './patch-posture.component.html',
  styleUrl: './patch-posture.component.scss'
})
export class PatchPostureComponent {
  zoneId: number = 1;
  scannerId: number = 1;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  lightTheme: boolean = false;
  previousScanRefNumber: any;

  pieOptions: any;
  barOptions: any;
  donughtOptions: any;

  patchState: any;
  patchDistribution: any;
  riskByOs: any;
  configurationDrift = [
    { name: 'CIS policy', value: 56 },
    { name: 'Hardening', value: 23 },
    { name: 'GPO baselines', value: 61 }
  ];
  top3Drifts: any[] = [];
  top3Gauges: any[] = [];
  topCriticalPatches = [
    { name: 'CVE-2024-1234 - Win Sec - KB58 977 - 432 assets' },
    { name: 'CVE-2024-5601 - Pro Esc - KB56 577 - 412 assets' },
    { name: 'CVE-2023-9876 - Zero Day - KB59 231 - 398 assets' },
    { name: 'Windows KB2024910 - 314 assets'},
    { name: 'Linux OpenSSL Patch - 278 assets' }
  ];
  topRepeatedPatchFailures = [
    { name: 'PROD-SQL-01', value: 7 },
    { name: 'HR-SERVER-02', value: 6 },
    { name: 'APP-LINUX-22', value: 6 },
  ];

  slaTracking = [
    { label: 'on Track', color: '#0f69ae', value:  69},
    { label: 'Breaching In 7 days', color: '#d07200', value: 25 },
    { label: 'Overdue', color: '#ff4136', value: 6 }
  ];

  constructor(
    private commonService: CommonService,
    private messageService:MessageService,
    private themeService: ThemeService
  )
  {
    this.patchState = {
      labels: ['Fully Compliant', 'Partially Compliant', 'Non-Compliant'],
      datasets: [
        {
          data: [4982, 913, 377],
          backgroundColor: ['#1275c1', '#d07200', '#ff4136'],
          borderWidth: 0,
        }
      ]
    };

    this.patchDistribution = {
      labels: ['Windows', 'Linux', 'Mac', 'Network'],
      datasets: [
        {
          data: [85, 72, 68, 45],
          backgroundColor: ['#1275c1'],
          borderWidth: 0, 
          borderRadius: 6,
          barThickness: 10
        }
      ]
    };

    this.riskByOs = {
      labels: ['Windows', 'Linux', 'macOs'],
      datasets: [
        {
          data: [73, 61, 50],
          backgroundColor: ['#0a558e','#33333e','#5f5f72'],
          borderWidth: 0,
        }
      ]
    };
    
    this.donughtOptions = {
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

    this.pieOptions = {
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

  private _subscriptions: Subscription[] = [];

  ngOnInit(): void {
    this.top3Drifts = [...this.configurationDrift]
      .sort((a, b) => b.value - a.value)
      .slice(0, 3);

    this.top3Gauges = this.top3Drifts.map(item =>
      this.getGaugeOption(item.value, 100, '%')
    );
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
      }
    });
    this._subscriptions.push(zoneScannerSub);
    let themeSub = this.themeService.themeSubject.subscribe((res: any) => {
      this.lightTheme = res === 'light-theme';
    });
    this._subscriptions.push(themeSub);
  }

  getGaugeOption(value: number, max: number, unit: string): any {
    const selectedColor = '#ffe600';
    const fontFamily = '"ey_interstate", sans-serif';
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
            fontFamily: fontFamily,
            fontWeight: '400',
            formatter: unit === '%' ? '{value} %' : '{value}',
            color: this.lightTheme ? '#000' : 'white',
          },
          data: [{ value }],
        },
      ],
    };
  }
}
