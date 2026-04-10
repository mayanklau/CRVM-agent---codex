import { Component } from '@angular/core';
import { ElementRef, ViewChild } from '@angular/core';
import { DialogService } from 'primeng/dynamicdialog';
import { CommonService } from '../../services/common.service';
import { LoaderService } from '../../services/loader.service';
import { ThemeService } from '../../services/theme.service';
import { Subscription } from 'rxjs';
import { MessageService } from 'primeng/api';
import { HttpClient } from '@angular/common/http';
import { vulnerability } from '../../rbvm/shared/models/vulnerability-list';
import {
  trigger,
  state,
  style,
  transition,
  animate,
} from '@angular/animations';
import { ChangeDetectorRef } from '@angular/core';
import { AeListingComponent } from './ae-listing/ae-listing.component';
import { environment } from '../../../environments/environment.development';
import { Chart } from 'chart.js';

const radarIconsPlugin = {
  id: 'radarIcons',
  afterDraw(chart: any) {
    const {
      ctx,
      chartArea,
      scales: { r },
      width,
      height,
    } = chart;
    if (!r) return;
    const icons = [
      '\ue922',
      '\ue95f',
      '\ue9b9',
      '\ue96e',
      '\ue9e7',
      '\ue979',
      '\ue9cf',
      '\ue98b',
    ];
    const labels = chart.data.labels as string[];
    const circleRadius = 16;
    const labelOffset = 22;
    const outerOffset = 28;
    const radius = r.drawingArea + outerOffset;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, width, height);
    ctx.clip();
    icons.forEach((icon, i) => {
      const angle = r.getIndexAngle(i) - Math.PI / 2;
      const x = r.xCenter + Math.cos(angle) * radius;
      const y = r.yCenter + Math.sin(angle) * radius;
      ctx.beginPath();
      ctx.arc(x, y, circleRadius, 0, Math.PI * 2);
      ctx.fillStyle = '#FFE600';
      ctx.fill();
      ctx.font = '0.8rem PrimeIcons';
      ctx.fillStyle = '#000';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(icon, x, y);
      const textDistance = 28;
      const lx = x + Math.cos(angle) * textDistance;
      const ly = y + Math.sin(angle) * textDistance;
      ctx.font = '0.6rem "ey_interstate", sans-serif';
      ctx.fillStyle = '#fff';
      if (Math.abs(Math.cos(angle)) < 0.1) {
        ctx.textAlign = 'center';
      } else if (Math.cos(angle) > 0) {
        ctx.textAlign = 'left';
      } else {
        ctx.textAlign = 'right';
      }
      if (Math.abs(Math.sin(angle)) < 0.1) {
        ctx.textBaseline = 'middle';
      } else if (Math.sin(angle) > 0) {
        ctx.textBaseline = 'top';
      } else {
        ctx.textBaseline = 'bottom';
      }
      ctx.fillText(labels[i], lx, ly);
    });
    ctx.restore();
  },
};

@Component({
  selector: 'app-asset-exposure',
  templateUrl: './asset-exposure.component.html',
  styleUrl: './asset-exposure.component.scss',

  animations: [
    trigger('toggleHeight', [
      state('collapsed', style({ height: '50vh', overflow: 'hidden' })),
      state('expanded', style({ height: '*' })),
      transition('collapsed <=> expanded', [animate('0.3s ease-in-out')]),
    ]),
  ],
})
export class AssetExposureComponent {
  @ViewChild('domainInput') domainInputRef!: ElementRef;

  data: any;
  domainCount: number = 0;
  sslDetails: any[] = [];
  pinCount: number = 0;
  pinDetails: any[] = [];
  grepCount: number = 0;
  grepDetails: any;
  value: number = 0.6;
  showTable: boolean = false;
  selectedWidget: string = '';
  selectedColumns: string[] = [];
  tableData: any[] = [];
  model: any;
  tableHeaders: any;
  doughnutOptions: any;
  tableDetails: any;
  portCount: number = 0;
  portDetails: any;
  nsCount: number = 0;
  owaspCount: number = 0;
  owaspDetails: any;
  leakedCredsCount: number = 0;
  subDomainCount: number = 0;
  subDomainDetails: any;
  leakedCredsDetails: any;
  nsDetails: any;
  globalMttc: any;
  selectedMode: string = 'Trending';
  isViewAll: boolean = false;
  compromisabilityData: any;
  limitedData: any[] = [];
  pageNumber: number = 1;
  pageSize: number = 50;
  selectedCategory: string = 'all';
  showList: boolean = false;
  listTitle: string = '';
  totalMentionsCount: number = 0;
  showAeList: boolean = false;
  aeListTitle: string = '';
  aeListData: any[] = [];
  aeListColumns: string[] = [];
  wordCloudColors: string[] = [];
  public isFocused = false;
  public isHovered = false;
  zoneId: number = 1;
  scannerId: number = 1;
  scannerName: string = 'tenable';
  scanner: string = 'tenable';
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  previousScanRefNumber: any;
  prioritizedAssetCount: any;
  categoryOfMentions: any;
  portInfoData: any[] = [];
  emailGateway: any = {};
  dmarcProperties: { [key: string]: string } = {};
  emailGatewayHosts: any;
  globalScore: any;
  typoDetails: any;
  typoCount: number = 0;

