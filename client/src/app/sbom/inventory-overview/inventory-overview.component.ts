import { Component, OnInit } from '@angular/core';
import { ThemeService } from '../../services/theme.service';
import { CommonService } from '../../services/common.service';
import { LoaderService } from '../../services/loader.service';

@Component({
  selector: 'app-inventory-overview',
  templateUrl: './inventory-overview.component.html',
  styleUrl: './inventory-overview.component.scss',
})
export class InventoryOverviewComponent implements OnInit {
  doughnutOptions: any;
  doughnutData: any;
  barChartOptions: any;
  barChartData: any;
  sourceId: number = 129;
  rejected: any;
  approved: any;
  outdated: any;
  vulnerable: any;
  critical: any;
  high: any;
  medium: any;
  low: any;
  totalExploitCount: any;
  uniqueLicenseCount: any;
  totalComponentCount: any;
  librarySummary: any;
  totalVulnCount: any;
  sources: any[] = [];
  selectedSource: any;
  showLoader: boolean = false;
  items: any[] = [
    {
      label: 'Download SBOM Report',
      command: () => {
        this.downloadSbomReport();
      },
    },
  ];

  constructor(
    private themeSeverice: ThemeService,
    private commonService: CommonService,
    private loaderService: LoaderService
  ) {
    this.doughnutOptions = {
      maintainAspectRatio: false,
      aspectRatio: 1.3,
      responsive: true,
      cutout: '70%',
      plugins: {
        legend: {
          display: false,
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
    this.barChartOptions = {
      plugins: {
        legend: {
          display: false,
          color: '#8a8a9b',
          font: {
            family: '"ey_interstate", sans-serif',
            size: (2 * window.innerHeight) / 100,
            weight: 500,
          },
        },
      },
      onHover: function (event: any, chartElement: any) {
        const point = chartElement.length;
        event.native.target.style.cursor = point ? 'pointer' : 'default';
      },
      scales: {
        x: {
          grid: {
            display: false,
            drawBorder: false,
          },
          ticks: {
            color: '#8a8a9b',
            font: {
              family: '"ey_interstate", sans-serif',
              size: (2 * window.innerHeight) / 100,
              weight: 500,
            },
          },
        },
        y: {
          grid: {
            display: false,
            drawBorder: false,
          },
          ticks: {
            color: '#8a8a9b',
            font: {
              family: '"ey_interstate", sans-serif',
              size: (2 * window.innerHeight) / 100,
              weight: 500,
            },
          },
        },
      },
    };
  }

  ngOnInit(): void {
    this.getSources();
    this.sourceId = 129;
    this.intializeSbom();
  }

  intializeSbom() {
    this.getSbomDashboardCount();
    this.getLicenseDistribution();
    this.getPlatformDistribution();
    this.getLibrarySummary();
  }

  onSourceChange(event: any) {
    if (event.value) {
      this.sourceId = event.value.sourceId;
      this.intializeSbom();
    }
  }

  getSources() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'getAllSourcesSbom')
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.sources = res.payload || [];

          if (this.sources.length > 0) {
            this.selectedSource = this.sources[0];
            this.sourceId = this.selectedSource.sourceId;
            this.intializeSbom();
          }
        },
        (err: any) => {
          this.loaderService.hide();
          this.sources = [];
        }
      );
  }

  getSbomDashboardCount() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'getSbomCount', {
        scanId: this.sourceId,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          const map = new Map(
            res.payload.map((item: { key: any; count: any }) => [
              item.key,
              item.count,
            ])
          );
          this.rejected = map.get('rejected') || 0;
          this.approved = map.get('approved') || 0;
          this.outdated = map.get('outdated') || 0;
          this.vulnerable = map.get('vulnerable') || 0;
          this.critical = map.get('critical') || 0;
          this.high = map.get('high') || 0;
          this.medium = map.get('medium') || 0;
          this.low = map.get('low') || 0;
          this.totalExploitCount = map.get('totalExploitCount') || 0;
          this.uniqueLicenseCount = map.get('uniqueLicenseCount') || 0;
          this.totalComponentCount = map.get('totalComponentCount') || 0;
          this.totalVulnCount = map.get('totalVulnCount') || 0;
        },
        (err: any) => {
          this.rejected = 0;
          this.approved = 0;
          this.outdated = 0;
          this.vulnerable = 0;
          this.critical = 0;
          this.high = 0;
          this.medium = 0;
          this.low = 0;
          this.totalExploitCount = 0;
          this.uniqueLicenseCount = 0;
          this.totalComponentCount = 0;
          this.totalVulnCount = 16;
        }
      );
  }

  getLicenseDistribution() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'POST', 'getLicenseInfo', {
        scanId: this.sourceId,
      })
      .subscribe((res: any) => {
        const chartColors = [
          '#85b9fd',
          '#55a6fc',
          '#188ce5',
          '#1275c1',
          '#0f69ae',
          '#0a558e',
          '#064372',
          '#083153',
        ];
        const unknownColor = '#ef4444';
        this.loaderService.hide();
        const payload = res.payload;

        const labels = payload.map((item: any) => item.key);
        const data = payload.map((item: any) => item.count);

        const backgroundColors = labels.map((label: string, index: number) => {
          if (label.toUpperCase() === 'UNKNOWN') {
            return unknownColor;
          }
          return chartColors[index % chartColors.length];
        });

        this.doughnutData = {
          labels: labels,
          datasets: [
            {
              data: data,
              backgroundColor: backgroundColors,
              hoverBackgroundColor: backgroundColors.map((c: any) => c),
              hoverBorderColor: backgroundColors.map((c: any) => c),
              borderColor: 'transparent',
              borderWidth: 0,
            },
          ],
        };
      });
  }

  getPercentage(value: number): string {
    if (!this.doughnutData?.datasets?.[0]?.data) {
      return '0.0';
    }

    const total = this.doughnutData.datasets[0].data.reduce(
      (sum: number, item: number) => sum + item,
      0
    );
    const percentage = total > 0 ? (value / total) * 100 : 0;
    return percentage.toFixed(1);
  }

  getPlatformDistribution() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'POST', 'getPlatformInfo', {
        scanId: this.sourceId,
      })
      .subscribe((res: any) => {
        const chartColors = [
          '#da5bb3',
          '#b14891',
          '#8951cc',
          '#724bc3',
          '#17706f',
          '#105b5a',
          '#1f893f',
          '#197335',
          '#188ce5',
        ];
        this.loaderService.hide();
        const payload = res.payload;
        const labels = payload.map((item: any) => item.key);
        const data = payload.map((item: any) => item.count);
        const backgroundColors = labels.map((label: string, index: number) => {
          return chartColors[index % chartColors.length];
        });
        this.barChartData = {
          labels: labels,
          datasets: [
            {
              data: data,
              backgroundColor: backgroundColors,
              hoverBackgroundColor: backgroundColors.map((c: any) => c),
              hoverBorderColor: backgroundColors.map((c: any) => c),
              borderColor: 'transparent',
              borderWidth: 1,
              barThickness: 20,
              borderRadius: 0,
            },
          ],
        };
      });
  }

  getLibrarySummary() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'POST', 'getLibrarySummary', {
        scanId: this.sourceId,
      })
      .subscribe((res: any) => {
        this.librarySummary = res.payload;
      });
  }
  downloadSbomReport() {
    this.loaderService.show();
    const payload = { scan_id: this.sourceId };

    this.commonService
      .commonApiMethod(
        'report',
        'POST',
        'generateReport',
        {},
        payload,
        '',
        undefined,
        'blob'
      )
      .subscribe({
        next: (res: Blob) => {
          this.loaderService.hide();

          const url = window.URL.createObjectURL(res);
          const a = document.createElement('a');
          a.href = url;
          a.download = `ai_red_teaming_report.pdf`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          window.URL.revokeObjectURL(url);
        },
        error: (err) => {
          console.error('Error generating report:', err);
          this.loaderService.hide();
        },
      });
  }
}
