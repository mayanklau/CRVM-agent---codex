import { Component, HostBinding, ViewChild } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { CommonService } from '../../../services/common.service';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { debounceTime, switchMap } from 'rxjs/operators';
import { ThemeService } from '../../../services/theme.service';
import { Output, EventEmitter, viewChild } from '@angular/core';

@Component({
  selector: 'app-search',
  templateUrl: './search.component.html',
  styleUrl: './search.component.scss',
})
export class SearchComponent {
  @Output() searchComplete: EventEmitter<void> = new EventEmitter();
  @ViewChild('globalAuto') globalAuto: any;
  highlightedIndex = -1;

  url: string = '';
  searchQuery: string = '';
  searchResults: any;
  showSearchResults: boolean = false;
  showList: boolean = false;
  items: MenuItem[] | any;
  activeItem: MenuItem | any;
  searchType!: string;
  showDetails: boolean = false;
  pathParam: any;
  Search = false;

  showMindmap: boolean = false;
  selectedWidget: string = '';
  filteredWidgets: any = [];
  widgetNames: string[] = [
    'Vulnerability by Severity',
    'Patch by Severity',
    'KEV by IP',
  ];
  dropdownOptions = [
    { label: 'Executive Dashboard', value: 'cytwin/landing-page' },
    { label: 'SLA Dashboard', value: 'cytwin/asset-visibility' },
    {
      label: 'Risk Based Life Cycle Management',
      value: 'cytwin/risk-life-cycle-management',
    },
    { label: 'Asset Visibility', value: '/cytwin/asset-visibility' },

    { label: 'Environment', value: '/cytwin/asset-visibility' },
    { label: 'Acceptance', value: '/cytwin/asset-visibility' },
    { label: 'Zones', value: '/cytwin/asset-visibility' },

    { label: 'Asset Discovery', value: '/cytwin/network-graph' },
    {
      label: 'High Risk Asset',
      value: '/cytwin/vulnerability-visibility',
      tab: 'High Risk Asset',
    },
    {
      label: 'Vulnerability',
      value: '/cytwin/vulnerability-visibility',
      tab: 'Vulnerability',
    },
    { label: 'Patch', value: '/cytwin/vulnerability-visibility/patches' },
    {
      label: 'Ransomware',
      value: '/cytwin/vulnerability-visibility',
      tab: 'Ransomware',
    },

    {
      label: 'Attack Surface Management',
      value: '/cytwin/attack-visibility',
      tab: 'attack-visibility',
    },
    {
      label: 'Attack Landscape',
      value: '/cytwin/attack-visibility',
      tab: 'attack-landscape',
    },
    {
      label: 'Attack Knowledge Graph',
      value: '/cytwin/attack-visibility',
      tab: 'attack-path',
    },
    {
      label: 'Attack Visibility',
      value: '/cytwin/attack-visibility',
      tab: 'attack-surface-management',
    },
    {
      label: 'Attack Heat Map',
      value: '/cytwin/attack-visibility',
      tab: 'zone-segregation',
    },
    {
      label: 'Attack Compromisability',
      value: '/cytwin/attack-visibility',
      tab: 'compromisability-list',
    },
    {
      label: 'Attack Threat Intelligence',
      value: '/cytwin/attack-visibility',
      tab: 'threat-intel',
    },

    {
      label: 'MITRE ATT&CK',
      value: '/cytwin/mitre-visibility',
      tab: 'MITRE ATT&CK',
    },
    {
      label: 'D3FEND MITRE',
      value: '/cytwin/mitre-visibility',
      tab: 'D3FEND MITRE',
    },
    {
      label: 'MITRE ATLAS',
      value: '/cytwin/mitre-visibility',
      tab: 'MITRE ATLAS',
    },
    {
      label: 'CREF Navigator',
      value: '/cytwin/mitre-visibility',
      tab: 'CREF Navigator',
    },

    { label: 'LOB Visibility', value: '/cytwin/line-of-business/visibility' },
    {
      label: 'LOB Security Control Mapping',
      value: '/cytwin/line-of-business/security-control-mapping',
    },
    { label: 'LOB HeatMap', value: '/cytwin/line-of-business/heatmap' },

    { label: 'Financial Quantification', value: '/cytwin/fq' },

    { label: 'OO Metrics-1', value: '/cytwin/oq/metrics' },
    { label: 'OO Metrics-2', value: 'cytwin/oq/metrics-2' },
    { label: 'OO Metrics-3', value: 'cytwin/oq/metrics-3' },

    { label: 'Workflow Internal', value: '/cytwin/workflow-internal' },

    { label: 'Workflow External', value: '/cytwin/workflow-external' },
    { label: 'Reports', value: '/cytwin/reports' },
    { label: 'CyTwin Copilot', value: '/cytwin/ai-tab' },
  ];