  selectedData: any[] = [];
  selectedAsmType: string | null = null;
  selectedAsmLabel: string = '';
  radarOptions: any;
  radarData: any;
  showMainView: boolean = true;
  asmScores: any;
  domainName = environment.domainName;

  private _subscriptions: Subscription[] = [];

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    private themeSeverice: ThemeService,
    public dialogService: DialogService,
    private messageService: MessageService,
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {
    this.doughnutOptions = {
      maintainAspectRatio: false,
      aspectRatio: 1.3,
      responsive: true,
      cutout: '70%',
      plugins: {
        legend: {
          position: 'right',
          labels: {
            usePointStyle: true,
            font: {
              size: (2 * window.innerHeight) / 100,
              family: '"ey_interstate", sans-serif',
            },
            color: '#8a8a9b',
          },
        },
      },
    };

    this.data = {
      labels: ['Total score'],
      datasets: [
        {
          data: [8],
          backgroundColor: ['rgb(29, 192, 75)'],
          borderColor: ['transparent'],
        },
      ],
    };

    this.radarOptions = {
      responsive: true,
      maintainAspectRatio: false,

      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx: any) => {
              const valueToGrade = ['E', 'D', 'C', 'B', 'A'];
              return `Grade: ${valueToGrade[ctx.raw - 1]}`;
            },
          },
        },
      },

      layout: {
        padding: { top: 60, bottom: 60, left: 60, right: 60 },
      },

      scales: {
        r: {
          min: 1,
          max: 5,

          grid: { color: '#5e36bc' },
          angleLines: { color: '#5e36bc' },

          pointLabels: {
            display: false,
          },
          interaction: {
            mode: 'index',
            intersect: false,
          },
          ticks: {
            stepSize: 1,
            backdropColor: 'transparent',
            callback: (value: any) => {
              const valueToGrade = ['E', 'D', 'C', 'B', 'A'];
              return valueToGrade[value - 1];
            },
          },
        },
      },

      elements: {
        line: {
          tension: 0,
        },
      },
    };
  }

  ngOnInit(): void {
    this.commonService.currentScannerName.subscribe((source) => {
      this.scannerName = source;
    });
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
        this.model =
          vulnerability[
            this.scannerName === 'tenable'
              ? 'tenable'
              : this.scannerName === 'grype'
              ? 'grype'
              : 'qualys'
          ];
      }
    });
    this._subscriptions.push(zoneScannerSub);
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.fetchDomainInfo(this.domainName);
      Chart.register(radarIconsPlugin);
    }, 300);
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }

  fetchDomainInfo(domainName: string) {
    this.getLeakedCreds();
    this.getGrepData(domainName);
    this.getDomainData(domainName);
    this.getNsData(domainName);
    this.getPortData();
    this.getOwaspData();
    this.getTypoData();
    this.getGlobalescore();
  }

  getGlobalescore() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('asmUrl', 'GET', 'globalAsmScore')
      .subscribe(
        (res: any) => {
          this.globalScore = res.result.score;
        },
        (err: any) => {
          this.globalScore = 80;
        }
      );
  }

  flattenSubDomainData(data: any[]): any[] {
    return data.map((item) => ({
      url: item.url,
      cert_alg: item.certInfo.cert_alg,
      cert_sans: item.certInfo.cert_sans,
      host: item.certInfo.host,
      issuer_cn: item.certInfo.issuer_cn,
      issuer_o: item.certInfo.issuer_o,
      valid_days_to_expire: item.certInfo.valid_days_to_expire,
      valid_till: item.certInfo.valid_till,
      ['ssl/tlsScore']: item['ssl/tlsScore'],
    }));
  }

  getGrepData(domainName: any) {
    this.loaderService.show();
    const payload = { domainName: domainName };
    this.commonService
      .commonApiMethod('asmUrl', 'POST', 'grepApp', {}, payload)
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.grepCount = res.result.count;
          this.grepDetails = res.result.payload;
          this.updateAsmScores();
        },
        (err: any) => {
          this.loaderService.hide();
          this.grepCount = 0;
          this.grepDetails = [];
        }
      );
  }

  getDomainData(domainName: any) {
    this.loaderService.show();
    const payload = { domainName: domainName };
    this.commonService
      .commonApiMethod('asmUrl', 'POST', 'domainCertInfo', {}, payload)
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.domainCount = res.result.count;
          this.sslDetails = res.result.payload;
          this.updateAsmScores();
        },
        (err: any) => {
          this.loaderService.hide();
          this.domainCount = 0;
          this.sslDetails = [];
        }
      );
  }

  getPortData() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'portCount', {
        domainName: this.domainName,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.portCount = res?.payload[0].Count;
          this.updateAsmScores();
        },
        (err: any) => {
          this.loaderService.hide();
          this.portCount = 0;
        }
      );
  }

  getNsData(domainName: any) {
    this.loaderService.show();
    const payload = { domainName: domainName };
    this.commonService
      .commonApiMethod('asmUrl', 'POST', 'nsLookUpData', {}, payload)
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.nsCount = res.result.count;
          this.nsDetails = res.result.payload;
        },
        (err: any) => {
          this.loaderService.hide();
          this.nsCount = 0;
          this.nsDetails = [];
        }
      );
  }

  getOwaspData() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'owaspVulnCount', {
        domainName: this.domainName,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.owaspCount = res?.payload[0].Count;
          this.updateAsmScores();
        },
        (err: any) => {
          this.loaderService.hide();
          this.owaspCount = 0;
        }
      );
  }

  getTypoData() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'typoSquatCount', {
        domainName: this.domainName,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.typoCount = res?.payload[0].Count;
          this.updateAsmScores();
        },
        (err: any) => {
          this.loaderService.hide();
          this.typoCount = 0;
        }
      );
  }

  getLeakedCreds() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'leakedCredsCount', {
        domainName: this.domainName,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.leakedCredsCount = res?.payload[0].Count;
          this.updateAsmScores();
        },
        (err: any) => {
          this.loaderService.hide();
          this.leakedCredsCount = 0;
        }
      );
  }

  downloadpage() {
    this.commonService.downloadPDF('attack-surface');
  }

  goBack() {
    this.showTable = false;
    this.model = [];
  }

  selectWidget(widget: string): void {
    this.selectedWidget = widget;

    const domainName = this.domainInputRef?.nativeElement?.value || 'ey.com';

    switch (widget) {
      case 'grep':
        this.getGrepData(domainName);
        this.dialogService.open(AeListingComponent, {
          header: `Codebase Findings`,
          data: {
            type: 'grep',
            details: this.grepDetails,
            totalRecords: this.grepDetails.length,
          },
          contentStyle: { overflow: 'auto' },
        });
        break;

      case 'dns':
        this.getNsData(domainName);
        this.dialogService.open(AeListingComponent, {
          header: `DNS Lookup`,
          data: {
            type: 'ns',
            details: this.nsDetails,
            totalRecords: this.nsDetails.length,
          },
          contentStyle: { overflow: 'auto' },
        });
        break;
    }
  }

  hideAssetList(): void {
    this.showList = false;
  }

  shouldShowListing(widget: string): boolean {
    return this.selectedWidget === widget;
  }

  updateAsmScores(): void {
    this.asmScores = [
      {
        label: 'Typo Squatting',
        key: 'typo',
        icon: 'pi pi-exclamation-triangle',
        score: this.typoCount,
        grade: 'D',
      },
      {
        label: 'Leaked Credentials',
        key: 'leaked',
        icon: 'pi pi-unlock',
        score: this.leakedCredsCount,
        grade: 'C',
      },
      {
        label: 'OWASP Vulnerabilities',
        key: 'owasp',
        icon: 'pi pi-shield',
        score: this.owaspCount,
        grade: 'E',
      },
      {
        label: 'Port Info',
        key: 'port',
        icon: 'pi pi-sitemap',
        score: this.portCount,
        grade: 'A',
      },
      {
        label: 'Email Gateway Configuration',
        key: 'email',
        icon: 'pi pi-envelope',
        grade: 'A',
      },
      {
        label: 'Domain Overview',
        key: 'domain',
        icon: 'pi pi-building',
        score: this.domainCount,
        grade: 'B',
      },
      {
        label: 'CodeBase Findings',
        key: 'codebase',
        icon: 'pi pi-code',
        score: this.grepCount,
        grade: 'E',
      },
      {
        label: 'Sentiment Analysis',
        key: 'sentiment',
        icon: 'pi pi-chart-line',
        grade: 'A',
      },
    ];

    this.initializeChart();
  }

  initializeChart(): void {
    if (!this.asmScores || this.asmScores.length === 0) return;
    const gradeToValue: { [key: string]: number } = {
      A: 5,
      B: 4,
      C: 3,
      D: 2,
      E: 1,
    };

    const numericValues = this.asmScores.map(
      (item: any) => gradeToValue[item.grade]
    );
    this.radarData = {
      labels: this.asmScores.map((item: any) => item.label),
      datasets: [
        {
          data: numericValues,
          borderColor: '#610402ff',
          backgroundColor: '#6104025e',
          pointRadius: 0,
          fill: true,
        },
      ],
    };
  }

  getSeverityColorClass(grade: any): string {
    switch (grade) {
      case 'A':
        return 'bg-blue-500';
      case 'B':
        return 'bg-green-500';
      case 'C':
        return 'bg-yellow';
      case 'D':
        return 'bg-orange-400';
      case 'E':
        return 'bg-red-400';
      default:
        return '';
    }
  }

  onAsmRowClick(row: any): void {
    this.selectedAsmType = row.key;
    this.selectedAsmLabel = row.label;
    this.showMainView = false;
  }

  goToLanding(): void {
    this.showMainView = true;
    this.selectedAsmType = null;
    this.selectedAsmLabel = '';
  }
}