import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ViewChild, ElementRef } from '@angular/core';
import { MenuItem } from 'primeng/api';
import autoTable, { ColumnInput } from 'jspdf-autotable';
import { Subscription } from 'rxjs';
import jsPDF from 'jspdf';
import { MessageService } from 'primeng/api';
import { CommonService } from '../../services/common.service';
import { LoaderService } from '../../services/loader.service';
import { vulnerability } from '../shared/models/vulnerability-list';
import {
  LIST_CONFIGURATIONS,
  LIST_OPTIONS,
  TYPES,
  reports,
} from '../shared/models/reports-model';
import {
  fieldsHost,
  fieldsVuln,
  fieldsCWE,
  fieldsUniqueVuln,
  fieldsTop5,
  FIELDS_MAP,
} from '../shared/models/sort-fields';
import { asset } from '../shared/models/vulnerability-list';
import { DialogService } from 'primeng/dynamicdialog';
import { PopupComponentComponent } from '../popup-component/popup-component.component';

@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.scss',
})
export class ReportsComponent implements OnInit {
  @ViewChild('scrollContainer') scrollContainer!: ElementRef;

  data: any[] = [];
  isLoading: boolean = false;
  totalRecords: number = 0;
  selectedRows: any[] = [];
  isExporting: boolean = false;
  selectedFormat: string = '';
  showCheckBoxes: boolean = false;
  selectedPatches: any[] = [];
  exportButtonIcon: string = 'pi pi-download';
  Types = TYPES;
  expanded: { [key: string]: boolean } = {};
  items: MenuItem[] | undefined;
  columns!: any[];
  exportColumns: ColumnInput[] = [];
  listOptions: any[] = LIST_OPTIONS;
  selectedList: string = 'unique-vuln';
  selectedListLabel: any | null = 'Unique Vulnerability';
  _selectedColumns: any[] = this.columns;
  model: any;
  pageNumber: any = 1;
  pageSize: any = 50;
  reportsData!: any;
  countData: any = [];
  totalCount: any = 0;
  severity: string = '';
  showLoader: boolean = false;
  assetList: any[] = [];
  scanner: string = 'tenable';
  zoneId: number = 1;
  scannerId: number = 1;
  scannerName: string = 'tenable';
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  previousScanRefNumber: any;
  private _subscriptions: Subscription[] = [];
  filteredLists: any[] = [];
  searchTerm: string = '';
  previousSeverity = '';
  fields: any[] = [];

  selectedFields: any;
  orderBy: any[] = [
    { name: 'Ascending', code: 'ASC' },
    { name: 'Descending', code: 'DESC' },
  ];
  selectedOrder: any = this.orderBy[0].code;
  sortField?: string;
  sortOrder?: string;
  private countDataFetched: boolean = false;

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    private cdRef: ChangeDetectorRef,
    public dialogService: DialogService,
    private messageService: MessageService,
  ) {}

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
        this.fetchList();
      }
    });
    this._subscriptions.push(zoneScannerSub);
    this.items = [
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

    this.filteredLists = [...this.listOptions];
    this.fields = fieldsUniqueVuln;
  }

  get selectedColumns(): any[] {
    return this._selectedColumns;
  }

  set selectedColumns(val: any[]) {
    this._selectedColumns = this.columns.filter((col) => {
      return val.includes(col);
    });
  }

  toggleExportButton() {
    this.exportButtonIcon = 'pi pi-download';
  }

