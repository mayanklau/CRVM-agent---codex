import { Component } from '@angular/core';
import { DialogService } from 'primeng/dynamicdialog';
import { Subscription } from 'rxjs';
import { CommonService } from '../../services/common.service';
import { LoaderService } from '../../services/loader.service';
import { ThemeService } from '../../services/theme.service';
import {
  trigger,
  state,
  style,
  transition,
  animate,
} from '@angular/animations';
import { IpDetailGraphComponent } from './ip-detail-graph/ip-detail-graph.component';
import { ExploitDetailsPopupComponent } from './exploit-details-popup/exploit-details-popup.component';

@Component({
  selector: 'app-attack-visibility',
  templateUrl: './attack-visibility.component.html',
  styleUrl: './attack-visibility.component.scss',
  animations: [
    trigger('toggleHeight', [
      state('collapsed', style({ height: '50vh', overflow: 'hidden' })),
      state('expanded', style({ height: '*' })),
      transition('collapsed <=> expanded', [animate('0.3s ease-in-out')]),
    ]),
  ],
})
export class AttackVisibilityComponent {
  pieoptions: any;
  data: any;
  compromisabilityData: any;
  zoneId: number = 1;
  scannerId: number = 1;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  previousScanRefNumber: any;
  globalMttc: any;
  lightTheme: boolean = false;
  isViewAll: boolean = false; // Toggles between "Top 5" and "View All"
  selectedMode: string = 'Trending';
  limitedData: any[] = []; // Holds the top 5 records
  pageNumber: number = 1;
  pageSize: number = 50;

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    private themeSeverice: ThemeService,
    public dialogService: DialogService
  ) {
    this.pieoptions = {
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
      labels: [
        'Endpoints',
        'Servers',
        'DB',
        'Applications',
        'Switches',
        'Routers',
      ],
      datasets: [
        {
          data: [850, 25, 10, 50, 2, 1],
          backgroundColor: [
            '#413F42',
            '#7F8487',
            '#FCC314',
            '#FFDD67',
            '#928E85',
          ],
          borderColor: ['transparent'],
        },
      ],
    };
  }
  private _subscriptions: Subscription[] = [];

  ngOnInit() {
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
        this.attackVisibility();
      }
    });
    this._subscriptions.push(zoneScannerSub);
    this.themeSeverice.themeSubject.subscribe((res: any) => {
      this.lightTheme = res === 'light-theme';
    });
    this.attackVisibility();
  }

  attackVisibility() {
    this.getTrendingVulnerabilities();
    this.getGlobalMttc();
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

  downloadpage() {
    this.commonService.downloadPDF('attack-visibility');
  }

  toggleViewAll() {
    this.isViewAll = !this.isViewAll;
    this.selectedMode = this.isViewAll ? 'All' : 'Trending';
  }

  showExploitpopup(cveId: string) {
    this.dialogService.open(ExploitDetailsPopupComponent, {
      header: 'Exploit Code Details',
      style: { width: '50vw' },
      data: { cveId, zoneId: this.zoneId, scannerId: this.scannerId },
    });
  }

  showIpDetailpopup(ip: string) {
    this.dialogService.open(IpDetailGraphComponent, {
      header: `Attack Knowledge Graph - ${ip}`,
      // style: { width: '20vw' },
      data: { ip, zoneId: this.zoneId, scannerId: this.scannerId },
    });
  }

  onPageChange(event: any) {
    let currentPage = this.pageNumber;
    let currentPageSize = this.pageSize;
    this.pageNumber = event.first / event.rows + 1;
    this.pageSize = event.rows;
    if (this.pageNumber !== currentPage || this.pageSize !== currentPageSize) {
      this.getTrendingVulnerabilities();
    }
  }
}
