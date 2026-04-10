import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonService } from '../../services/common.service';

interface CardCounts {
  TotalDevices: number;
  IpCount: number;
  MacCount: number;
  Hostnames: number;
}

@Component({
  selector: 'app-asset-discovery',
  templateUrl: './asset-discovery.component.html',
  styleUrl: './asset-discovery.component.scss',
})
export class AssetDiscoveryComponent implements OnInit, OnDestroy {
  showAddDiscover = false;
  activeDiscoveryView: 'active' | 'passive' | null = null;

  cardCounts: CardCounts = { TotalDevices: 0, IpCount: 0, MacCount: 0, Hostnames: 0 };
  countsLoading = false;

  assetData: any[] = [];
  filteredData: any[] = [];
  pageNumber = 1;
  pageSize = 50;
  totalRecords = 0;
  isLoading = false;
  tableLoading = false;

  fields: any[] = [
    { name: 'Location', code: 'Location' },
    { name: 'Switch IP', code: 'SwitchIp' },
    { name: 'Connected Device IP', code: 'ConnectedDeviceIp' },
    { name: 'MAC Address', code: 'Mac' },
    { name: 'Hostname', code: 'Hostname' },
    { name: 'Vendor', code: 'Vendor' },
    { name: 'Category', code: 'Category' },
  ];

  sortableColumns: string[] = [
    'Location',
    'Switch IP',
    'Connected Device IP',
    'MAC Address',
    'Hostname',
    'Vendor',
    'Category',
  ];

  sortField = '';
  sortOrder = '';

  locationFilter = '';
  showLocationFilterMenu = false;
  locations: any[] = [
    { label: 'CORP', value: 'CORP' },
    { label: 'Unit2', value: 'Unit2' },
    { label: 'Unit3', value: 'Unit3' },
    { label: 'Unit4', value: 'Unit4' },
  ];

  searchQuery = '';
  isFocused = false;
  isHovered = false;

  spanValue = '—';
  spanAvg = '—';
  spanPeak = '—';
  probeValue = '—';
  probeAvg = '—';
  probePeak = '—';

  spanChartData: any = {};
  probeChartData: any = {};
  spanChartOptions: any = {};
  probeChartOptions: any = {};

  private readonly MAX_PTS = 20;
  private readonly GREEN = '#26a04b';
  private readonly GREEN_FILL = 'rgba(38,160,75,0.15)';
  private readonly BLUE = '#188ce5';
  private readonly BLUE_FILL = 'rgba(24,140,229,0.15)';

  private spanRaw: number[] = [];
  private probeRaw: number[] = [];
  private spanLabels: string[] = [];
  private probeLabels: string[] = [];

  private prevSpan = 55;
  private prevProbe = 30;
  private spanPeakVal = 0;
  private probePeakVal = 0;
  private tickInterval: any;

  private handleDocClick = () => {
    this.showLocationFilterMenu = false;
  };

  constructor(private commonService: CommonService) {}

  ngOnInit(): void {
    this.fetchCounts();
    this.initCharts();
    this.startTick();
    this.pageNumber = 1;
    this.loadAssetDiscoveryData();
    document.addEventListener('click', this.handleDocClick);
  }

  ngOnDestroy(): void {
    clearInterval(this.tickInterval);
    document.removeEventListener('click', this.handleDocClick);
  }