setModel(useDetailPopup = false) {
  if (this.isExporting) {
    return;
  }

  const reportConfig = reports[this.selectedList];

  if (reportConfig) {
    if (this.selectedList !== 'user-interaction') {
      this.columns = reportConfig.options;
      this._selectedColumns = reportConfig.columns;
    }
    return;
  }

  if (useDetailPopup) {
    this.model = asset.model;
  } else {
    this.model = this.selectedList.includes('asset')
      ? asset.model
      : vulnerability.model;
  }

  const selectedModel = this.model[this.selectedList];

  if (selectedModel) {
    let availableKeys: string[] = [];

    if (this.selectedList === 'prioritized-asset-list' && this.data.length) {
      availableKeys = Object.keys(this.data[0]);
    }

    this.columns = (
      selectedModel.options ||
      selectedModel.reports ||
      []
    ).filter(
      (col: any) =>
        this.selectedList !== 'prioritized-asset-list' ||
        availableKeys.includes(col.code || col.field || col.name)
    );

    this._selectedColumns = (selectedModel.reports || []).filter(
      (col: any) =>
        this.selectedList !== 'prioritized-asset-list' ||
        availableKeys.includes(col.code || col.field || col.name)
    );
  }
}


  toggleExpand(key: string) {
    this.expanded[key] = !this.expanded[key];
  }

  onChangeField(event: any) {}

  onSortChanged(payload: { sortField?: string; sortOrder?: string }) {
    this.sortField = payload?.sortField;
    this.sortOrder = payload?.sortOrder;
    this.pageNumber = 1;
    this.data = [];
    if (this.severity) {
      this.getSeverityList(this.severity, 0, true);
    } else {
      this.fetchList();
    }
  }

  fetchList(
    pageSize = 0,
    showLoader = false,
    isTotal = false,
    shouldFetchCount = true,
  ) {
    if (!showLoader) {
      this.loaderService.show();
    }
    if (isTotal) {
      this.data = [];
      this.pageNumber = 1;
      this.totalRecords = 0;
      this.countDataFetched = false;
    }

    if (shouldFetchCount) {
      this.severity = '';
      this.countData = [];
      this.totalCount = 0;
      this.countDataFetched = false;
    }

    const config = LIST_CONFIGURATIONS[this.selectedList];

    if (this.selectedList === 'asset-list') {
      this.fetchAssetList();
      this.setModel(false);
      return;
    }

    if (this.selectedList === 'host') {
      this.getHostList(pageSize);
      this.setModel(false);
      return;
    }

    if (this.selectedList === 'user-interaction') {
      this.getUserInteractionDetails(pageSize, shouldFetchCount);
      this.setModel(false);
      return;
    }

    if (this.selectedList == 'prioritized-asset-list') {
      this.getPrioritizedAssetList(pageSize);
      this.setModel(true);
      return;
    }

    if (this.selectedList === 'groupedVuln') {
      this.fetchPagedList(config.endpoint, pageSize, config.queryKey, config);
      this.setModel(config.useDetailPopup || false);
      return;
    }

    if (
      config &&
      config.countEndpoint &&
      shouldFetchCount &&
      !this.countDataFetched
    ) {
      this.fetchChartData(config);
      this.countDataFetched = true;
    }

    if (config) {
      this.fetchPagedList(config.endpoint, pageSize, config.queryKey, config);
      this.setModel(config.useDetailPopup || false);
    }
  }

  private fetchChartData(config: any) {
    const params = {
      zoneId: this.zoneId,
      scannerId: this.scannerId,
    };

    this.commonService
      .commonHttpMethod('GET', config.countEndpoint, false, params)
      .subscribe(
        (res: any) => {
          this.countData = [];
          this.totalCount = 0;

          if (
            this.selectedList === 'severity' &&
            Array.isArray(res?.result) &&
            res.result.length &&
            typeof res.result[0] === 'object' &&
            'totalCount' in res.result[0]
          ) {
            const severityObj = res.result[0] as Record<string, number>;

            Object.keys(severityObj)
              .filter((key: string) => key !== 'totalCount')
              .forEach((key: string) => {
                this.countData.push({
                  Severity: key,
                  Count: Number(severityObj[key]) || 0,
                });
              });

            this.totalCount =
              Number(severityObj['totalCount']) ||
              this.countData.reduce(
                (sum: number, item: { Count: number }) => sum + item.Count,
                0,
              );

            return;
          }

          if (res?.payload) {
            this.countData = res.payload;
          } else if (Array.isArray(res?.result)) {
            this.countData = res.result.map((item: any) => ({
              Severity: item.key || item.ClassificationLevel || item.Severity,
              Count: item.count || item.Count || 0,
            }));
          }

          if (this.countData.length) {
            this.totalCount = this.countData.reduce(
              (sum: number, item: { Count: number }) => sum + item.Count,
              0,
            );
          }
        },
        () => {
          this.countData = [];
          this.totalCount = 0;
        },
      );
  }

  private fetchCountData(config: any) {
    const params = {
      zoneId: this.zoneId,
      scannerId: this.scannerId,
    };

    const handleResponse = (res: any) => {
      if (res?.payload) {
        this.countData = res.payload;
      } else if (res?.result) {
        this.countData = res.result.map((detail: any) => ({
          Severity: detail.key,
          Count: detail.count,
        }));
      }
    };

    this.commonService
      .commonApiMethod(
        config.countApiUrl || 'rbvmUrl',
        'GET',
        config.countEndpoint,
        params,
      )
      .subscribe(handleResponse, () => this.loaderService.hide());
  }