  filteredWidgetNames: string[] = [];
  public searchIP: string = '';
  public ips: string[] = [
    '192.168.2.10',
    '192.168.2.11',
    '192.168.2.12',
    '192.168.2.13',
    '192.168.2.14',
    '192.168.2.15',
    '192.168.2.16',
    '192.168.2.17',
    '192.168.2.18',
    '192.168.2.19',
    '192.168.2.2',
    '192.168.2.21',
    '192.168.2.4',
    '192.168.2.5',
    '192.168.2.6',
    '192.168.2.8',
    '192.168.2.9',
  ];
  public filteredIps: string[] = [];
  isSearchClicked: boolean = false;
  searchCompleted: boolean = false;
  filteredItems: any[] = [];

  tech_cves: any[] = [];
  private searchSubjectCVE: Subject<string> = new Subject<string>();
  eyLogoDarkSrc: string = 'assets/images/EY-logo-black.png';
  eyLogoLightSrc: string = 'assets/images/ey-logo-white-1.png';
  eyLogoSrc: string = this.eyLogoLightSrc;
  ipDetail: any;
  searchedIP: any;

  constructor(
    private commonService: CommonService,
    private router: Router,
    private themeService: ThemeService
  ) {}

  ngOnInit() {
    this.themeService.getTheme().subscribe((theme) => {
      this.eyLogoSrc =
        theme === 'dark-theme' ? this.eyLogoLightSrc : this.eyLogoDarkSrc;
    });

    this.items = [{ label: 'Host IP' }];

    this.activeItem = this.items[0];

    this.searchSubjectCVE
      .pipe(
        debounceTime(500),
        switchMap((query) =>
          this.commonService.commonApiMethod(
            'assetUrl',
            'GET',
            'solrSearchCve',
            { query: query }
          )
        )
      )
      .subscribe((res: any) => {
        this.tech_cves = res?.result;
        this.tech_cves = this.tech_cves.map((item) => {
          return item.cveID[0];
        });
        this.filterCVEItems({ query: this.searchQuery });
      });
  }

  onInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input) {
      const query = input.value;
      this.searchQuery = query;
      this.searchSubjectCVE.next(query);
    }
  }

  filterCVEItems(event: any) {
    const query = event.query.toLowerCase();
    this.filteredItems = this.tech_cves.filter((name) =>
      name.toLowerCase().includes(query)
    );
  }

  onTabChange(event: any) {}

  filterIPs(event: any): void {
    this.isSearchClicked = false;
    let query = event.query;
    this.filteredIps = this.ips.filter((ip) => ip.includes(query));
  }

  clearSearchQuery() {
    this.searchQuery = '';
    this.searchResults = [];
    this.showSearchResults = false;
    this.showMindmap = false;
    this.showDetails = false;
  }

  goBack() {
    this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
      this.router.navigate(['/cytwin/search']);
    });
  }

  onActiveItemChange(event: MenuItem) {
    this.activeItem = event;
    this.clearSearchQuery();
  }

  onSearchIP(): void {
    this.router
      .navigate(['cytwin/asset-horoscope'], {
        queryParams: { pathParam: this.searchQuery },
      })
      .then(() => {
        this.searchComplete.emit();
      });
  }

  onSearchCVE(): void {
    if (!this.searchQuery) return;
    this.router.navigate(
      ['/cytwin/search-cve'],
      {
        queryParams: { cveId: this.searchQuery }
      }
    ).then(() => {
      this.searchComplete.emit();
    });
  }

  onSearchPatch(): void {
    this.searchType = 'patch';

    if (this.searchQuery) {
      this.commonService
        .commonApiMethod('rbvmUrl', 'GET', 'getSearchPatchDetails', {
          patchname: this.searchQuery,
        })
        .subscribe({
          next: (data: any) => {
            this.searchResults = (data.payload || []).filter(
              (item: any) => item.severity !== 'Negligible'
            );
            this.showSearchResults = true;
          },
          error: () => {
            this.showSearchResults = false;
          },
        });
    }
  }

  searchGlobal(): void {
    const matchedWidget = this.widgetNames.find(
      (widget) => widget.toLowerCase() === this.searchQuery.toLowerCase()
    );
    if (matchedWidget) {
      this.router.navigate(['cytwin/risk']);
    } else {
      console.error('Widget not found');
    }
  }

  filterWidgetNames(event: any) {
    const query = event.query.toLowerCase();
    this.filteredWidgetNames = this.widgetNames.filter((widget) =>
      widget.toLowerCase().includes(query)
    );
  }

  asset(): void {
    this.router.navigate(['cytwin/search/asset']);
  }

  onSearchAsset(): void {
    this.searchType = 'Asset';
    this.showDetails = false;
    this.showMindmap = true;
    this.pathParam = this.searchQuery;
  }

  onSearchDetails(): void {
    this.searchType = 'Details';
    this.ipDetail = true;
    this.searchedIP = this.searchQuery;
    this.searchCompleted = true;
  }

  filterWidget(event: any) {
    this.filteredWidgets = this.dropdownOptions.filter((element) =>
      element.label.toLowerCase().includes(event.query.toLowerCase())
    );
  }

  onInputChange1(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input) {
      const query = input.value;
      this.selectedWidget = query;
    }
  }

  searchGlobal1(searchKey: any, auto?: any) {
    if (!searchKey) return;

    const targetPath = searchKey?.tab
      ? `${searchKey.value}?tab=${encodeURIComponent(searchKey.tab)}`
      : `${searchKey.value}`;

    this.router.navigateByUrl(targetPath).then(() => {
      this.selectedWidget = '';
      this.filteredWidgets = [];

      if (auto) {
        auto.hide();
      }

      this.searchComplete.emit();
    });
  }
  onEnterKey(autoCompleteRef: any) {
    const highlighted = autoCompleteRef?.highlightOption;
    if (highlighted) {
      this.selectedWidget = highlighted;
      this.searchGlobal1(this.selectedWidget, autoCompleteRef);
    } else if (this.selectedWidget) {
      this.searchGlobal1(this.selectedWidget, autoCompleteRef);
    }
  }

  onKeyDown(event: KeyboardEvent, autoCompleteRef: any): void {
    const listLength = this.filteredWidgets.length;

    if (!listLength) return;

    if (event.key === 'ArrowDown') {
      this.highlightedIndex = (this.highlightedIndex + 1) % listLength;
      event.preventDefault();
    }

    if (event.key === 'ArrowUp') {
      this.highlightedIndex =
        (this.highlightedIndex - 1 + listLength) % listLength;
      event.preventDefault();
    }

    // Update both selectedWidget and PrimeNG internal highlight
    if (this.filteredWidgets[this.highlightedIndex]) {
      this.selectedWidget = this.filteredWidgets[this.highlightedIndex];

      // Force PrimeNG to highlight the correct option
      setTimeout(() => {
        autoCompleteRef.overlayVisible = true;
        autoCompleteRef.highlightOption = this.selectedWidget;
        autoCompleteRef.cd.detectChanges(); // force change detection
      }, 0);
    }
  }

  tabs = [
    { label: 'Host IP', isActive: false },
    { label: 'CVE', isActive: false }
  ];

  activeTab = this.tabs[0];
  translateFiltersSlider = '0px';

  onTabClick(selectedTab: any) {
    this.tabs.forEach((tab) => (tab.isActive = false));
    selectedTab.isActive = true;
    this.activeTab = selectedTab;
    this.clearSearchQuery();
    this.updateSliderPosition();
  }

  updateSliderPosition() {
    const activeIndex = this.tabs.findIndex((tab) => tab.isActive);
    this.translateFiltersSlider = `${activeIndex * 100}%`;
  }
}
