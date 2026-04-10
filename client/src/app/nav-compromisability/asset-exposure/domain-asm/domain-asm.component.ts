import { Component } from '@angular/core';
import { EChartsOption } from 'echarts';
import { MessageService } from 'primeng/api';
import { Subscription } from 'rxjs';
import { CommonService } from '../../../services/common.service';
import { LoaderService } from '../../../services/loader.service';
import { ThemeService } from '../../../services/theme.service';

@Component({
  selector: 'app-domain-asm',
  templateUrl: './domain-asm.component.html',
  styleUrl: './domain-asm.component.scss',
})
export class DomainAsmComponent {
  score = 7.5;
  zoneId: number = 1;
  scannerId: number = 1;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  previousScanRefNumber: any;
  lightTheme: boolean = false;
  chartOption: EChartsOption = {
    backgroundColor: 'transparent',
    series: [
      {
        type: 'gauge',
        startAngle: 90,
        endAngle: -270,
        min: 0,
        max: 10,
        splitNumber: 0,

        axisLine: {
          lineStyle: {
            width: 10,
            color: [
              [this.score / 10, '#d07200'],
              [1, '#1e2430'],
            ],
          },
        },

        pointer: {
          show: false,
        },

        axisTick: { show: false },
        splitLine: { show: false },
        axisLabel: { show: false },

        progress: {
          show: true,
          width: 10,
          roundCap: true,
          itemStyle: {
            color: '#ff9831',
            shadowBlur: 10,
            shadowColor: '#d07200',
            shadowOffsetX: 0,
            shadowOffsetY: 0
          }
        },

        detail: {
          valueAnimation: true,
          formatter: `{value|${this.score}}\n{unit|/10}`,
          rich: {
            value: {
              fontSize: 18,
              fontFamily: '"ey_interstate", sans-serif',
              color: this.lightTheme ? '#2e2e38' : '#e6e6e9',
              fontWeight: 600,
            },
            unit: {
              fontSize: (2 * window.innerHeight) / 100,
              fontFamily: '"ey_interstate", sans-serif',
              color: this.lightTheme ? '#2e2e38' : '#e6e6e9',
            },
          },
          offsetCenter: [0, '0%'],
        },

        data: [{ value: this.score }],
      },
    ],
  };

  private _subscriptions: Subscription[] = [];

  constructor(
    private messageService: MessageService,
    private commonService: CommonService,
    private loaderService: LoaderService,
    private themeService: ThemeService,
  ) {}
  ngOnInit(): void {
    const zoneScannerSub = this.commonService.currentZone.subscribe(
      (zoneId) => {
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
      },
    );
    this._subscriptions.push(zoneScannerSub);
    let themeSub = this.themeService.themeSubject.subscribe((res: any) => {
      this.lightTheme = res === 'light-theme';
    });
    this._subscriptions.push(themeSub);
  }
}