private fetchAssetList() {
  this.commonService
    .commonHttpMethod('GET', 'assetDetails', true, {
      zoneId: this.zoneId,
      scannerId: this.scannerId,
    })
    .subscribe(
      (response: any) => {
        this.data = response.result || [];
        this.assetList = [...this.data];
        this.totalRecords = this.extractTotal(response);
        this.totalCount = this.totalRecords;

        this.setModel(false);

        this.loaderService.hide();
      },
      () => this.loaderService.hide()
    );
}



  private extractResult(res: any): any[] {
    return res?.result ?? res?.payload ?? (Array.isArray(res) ? res : []);
  }

  private extractTotal(res: any): number {
    return (
      res?.totalCount ??
      res?.netCount ??
      res?.payloadCount ??
      (Array.isArray(res?.result) ? res.result.length : undefined) ??
      (Array.isArray(res?.payload) ? res.payload.length : undefined) ??
      0
    );
  }
  private fetchSpecialList(
    endpoint: string,
    chartEndpoint?: string,
    pageSize: number = 0,
    customParamBuilder?: (params: any) => any,
  ) {
    const finalPageSize = pageSize ? 10000 : this.pageSize;

    if (chartEndpoint) {
      this.commonService
        .commonHttpMethod('GET', chartEndpoint, true, {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
        })
        .subscribe((res: any) => {
          if (res?.result) {
            this.countData = res.result.map((detail: any) => ({
              Severity: detail.key,
              Count: detail.count,
            }));
          }
        });
    }

    const baseParams = {
      zoneId: this.zoneId,
      scannerId: this.scannerId,
      pageNumber: pageSize ? 1 : this.pageNumber,
      pageSize: finalPageSize,
    };

    const queryParams = customParamBuilder
      ? customParamBuilder(baseParams)
      : baseParams;

    this.commonService
      .commonHttpMethod('GET', endpoint, true, queryParams)
      .subscribe(
        (res: any) => {
          const newData = this.extractResult(res);

          if (pageSize) {
            this.reportsData = newData;
            this.exportToExcel(this.selectedFormat);
          } else {
            if (this.pageNumber > 1 && Array.isArray(newData)) {
              this.data = [...this.data, ...newData];
            } else {
              this.data = Array.isArray(newData) ? newData : [];
            }
          }

          this.totalRecords = this.extractTotal(res);
          this.totalCount = this.totalRecords;
          this.setModel(false);
          this.loaderService.hide();
          this.isLoading = false;
        },
        (err) => {
          this.loaderService.hide();
          this.isLoading = false;
          this.data = [];
        },
      );
  }

