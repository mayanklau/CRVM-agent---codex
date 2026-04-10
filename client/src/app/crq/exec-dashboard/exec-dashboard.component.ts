import { Component, OnInit } from '@angular/core';
import { MessageService } from 'primeng/api';
import { CommonService } from '../../services/common.service';
import { LoaderService } from '../../services/loader.service';
import { Subscription } from 'rxjs';
import { color } from 'echarts';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-exec-dashboard',
  templateUrl: './exec-dashboard.component.html',
  styleUrl: './exec-dashboard.component.scss',
})
export class ExecDashboardComponent implements OnInit {
  aleData: any;
  ale: any;
  rosiOptions: any;

  cyvarAfter: any;
  cyvarAfterData: any;

  cyvarBefore: any;
  cyvarBeforeData: any;

  cyberRiskOptions: any;
  cyberRisk: any;
  riskGaugeOption: any;

  aleAppetite: any;
  aleComparisonData: any;

  displayMaximized: boolean = false;
  maximizedChartTitle: string = '';
  maximizedChartOptions: any;

  assumptions: any;
  showAssumptions: boolean = false;

  showDialog: boolean = false;
  dialogTitle: string = '';
  dialogTakeaways: string[] = [];

  aleTakeaways = [
    'Controls reduces ALE by ~75-80% Across All Incident Frequency Scenarios',
    'Regardless of incident frequency, controls consistently drive down exposure to one-fifth of original risk—demonstrating strong resilience and ROI.',
    'Residual ALE remains comfortably within appetite and economic capital, validating control effectiveness.',
  ];

  aleComparisonTakeaways = [
    'Controls Significantly Reduce Annualized Loss Exposure, Bringing Risk Within Appetite Levels',
    'Security controls significantly reduce financial risk exposure.',
    'Residual ALE remains comfortably within appetite and economic capital, validating control effectiveness.',
  ];

  riskAppetiteEconomicCapital = [
    'Controls Significantly Reduce Annualized Loss Exposure, Bringing Risk Within Appetite Levels',
    'Security controls significantly reduce financial risk exposure.',
    'Residual ALE remains comfortably within appetite and economic capital, validating control effectiveness.',
  ];

  cyberRiskPosture = [
    'Security controls reduce inherent risk by ~80% (0.73 → 0.146).',
    'Residual risk (0.146) is below the risk threshold (0.20) — posture is acceptable.',
    'Current investments are delivering strong protection and do not require immediate uplift.',
  ];

  cyVarbefore = [
    'CyVaR before applying controls shows expected losses in the $75-82M range, consistently breaching all appetite thresholds and exceeding the $70M economic capital buffer. ',
    'Appetite levels are unrealistically low compared with modelled exposure, and the current capital is insufficient against modelled outcomes.',
  ];

  cyVarafter = [
    'Modelled cyber losses typically fall between the Low and Medium appetite thresholds, with occasional breaches of the High threshold. All losses remain far below the $70M economic capital buffer.',
  ];

  rosiKeyTakeaway = [
    'Implementation of security controls significantly reduces expected losses while delivering strong positive ROI across all ARO scenarios (3, 5, 7). ',
    'Even after accounting for annualized security costs, net benefits remain substantial, confirming the controls are highly cost-effective.',
  ];

  zoneId: number = 1;
  scannerId: number = 1;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  previousScanRefNumber: any;
  lightTheme: boolean = false;

  private _subscriptions: Subscription[] = [];

