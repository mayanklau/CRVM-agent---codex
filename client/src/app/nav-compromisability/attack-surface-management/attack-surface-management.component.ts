import { Component } from '@angular/core';
import { DialogService } from 'primeng/dynamicdialog';
import { CommonService } from '../../services/common.service';
import { LoaderService } from '../../services/loader.service';
import { ThemeService } from '../../services/theme.service';
import { Subscription } from 'rxjs';
import { MessageService } from 'primeng/api';
import { HttpClient } from '@angular/common/http';
import { vulnerability } from '../../rbvm/shared/models/vulnerability-list';
import { IpDetailGraphComponent } from '../attack-visibility/ip-detail-graph/ip-detail-graph.component';
import { ExploitDetailsPopupComponent } from '../attack-visibility/exploit-details-popup/exploit-details-popup.component';
import {
  trigger,
  state,
  style,
  transition,
  animate,
} from '@angular/animations';

@Component({
  selector: 'app-attack-surface-management',
  templateUrl: './attack-surface-management.component.html',
  styleUrl: './attack-surface-management.component.scss',
  animations: [
    trigger('toggleHeight', [
      state('collapsed', style({ height: '50vh', overflow: 'hidden' })),
      state('expanded', style({ height: '*' })),
      transition('collapsed <=> expanded', [animate('0.3s ease-in-out')]),
    ]),
  ],
})
export class AttackSurfaceManagementComponent {
  data: any;
  pieoptions: any;
  domainCount: number = 0;
  sslDetails: any[] = [];
  pinCount: number = 0;
  pinDetails: any[] = [];
  grepCount: number = 0;
  grepDetails: any;
  value: number = 0.6;
  showTable: boolean = false;
  selectedWidget: string = '';
  tableData: any[] = [];
  model: any;
  tableHeaders: any;
  tableDetails: any;
  portCount: number = 0;
  portDetails: any;
  nsCount: number = 0;
  owaspCount: number = 0;
  owaspDetails: any;
  leakedCredsCount: number = 0;
  leakedCredsDetails: any;
  nsDetails: any;
  globalMttc: any;
  selectedMode: string = 'Trending';
  isViewAll: boolean = false;
  compromisabilityData: any;
  limitedData: any[] = [];
  pageNumber: number = 1;
  pageSize: number = 50;

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    private themeSeverice: ThemeService,
    public dialogService: DialogService,
    private messageService: MessageService,
    private http: HttpClient
  ) {
    this.pieoptions = {
      cutout: '90%',
      plugins: {
        legend: {
          position: 'right',
          labels: {
            usePointStyle: true,
            font: {
              size: 9,
            },
            color: '#a1a1aa',
          },
          color: '#a1a1aa',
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
  }
  zoneId: number = 1;
  scannerId: number = 1;
  scannerName: string = 'tenable';
  scanner: string = 'tenable';
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  previousScanRefNumber: any;
  prioritizedAssetCount: any;
  private _subscriptions: Subscription[] = [];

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
          vulnerability['model'
          ];
        // this.model = vulnerability[this.scannerName] || vulnerability['tenable'];
        this.attackVisibility();
      }
    });
    this._subscriptions.push(zoneScannerSub);
  }

  attackVisibility() {
    this.getGlobalMttc();
    this.prioritizedAsset();
    this.getTrendingVulnerabilities();
  }

  getGlobalMttc() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'globalMttc', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          const hours = res?.payload?.averageMttcDays || 0;
          this.globalMttc = this.convertHoursToHHMMSS(hours);
        },
        (err: any) => {
          this.loaderService.hide();
          this.globalMttc = '00:00:00';
        }
      );
  }

  convertHoursToHHMMSS(hours: number): string {
    const totalSeconds = Math.floor(hours * 3600);
    const hh = Math.floor(totalSeconds / 3600)
      .toString()
      .padStart(2, '0');
    const mm = Math.floor((totalSeconds % 3600) / 60)
      .toString()
      .padStart(2, '0');
    const ss = (totalSeconds % 60).toString().padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }

  prioritizedAsset() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'prioritizedAssetList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.prioritizedAssetCount = res.totalCount.Count;
        },
        (err: any) => {
          this.loaderService.hide();
          this.prioritizedAssetCount = 0;
        }
      );
  }

  selectWidget(widgetName: string) {
    this.selectedWidget = widgetName;
    this.showTable = true;

    this.model =
      vulnerability['model'
      ];

    const selectedModel = this.model[widgetName];

    if (!selectedModel) {
      console.error(`No model found for widget: ${widgetName}`);
      return;
    }

    this.tableData = [];

    this.tableHeaders = selectedModel.tableHeaders;
    this.tableDetails = selectedModel.tableDetails;

    setTimeout(() => {
      switch (widgetName) {
        case 'grep':
          this.tableData = [...this.grepDetails];
          break;
        case 'domain':
          this.tableData = [...this.sslDetails];
          break;
        case 'pin':
          this.tableData = [...this.pinDetails];
          break;
        case 'ns':
          this.tableData = [...this.nsDetails];
          break;
        case 'port':
          this.tableData = [...this.portDetails];
          break;
        default:
          this.tableData = [];
      }
    }, 0);
  }

  fetchDomainInfo(domainName: string) {
    this.getGrepData(domainName);
    this.getDomainData(domainName);
    this.getPinData(domainName);
    this.getNsData(domainName);
    this.getPortData(domainName);
    this.getOwaspData(domainName);
  }

  getGrepData(domainName: any) {
    this.loaderService.show();
    const payload = { domainName: domainName };
    this.commonService.commonApiMethod('netUrl', 'POST', 'grepApp', {}, payload).subscribe(
      (res: any) => {
        this.loaderService.hide();
        this.grepCount = res.result.count;
        this.grepDetails = res.result.payload; 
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
    this.commonService.commonApiMethod('netUrl', 'POST', 'domainCertInfo', {}, payload).subscribe(
      (res: any) => {
        this.loaderService.hide();
        this.domainCount = res.result.count;
        this.sslDetails = res.result.payload;
      },
      (err: any) => {
        this.loaderService.hide();
        this.domainCount = 0;
        this.sslDetails = [];
      }
    );
  }

  getPinData(domainName: any) {
    this.loaderService.show();
    const payload = { domainName: domainName };
    this.commonService.commonApiMethod('netUrl', 'POST', 'pasteBinData', {}, payload).subscribe(
      (res: any) => {
        this.loaderService.hide();
        this.pinCount = res.result.count;
        this.pinDetails = res.result.payload;
      },
      (err: any) => {
        this.loaderService.hide();
        this.pinCount = 0;
        this.pinDetails = [];
      }
    );
  }

  getPortData(domainName: any) {
    this.loaderService.show();
    const payload = { domainName: domainName };
    this.commonService.commonApiMethod('netUrl', 'POST', 'portData', {}, payload).subscribe(
      (res: any) => {
        this.loaderService.hide();
        this.portCount = res.result.count;
        this.portDetails = res.result.payload;
      },
      (err: any) => {
        this.loaderService.hide();
        this.portCount = 0;
        this.portDetails = [];
      }
    );
  }

  getNsData(domainName: any) {
    this.loaderService.show();
    const payload = { domainName: domainName };
    this.commonService.commonApiMethod('netUrl', 'POST', 'nsLookUpData', {}, payload).subscribe(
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

  getOwaspData(domainName: any) {
    this.loaderService.show();
    const payload = { domainName: domainName };
    this.commonService.commonApiMethod('netUrl', 'POST', 'owaspData', {}, payload).subscribe(
      (res: any) => {
        this.loaderService.hide();
        this.owaspCount = res.result.count;
        this.owaspDetails = res.result.payload;
      },
      (err: any) => {
        this.loaderService.hide();
        this.owaspCount = 0;
        this.owaspDetails = [];
      }
    );
  }

  getLeakedCreds(domainName: any) {
    this.loaderService.show();
    const payload = { domainName: domainName };
    this.commonService.commonApiMethod('netUrl', 'POST', 'leakedCreds', {}, payload).subscribe(
      (res: any) => {
        this.loaderService.hide();
        this.leakedCredsCount = res.result.count;
        this.leakedCredsDetails = res.result.payload;
      },
      (err: any) => {
        this.loaderService.hide();
        this.leakedCredsCount = 0;
        this.leakedCredsDetails = [];
      }
    );
  }

  getTrendingVulnerabilities(pageSize?: number) {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'trendingVulnerabilities', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        pageNumber: this.pageNumber,
        pageSize: pageSize ? pageSize : this.pageSize,
      })
      .subscribe(
        (res) => {
          this.compromisabilityData = res.payload; // All records
          this.limitedData = this.compromisabilityData.slice(0, 5); // Top 5 records
          this.loaderService.hide();
        },
        (error) => {
          this.loaderService.hide();
        }
      );
  }

  toggleViewAll() {
    this.isViewAll = !this.isViewAll;
    this.selectedMode = this.isViewAll ? 'All' : 'Trending';
  }

  showIpDetailpopup(ip: string) {
    this.dialogService.open(IpDetailGraphComponent, {
      header: `Attack Knowledge Graph - ${ip}`,
      // style: { width: '20vw' },
      data: { ip, zoneId: this.zoneId, scannerId: this.scannerId },
    });
  }

  showExploitpopup(cveId: string) {
    this.dialogService.open(ExploitDetailsPopupComponent, {
      header: 'Exploit Code Details',
      style: { width: '50vw' },
      data: { cveId, zoneId: this.zoneId, scannerId: this.scannerId },
    });
  }

  downloadpage() {
    this.commonService.downloadPDF('attack-surface');
  }

  goBack() {
    this.showTable = false;
    this.model = [];
  }
}