private fetchPagedList(
  endpoint: string,
  pageSize: number = 0,
  queryKey = '',
  config: any = {}
) {
  const queryParam: Record<string, string | number> = {
    zoneId: this.zoneId,
    scannerId: this.scannerId,
    pageNumber: pageSize ? 1 : this.pageNumber,
    pageSize: pageSize ? pageSize : this.pageSize,
  };

  if (this.severity) {
    if (this.selectedList === 'aes') {
      queryParam['severity'] = this.severity;
    } else if (config.departmentOptions?.includes(this.severity)) {
      queryParam['department'] = this.severity;
    } else if (config.queryKey) {
      queryParam[config.queryKey] = this.severity;
    } else {
      queryParam['severity'] = this.severity;
    }
  }

  if (config.listType) {
    queryParam['listType'] = config.listType;
  }

  if (this.sortField) {
    queryParam['sortField'] = this.sortField;
    queryParam['sortOrder'] = this.sortOrder || this.selectedOrder || 'ASC';
  }

  this.commonService
    .commonHttpMethod('GET', endpoint, true, queryParam)
    .subscribe(
      (res: any) => {
        let payload = this.extractResult(res);

        if (this.selectedList === 'ransomwareList' && payload.length) {
          payload = payload.map((item: any) => ({
            ...item,
            cveID:
              item.cveID ||
              item.CVE ||
              item.cve ||
              item.cve_id ||
              item.cveId ||
              '',
            Ransomware:
              item.Ransomware === 'Yes' || item.Ransomware === true
                ? 'Yes'
                : 'No',
          }));
        }

        if (this.selectedList === 'mapped-host-list' && payload.length) {
          payload = payload.map((item: any) => {
            const {
              cveID,
              CVE,
              name,
              severity,
              scannerVulnerabilityScore,
              ...cleanItem
            } = item;
            return cleanItem;
          });
        }

        if (pageSize) {
          this.reportsData = payload;
          this.exportToExcel(this.selectedFormat, false);
        } else {
          if (this.pageNumber > 1 && Array.isArray(payload)) {
            this.data = [...this.data, ...payload];
          } else {
            this.data = Array.isArray(payload) ? payload : [];
          }
          this.assetList = [...this.data];
        }

        const totalField = config.totalField || 'totalCount';
        this.totalRecords = res?.[totalField] ?? this.extractTotal(res);

        if (!this.severity && !this.countData.length) {
          this.totalCount = this.totalRecords;
        }

        this.setModel(config.useDetailPopup || false);

        this.loaderService.hide();
        this.isLoading = false;
      },
      () => {
        this.loaderService.hide();
        this.isLoading = false;
        this.data = [];
        this.countData = [];
      }
    );
}




  getUserInteractionDetails(pageSize: number = 0, shouldFetchCount = true) {
    if (shouldFetchCount) {
      this.fetchSpecialList(
        'userInteractionList',
        'userInteractionChartData',
        pageSize,
        (params) => ({ ...params, severity: this.severity || '' }),
      );
    } else {
      this.fetchSpecialList('userInteractionList', undefined, pageSize);
    }
  }