  constructor(
    private messageService: MessageService,
    private commonService: CommonService,
    private loaderService: LoaderService,
    private themeService: ThemeService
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
          this.initializeData();
        }
      }
    );
    this._subscriptions.push(zoneScannerSub);
    let themeSub = this.themeService.themeSubject.subscribe((res: any) => {
      this.lightTheme = res === 'light-theme';
      this.buildCyvarBeforeChart();
      this.buildCyvarAfterChart();
      this.buildAleEconomicCapital();
      this.buildRiskResistance();
      this.buildAleData();
    });
    this._subscriptions.push(themeSub);
  }

  initializeData() {
    this.loadRosiChart();
    this.loadRiskResistance();
    // this.loadPreviousAssumptions();
    this.loadLecVarBefore();
    this.loadLecVarAfter();
    this.loadALEData();
    this.loadAleEconomicCapital();
  }

  loadRosiChart() {
    this.commonService
      .commonApiMethod('assumptionsUrl', 'GET', 'getRosi')
      .subscribe((response: any) => {
        if (response.status !== 'success') return;

        const payload = response.payload;

        const labels = payload.map((i: any) => `ARO ${i.ARO}`);

        const aleBefore = payload.map((i: any) => i.ALE_before);
        const aleAfter = payload.map((i: any) => i.ALE_after);
        const secCost = payload.map((i: any) => i.Security_Cost);

        const rosiPercent = payload.map((i: any) =>
          parseFloat(i['ROSI_%'].replace('%', ''))
        );

        this.rosiOptions = {
          tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'shadow' },
          },

          legend: {
            data: [
              'ALE before controls',
              'ALE after controls (residual risk)',
              'Security cost (annualised)',
              'ROSI %',
            ],
            textStyle: { color: '#8a8a9b' },
            top: 10,
          },

          xAxis: {
            type: 'category',
            data: labels,
            axisLabel: { fontWeight: 'bold' },
            splitLine: {
              show: true,
              lineStyle: {
                color: '#23232f',
              },
            },
          },

          yAxis: [
            {
              type: 'value',
              name: 'Amount',
              position: 'left',
              axisLabel: { formatter: '{value}' },
              splitLine: {
                show: true,
                lineStyle: {
                  color: '#23232f',
                },
              },
            },
            {
              type: 'value',
              name: 'ROSI (%)',
              position: 'right',
              axisLabel: { formatter: '{value}%' },
              splitLine: {
                show: true,
                lineStyle: {
                  color: '#23232f',
                },
              },
            },
          ],

          grid: { left: '6%', right: '6%', bottom: '10%' },

          series: [
            {
              name: 'ALE before controls',
              type: 'bar',
              stack: 'stack0',
              data: aleBefore,
              barWidth: 25,
              itemStyle: { color: '#83000b' },
              label: {
                show: true,
                position: 'top',
                formatter: (p: any) => `$${p.value.toFixed(0)}`,
                textStyle: {
                  color: '#ffffff',
                  textBorderColor: '#000',
                  textBorderWidth: 0,
                  fontWeight: 'bold',
                },
              },
            },
            {
              name: 'ALE after controls (residual risk)',
              type: 'bar',
              stack: 'stack1',
              data: aleAfter,
              barWidth: 25,
              itemStyle: { color: '#1275C1' },
            },
            {
              name: 'Security cost (annualised)',
              type: 'bar',
              stack: 'stack1',
              data: secCost,
              barWidth: 25,
              itemStyle: { color: '#064372' },
            },
            {
              name: 'ROSI %',
              type: 'line',
              yAxisIndex: 1,
              data: rosiPercent,
              smooth: true,
              symbol: 'circle',
              symbolSize: 12,
              itemStyle: { color: '#ffe600' },
              label: {
                show: true,
                formatter: (p: any) => `${p.value.toLocaleString()}%`,
                position: 'top',
                backgroundColor: '#ffe600',
                padding: 3,
                borderRadius: 3,
                color: '#2e2e38',
                fontWeight: 'bold',
              },
              lineStyle: {
                width: 3,
                color: '#ffe600',
              },
            },
          ],
        };
      });
  }

  loadAleEconomicCapital() {
    this.commonService
      .commonApiMethod('assumptionsUrl', 'GET', 'getAleEconomicCapital')
      .subscribe((response: any) => {
        if (response.status !== 'success') return;
        this.aleAppetite = response;
        this.buildAleEconomicCapital();
      });
  }

  buildAleEconomicCapital() {
    if (!this.aleAppetite) return;
    const res = this.aleAppetite;

    const beforeControls = res.ALE.before_controls;
    const afterControls = res.ALE.after_controls;
    const scenarios = res.inputs.scenarios;

    const econCap = res.limits.economic_capital;

    const lowRA = res.limits.risk_appetites['Low Appetite (4%)'];
    const medRA = res.limits.risk_appetites['Medium Appetite (8%)'];
    const highRA = res.limits.risk_appetites['High Appetite (12%)'];

    this.aleComparisonData = {
      tooltip: { trigger: 'axis' },

      legend: {
        data: [
          'ALE Before Controls',
          'ALE After Controls',
          `Economic Capital ($${econCap}M)`,
          'Risk Appetite 4%',
          'Risk Appetite 8%',
          'Risk Appetite 12%',
        ],
        textStyle: { color: this.lightTheme ? '#656579' : '#656579' },
        top: 10,
      },

      xAxis: {
        type: 'category',
        data: scenarios.map((s: any) => `Scenario (ARO=${s})`),
        splitLine: {
          show: true,
          lineStyle: { color: this.lightTheme ? '#e6e6e9' : '#2e2e38' },
        },
      },

      yAxis: {
        type: 'value',
        name: 'Financial Impact (Million USD $)',
        splitLine: {
          lineStyle: { color: this.lightTheme ? '#e6e6e9' : '#2e2e38' },
        },
      },

      grid: { left: '7%', right: '7%', bottom: '10%' },

      series: [
        {
          name: 'ALE Before Controls',
          type: 'line',
          data: beforeControls,
          smooth: true,
          symbol: 'circle',
          symbolSize: 10,
          itemStyle: { color: this.lightTheme ? '#c70117' : '#ff4136' },
          lineStyle: {
            width: 3,
            color: this.lightTheme ? '#c70117' : '#ff4136',
          },
        },
        {
          name: 'ALE After Controls',
          type: 'line',
          data: afterControls,
          smooth: true,
          symbol: 'circle',
          symbolSize: 10,
          itemStyle: { color: '#1275c1' },
          lineStyle: { width: 3, color: '#1275c1' },
        },

        {
          name: `Economic Capital ($${econCap}M)`,
          type: 'line',
          data: [econCap, econCap, econCap],
          symbol: 'none',
          lineStyle: {
            color: this.lightTheme ? '#da5bb3' : '#a04082',
            width: 2,
            type: 'dashed',
          },
          label: {
            show: true,
            position: 'end',
            formatter: `Economic Capital ($${econCap}M)`,
            color: this.lightTheme ? '#da5bb3' : '#a04082',
            fontWeight: 'bold',
          },
        },

        {
          name: 'Risk Appetite 4%',
          type: 'line',
          data: [lowRA, lowRA, lowRA],
          symbol: 'none',
          lineStyle: {
            color: this.lightTheme ? '#2db757' : '#1f893f',
            type: 'dashed',
            width: 2,
          },
          label: {
            show: true,
            position: 'end',
            formatter: `Risk Appetite 4% ($${lowRA}M)`,
            color: this.lightTheme ? '#2db757' : '#1f893f',
          },
        },
        {
          name: 'Risk Appetite 8%',
          type: 'line',
          data: [medRA, medRA, medRA],
          symbol: 'none',
          lineStyle: {
            color: this.lightTheme ? '#2db757' : '#1f893f',
            type: 'dashed',
            width: 2,
          },
          label: {
            show: true,
            position: 'end',
            formatter: `Risk Appetite 8% ($${medRA}M)`,
            color: this.lightTheme ? '#2db757' : '#1f893f',
          },
        },
        {
          name: 'Risk Appetite 12%',
          type: 'line',
          data: [highRA, highRA, highRA],
          symbol: 'none',
          lineStyle: {
            color: this.lightTheme ? '#2db757' : '#1f893f',
            type: 'dashed',
            width: 2,
          },
          label: {
            show: true,
            position: 'end',
            formatter: `Risk Appetite 12% ($${highRA}M)`,
            color: this.lightTheme ? '#2db757' : '#1f893f',
          },
        },
      ],
    };
  }

  loadRiskResistance() {
    this.commonService
      .commonApiMethod('assumptionsUrl', 'GET', 'getRiskResistance')
      .subscribe((response: any) => {
        if (response.status !== 'success') return;
        this.cyberRisk = response.payload;
        this.buildRiskResistance();
      });
  }

  buildRiskResistance() {
    const riskScore = this.cyberRisk?.risk_score;
    const reducedRisk = this.cyberRisk?.reduced_risk;
    const resistanceStrength = this.cyberRisk?.resistance_strength;
    const riskAppetite = this.cyberRisk?.risk_appetite / 100;

    this.cyberRiskOptions = {
      grid: { left: '8%', right: '5%', top: '15%', bottom: '12%' },

      tooltip: { trigger: 'axis' },

      xAxis: {
        type: 'category',
        data: ['Risk Metrics'],
        axisLabel: { fontSize: 12 },
        splitLine: {
          lineStyle: { color: this.lightTheme ? '#e6e6e9' : '#2e2e38' },
        },
      },

      yAxis: {
        type: 'value',
        min: 0,
        max: 1,
        name: 'Normalized Value (0-1)',
        nameLocation: 'middle',
        nameGap: 45,
        splitLine: {
          lineStyle: { color: this.lightTheme ? '#e6e6e9' : '#2e2e38' },
        },
      },

      legend: {
        bottom: 0,
        textStyle: { color: this.lightTheme ? '#656579' : '#656579' },
        data: ['Inherent Risk', 'Reduced Risk', 'Resistance Strength'],
      },

      series: [
        {
          name: 'Inherent Risk',
          type: 'bar',
          data: [riskScore],
          barWidth: 50,
          itemStyle: { color: this.lightTheme ? '#55a6fc' : '#0f69ae' },
          label: {
            show: true,
            position: 'top',
            formatter: riskScore.toFixed(3),
            backgroundColor: 'transparent',
            borderColor: 'transparent',
            color: this.lightTheme ? '#2e2e38' : '#e6e6e9',
          },
        },
        {
          name: 'Reduced Risk',
          type: 'bar',
          data: [reducedRisk],
          barWidth: 50,
          itemStyle: { color: this.lightTheme ? '#0f69ae' : '#064372' },
          label: {
            show: true,
            position: 'top',
            formatter: reducedRisk.toFixed(3),
            backgroundColor: 'transparent',
            borderColor: 'transparent',
            color: this.lightTheme ? '#2e2e38' : '#e6e6e9',
          },
        },
        {
          name: 'Resistance Strength',
          type: 'scatter',
          symbolSize: 20,
          data: [resistanceStrength],
          itemStyle: {
            color: this.lightTheme ? '#5e36bc' : '#361c75',
            borderColor: this.lightTheme ? '#361c75' : '#5e36bc',
            borderWidth: 2,
          },
          label: {
            show: true,
            formatter: (resistanceStrength * 100).toFixed(0) + '%',
            position: 'top',
            fontWeight: 'bold',
            backgroundColor: 'transparent',
            borderColor: 'transparent',
            color: this.lightTheme ? '#2e2e38' : '#e6e6e9',
            padding: 0,
          },
        },
        {
          type: 'line',
          data: [resistanceStrength, resistanceStrength],
          markLine: {
            data: [{ yAxis: resistanceStrength }],
            lineStyle: {
              type: 'dashed',
              color: this.lightTheme ? '#5e36bc' : '#361c75',
            },
            label: {
              backgroundColor: 'transparent',
              borderColor: 'transparent',
              color: this.lightTheme ? '#2e2e38' : '#e6e6e9',
            },
          },
        },
        {
          type: 'line',
          markLine: {
            data: [{ yAxis: riskAppetite }],
            lineStyle: {
              type: 'dashed',
              color: this.lightTheme ? '#2db757' : '#1f893f',
            },
            label: {
              formatter: `Appetite = ${riskAppetite.toFixed(2)}`,
              backgroundColor: 'transparent',
              borderColor: 'transparent',
              color: this.lightTheme ? '#2e2e38' : '#e6e6e9',
            },
          },
        },
      ],
    };

    const percent = (resistanceStrength * 100).toFixed(0);

    this.riskGaugeOption = {
      series: [
        {
          type: 'gauge',
          startAngle: 90,
          endAngle: -270,
          radius: '100%',
          min: 0,
          max: 100,
          progress: {
            show: true,
            width: 12,
            roundCap: true,
            itemStyle: {
              color: this.lightTheme ? '#55a6fc' : '#0f69ae',
            },
          },
          pointer: { show: false },
          axisLine: {
            lineStyle: {
              width: 12,
              color: [[1, this.lightTheme ? '#656579' : '#2e2e38']],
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
            formatter: `Resistance\n${percent}%`,
            color: this.lightTheme ? '#2e2e38' : '#e6e6e9',
          },

          data: [{ value: percent }],
        },
      ],
    };
  }

  loadLecVarBefore() {
    this.commonService
      .commonApiMethod('assumptionsUrl', 'GET', 'getCyvarBefore')
      .subscribe((res: any) => {
        if (res.status === 'success') {
          this.cyvarBeforeData = res;
          this.buildCyvarBeforeChart();
        }
      });
  }

  buildCyvarBeforeChart() {
    if (!this.cyvarBeforeData) return;

    const res = this.cyvarBeforeData;

    const varValues = res.var_values ?? [];
    const percentiles = res.percentiles ?? [];
    const riskAppetite = res.risk_appetites ?? {};
    const lossGrid = res.loss_grid ?? [];
    const curveData = res.exceedance_probs ?? [];

    const lowX = riskAppetite['Low Appetite (4%)'];
    const medX = riskAppetite['Medium Appetite (8%)'];
    const highX = riskAppetite['High Appetite (12%)'];

    this.cyvarBefore = {
      tooltip: {
        trigger: 'axis',
        formatter: (params: any) => {
          let txt = '';
          params.forEach((p: any) => {
            if (p.seriesName === 'Percentiles') {
              const i = p.dataIndex;
              txt += `${p.seriesName}: ${percentiles[i]}th → $${varValues[
                i
              ].toFixed(2)}M (P≥x=${curveData[i].toFixed(3)})<br/>`;
            } else {
              txt += `${p.seriesName}: ($${p.value[0].toFixed(
                2
              )}M, ${p.value[1].toFixed(3)})<br/>`;
            }
          });
          return txt;
        },
      },

      xAxis: {
        type: 'value',
        name: 'Loss (M$)',
        nameTextStyle: { color: this.lightTheme ? '#656579' : '#656579' },
        axisLabel: {
          color: this.lightTheme ? '#656579' : '#656579',
          formatter: (v: any) => `$${v.toFixed(2)}M`,
        },
        axisLine: {
          lineStyle: { color: this.lightTheme ? '#e6e6e9' : '#2e2e38' },
        },
        splitLine: {
          lineStyle: { color: this.lightTheme ? '#e6e6e9' : '#2e2e38' },
        },
      },

      yAxis: {
        type: 'value',
        name: 'P(L ≥ x)',
        nameTextStyle: { color: this.lightTheme ? '#656579' : '#656579' },
        min: 0,
        max: 1,
        axisLabel: { color: this.lightTheme ? '#656579' : '#656579' },
        axisLine: {
          lineStyle: { color: this.lightTheme ? '#e6e6e9' : '#2e2e38' },
        },
        splitLine: {
          lineStyle: { color: this.lightTheme ? '#e6e6e9' : '#2e2e38' },
        },
      },

      series: [
        {
          name: 'LEC Curve',
          type: 'line',
          smooth: true,
          symbol: 'none',
          lineStyle: {
            width: 3,
            color: this.lightTheme ? '#55a6fc' : '#0f69ae',
          },
          data: lossGrid.map((v: any, i: any) => [v, curveData[i]]),
          markLine: {
            symbol: 'none',
            data: [
              {
                xAxis: lowX,
                lineStyle: { color: this.lightTheme ? '#c70117' : '#ff4136' },
              },
              {
                xAxis: medX,
                lineStyle: { color: this.lightTheme ? '#ff9831' : '#b26100' },
              },
              {
                xAxis: highX,
                lineStyle: { color: this.lightTheme ? '#2db757' : '#1f893f' },
              },
            ],
            lineStyle: { type: 'dashed', width: 1 },
            label: {
              show: true,
              position: 'insideStart',
              offset: [0, 20],
              fontSize: 10,
              color: this.lightTheme ? '#2e2e38' : '#afaeba',
              formatter: (p: any) => {
                const x = p.data.xAxis;
                let labels = [];
                if (x === lowX) labels.push('Low VaR (4%)');
                if (x === medX) labels.push('Medium VaR (8%)');
                if (x === highX) labels.push('High VaR (12%)');
                return labels.join('\n');
              },
            },
          },
        },

        {
          name: 'Percentiles',
          type: 'scatter',
          z: 10,
          symbolSize: 14,
          itemStyle: {
            color: this.lightTheme ? '#c70117' : '#ff4136',
            borderColor: this.lightTheme ? '#ff4136' : '#c70117',
            borderWidth: 1,
          },
          label: {
            show: true,
            formatter: (p: any) =>
              `${percentiles[p.dataIndex]}th\n$${varValues[p.dataIndex].toFixed(
                2
              )}M`,
            position: 'right',
            offset: [6, 0],
            color: this.lightTheme ? '#23232f' : '#d7d7dc',
            fontWeight: 'bold',
          },
          data: varValues.map((loss: number, i: number) => [
            loss,
            1 - percentiles[i] / 100,
          ]),
        },
      ],
    };
  }

  loadLecVarAfter() {
    this.commonService
      .commonApiMethod('assumptionsUrl', 'GET', 'getCyvarAfter')
      .subscribe((res: any) => {
        if (res.status === 'success') {
          this.cyvarAfterData = res;
          this.buildCyvarAfterChart();
        }
      });
  }

  buildCyvarAfterChart() {
    if (!this.cyvarAfterData) return;

    const res = this.cyvarAfterData;

    const varValues = res.var_values ?? [];
    const percentiles = res.percentiles ?? [];
    const riskAppetite = res.risk_appetites ?? {};
    const lossGrid = res.loss_grid ?? [];
    const curveData = res.exceedance_probs ?? [];

    const lowX = riskAppetite['Low Appetite (4%)'];
    const medX = riskAppetite['Medium Appetite (8%)'];
    const highX = riskAppetite['High Appetite (12%)'];

    this.cyvarAfter = {
      tooltip: {
        trigger: 'axis',
        formatter: (params: any) => {
          let txt = '';
          params.forEach((p: any) => {
            if (p.seriesName === 'Percentiles') {
              const i = p.dataIndex;
              txt += `${p.seriesName}: ${percentiles[i]}th → $${varValues[
                i
              ].toFixed(2)}M (P≥x=${curveData[i].toFixed(3)})<br/>`;
            } else {
              txt += `${p.seriesName}: ($${p.value[0].toFixed(
                2
              )}M, ${p.value[1].toFixed(3)})<br/>`;
            }
          });
          return txt;
        },
      },

      xAxis: {
        type: 'value',
        name: 'Loss (M$)',
        nameTextStyle: { color: this.lightTheme ? '#656579' : '#656579' },
        axisLabel: {
          color: this.lightTheme ? '#656579' : '#656579',
          formatter: (v: any) => `$${v.toFixed(2)}M`,
        },
        axisLine: {
          lineStyle: { color: this.lightTheme ? '#e6e6e9' : '#2e2e38' },
        },
        splitLine: {
          lineStyle: { color: this.lightTheme ? '#e6e6e9' : '#2e2e38' },
        },
      },

      yAxis: {
        type: 'value',
        name: 'P(L ≥ x)',
        nameTextStyle: { color: this.lightTheme ? '#656579' : '#656579' },
        min: 0,
        max: 1,
        axisLabel: { color: this.lightTheme ? '#656579' : '#656579' },
        axisLine: {
          lineStyle: { color: this.lightTheme ? '#e6e6e9' : '#2e2e38' },
        },
        splitLine: {
          lineStyle: { color: this.lightTheme ? '#e6e6e9' : '#2e2e38' },
        },
      },

      series: [
        {
          name: 'LEC Curve',
          type: 'line',
          smooth: true,
          symbol: 'none',
          lineStyle: {
            width: 3,
            color: this.lightTheme ? '#55a6fc' : '#0f69ae',
          },
          data: lossGrid.map((v: any, i: any) => [v, curveData[i]]),
          markLine: {
            symbol: 'none',
            data: [
              {
                xAxis: lowX,
                lineStyle: { color: this.lightTheme ? '#c70117' : '#ff4136' },
              },
              {
                xAxis: medX,
                lineStyle: { color: this.lightTheme ? '#ff9831' : '#b26100' },
              },
              {
                xAxis: highX,
                lineStyle: { color: this.lightTheme ? '#2db757' : '#1f893f' },
              },
            ],
            lineStyle: { type: 'dashed', width: 1 },
            label: {
              show: true,
              position: 'insideStart',
              offset: [0, 20],
              fontSize: 10,
              color: this.lightTheme ? '#2e2e38' : '#afaeba',
              formatter: (p: any) => {
                const x = p.data.xAxis;
                let labels = [];
                if (x === lowX) labels.push('Low VaR (4%)');
                if (x === medX) labels.push('Medium VaR (8%)');
                if (x === highX) labels.push('High VaR (12%)');
                return labels.join('\n');
              },
            },
          },
        },

        {
          name: 'Percentiles',
          type: 'scatter',
          z: 10,
          symbolSize: 14,
          itemStyle: {
            color: this.lightTheme ? '#2db757' : '#1f893f',
            borderColor: this.lightTheme ? '#1f893f' : '#2db757',
            borderWidth: 1,
          },
          label: {
            show: true,
            formatter: (p: any) =>
              `${percentiles[p.dataIndex]}th\n$${varValues[p.dataIndex].toFixed(
                2
              )}M`,
            position: 'right',
            offset: [6, 0],
            color: this.lightTheme ? '#23232f' : '#d7d7dc',
            fontWeight: 'bold',
          },
          data: varValues.map((loss: number, i: number) => [
            loss,
            1 - percentiles[i] / 100,
          ]),
        },
      ],
    };
  }

  loadALEData() {
    this.commonService
      .commonApiMethod('assumptionsUrl', 'GET', 'getAle')
      .subscribe((res: any) => {
        if (res.status !== 'success') return;
        this.ale = res;
        this.buildAleData();
      });
  }

  buildAleData() {
    const aleBefore = this.ale?.ALE_before ?? [];
    const aleAfter = this.ale?.ALE_after ?? [];
    const scenarios = this.ale?.scenarios ?? [];

    const aleBeforeM = aleBefore.map((v: any) => +(v / 1000).toFixed(2));
    const aleAfterM = aleAfter.map((v: any) => +(v / 1000).toFixed(2));

    const labels = scenarios.map(
      (s: any, i: any) => `Scenario ${i + 1} (ARO=${s})`
    );

    this.aleData = {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
      },

      legend: {
        data: ['ALE Before Controls', 'ALE After Controls'],
        top: 10,
        textStyle: { color: this.lightTheme ? '#656579' : '#656579' },
      },

      grid: { left: '8%', right: '5%', bottom: '10%', top: '15%' },

      xAxis: {
        type: 'category',
        data: labels,
        axisLabel: {
          color: this.lightTheme ? '#656579' : '#656579',
          fontSize: 12,
        },
        axisLine: {
          lineStyle: { color: this.lightTheme ? '#e6e6e9' : '#2e2e38' },
        },
      },

      yAxis: {
        type: 'value',
        name: 'Million USD ($M)',
        nameTextStyle: { color: this.lightTheme ? '#656579' : '#656579' },
        axisLabel: { color: this.lightTheme ? '#656579' : '#656579' },
        splitLine: {
          lineStyle: { color: this.lightTheme ? '#e6e6e9' : '#2e2e38' },
        },
      },

      series: [
        {
          name: 'ALE Before Controls',
          type: 'bar',
          data: aleBeforeM,
          barWidth: 25,
          itemStyle: { color: '#ffe600' },
          label: {
            show: true,
            position: 'top',
            color: this.lightTheme ? '#23232f' : '#d7d7dc',
            fontWeight: 'bold',
            formatter: (p: any) => p.value.toFixed(2),
          },
        },

        {
          name: 'ALE After Controls',
          type: 'bar',
          data: aleAfterM,
          barWidth: 25,
          itemStyle: { color: '#33333e' },
          label: {
            show: true,
            position: 'top',
            color: this.lightTheme ? '#23232f' : '#d7d7dc',
            fontWeight: 'bold',
            formatter: (p: any) => p.value.toFixed(2),
          },
        },
      ],
    };
  }

  loadPreviousAssumptions() {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'getAssumptions', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (response) => {
          if (response.success && response.payload) {
            this.assumptions = response.payload;
            this.showAssumptions = true;
          } else {
            this.messageService.add({
              severity: 'info',
              summary: 'Info',
              detail: 'No assumptions found',
            });
            this.assumptions = [];
            this.showAssumptions = false;
          }
        },
        (error) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to fetch assumptions',
          });
          console.error('Error fetching assumptions:', error);
        }
      );
  }

  get reduced() {
    return this.cyberRisk?.risk_score - this.cyberRisk?.reduced_risk;
  }

  get reducedPercent() {
    return ((this.reduced / this.cyberRisk?.risk_score) * 100).toFixed(1);
  }

  get gray() {
    return 1 - this.cyberRisk?.risk_score;
  }

  format(v: number) {
    return v != null ? v.toFixed(2) : '';
  }

  toggleAssumptions() {
    if (!this.showAssumptions) {
      this.loadPreviousAssumptions();
    } else {
      this.showAssumptions = false;
    }
  }

  openMaximizedEChart(title: string, options: any): void {
    this.maximizedChartTitle = title;
    this.maximizedChartOptions = JSON.parse(JSON.stringify(options));
    this.displayMaximized = true;
  }

  openTakeaways(title: string, takeaways: string[]) {
    this.dialogTitle = title;
    this.dialogTakeaways = takeaways;
    this.showDialog = true;
  }
}
