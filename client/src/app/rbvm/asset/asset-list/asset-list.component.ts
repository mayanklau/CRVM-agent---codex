import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { CommonService } from '../../../services/common.service';
import { asset } from '../../shared/models/vulnerability-list';
import { LoaderService } from '../../../services/loader.service';
import { saveAs } from 'file-saver';
import { BehaviorSubject, Subscription } from 'rxjs';
import { MenuItem, SelectItem } from 'primeng/api';
import jsPDF from 'jspdf';
import autoTable, { ColumnInput } from 'jspdf-autotable';
import { MessageService } from 'primeng/api';
import * as ExcelJS from 'exceljs';

@Component({
  selector: 'app-asset-list',
  templateUrl: './asset-list.component.html',
  styleUrl: './asset-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssetListComponent implements OnInit, OnChanges {
  zoneId: number = 1;
  scannerId: number = 1;
  scannerName: string = 'tenable';
  model: any;
  modelHeaders: any;
  popupData: any[] = [];
  isLoading = false;
  @Input() type: string = '';
  @Input() pathParam: string = '';
  @Input() crumbList: BehaviorSubject<any> = new BehaviorSubject([]);
  @Output() closeList: EventEmitter<void> = new EventEmitter<void>();
  wtitle: string = '';

  legends = [
    { name: 'High', color: '#45B29D' },
    { name: 'Medium', color: '#EFC94C' },
    { name: 'Low', color: '#DF5A49' },
  ];

  chartData = [
    {
      label: 'Bar Three',
      categories: [
        { name: 'High', value: '1%', color: '#45B29D' },
        { name: 'Medium', value: '1%', color: '#EFC94C' },
        { name: 'Low', value: '1%', color: '#DF5A49' },
      ],
    },
  ];

  result: any;
  selectedData: any;

  totalRecords: any;
  pageNumber: number = 1;
  pageSize: number = 10;
  previousScanRefNumber: any;

  @Input() showDetails: boolean = false;
  @Output() changeDetail = new EventEmitter<boolean>();
  assetId: string = '';

  @Input() OSCategoryDetails: any;
  @Input() chartDetails: any;

  @Input() parameterData: any;
  @Input() chartType: any;
  items: any;

  selectedRows: any[] = [];
  selectedFormat: string = '';
  reportsData: any[] = [];
  exportButtonIcon: string = 'pi pi-download';
  Types = [
    { name: '.xlsx', code: '.xlsx' },
    { name: '.csv', code: '.csv' },
    { name: '.json', code: '.json' },
    { name: '.pdf', code: '.pdf' },
  ];
  downloadItems: MenuItem[] | undefined;
  columns: SelectItem[] = [
    { label: 'Ip Address', value: 'IpAddress' },
    { label: 'Asset Risk', value: 'AssetRisk' },
    { label: 'Vulnerability score', value: 'VulnerabilityScore' },
    { label: 'Asset score', value: 'AssetScore' },
    { label: 'Software name', value: 'SoftwareName' },
    { label: 'MAC Address', value: 'MACAddress' },
    { label: 'OS Category', value: 'OSCategory' },
    { label: 'Barcode', value: 'Barcode' },
    { label: 'Hardware type', value: 'HardwareType' },
    { label: 'System Type', value: 'SystemType' },
  ];

  exportColumns: ColumnInput[] = [];
  _selectedColumns: any[] = this.columns;
  private _subscriptions: Subscription[] = [];
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  selectedLabel: any;
  fields: any[] = [];
  isExporting: boolean = false; 
  exportFinished: boolean = false; 
  fieldsCia: any[] = [
    { name: 'Host IP', code: 'IpAddress' },
    { name: 'MAC Address', code: 'MacAddress' },
    { name: 'Vulnerability Discovery Score', code: 'VulDiscoveryScore' },
    { name: 'Environmental Discovery Score', code: 'EnvScore' },
    { name: 'CPR Score', code: 'CytwinRiskScore' },
    { name: 'Asset Location', code: 'CytwinRiskScore' },
    { name: 'Bar Code', code: 'Barcode' },
    { name: 'Owner', code: 'AssetOwner' },
  ];
  fieldsHost: any[] = [
    { name: 'Host IP', code: 'IpAddress' },
    { name: 'Vulnerability Discovery Score', code: 'VulDiscoveryScore' },
    { name: 'Environmental Discovery Score', code: 'EnvScore' },
    { name: 'CPR Score', code: 'CytwinRiskScore' },
    { name: 'Business Unit', code: 'BusinessUnits' },
    { name: 'MAC Address', code: 'MacAddress' },
    { name: 'OS Category', code: 'OsCategory' },
    { name: 'Bar Code', code: 'Barcode' },
    { name: 'Hardware type', code: 'HardwareType' },
    { name: 'System Type', code: 'SystemType' },
  ];
  fieldsHardware: any[] = [
    { name: 'Host IP', code: 'IpAddress' },
    { name: 'MAC Address', code: 'MacAddress' },
    { name: 'Vulnerability Discovery Score', code: 'VulDiscoveryScore' },
    { name: 'Environmental Discovery Score', code: 'EnvScore' },
    { name: 'CPR Score', code: 'CytwinRiskScore' },
    { name: 'Asset Location', code: 'AssetLocation' },
    { name: 'Owner', code: 'AssetOwner' },
  ];
  fieldsComplexity: any[] = [
    { name: 'Host IP', code: 'IpAddress' },
    { name: 'MAC Address', code: 'MacAddress' },
    { name: 'Vulnerability Discovery Score', code: 'VulDiscoveryScore' },
    { name: 'Environmental Discovery Score', code: 'EnvScore' },
    { name: 'CPR Score', code: 'CytwinRiskScore' },
    { name: 'Bar Code', code: 'Barcode' },
    { name: 'Hardware type', code: 'HardwareType' },
    { name: 'System Type', code: 'SystemType' },
  ];
  fieldsVuln: any[] = [
    { name: 'Host IP', code: 'IpAddress' },
    { name: 'Scanner Severity', code: 'Severity' },
    { name: 'Vulnerability Discovery Score', code: 'VulDiscoveryScore' },
    { name: 'Environmental Discovery Score', code: 'EnvScore' },
    { name: 'CPR Score', code: 'CytwinRiskScore' },
  ];
  fieldsRisk: any[] = [
    { name: 'Host IP', code: 'IpAddress' },
    { name: 'MAC Address', code: 'MacAddress' },
    { name: 'Vulnerability Discovery Score', code: 'VulDiscoveryScore' },
    { name: 'Environmental Discovery Score', code: 'EnvScore' },
    { name: 'CPR Score', code: 'CytwinRiskScore' },
    { name: 'Asset Location', code: 'AssetLocation' },
    { name: 'Bar Code', code: 'Barcode' },
    { name: 'Owner', code: 'AssetOwner' },
  ];
  fieldsDepartments: any[] = [
    { name: 'Host IP', code: 'IpAddress' },
    { name: 'Asset Location', code: 'AssetLocation' },
    { name: 'Department', code: 'Department' },
    { name: 'Business Unit', code: 'BusinessUnits' },
    { name: 'Vulnerability Discovery Score', code: 'VulDiscoveryScore' },
    { name: 'Environmental Discovery Score', code: 'EnvScore' },
    { name: 'CPR Score', code: 'CytwinRiskScore' },
    { name: 'System Type', code: 'SystemType' },
  ];
  selectedFields: any;
  orderBy: any[] = [
    { name: 'Ascending', code: 'ASC' },
    { name: 'Descending', code: 'DESC' },
  ];
  selectedOrder: any = this.orderBy[0];

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    private changeDetection: ChangeDetectorRef,
    private cdRef: ChangeDetectorRef,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.commonService.currentScannerName.subscribe((source) => {
      this.scannerName = source;
    });
    this.labelchange();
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
        this.model = asset.model;
        this.getDetailedData();
      }
    });
    this._subscriptions.push(zoneScannerSub);
    this.columns = this.model[this.type]?.reports
      ? this.model[this.type]?.reports
      : [
          { label: 'IP Address', value: 'hostIP' },
          { label: 'Cve ID', value: 'cveID' },
          { label: 'CyTwin Score', value: 'cytwinriskscore' },
          { label: 'Vulnerability Score', value: 'VulnerabilityScore' },
        ];
    this.selectedLabel = this.pathParam;
    this._selectedColumns = [...this.columns];

    this.downloadItems = [
      {
        label: '.xlsx',
        command: () => {
          this.exportToExcel('.xlsx');
        },
      },
      {
        label: '.csv',
        command: () => {
          this.exportToExcel('.csv');
        },
      },
      {
        label: '.pdf',
        command: () => {
          this.exportToExcel('.pdf');
        },
      },
      {
        label: '.json',
        command: () => {
          this.exportToExcel('.json');
        },
      },
    ];
    this.transformChartData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (
      changes['pathParam'] &&
      changes['pathParam'].previousValue &&
      changes['pathParam'].currentValue != changes['pathParam'].previousValue
    ) {
      this.selectedLabel = this.pathParam = changes['pathParam'].currentValue;
    }
    if (
      changes['type'] &&
      changes['type'].previousValue &&
      changes['type'].currentValue != changes['type'].previousValue
    ) {
      this.type = changes['type'].currentValue;
      this.pageNumber = 1;
      this.popupData = [];
      this.getDetailedData();
    }
    if (!changes['type'] && this.type) {
      this.pageNumber = 1;
      this.popupData = [];
      this.getDetailedData();
    }
    if (
      changes['showDetails'] &&
      changes['showDetails'].currentValue != this.showDetails
    ) {
      this.showDetails = changes['showDetails'].currentValue;
    }
    this.selectFilterOptions();
    this.transformChartData();
  }

  onPageChange(event: any) {
    let currentPage = this.pageNumber;
    let currentPageSize = this.pageSize;
    this.pageNumber = event.first / event.rows + 1;
    this.pageSize = event.rows;
    if (this.pageNumber !== currentPage || this.pageSize !== currentPageSize) {
      this.getDetailedData();
    }
  }

  onScroll(event: any) {
    const scrollPosition = event.target.scrollTop;
    const scrollHeight = event.target.scrollHeight;
    const clientHeight = event.target.clientHeight;
    if (scrollPosition + clientHeight >= scrollHeight - 50) {
      if (!this.isLoading && this.popupData.length < this.totalRecords) {
        this.pageNumber++;
        this.getDetailedData();
      }
    }
  }

  onClearField() {
    this.selectedFields = null;
    this.selectedOrder = null;
    this.getDetailedData();
  }

  selectFilterOptions() {
    this.selectedFields = [];
    this.selectedOrder = this.orderBy[0];
    if (this.type === 'asset-os') {
      this.fields = this.fieldsHost;
    } else if (this.type === 'user-interaction') {
      this.fields = this.fieldsHardware;
    } else if (this.type === 'hardware-complexity') {
      this.fields = this.fieldsComplexity;
    } else if (this.type === 'risk-class') {
      this.fields = this.fieldsRisk;
    } else if (this.type === 'hardware-location') {
      this.fields = this.fieldsComplexity;
    } else if (this.type === 'department-details') {
      this.fields = this.fieldsDepartments;
    }
  }

  onChangeField(event: any) {
    this.popupData = [];
    if (this.type === 'asset-os') {
      this.getAssetOSCategoryList(
        undefined,
        this.selectedFields.code,
        this.selectedOrder.code
      );
    } else if (this.type === 'user-interaction') {
      this.getUserInteraction(
        undefined,
        this.selectedFields.code,
        this.selectedOrder.code
      );
    } else if (this.type === 'hardware-complexity') {
      this.getHardwareComplexityList(
        undefined,
        this.selectedFields.code,
        this.selectedOrder.code
      );
    } else if (this.type === 'risk-class') {
      this.getRiskClassficationList(
        undefined,
        this.selectedFields.code,
        this.selectedOrder.code
      );
    } else if (this.type === 'hardware-location') {
      this.getHardwareLocationList(
        undefined,
        this.selectedFields.code,
        this.selectedOrder.code
      );
    } else if (this.type === 'department-details') {
      this.getDepartmentClassificationList(
        undefined,
        this.selectedFields.code,
        this.selectedOrder.code
      );
    }
    this.cdRef.detectChanges();
  }

  getDetailedData() {
    if (this.isLoading) return;
    switch (this.type) {
      case 'asset-type':
        this.getHardwareTypePopupDetails();
        break;
      case 'asset-os':
        this.getAssetOSCategoryList();
        break;
      case 'hardware-complexity':
        this.getHardwareComplexityList();
        break;
      case 'hardware-location':
        this.getHardwareLocationList();
        break;
      case 'user-interaction':
        this.getUserInteraction();
        break;
      case 'privileges':
        this.getPrivileges();
        break;
      case 'asset-data-class':
        this.getAssetDataClass();
        break;
      case 'risk-class':
        this.getRiskClassficationList();
        break;
      case 'department-details':
        this.getDepartmentClassificationList();
        break;
    }
  }

  handleChartData(event: any) {
    let data;
    this.wtitle = this.type
      ? this.type
          .split('-')
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join('-')
      : '';
    if (this.chartDetails && this.parameterData) {
      switch (this.type) {
        case 'asset-data-class':
          this.pageNumber = 1;
          this.popupData = [];
          this.pathParam = this.parameterData[event.element.index].key;
          this.getAssetDataClass();
          break;
        case 'hardware-location':
          this.pathParam = this.parameterData[event.element.index].key;
          this.getHardwareLocationList();
          break;
        case 'hardware-complexity':
          this.pathParam = this.parameterData[event.element.index].key;
          this.getHardwareComplexityList();
          break;
        case 'privileges':
          this.pathParam = this.parameterData[event.element.index].key;
          this.getPrivileges();
          break;
        case 'asset-type':
          this.pathParam = this.parameterData[event.element.index].key;
          this.getHardwareTypePopupDetails();
          break;
        case 'asset-os':
          this.pathParam = this.parameterData[event.element.index].key;
          this.getAssetOSCategoryList();
          break;
        case 'user-interaction':
          this.pathParam = this.parameterData[event.element.index].key;
          this.getUserInteraction();
          break;
        case 'risk-class':
          this.pathParam = this.parameterData[event.element.index].key;
          this.getRiskClassficationList();
          break;
        case 'department-details':
          this.pathParam = this.parameterData[event.element.index].key;
          this.getDepartmentClassificationList();
          break;
        default:
          break;
      }
    }
  }

  handleLabelSelect(selectedData: any) {
    this.selectedData = selectedData;
    this.pageNumber = 1;
    this.popupData = [];

    this.selectedLabel = selectedData.key;

    // ✅ Reset pathParam when clicking "Total" to load all data
    if (selectedData.key === 'Total') {
      this.pathParam = ''; // Load full list when "Total" is clicked
    } else {
      this.pathParam = selectedData.key; // Apply the selected filter
    }

    switch (this.type) {
      case 'asset-data-class':
        this.getAssetDataClass();
        break;
      case 'hardware-location':
        this.getHardwareLocationList();
        break;
      case 'hardware-complexity':
        this.getHardwareComplexityList();
        break;
      case 'privileges':
        this.getPrivileges();
        break;
      case 'asset-type':
        this.getHardwareTypePopupDetails();
        break;
      case 'asset-os':
        this.getAssetOSCategoryList();
        break;
      case 'user-interaction':
        this.getUserInteraction();
        break;
      case 'risk-class':
        this.getRiskClassficationList();
        break;
      case 'department-details':
        this.getDepartmentClassificationList();
        break;
      default:
        break;
    }
  }

  getDotColor(parameter: string): string {
    switch (parameter) {
      case 'Critical':
        return '#ef4444';
      case 'High':
        return '#f97316';
      case 'Medium':
        return '#f9c816';
      case 'Low':
        return '#2c8746';
      case 'Sensitive':
      case 'No':
        return '#33333e';
      case 'Confidential':
        return '#FA8128';
      case 'Restricted':
        return '#FFFF01';
      case 'Yes':
        return '#1275c1';
      case 'Public':
      case 'None':
        return '#1DE81C';
      case 'External':
      case 'Linux Kernel 4.15 on Ubuntu 18.04 (bionic)':
      case 'Adjacent':
        return '#7F8487';
      case 'Internal':
      case 'Microsoft Windows':
      case 'Physical':
        return '#FCC314';
      case 'Linux Kernel 2.6':
      case 'Network':
        return '#413F42';
      case 'Local':
      case 'FreeBSD 10.3':
        return '#FFDD67';
      default:
        return '#000000';
    }
  }

  getHardwareTypePopupDetails(pageSize?: number, exportAfterLoad: boolean = false) {
    this.loaderService.show();
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'GET',
        'assetTypeList',
        {
          pageNumber: this.pageNumber,
          pageSize: pageSize ? pageSize : this.pageSize,
          zoneId: this.zoneId,
          scannerId: this.scannerId,
        },
        {},
        this.pathParam
      )
      .subscribe(
        (res: any) => {
          if (pageSize) {
            this.reportsData = res.result;
            if (exportAfterLoad) this.finishExport();
          } else {
            this.isLoading = false;
            this.popupData = [...this.popupData, ...res.result];
            this.totalRecords = res.totalCount;
            this.changeDetection.markForCheck();
            this.loaderService.hide();
          }
        },
        (err: any) => {
          if (exportAfterLoad) {
            const flags = this.commonService.handleExportError('exportToast');
            this.isExporting = flags.isExporting;
            this.exportFinished = flags.exportFinished;
          }
          this.isLoading = false; this.loaderService.hide();
        }
      );
  }

  getAssetDataClass(pageSize?: number, exportAfterLoad: boolean = false) {
    this.loaderService.show();
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'GET',
        'assetDataClassficationList',
        {
          pageNumber: this.pageNumber,
          pageSize: pageSize ? pageSize : this.pageSize,
          zoneId: this.zoneId,
          scannerId: this.scannerId,
        },
        {},
        this.pathParam
      )
      .subscribe(
        (res: any) => {
          if (pageSize) {
            this.reportsData = res.result;
            if (exportAfterLoad) this.finishExport();
          } else {
            this.isLoading = false;
            this.popupData = [...this.popupData, ...res.result];
            this.totalRecords = res.totalCount;
            this.changeDetection.markForCheck();
            this.loaderService.hide();
          }
        },
        (err: any) => {
          if (exportAfterLoad) {
            const flags = this.commonService.handleExportError('exportToast');
            this.isExporting = flags.isExporting;
            this.exportFinished = flags.exportFinished;
          }
          this.isLoading = false;
          this.loaderService.hide();
        }
      );
  }

  getPrivileges(pageSize?: number, exportAfterLoad: boolean = false) {
    this.loaderService.show();
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'GET',
        'hardwarePrivelegesList',
        {
          pageNumber: this.pageNumber,
          pageSize: pageSize ? pageSize : this.pageSize,
          zoneId: this.zoneId,
          scannerId: this.scannerId,
        },
        {},
        this.pathParam
      )
      .subscribe(
        (res: any) => {
          if (pageSize) {
            this.reportsData = res.result;
            if (exportAfterLoad) this.finishExport();
          } else {
            this.isLoading = false;
            this.popupData = [...this.popupData, ...res.result];
            this.totalRecords = res.totalCount;
            this.changeDetection.markForCheck();
            this.loaderService.hide();
          }
        },
        (err: any) => {
          if (exportAfterLoad) {
            const flags = this.commonService.handleExportError('exportToast');
            this.isExporting = flags.isExporting;
            this.exportFinished = flags.exportFinished;
          }
          this.loaderService.hide();
          this.isLoading = false;
        }
      );
  }