getPrioritizedAssetList(pageSize: number = 0) {
  const finalPageSize = pageSize ? 10000 : this.pageSize;
  const pageNumber =
    Math.floor(((this.pageNumber - 1) * this.pageSize) / this.pageSize) + 1;

  this.commonService
    .commonHttpMethod('GET', 'prioritizedAssetList', true, {
      zoneId: this.zoneId,
      scannerId: this.scannerId,
      pageNumber: pageNumber,
      pageSize: finalPageSize,
    })
    .subscribe(
      (res: any) => {
        const newData = res.result?.Count || [];

        if (pageSize) {
          this.reportsData = newData;
          this.exportToExcel(this.selectedFormat);
        } else {
          if (this.pageNumber > 1 && Array.isArray(newData)) {
            this.data = [...this.data, ...newData];
          } else {
            this.data = Array.isArray(newData) ? newData : [];
          }
        }

        this.assetList = [...this.data];
        this.totalRecords =
          res.result?.Count?.[0]?.totalCount || newData.length;
        this.totalCount = this.totalRecords;

        this.setModel(true);

        this.loaderService.hide();
        this.isLoading = false;
      },
      () => {
        this.loaderService.hide();
        this.isLoading = false;
        this.data = [];
        this.totalRecords = 0;
      }
    );
}



  getOSCategoryDetails() {
    this.commonService
      .commonHttpMethod('GET', 'osClassficationChartData', false, {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe((res: any) => {
        if (res.result) {
          this.countData = res.result.map((detail: any) => ({
            Severity: detail.key,
            Count: detail.count,
          }));
        }
      });
  }

  getAssetOSList() {
    this.fetchPagedList('assetOSList');
  }

  getHardwareLocationDetails(pageSize: number = 0) {
    this.commonService
      .commonHttpMethod('GET', 'exploitabilityProximityChartData', true, {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe((res: any) => {
        if (res.result) {
          this.countData = res.result.map((detail: any) => ({
            Severity: detail.key,
            Count: detail.count,
          }));
        }
      });
    this.commonService
      .commonHttpMethod(
        'GET',
        'exploitabilityProximityList',
        true,
        {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
          pageNumber: this.pageNumber,
          pageSize: this.pageSize,
        },
        {},
        this.severity,
      )
      .subscribe(
        (res) => {
          if (pageSize) {
            this.reportsData = res.result;
            this.exportToExcel(this.selectedFormat);
          } else {
            this.data = res.result;
          }
          this.assetList = [...this.data];
          this.totalRecords = res.totalCount;
          if (!this.severity) {
            this.totalCount = this.totalRecords;
          }
          this.loaderService.hide();
        },
        (err) => {
          this.loaderService.hide();
          this.data = [];
          this.countData = [];
        },
      );
  }

  getaesList(pageSize: number = 0) {
    this.commonService
      .commonHttpMethod('GET', 'aesCountBySeverity', false, {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.countData = res?.payload;
          this.commonService
            .commonHttpMethod('GET', 'aesCountBySeverityByDepartement', false, {
              zoneId: this.zoneId,
              scannerId: this.scannerId,
            })
            .subscribe(
              (resDept: any) => {
                const departmentCounts = resDept?.payload;
                this.countData = this.mergeCounts(
                  this.countData,
                  departmentCounts,
                );
              },
              (err) => {
                this.loaderService.hide();
              },
            );
        },
        (err) => {
          this.loaderService.hide();
        },
      );
    this.totalRecords = 0;
    let queryParams: any = {
      zoneId: this.zoneId,
      scannerId: this.scannerId,
      pageNumber: pageSize ? 1 : this.pageNumber,
      pageSize: pageSize ? pageSize : this.pageSize,
    };

    if (this.severity) {
      const departments = ['Devops', 'Network', 'IT', 'Security', 'Business'];
      if (departments.includes(this.severity)) {
        queryParams.department = this.severity;
      } else {
        queryParams.severity = this.severity;
      }
    }

    this.loaderService.show();
    this.fetchPagedList('aesList', pageSize, queryParams);
  }

  mergeCounts(severityCounts: any[], departmentCounts: any[]): any[] {
    const countMap = new Map();
    severityCounts.forEach((item) => {
      countMap.set(item.Severity, {
        Severity: item.Severity,
        Count: item.Count,
      });
    });
    departmentCounts.forEach((item) => {
      if (countMap.has(item.Severity)) {
        countMap.get(item.Severity).Count += item.Count;
      } else {
        countMap.set(item.Severity, {
          Severity: item.Severity,
          Count: item.Count,
        });
      }
    });
    return Array.from(countMap.values());
  }

  assetClassficationDetails(pageSize: number = 0) {
    this.commonService
      .commonHttpMethod('GET', 'assetClassficationChartData', true, {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe((res: any) => {
        if (res.result) {
          this.countData = res.result.map((detail: any) => ({
            Severity: detail.key,
            Count: detail.count,
          }));
        }
      });

    this.commonService
      .commonHttpMethod(
        'GET',
        'assetClassficationList',
        true,
        {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
          pageNumber: this.pageNumber,
          pageSize: this.pageSize,
        },
        {},
        this.severity,
      )
      .subscribe(
        (res) => {
          if (pageSize) {
            this.reportsData = res.result;
            this.exportToExcel(this.selectedFormat);
          } else {
            this.data = res.result;
          }
          this.assetList = [...this.data];
          this.totalRecords = res.payloadCount;
          if (!this.severity) {
            this.totalCount = this.totalRecords;
          }
          this.loaderService.hide();
        },
        (err) => {
          this.loaderService.hide();
          this.data = [];
          this.countData = [];
        },
      );
  }
  getHostList(pageSize: number = 0) {
    this.fetchSpecialList('hostList', undefined, pageSize);
  }

  getSeverityList(
    severity: string,
    pageSize: number = 0,
    showLoader = false,
    isExport: boolean = false,
  ) {
    const severityChanged = this.previousSeverity !== severity;
    if (severityChanged && !isExport) {
      this.pageNumber = 1;
      this.data = [];
      this.previousSeverity = severity;
      this.isLoading = true;

      if (this.scrollContainer) {
        this.scrollContainer.nativeElement.scrollTop = 0;
      }
    }

    this.severity = severity;

    if (!showLoader) {
      this.loaderService.show();
    }

    const config = LIST_CONFIGURATIONS[this.selectedList];
    if (!config) {
      this.loaderService.hide();
      return;
    }

    const queryParam: Record<string, string | number> = {
      zoneId: this.zoneId,
      scannerId: this.scannerId,
      pageNumber: isExport ? 1 : this.pageNumber,
      pageSize: isExport ? pageSize : pageSize ? pageSize : this.pageSize,
    };

    if (severity) {
      if (this.selectedList === 'aes') {
        queryParam['severity'] = severity;
      } else if (config.departmentOptions?.includes(severity)) {
        queryParam['department'] = severity;
      } else if (config.queryKey) {
        queryParam[config.queryKey] = severity;
      } else if (this.selectedList === 'inherent-risk') {
        queryParam['type'] = severity;
      } else {
        queryParam['severity'] = severity;
      }
    }

    if (this.sortField) {
      queryParam['sortField'] = this.sortField;
      queryParam['sortOrder'] = this.sortOrder || this.selectedOrder || 'ASC';
    }

    this.commonService
      .commonHttpMethod('GET', config.endpoint, true, queryParam)
      .subscribe(
        (res: any) => {
          const payload = this.extractResult(res);

          const totalField = config.totalField || 'totalCount';
          const filteredTotal = res?.[totalField] ?? this.extractTotal(res);
          this.totalRecords = filteredTotal;
          this.totalCount = filteredTotal;

          if (isExport) {
            this.reportsData = Array.isArray(payload) ? payload : [];
            this.exportToExcel(this.selectedFormat, false);
          } else {
            if (severityChanged) {
              this.data = Array.isArray(payload) ? payload : [];
            } else if (this.pageNumber > 1 && Array.isArray(payload)) {
              this.data = [...this.data, ...payload];
            } else {
              this.data = Array.isArray(payload) ? payload : [];
            }
          }

          this.isLoading = false;
          this.loaderService.hide();
        },
        () => {
          this.isLoading = false;
          this.loaderService.hide();
          this.data = [];
        },
      );
  }

  onScroll(event: any) {
    const scrollPosition = event.target.scrollTop;
    const scrollHeight = event.target.scrollHeight;
    const clientHeight = event.target.clientHeight;

    if (scrollPosition + clientHeight >= scrollHeight - 50) {
      if (this.data.length >= this.totalRecords) {
        return;
      }

      if (this.isLoading) {
        return;
      }

      this.pageNumber++;
      this.isLoading = true;

      if (!this.severity) {
        this.fetchList(0, false, false, false);
      } else {
        this.getSeverityList(this.severity, 0, true);
      }
    }
  }

  onPageChange(event: any) {
    let currentPage = this.pageNumber;
    let currentPageSize = this.pageSize;
    this.pageNumber = event.first / event.rows + 1;
    this.pageSize = event.rows;
    if (this.pageNumber !== currentPage || this.pageSize !== currentPageSize) {
      if (!this.severity) {
        this.fetchList();
      } else {
        this.getSeverityList(this.severity);
      }
    }
  }

  onSelectionChange(event: any): void {
    this.cdRef.detectChanges();
  }

exportToExcel(selectedFormat: string, showToast: boolean = true) {
  this.isExporting = true;
  this.selectedFormat = selectedFormat;

  if (showToast) {
    this.showLoader = true;
    this.messageService.add({
      key: 'downloadToast',
      severity: 'info',
      summary: 'Processing',
      detail: `Exporting data as ${selectedFormat}, please wait...`,
    });
  }

  try {
    if (this.reportsData?.length) {
      this.commonService.downloadReport(
        this.reportsData,
        this._selectedColumns,
        selectedFormat,
        `${this.selectedList} ${this.severity}`
      );
      return;
    }

    const pageSizeForExport = this.severity
      ? this.totalCount
      : this.totalRecords;

    if (pageSizeForExport > this.data.length) {
      if (this.severity) {
        this.getSeverityList(this.severity, pageSizeForExport, true, true);
      } else {
        this.fetchList(pageSizeForExport, true);
      }
      return;
    }

    this.commonService.downloadReport(
      this.data,
      this._selectedColumns,
      selectedFormat,
      `${this.selectedList} ${this.severity}`
    );
  } catch {
    this.messageService.add({
      key: 'downloadToast',
      severity: 'error',
      summary: 'Export Failed',
      detail: 'An error occurred while exporting the data.',
    });
  } finally {
    this.reportsData = [];
    this.showLoader = false;
    this.isExporting = false;
  }
}



  showPopup() {
    if (!this.selectedPatches || this.selectedPatches.length === 0) {
      this.messageService.add({
        key: 'checkbox',
        severity: 'warn',
        summary: 'Warning',
        detail: 'You must select at least one item to create a ticket.',
      });
      return;
    }
    this.dialogService
      .open(PopupComponentComponent, {
        header: 'Select Parameters',
        width: '40vw',
        height: '57vh',
        closable: true,
        data: {
          selectedPatches: this.selectedPatches,
        },
      })
      .onClose.subscribe(() => {
        this.showCheckBoxes = false;
      });
  }

  showCheckBox() {
    this.showCheckBoxes = true;
    this.selectedPatches = [];
  }

  filterList(event: any): void {
    const query = event.query?.toLowerCase() || '';
    if (query === '') {
      this.filteredLists = [...this.listOptions];
    } else {
      this.filteredLists = this.listOptions.filter((option) =>
        option.label?.toLowerCase().includes(query),
      );
    }
  }

  showAllOptions(): void {
    this.filteredLists = [...this.listOptions];
  }

onItemSelect(event: any): void {
  this.pageNumber = 1;
  this.data = [];
  this.severity = '';
  this.previousSeverity = '';
  this.countData = [];
  this.totalCount = 0;
  this.countDataFetched = false;
  this.sortField = '';
  this.sortOrder = this.selectedOrder;
  this.columns = [];
  this._selectedColumns = [];

  this.selectedListLabel = event.value.label;
  this.selectedList = event.value.value;
  this.fields = FIELDS_MAP[this.selectedList] || fieldsUniqueVuln;

  this.fetchList(0, false, true, true);
}


  getSeverityDotClass(severity: string | undefined): string {
    switch ((severity || '').toLowerCase()) {
      case 'critical':
        return 'severity-critical';
      case 'high':
        return 'severity-high';
      case 'medium':
        return 'severity-medium';
      case 'low':
        return 'severity-low';
      default:
        return 'severity-none';
    }
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
