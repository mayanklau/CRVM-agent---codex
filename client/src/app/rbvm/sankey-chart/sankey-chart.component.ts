import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Chart, TooltipItem } from 'chart.js';
import { SankeyController, Flow } from 'chartjs-chart-sankey';
import { CommonService } from '../../services/common.service';
import { LoaderService } from '../../services/loader.service';
import { catchError, forkJoin, map, Observable, of, Subscription } from 'rxjs';
import { DialogService } from 'primeng/dynamicdialog';
import { asset } from '../shared/models/vulnerability-list';
import { MenuItem, MessageService, SelectItem } from 'primeng/api';
import { ViewChild } from '@angular/core';
import { TieredMenu } from 'primeng/tieredmenu';
import { ColumnInput } from 'jspdf-autotable';
interface SankeyData {
  from: string;
  to: string;
  flow: number;
}
interface CustomToolTipItem extends TooltipItem<'sankey'> {
  raw: SankeyData;
}
@Component({
  selector: 'app-sankey-chart',
  templateUrl: './sankey-chart.component.html',
  styleUrl: './sankey-chart.component.scss',
})
export class SankeyChartComponent implements OnInit, OnDestroy {
  public sankeyData: SankeyData[] = [];
  scanner: string = 'tenable';
  pathParam!: any;
  aesCount: any;
  vulnBySeverityaes: any = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  };
  vulnBySeverity: any = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    totalCount: 0,
  };
  scannerSeverity: any = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  };
  zoneId: number = 1;
  scannerId: number = 1;
  previousScanRefNumber: any;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  pageNumber: number = 1;
  pageSize: number = 50;
  private _subscriptions: Subscription[] = [];
  chart!: Chart<'sankey', SankeyData[], unknown>;
  showLoader: boolean = true;
  tableData: any;
  model: any;
  tableHeaders: any;
  tableDetails: any;
  scannerName: string = 'tenable';
  totalRecords: any;
  currentType: any;
  currentSeverity: any;
  showCheckBoxes: any;
  downloadItems: MenuItem[] | undefined;
  columns: SelectItem[] = [];
  exportColumns: ColumnInput[] = [];
  _selectedColumns!: any[];
  selectedFormat: string = '';
  selectedPatches: any[] = [];
  listTitle: string = '';
  showList: boolean = false;
  type: any;

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    private dialogService: DialogService,
    private cdRef: ChangeDetectorRef,
    private messageService: MessageService
  ) {}

  @ViewChild('downloadMenu') downloadMenu!: TieredMenu;

  ngOnInit() {
    this.commonService.currentScannerName.subscribe((source) => {
      this.scannerName = source;
    });
    let zoneScannerSub = this.commonService.currentZone.subscribe((zoneId) => {
      this.showList = false;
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
        this.model = asset.model;
        this.columns = this.model[this.currentType]?.reports
          ? this.model[this.currentType]?.reports
          : [
              { label: 'IP Address', code: 'hostIP' },
              { label: 'Cve ID', code: 'cveID' },
              { label: 'CyTwin Score', code: 'CyTwinRiskScore' },
              { label: 'Vulnerability Score', code: 'VulnerabilityScore' },
            ];

        this._selectedColumns = [...this.columns];
      }
      Chart.register(SankeyController, Flow);
      this.getAllData();
    });
    this._subscriptions.push(zoneScannerSub);
  }

  getAllData() {
    const aesCount$ = this.getaescount();
    const vulnerabilitySeverityCount$ = this.getVulnerabilitySeverityCount();
    const scannerSeverityCount$ = this.getscannerSeverity();

    forkJoin([
      vulnerabilitySeverityCount$,
      scannerSeverityCount$,
      aesCount$,
    ]).subscribe(
      ([severityCount, result, aesCount]) => {
        this.vulnBySeverity = severityCount;
        this.scannerSeverity = result;
        this.aesCount = aesCount;
        this.createSankeyData();
      },
      (err) => {
        console.error('Error fetching data', err);
      }
    );
  }

  getVulnerabilitySeverityCount(): Observable<any> {
    return this.commonService
      .commonApiMethod('assetUrl', 'GET', 'vulnerabilitySeverityCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .pipe(
        map((res: any) => ({
          critical: res.payload[0]?.Count || 0,
          high: res.payload[1]?.Count || 0,
          medium: res.payload[2]?.Count || 0,
          low: res.payload[3]?.Count || 0,
          none: res.payload[4]?.Count || 0,
          totalCount: res.totalCount || 0,
        })),
        catchError(() =>
          of({
            critical: 0,
            high: 0,
            medium: 0,
            low: 0,
            none: 0,
          })
        )
      );
  }

  getaescount(): Observable<number> {
    return this.commonService
      .commonApiMethod('assetUrl', 'GET', 'totalAESCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .pipe(
        map((res: any) => {
          this.aesCount =
            res?.payload && res.payload.length > 0 ? res.payload[0].Count : 0;
          return this.aesCount;
        }),
        catchError((err: any) => {
          console.error('AES count fetch error:', err);
          this.aesCount = 0;
          return of(0);
        })
      );
  }

  getscannerSeverity(): Observable<any> {
    return this.commonService
      .commonApiMethod('assetUrl', 'GET', 'scannerSeverityCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .pipe(
        map((res: any) => ({
          critical: res.result[0]?.Critical || 0,
          high: res.result[0]?.High || 0,
          medium: res.result[0]?.Medium || 0,
          low: res.result[0]?.Low || 0,
          misc: res.result[0]?.Misc || 0,
          totalCount: res.result[0]?.totalCount || 0,
        })),
        catchError(() =>
          of({
            critical: 0,
            high: 0,
            medium: 0,
            low: 0,
            none: 0,
            totalCount: 0,
          })
        )
      );
  }

  createSankeyData() {
    this.sankeyData = [];

    if (
      this.scannerSeverity.totalCount &&
      this.scannerSeverity.totalCount > 0
    ) {
      if (this.scannerSeverity.critical) {
        this.sankeyData.push({
          from: `Critical : ${this.scannerSeverity.critical}`,
          to: `Total:${this.scannerSeverity.totalCount}`,
          flow: 31,
        });
      }
      if (this.scannerSeverity.high) {
        this.sankeyData.push({
          from: `High : ${this.scannerSeverity.high}`,
          to: `Total:${this.scannerSeverity.totalCount}`,
          flow: 31,
        });
      }
      if (this.scannerSeverity.medium) {
        this.sankeyData.push({
          from: `Medium : ${this.scannerSeverity.medium}`,
          to: `Total:${this.scannerSeverity.totalCount}`,
          flow: 31,
        });
      }
      if (this.scannerSeverity.low) {
        this.sankeyData.push({
          from: `Low : ${this.scannerSeverity.low}`,
          to: `Total:${this.scannerSeverity.totalCount}`,
          flow: 31,
        });
      }
      if (this.scannerSeverity.misc) {
        this.sankeyData.push({
          from: `Miscellaneous : ${this.scannerSeverity.misc}`,
          to: `Total:${this.scannerSeverity.totalCount}`,
          flow: 31,
        });
      }

      if (this.vulnBySeverity.totalCount) {
        this.sankeyData.push(
          {
            from: `Total:${this.scannerSeverity.totalCount}`,
            to: `Critical: ${this.vulnBySeverity.critical}`,
            flow: 30,
          },
          {
            from: `Total:${this.scannerSeverity.totalCount}`,
            to: `High: ${this.vulnBySeverity.high}`,
            flow: 30,
          },
          {
            from: `Total:${this.scannerSeverity.totalCount}`,
            to: `Medium: ${this.vulnBySeverity.medium}`,
            flow: 30,
          },
          {
            from: `Total:${this.scannerSeverity.totalCount}`,
            to: `Low: ${this.vulnBySeverity.low}`,
            flow: 30,
          },
          {
            from: `Total:${this.scannerSeverity.totalCount}`,
            to: `None: ${this.vulnBySeverity.none}`,
            flow: 30,
          }
        );

        this.sankeyData.push(
          {
            from: `Critical: ${this.vulnBySeverity.critical}`,
            to: `Total : ${this.vulnBySeverity.totalCount}`,
            flow: 20,
          },
          {
            from: `High: ${this.vulnBySeverity.high}`,
            to: `Total : ${this.vulnBySeverity.totalCount}`,
            flow: 20,
          },
          {
            from: `Medium: ${this.vulnBySeverity.medium}`,
            to: `Total : ${this.vulnBySeverity.totalCount}`,
            flow: 20,
          },
          {
            from: `Low: ${this.vulnBySeverity.low}`,
            to: `Total : ${this.vulnBySeverity.totalCount}`,
            flow: 20,
          },
          {
            from: `None: ${this.vulnBySeverity.none}`,
            to: `Total : ${this.vulnBySeverity.totalCount}`,
            flow: 20,
          }
        );

        if (this.aesCount) {
          this.sankeyData.push({
            from: `Total : ${this.vulnBySeverity.totalCount}`,
            to: `CPM Prioritised Vulnerabilities : ${this.aesCount}`,
            flow: 20,
          });
          this.sankeyData.push({
            from: `Total : ${this.vulnBySeverity.totalCount}`,
            to: `CPM Prioritised Vulnerabilities : ${this.aesCount}`,
            flow: 20,
          });
          this.sankeyData.push({
            from: `Total : ${this.vulnBySeverity.totalCount}`,
            to: `CPM Prioritised Vulnerabilities : ${this.aesCount}`,
            flow: 20,
          });
          this.sankeyData.push({
            from: `Total : ${this.vulnBySeverity.totalCount}`,
            to: `CPM Prioritised Vulnerabilities : ${this.aesCount}`,
            flow: 20,
          });
        }
      }
    }

    if (this.chart) {
      this.chart.destroy();
    }
    if (this.sankeyData?.length) this.createSankeyChart();
    this.showLoader = false;
  }

  createSankeyChart() {
    const ctx = document.getElementById('sankeyChart') as HTMLCanvasElement;
    this.chart = new Chart(ctx, {
      type: 'sankey',
      data: {
        datasets: [
          {
            label: 'Risk Flow',
            data: this.sankeyData,
            colorFrom: (ctx) =>
              this.getColorFrom(ctx.dataset.data[ctx.dataIndex].from),
            colorTo: (ctx) =>
              this.getColorTo(ctx.dataset.data[ctx.dataIndex].to),
            borderWidth: 0,
            borderColor: 'none',
            color: 'white',
            size: 'max',
          },
        ],
      },
      options: {
        responsive: true,
        animation: {
          duration: 500,
        },
        font: {
          family: '"ey_interstate", sans-serif',
        },
        onHover: (event: any, chartElement: any) => {
          const point = chartElement.length;
          event.native.target.style.cursor = point ? 'pointer' : 'default';
        },
        plugins: {
          legend: {
            display: false,
            position: 'top',
            labels: {
              boxWidth: 40,
              boxHeight: 20,
              color: 'white',
              font: {
                size: 14,
                weight: 'bold',
              },
              padding: 10,
            },
          },
          tooltip: {
            callbacks: {
              label: (tooltipItem: CustomToolTipItem) => {
                const { from, to } = tooltipItem.raw;
                return `${from} → ${to}`;
              },
              labelColor: (tooltipItem: any) => {
                const dataItem =
                  tooltipItem.chart.data.datasets[0].data[
                    tooltipItem.dataIndex
                  ];

                return {
                  borderColor: 'black',
                  backgroundColor:
                    this.getColorFrom(dataItem.from) ||
                    this.getColorTo(dataItem.to),
                };
              },
            },
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            titleColor: 'white',
            titleFont: {
              family: '"ey_interstate", sans-serif',
              size: 14,
            },
            bodyFont: {
              family: '"ey_interstate", sans-serif',
              size: 13,
            },
          },
        },
        onClick: (evt: any) => {
          const activePoints = this.chart.getElementsAtEventForMode(
            evt,
            'nearest',
            { intersect: true },
            true
          );
          if (activePoints.length) {
            const index = activePoints[0].index;
            const clickedData = this.sankeyData[index];

            if (
              clickedData.to ===
              `CPM Prioritised Vulnerabilities : ${this.aesCount}`
            ) {
              this.updateTableData('aes', '');
            } else if (
              clickedData.from === `Critical : ${this.scannerSeverity.critical}`
            ) {
              this.updateTableData('uploadedVulnList', 'Critical');
            } else if (
              clickedData.from === `High : ${this.scannerSeverity.high}`
            ) {
              this.updateTableData('uploadedVulnList', 'High');
            } else if (
              clickedData.from === `Medium : ${this.scannerSeverity.medium}`
            ) {
              this.updateTableData('uploadedVulnList', 'Medium');
            } else if (
              clickedData.from === `Low : ${this.scannerSeverity.low}`
            ) {
              this.updateTableData('uploadedVulnList', 'Low');
            } else if (
              clickedData.from ===
              `Miscellaneous : ${this.scannerSeverity.misc}`
            ) {
              this.updateTableData('uploadedVulnList', 'Misc');
            } else if (
              clickedData.to === `Total:${this.scannerSeverity.totalCount}`
            ) {
              this.updateTableData('uploadedVulnList', '');
            } else if (
              clickedData.to === `Critical: ${this.vulnBySeverity.critical}`
            ) {
              this.updateTableData('vulnBySeverity', 'Critical');
            } else if (clickedData.to === `High: ${this.vulnBySeverity.high}`) {
              this.updateTableData('vulnBySeverity', 'High');
            } else if (
              clickedData.to === `Medium: ${this.vulnBySeverity.medium}`
            ) {
              this.updateTableData('vulnBySeverity', 'Medium');
            } else if (clickedData.to === `Low: ${this.vulnBySeverity.low}`) {
              this.updateTableData('vulnBySeverity', 'Low');
            } else if (clickedData.to === `None: ${this.vulnBySeverity.none}`) {
              this.updateTableData('vulnBySeverity', 'None');
            } else if (
              clickedData.from === `Critical: ${this.vulnBySeverity.critical}`
            ) {
              this.updateTableData('vulnBySeverity', 'Critical');
            } else if (
              clickedData.from === `High: ${this.vulnBySeverity.high}`
            ) {
              this.updateTableData('vulnBySeverity', 'High');
            } else if (
              clickedData.from === `Medium: ${this.vulnBySeverity.medium}`
            ) {
              this.updateTableData('vulnBySeverity', 'Medium');
            } else if (clickedData.from === `Low: ${this.vulnBySeverity.low}`) {
              this.updateTableData('vulnBySeverity', 'Low');
            } else if (
              clickedData.from === `None: ${this.vulnBySeverity.none}`
            ) {
              this.updateTableData('vulnBySeverity', 'None');
            } else if (
              clickedData.to === `Total : ${this.vulnBySeverity.totalCount}` ||
              clickedData.from === `Total : ${this.vulnBySeverity.totalCount}`
            ) {
              this.updateTableData('vulnBySeverity', '');
            }
          }
        },
        maintainAspectRatio: false,
        scales: {
          x: {
            ticks: {
              font: {
                family: '"ey_interstate", sans-serif',
              },
              callback: (value) => {
                const strValue = value.toString();
                const maxLength = 500;
                return strValue.length > maxLength
                  ? strValue.slice(0, maxLength) + '...'
                  : strValue;
              },
            },
          },
        },
      },
      plugins: [
        this.customNodeLabelPlugin(
          this.vulnBySeverity.totalCount,
          this.vulnBySeverityaes.totalCount
        ),
      ],
    });
  }

  customNodeLabelPlugin(vulnCountData: any, aesCount: any) {
    return {
      id: 'customNodeLabel',
      afterDatasetsDraw(chart: any) {
        const ctx = chart.ctx;
        ctx.save();
        const drawnLabels = new Set();
        chart.data.datasets.forEach((dataset: any) => {
          dataset.data.forEach((dataPoint: any, index: any) => {
            const model = chart
              .getDatasetMeta(0)
              .data[index].getProps(['x', 'y'], true);

            if (dataPoint.from === `Total : ${aesCount}`) {
              if (!drawnLabels.has('Prioritization Asset')) {
                ctx.fillStyle = 'white';
                ctx.textAlign = 'center';
                ctx.font = 'bold 10px sans-serif';
                ctx.fillText('Prioritization Asset', model.x, model.y - 10);
                drawnLabels.add('Prioritization Asset');
              }
            }
            if (dataPoint.from === `Total : ${vulnCountData}`) {
              if (!drawnLabels.has('Reduction + Aggregation')) {
                ctx.fillStyle = 'white';
                ctx.textAlign = 'center';
                ctx.font = 'bold 10px sans-serif';
                ctx.fillText('Reduction + Aggregation', model.x, model.y - 10);
                drawnLabels.add('Reduction + Aggregation');
              }
            }
          });
        });

        ctx.restore();
      },
    };
  }

  updateTableData(type: string, severity: string, appendData: boolean = false) {
    this.loaderService.show();
    if (type !== this.currentType || severity !== this.currentSeverity) {
      this.pageNumber = 1;
      appendData = false;
    }
    this.currentType = type;
    this.currentSeverity = severity;
    console.log('Severity :', severity);
    console.log('Type :', type);

    switch (type) {
      case 'aes':
        this.type = 'aes';
        this.listTitle = 'Prioritized Vulnerability List';
        this.pathParam = severity;
        this.showList = true;
        break;

      case 'vulnBySeverity':
        this.type = 'sankey-vuln-severity';
        if (severity == '') {
          this.listTitle = 'Total Vulnerability List';
        } else {
          this.listTitle = `Total Vulnerability List : ${this.currentSeverity}`;
        }
        this.pathParam = severity;
        this.showList = true;
        break;

      case 'uploadedVulnList':
        this.type = 'sankey-upload-severity';
        if (severity == '') {
          this.listTitle = 'Total Vulnerability List';
        } else {
          this.listTitle = `Total Vulnerability List : ${this.currentSeverity}`;
        }
        this.pathParam = severity;
        this.showList = true;
        break;

      default:
        console.warn('Unknown type:', type);
    }
  }

  private getColorFrom(from: string): string {
    if (from.includes('Critical')) return '#B3261E';
    if (from.includes('High')) return '#C75C28';
    if (from.includes('Medium')) return '#3E7E55';
    if (from.includes('Low')) return '#3B6EA5';
    if (from.includes('Total')) return '#2D5C6B';
    if (from.includes('Misc')) return '#6E6B7B';
    if (from.includes('None')) return '#6E6B7B';
    return '#2D5C6B';
  }

  private getColorTo(to: string): string {
    if (to.includes('Critical')) return '#B3261E';
    if (to.includes('High')) return '#C75C28';
    if (to.includes('Medium')) return '#3E7E55';
    if (to.includes('Low')) return '#3B6EA5';
    if (to.includes(`CPM Prioritised Vulnerabilities : ${this.aesCount}`))
      return '#B3261E';
    if (to.includes('Misc')) return '#6E6B7B';
    if (to.includes('None')) return '#6E6B7B';
    return '#2D5C6B';
  }

  hideAssetList() {
    this.showList = false;
  }

  ngOnDestroy() {
    if (this.chart) {
      this.chart.destroy();
    }
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