getUserInteraction(pageSize?: number, field?: string, order?: string) {
  this.loaderService.show();
  let payload: any = {
    zoneId: this.zoneId,
    scannerId: this.scannerId,
    pageNumber: pageSize ? 1 : this.pageNumber,
    pageSize: pageSize || this.pageSize,
  };

  if (field?.trim() && order?.trim()) {
    payload.sortField = field;
    payload.sortOrder = order;
  }

  this.commonService
    .commonApiMethod(
      'assetUrl',
      'GET',
      'userInteractionList',
      payload,
      {},
      this.pathParam ? this.pathParam : undefined
    )
    .subscribe(
      (res: any) => {
        this.isLoading = false;
        if (pageSize) {
          this.reportsData = res.result;
          this.exportToExcel(this.selectedFormat);
        } else {
          this.popupData = res.result;
        }
        this.totalRecords = res.totalCount;
        this.changeDetection.markForCheck();
        this.loaderService.hide();
      },
      (err) => {
        this.loaderService.hide();
        this.isLoading = false;
      }
    );
}


getAssetOSCategoryList(pageSize?: number, field?: string, order?: string) {
  this.isLoading = true;
  this.loaderService.show();
  let payload: any = {
    zoneId: this.zoneId,
    scannerId: this.scannerId,
    pageNumber: pageSize ? 1 : this.pageNumber,
    pageSize: pageSize || this.pageSize,
  };

  if (field?.trim() && order?.trim()) {
    payload.sortField = field;
    payload.sortOrder = order;
  }

  this.commonService.commonApiMethod('assetUrl', 'GET', 'osClassficationList', payload, {}, this.pathParam)
    .subscribe((res: any) => {
      if (pageSize) {
        this.reportsData = res.result;
        this.exportToExcel(this.selectedFormat);
      } else {
        this.isLoading = false;
        this.popupData = [...this.popupData, ...res.result];
        this.totalRecords = res.totalCount;
        this.loaderService.hide();
        this.changeDetection.markForCheck();
      }
    }, (err) => {
      this.isLoading = false;
      this.loaderService.hide();
    });
}


