import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonService } from '../services/common.service';
import { MessageService } from 'primeng/api';
import { LoaderService } from '../services/loader.service';

export interface SwitchDiscoveryData {
  Id: number;
  SwitchIp: string;
  ConnectedDeviceIp: string;
  Mac: string;
  Hostname: string;
  Location: string;
  Vendor: string;
  Category: string;
}

@Component({
  selector: 'app-switch-discovery',
  templateUrl: './switch-discovery.component.html',
  styleUrl: './switch-discovery.component.scss'
})
export class SwitchDiscoveryComponent implements OnInit {
  switchData: SwitchDiscoveryData[] = [];
  filteredData: SwitchDiscoveryData[] = [];
  pageNumber: number = 1;
  pageSize: number = 50;
  totalRecords: number = 0;
  isLoading: boolean = false;
  totalDevices: number = 0;
  uniqueVendors: number = 0;
  uniqueLocations: number = 0;
  uniqueSwitchIps: number = 0;
  uniqueMACs: number = 0;
  uniqueHostnames: number = 0;

  fields: any[] = [
    { name: 'Switch IP', code: 'SwitchIp' },
    { name: 'Connected Device IP', code: 'ConnectedDeviceIp' },
    { name: 'MAC Address', code: 'Mac' },
    { name: 'Hostname', code: 'Hostname' },
    { name: 'Location', code: 'Location' },
    { name: 'Vendor', code: 'Vendor' },
    { name: 'Category', code: 'Category' }
  ];
  sortableColumns: string[] = [
    'Switch IP',
    'Connected Device IP',
    'MAC Address',
    'Hostname',
    'Location',
    'Vendor',
    'Category'
  ];
  sortField: string = '';
  sortOrder: string = '';
  locationFilter: string = '';
  showLocationFilterMenu: boolean = false;
  locations: any[] = [
    { label: 'CORP', value: 'CORP' },
    { label: 'Unit2', value: 'Unit2' },
    { label: 'Unit3', value: 'Unit3' },
    { label: 'Unit4', value: 'Unit4' }
  ];
  searchQuery: string = '';
  isFocused: boolean = false;
  isHovered: boolean = false;

  constructor(
    private commonService: CommonService,
    private messageService: MessageService,
    private loaderService: LoaderService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.pageNumber = 1;
    this.loadSwitchDiscoverySummary();
    this.loadSwitchDiscoveryData();
    document.addEventListener('click', () => this.showLocationFilterMenu = false);
  }

  loadSwitchDiscoveryData(): void {
    if (this.isLoading) return;

    this.isLoading = true;
    if (this.pageNumber === 1) {
      this.loaderService.show();
    }

    const params: any = {
      pageNumber: this.pageNumber,
      pageSize: this.pageSize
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
      .subscribe(
        (res: any) => {
          this.isLoading = false;
          if (this.pageNumber === 1) {
            this.loaderService.hide();
          }
          if (res?.success && res?.payload) {
            this.switchData = [...this.switchData, ...res.payload];
            this.filteredData = [...this.filteredData, ...res.payload];
            if (res.totalCount !== undefined) {
              this.totalRecords = res.totalCount;
            } else if (res.netCount) {
              this.totalRecords = res.netCount;
            } else {
              if (this.pageNumber === 1) {
                this.totalRecords = res.payload.length;
              }
            }
          } else {
            if (this.pageNumber === 1) {
              this.messageService.add({
                severity: 'warn',
                summary: 'No Data',
                detail: 'No SNMP discovery data found'
              });
            }
          }
        },
        (err: any) => {
          this.isLoading = false;
          this.loaderService.hide();
          console.error('API Error:', err);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to load SNMP discovery data'
          });
        }
      );
  }
  loadSwitchDiscoverySummary(): void {
    console.log('Fetching switch discovery summary statistics...');
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'switchDiscoverySummary')
      .subscribe(
        (res: any) => {
          console.log('Summary API Response:', res);
          if (res?.success && res?.data) {
            this.totalDevices = res.data.totalDevices || 0;
            this.uniqueVendors = res.data.uniqueVendors || 0;
            this.uniqueLocations = res.data.uniqueLocations || 0;
          }
        },
        (err: any) => {
          console.error('Summary API Error:', err);
        }
      );
  }

  getSortFieldCode(colName: string): string {
    const field = this.fields.find(f => f.name === colName);
    return field ? field.code : colName;
  }

  isSortableColumn(colName: string): boolean {
    return this.sortableColumns.includes(colName);
  }

  toggleSort(fieldCode: string, event?: any): void {
    if (event) {
      event.stopPropagation();
    }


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
    this.switchData = [];
    this.filteredData = [];
    this.pageNumber = 1;
    this.loadSwitchDiscoveryData();
  }

  onScroll(event: any): void {
    const scrollPosition = event.target.scrollTop;
    const scrollHeight = event.target.scrollHeight;
    const clientHeight = event.target.clientHeight;
    if (scrollPosition + clientHeight >= scrollHeight - 50) {
      if (!this.isLoading && this.filteredData.length < this.totalRecords && this.totalRecords > 0) {
        this.pageNumber++;
        this.loadSwitchDiscoveryData();
      }
    }
  }

  onLocationFilterChange(): void {
    this.switchData = [];
    this.filteredData = [];
    this.pageNumber = 1;
    this.totalRecords = 0;
    this.loadSwitchDiscoveryData();
  }

  selectLocation(location: string, event: any): void {
    event.stopPropagation();
    this.locationFilter = location;
    this.sortField = ''; 
    this.sortOrder = '';
    this.searchQuery = ''; 
    this.showLocationFilterMenu = false;
    this.switchData = [];
    this.filteredData = [];
    this.pageNumber = 1;
    this.loadSwitchDiscoveryData();
  }

  toggleLocationFilter(event: any): void {
    event.stopPropagation();
    this.showLocationFilterMenu = !this.showLocationFilterMenu;
  }

  onSearch(): void {
    this.sortField = ''; 
    this.sortOrder = '';
    this.locationFilter = ''; 
    this.showLocationFilterMenu = false;
    this.switchData = [];
    this.filteredData = [];
    this.pageNumber = 1;
    this.loadSwitchDiscoveryData();
  }

  onSearchInput(): void {
    if (!this.searchQuery || this.searchQuery.trim() === '') {
      this.sortField = '';
      this.sortOrder = '';
      this.locationFilter = '';
      this.showLocationFilterMenu = false;
      this.switchData = [];
      this.filteredData = [];
      this.pageNumber = 1;
      this.loadSwitchDiscoveryData();
    }
  }

  onClearSearch(): void {
    this.searchQuery = '';
    this.switchData = [];
    this.filteredData = [];
    this.pageNumber = 1;
    this.loadSwitchDiscoveryData();
  }

  clearLocationFilter(event: any): void {
    event.stopPropagation();
    this.locationFilter = '';
    this.sortField = ''; 
    this.sortOrder = '';
    this.searchQuery = ''; 
    this.showLocationFilterMenu = false;
    this.switchData = [];
    this.filteredData = [];
    this.pageNumber = 1;
    this.loadSwitchDiscoveryData();
  }
}