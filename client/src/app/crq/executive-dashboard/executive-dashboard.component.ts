import { Component } from '@angular/core';
import { LoaderService } from '../../services/loader.service';
import { CommonService } from '../../services/common.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-executive-dashboard',
  templateUrl: './executive-dashboard.component.html',
  styleUrl: './executive-dashboard.component.scss',
})
export class ExecutiveDashboardComponent {
  zoneId: number = 1;
  scannerId: number = 1;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  previousScanRefNumber: any;
  private _subscriptions: Subscription[] = [];
  resilienceGauge = this.getGaugeOption(0.15 * 100, 100, '%');
  sleAfter: any;
  sleBefore: any;
  aleBefore: any;
  aleAfter: any;
  cyVarBefore: any;
  cyVarAfter: any;

  constructor(
    private loaderService: LoaderService,
    private commonService: CommonService
  ) {}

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
        this.getDashboardData();
      }
    });
    this._subscriptions.push(zoneScannerSub);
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
          this.sleBefore = res?.payload?.sle?.score;
          this.sleAfter = res?.payload?.slea?.score;
          this.aleBefore = res?.payload?.ale?.score;
          this.aleAfter = res?.payload?.alea?.score;
          this.cyVarBefore = res?.payload?.cyVarBefore?.score;
          this.cyVarAfter = res?.payload?.cyVarAfter?.score;
          // this.breachProbability.value = Math.round(
          //   (res?.payload?.cybersecurityBreachProbability?.score ?? 0) * 100
          // ); 
        },
        (err: any) => {}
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
            width: 6,
            itemStyle: {
              color: selectedColor,
            },
          },
          pointer: { show: false },
          axisLine: {
            lineStyle: {
              width: 6,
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
            fontSize: 14,
            color: '#A0A0A0',
            offsetCenter: [0, '0%'],
            formatter: (value: number) => {
              return `{value|${value.toFixed(
                0
              )}%}\n{label|Cyber Breach\nProbability}`;
            },
            rich: {
              value: {
                fontSize: 13,
                fontWeight: 'bold',
                color: '#ffffff',
              },
              label: {
                fontSize: 9,
                color: '#A0A0A0',
                lineHeight: 14,
              },
            },
          },
          data: [{ value }],
        },
      ],
    };
  }
}