getHardwareComplexityList(pageSize?: number, field?: string, order?: string) {
  this.isLoading = true;
  this.loaderService.show();
  let payload: any = {
    zoneId: this.zoneId,
    scannerId: this.scannerId,
    pageNumber: 1, 
    pageSize: pageSize || this.pageSize,
  };

  if (field?.trim() && order?.trim()) {
    payload.sortField = field;
    payload.sortOrder = order;
  }

  this.commonService.commonApiMethod('assetUrl', 'GET', 'hardwareComplexityList', payload, {}, this.pathParam)
    .subscribe((res: any) => {
      if (pageSize) {  
        this.reportsData = res.result;
        this.exportToExcel(this.selectedFormat);  
      } else {
        this.isLoading = false;
        this.popupData = [...this.popupData, ...res.result];
        this.totalRecords = res.totalCount;
        this.loaderService.hide();
        this.changeDetection.markForCheck();
      }
    });
}


getDepartmentClassificationList(pageSize?: number, field?: string, order?: string) {
  this.isLoading = true;
  this.loaderService.show();
  let payload: any = {
    zoneId: this.zoneId,
    scannerId: this.scannerId,
    pageNumber: pageSize ? 1 : this.pageNumber,
    pageSize: pageSize || this.pageSize,
  };

  if (field?.trim() && order?.trim()) {
    payload.sortField = field;
    payload.sortOrder = order;
  }

  this.commonService
    .commonApiMethod(
      'assetUrl',
      'GET',
      'departmentClassificationList',
      payload,
      {},
      this.pathParam
    )
    .subscribe(
      (res: any) => {
        if (pageSize) {
          this.reportsData = res.result;
          this.exportToExcel(this.selectedFormat);
        } else {
          this.isLoading = false;
          this.popupData = [...this.popupData, ...res.result];
          this.totalRecords = res.totalCount;
          this.loaderService.hide();
          this.changeDetection.markForCheck();
        }
      },
      (err: any) => {
        this.loaderService.hide();
        this.isLoading = false;
      }
    );
}