  fetchCounts(): void {
    this.countsLoading = true;
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'assetDiscoveryCounts')
      .subscribe({
        next: (res: any) => {
          if (res?.success === 'True' && res?.payload) {
            this.cardCounts = {
              TotalDevices: res.payload.TotalDevices ?? 0,
              IpCount: res.payload.IpCount ?? 0,
              MacCount: res.payload.MacCount ?? 0,
              Hostnames: res.payload.Hostnames ?? 0,
            };
          }
          this.countsLoading = false;
        },
        error: (err: any) => {
          console.error('fetchCounts error:', err);
          this.countsLoading = false;
        },
      });
  }

  loadAssetDiscoveryData(): void {
    if (this.isLoading) return;
    this.isLoading = true;

    const params: any = {
      pageNumber: this.pageNumber,
      pageSize: this.pageSize,
    };
    if (this.sortField && this.sortOrder) {
      params.sortField = this.sortField;
      params.sortOrder = this.sortOrder;
    }
    if (this.locationFilter) {
      params.locationFilter = this.locationFilter;
    }
    if (this.searchQuery && this.searchQuery.trim()) {
      params.searchQuery = this.searchQuery.trim();
    }

    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'switchDiscoveryDetails', params)
      .subscribe({
        next: (res: any) => {
          this.isLoading = false;

          // handle both boolean true and string 'True'
          const isSuccess = res?.success === true || res?.success === 'True';
          const payload = res?.payload;

          if (isSuccess && payload) {
            // handle both flat array and array-of-arrays from backend
            const incoming: any[] = Array.isArray(payload)
              ? Array.isArray(payload[0])
                ? payload.flat()
                : payload
              : [];

            if (this.pageNumber === 1) {
              this.assetData = incoming;
              this.filteredData = incoming;
            } else {
              this.assetData = [...this.assetData, ...incoming];
              this.filteredData = [...this.filteredData, ...incoming];
            }

            if (res.totalCount !== undefined) {
              this.totalRecords = res.totalCount;
            } else if (res.netCount) {
              this.totalRecords = res.netCount;
            } else if (incoming[0]?.totalCount !== undefined) {
              this.totalRecords = incoming[0].totalCount;
            } else if (this.pageNumber === 1) {
              this.totalRecords = incoming.length;
            }
          } else {
            if (this.pageNumber === 1) {
              this.assetData = [];
              this.filteredData = [];
              this.totalRecords = 0;
            }
          }
        },
        error: (err: any) => {
          console.error('loadAssetDiscoveryData error:', err);
          this.isLoading = false;
          if (this.pageNumber === 1) {
            this.assetData = [];
            this.filteredData = [];
            this.totalRecords = 0;
          }
        },
      });
  }

  onScroll(event: any): void {
    const { scrollTop, scrollHeight, clientHeight } = event.target;
    const nearBottom = scrollTop + clientHeight >= scrollHeight - 50;
    const hasMore =
      this.filteredData.length < this.totalRecords && this.totalRecords > 0;
    if (nearBottom && !this.isLoading && hasMore) {
      this.pageNumber++;
      this.loadAssetDiscoveryData();
    }
  }

  getSortFieldCode(colName: string): string {
    const field = this.fields.find((f) => f.name === colName);
    return field ? field.code : colName;
  }

  isSortableColumn(colName: string): boolean {
    return this.sortableColumns.includes(colName);
  }

  toggleSort(fieldCode: string, event?: any): void {
    if (event) event.stopPropagation();

    if (this.sortField === fieldCode) {
      if (this.sortOrder === 'ASC') {
        this.sortOrder = 'DESC';
      } else if (this.sortOrder === 'DESC') {
        this.sortField = '';
        this.sortOrder = '';
      }
    } else {
      this.sortField = fieldCode;
      this.sortOrder = 'ASC';
    }

    this.locationFilter = '';
    this.showLocationFilterMenu = false;
    this.searchQuery = '';
    this.pageNumber = 1;
    this.loadAssetDiscoveryData();
  }

  toggleLocationFilter(event: any): void {
    event.stopPropagation();
    this.showLocationFilterMenu = !this.showLocationFilterMenu;
  }

  selectLocation(location: string, event: any): void {
    event.stopPropagation();
    this.locationFilter = location;
    this.sortField = '';
    this.sortOrder = '';
    this.searchQuery = '';
    this.showLocationFilterMenu = false;
    this.pageNumber = 1;
    this.loadAssetDiscoveryData();
  }

  clearLocationFilter(event: any): void {
    event.stopPropagation();
    this.locationFilter = '';
    this.sortField = '';
    this.sortOrder = '';
    this.searchQuery = '';
    this.showLocationFilterMenu = false;
    this.pageNumber = 1;
    this.loadAssetDiscoveryData();
  }

  onSearch(): void {
    this.sortField = '';
    this.sortOrder = '';
    this.locationFilter = '';
    this.showLocationFilterMenu = false;
    this.pageNumber = 1;
    this.loadAssetDiscoveryData();
  }

  onSearchInput(): void {
    if (!this.searchQuery || this.searchQuery.trim() === '') {
      this.sortField = '';
      this.sortOrder = '';
      this.locationFilter = '';
      this.showLocationFilterMenu = false;
      this.pageNumber = 1;
      this.loadAssetDiscoveryData();
    }
  }

  onClearSearch(): void {
    this.searchQuery = '';
    this.pageNumber = 1;
    this.loadAssetDiscoveryData();
  }

  selectDiscovery(type: 'active' | 'passive'): void {
    this.activeDiscoveryView = type;
  }

  goBackToCards(): void {
    this.activeDiscoveryView = null;
  }

  goBackToTable(): void {
    this.showAddDiscover = false;
    this.activeDiscoveryView = null;
  }

  onPageChange(event: any): void {
    this.pageNumber = Math.floor(event.first / event.rows) + 1;
    this.pageSize = event.rows;
    this.pageNumber = 1;
    this.loadAssetDiscoveryData();
  }

  formatDate(iso: string): string {
    if (!iso) return '—';
    const d = new Date(iso);
    return isNaN(d.getTime()) ? iso : d.toLocaleDateString();
  }

  private initCharts(): void {
    this.spanLabels = Array(this.MAX_PTS).fill('');
    this.probeLabels = Array(this.MAX_PTS).fill('');
    this.spanRaw = Array.from({ length: this.MAX_PTS }, () => this.rnd(12, 98));
    this.probeRaw = Array.from({ length: this.MAX_PTS }, () => this.rnd(3, 65));

    this.spanChartData = this.buildData(
      this.spanLabels,
      this.spanRaw,
      this.GREEN,
      this.GREEN_FILL,
    );
    this.probeChartData = this.buildData(
      this.probeLabels,
      this.probeRaw,
      this.BLUE,
      this.BLUE_FILL,
    );
    this.spanChartOptions = this.buildOptions();
    this.probeChartOptions = this.buildOptions();
  }

  private buildData(
    labels: string[],
    data: number[],
    color: string,
    fill: string,
  ): any {
    return {
      labels,
      datasets: [
        {
          data,
          fill: true,
          borderColor: color,
          borderWidth: 1.8,
          backgroundColor: fill,
          tension: 0.45,
          pointRadius: 0,
          pointHoverRadius: 3,
          pointHoverBackgroundColor: color,
        },
      ],
    };
  }

  private buildOptions(): any {
    return {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 300, easing: 'easeInOutQuart' },
      plugins: {
        legend: { display: false },
        tooltip: {
          enabled: true,
          backgroundColor: '#23232f',
          borderColor: '#33333e',
          borderWidth: 1,
          titleColor: '#a4a3b1',
          bodyColor: '#bfbfc8',
          padding: 6,
          callbacks: {
            title: () => '',
            label: (ctx: any) => ` ${Math.round(ctx.parsed.y)} /s`,
          },
        },
      },
      scales: { x: { display: false }, y: { display: false, min: 0 } },
    };
  }

  private startTick(): void {
    this.tickInterval = setInterval(() => {
      this.prevSpan = this.next(this.prevSpan, 12, 98, 22);
      this.prevProbe = this.next(this.prevProbe, 3, 65, 13);

      this.push(this.spanRaw, this.spanLabels, this.prevSpan);
      this.push(this.probeRaw, this.probeLabels, this.prevProbe);

      this.spanPeakVal = Math.max(this.spanPeakVal, Math.round(this.prevSpan));
      this.probePeakVal = Math.max(
        this.probePeakVal,
        Math.round(this.prevProbe),
      );

      this.spanValue = String(Math.round(this.prevSpan));
      this.probeValue = String(Math.round(this.prevProbe));
      this.spanAvg = String(this.average(this.spanRaw));
      this.probeAvg = String(this.average(this.probeRaw));
      this.spanPeak = String(this.spanPeakVal);
      this.probePeak = String(this.probePeakVal);

      this.spanChartData = { ...this.spanChartData };
      this.probeChartData = { ...this.probeChartData };
    }, 800);
  }

  private rnd(lo: number, hi: number): number {
    return Math.random() * (hi - lo) + lo;
  }
  private next(prev: number, lo: number, hi: number, noise: number): number {
    return Math.min(hi, Math.max(lo, prev + (Math.random() - 0.47) * noise));
  }
  private push(data: number[], labels: string[], val: number): void {
    data.push(val);
    labels.push('');
    if (data.length > this.MAX_PTS) {
      data.shift();
      labels.shift();
    }
  }
  private average(arr: number[]): number {
    return Math.round(arr.reduce((a, b) => a + b, 0) / arr.length);
  }
}