getHardwareLocationList(pageSize?: number, field?: string, order?: string) {
  this.isLoading = true;
  this.loaderService.show();
  let payload: any = {
    zoneId: this.zoneId,
    scannerId: this.scannerId,
    pageNumber: pageSize ? 1 : this.pageNumber,
    pageSize: pageSize || this.pageSize,
  };

  if (field?.trim() && order?.trim()) {
    payload.sortField = field;
    payload.sortOrder = order;
  }

  this.commonService
    .commonApiMethod(
      'assetUrl',
      'GET',
      'exploitabilityProximityList',
      payload,
      {},
      this.pathParam
    )
    .subscribe(
      (res: any) => {
        if (pageSize) {
          this.reportsData = res.result;
          this.exportToExcel(this.selectedFormat);
        } else {
          this.isLoading = false;
          this.popupData = [...this.popupData, ...res.result];
          this.totalRecords = res.totalCount;
          this.loaderService.hide();
          this.changeDetection.markForCheck();
        }
      },
      (err: any) => {
        this.isLoading = false;
        this.loaderService.hide();
      }
    );
}


getRiskClassficationList(pageSize?: number, field?: string, order?: string) {
  this.isLoading = true;
  this.loaderService.show();
  let payload: any = {
    zoneId: this.zoneId,
    scannerId: this.scannerId,
    pageNumber: pageSize ? 1 : this.pageNumber,
    pageSize: pageSize || this.pageSize,
  };

  if (field?.trim() && order?.trim()) {
    payload.sortField = field;
    payload.sortOrder = order;
  }

  this.commonService
    .commonApiMethod(
      'assetUrl',
      'GET',
      'assetClassficationList',
      payload,
      {},
      this.pathParam
    )
    .subscribe(
      (res: any) => {
        if (pageSize) {
          this.reportsData = res.result;
          this.exportToExcel(this.selectedFormat);
        } else {
          this.isLoading = false;
          this.popupData = [...this.popupData, ...res.result];
          this.totalRecords = res.totalCount;
          this.loaderService.hide();
          this.changeDetection.markForCheck();
        }
      },
      (err: any) => {
        this.isLoading = false;
        this.loaderService.hide();
      }
    );
}


  getCIASeverity(status: string) {
    switch (status) {
      case 'Low':
        return 'success';
      case 'Medium':
        return 'warning';
      case 'High':
        return 'danger';
      default:
        return '';
    }
  }

  getClass(value: number): string {
    if (value <= 2.5) {
      return 'low';
    } else if (value <= 5) {
      return 'moderate';
    } else if (value <= 7.5) {
      return 'high';
    } else {
      return 'very-high';
    }
  }

  routeToIpDetail(product: string) {
    this.changeDetail.emit(true);
    this.showDetails = true;
    this.pathParam = product;
    this.changeDetection.markForCheck();
  }

  getAssetDetailedData(product: any) {
    this.changeDetail.emit(true);
    switch (this.type) {
      case 'asset-type':
        this.assetId = product.HardwareId;
        this.showDetails = true;
        this.changeDetection.markForCheck();
        break;
      case 'asset-os':
        this.assetId = product.AssetId;
        this.showDetails = true;
        this.changeDetection.markForCheck();
        break;
      case 'user-interaction':
        this.assetId = product.HardwareId;
        this.showDetails = true;
        this.changeDetection.markForCheck();
        // this.router.navigate([
        //   `/rbvm/risk/assets/user-interaction/detail/${product.HardwareId}`,
        // ]);
        break;
      case 'asset-data-class':
        this.assetId = product.AssetId;
        this.showDetails = true;
        this.changeDetection.markForCheck();
        break;
      case 'privileges':
        this.assetId = product.HardwareId;
        this.showDetails = true;
        this.changeDetection.markForCheck();
        break;
      case 'hardware-complexity':
        this.assetId = product.HardwareId;
        this.showDetails = true;
        this.changeDetection.markForCheck();
        break;
      case 'hardware-location':
        this.assetId = product.HardwareId;
        this.showDetails = true;
        this.changeDetection.markForCheck();
        break;
    }
  }

  get selectedColumns(): any[] {
    return this._selectedColumns;
  }

  set selectedColumns(val: any[]) {
    //restore original order
    this._selectedColumns = this.columns.filter((col) => val.includes(col));
  }

  toggleExportButton() {
    this.exportButtonIcon = 'pi pi-download';
  }

  exportToExcel(selectedFormat: string, skipFetch: boolean = false) {
    this.messageService.add({
      key: 'exportToast',
      severity: 'info',
      summary: 'Exporting...',
      detail: 'Preparing data for export.',
      sticky: true, // Keep the toast visible until updated
    });

    this.selectedFormat = selectedFormat;
    if (!this.reportsData?.length) {
switch (this.type) {
  case 'asset-type':
    this.getHardwareTypePopupDetails(this.totalRecords);
    break;
  case 'asset-os':
    this.getAssetOSCategoryList(
      this.totalRecords,
      this.selectedFields?.code,
      this.selectedOrder?.code
    );
    break;
  case 'hardware-complexity':
    this.getHardwareComplexityList(
      this.totalRecords,
      this.selectedFields?.code,
      this.selectedOrder?.code
    );
    break;
  case 'hardware-location':
    this.getHardwareLocationList(
      this.totalRecords,
      this.selectedFields?.code,
      this.selectedOrder?.code
    );
    break;
  case 'user-interaction':
    this.getUserInteraction(
      this.totalRecords,
      this.selectedFields?.code,
      this.selectedOrder?.code
    );
    break;
  case 'privileges':
    this.getPrivileges(this.totalRecords);
    break;
  case 'asset-data-class':
    this.getAssetDataClass(this.totalRecords);
    break;
  case 'risk-class':
    this.getRiskClassficationList(
      this.totalRecords,
      this.selectedFields?.code,
      this.selectedOrder?.code
    );
    break;
  case 'department-details':
    this.getDepartmentClassificationList(
      this.totalRecords,
      this.selectedFields?.code,
      this.selectedOrder?.code
    );
    break;
        default:
          this.messageService.clear('exportToast');
          this.messageService.add({
            key: 'exportToast',
            severity: 'warn',
            summary: 'Export Canceled',
            detail: 'No data available for export.',
            life: 3000,
          });
          this.isExporting = false;
          return;
      }
      return;
    }
    this.finishExport();
  }

  finishExport() {
    if (this.exportFinished) return; // already finished for this session
    this.exportFinished = true;
    try {
      this.commonService.downloadReport(
        this.reportsData,
        this._selectedColumns,
        this.selectedFormat,
        this.type
      );
    
      this.messageService.clear('exportToast');
      this.messageService.add({
        severity: 'success',
        summary: 'Export Completed',
        detail: 'Your file has been downloaded.',
        life: 2000,
      });
    } catch (error) {
      this.messageService.clear('exportToast');
      this.messageService.add({
        key: 'exportToast',
        severity: 'error',
        summary: 'Export Failed',
        detail: 'An error occurred while exporting the data. Please try again.',
        life: 3000,
      });
    }
    this.loaderService.hide();
    this.isExporting = false;
  }

  onSelectionChange(event: any): void {
    this.cdRef.detectChanges();
  }

  getSeverity(value: number) {
    if (value <= 2.5) {
      return 'success';
    } else if (value <= 5) {
      return 'info';
    } else if (value <= 7.5) {
      return 'warning';
    } else {
      return 'danger';
    }
  }

  transformChartData(): void {
    if (!this.parameterData || !this.chartDetails) return;
    this.labelchange();

    // Filter out the "Total" item so only Yes/No are used
    const filteredData = this.parameterData.filter(
      (item: any) => item.key !== 'Total'
    );

    // Compute total count only for Yes and No
    const totalCount = filteredData.reduce(
      (sum: number, item: any) => sum + item.count,
      0
    );

    // Build legends using the filtered data
    this.legends = filteredData.map((item: any, index: number) => ({
      name: item.key,
      color: this.chartDetails.datasets[0]?.backgroundColor[index] || '#ccc',
    }));

    const categories = filteredData.map((item: any, index: number) => {
      const percentage = (item.count / totalCount) * 100;
      return {
        name: item.key,
        rawPercent: percentage,
        color: this.chartDetails.datasets[0]?.backgroundColor[index] || '#ccc',
      };
    });

    let runningTotal = 0;
    categories.forEach((cat: any, idx: number) => {
      if (idx < categories.length - 1) {
        cat.value = cat.rawPercent.toFixed(2) + '%';
        runningTotal += parseFloat(cat.value);
      } else {
        cat.value = (100 - runningTotal).toFixed(2) + '%';
      }
    });

    this.chartData = [{ label: 'Bar Three', categories }];
  }

  handleBarClick(category: any): void {
    if (!category || !this.parameterData) return;
    this.pathParam = category.name;
    this.pageNumber = 1;
    this.popupData = [];
    const actionMap: Record<string, () => void> = {
      'asset-data-class': () => this.getAssetDataClass(),
      'hardware-location': () => this.getHardwareLocationList(),
      'hardware-complexity': () => this.getHardwareComplexityList(),
      privileges: () => this.getPrivileges(),
      'asset-type': () => this.getHardwareTypePopupDetails(),
      'asset-os': () => this.getAssetOSCategoryList(),
      'user-interaction': () => this.getUserInteraction(),
      'risk-class': () => this.getRiskClassficationList(),
      'department-details': () => this.getDepartmentClassificationList(),
    };

    if (actionMap[this.type]) {
      actionMap[this.type]();
    }
  }

  selectedLegend: string | null = null;

  handleLegendClick(legend: any) {
    this.selectedLegend = legend.name;
  }

  goBack() {
    this.closeList.emit();
  }

  backToList() {
    this.showDetails = false;
    this.changeDetail.emit(false);
  }
  labelchange() {
    this.wtitle = this.type
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join('-');
  }
}
