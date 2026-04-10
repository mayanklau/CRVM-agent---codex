import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DialogService } from 'primeng/dynamicdialog';
import { Router } from '@angular/router';
import { MenuItem, MessageService } from 'primeng/api';
import jsPDF from 'jspdf';
import autoTable, { ColumnInput } from 'jspdf-autotable';
import { PopupComponentComponent } from '../popup-component/popup-component.component';
import { CommonService } from '../../services/common.service';
import { LoaderService } from '../../services/loader.service';
import { vulnerability } from '../shared/models/vulnerability-list';
import { Subscription } from 'rxjs';
import html2canvas from 'html2canvas';
import { AppRoutes, buildCytwinPath } from '../../shared/constants/app-routes';
import { CheckboxChangeEvent } from 'primeng/checkbox';
import { RiskPopupComponent } from '../risk-acceptance/risk-popup/risk-popup.component';
import { SearchEvent } from '../../shared/components/list-search/list-search.component';
@Component({
  selector: 'app-patches',
  templateUrl: './patches.component.html',
  styleUrls: ['./patches.component.scss'],
})

export class PatchesComponent implements OnInit {
  AppRoutes = AppRoutes;
  buildCytwinPath = buildCytwinPath;
  zoneId: number = 1;
  scannerId: number = 1;
  barChartData: any;
  lineChartData: any;
  horizontalChartData: any;
  value: any;
  options: any;
  patchData: any;
  patchesData: any = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  };
  colors = {
    critical: '#FF4C4C', // Red
    high: '#FF9900', // Orange
    medium: '#FFD700', // Gold
    low: '#32CD32', // Green
  };

  PatchessData: any;
  patchNetData: any;
  pieoptions: any;
  listData: any;
  severity: string = '';
  exportButtonIcon: string = 'pi pi-download';
  Types = [
    { name: '.xlsx', code: '.xlsx' },
    { name: '.csv', code: '.csv' },
    { name: '.json', code: '.json' },
    { name: '.pdf', code: '.pdf' },
    { name: 'pageReport', code: 'pageReport' },
  ];
  legends = [
    { name: 'High', color: '#45B29D' },
    { name: 'Medium', color: '#EFC94C' },
    { name: 'Low', color: '#DF5A49' },
    //  { name: 'Category A', color: '#334D5C' },
    //   { name: 'Category D', color: '#E27A3F' },
    //    { name: 'Category F', color: '#962D3E' },
  ];
  downloadItems: MenuItem[] | undefined;

  columns: any[] = [
    { label: 'Host IP', value: 'hostIP' },
    { label: 'CVE ID', value: 'cveID' },
    { label: 'Severity', value: 'severity' },
    { label: 'CyTwin Score', value: 'CyTwinRiskScore' },
    { label: 'Vulnerability Score', value: 'VulnerabilityScore' },
    { label: 'Fix Availability', value: 'fixStatus' },
    { label: 'Fix Versions', value: 'fixVersions' },
  ];

  pageNumber: number = 1;
  pageSize: number = 15;
  showCheckBoxes: boolean = false;
  selectedPatches: any[] = [];

  statuses = [
    { label: 'Critical', value: 'Critical' },
    { label: 'High', value: 'High' },
    { label: 'Medium', value: 'Medium' },
    { label: 'Low', value: 'Low' },
    { label: 'Negligible', value: 'Negligible' },
    { label: 'Unknown', value: 'Unknown' },
  ];
  totalRecords: number = 0;
  showDetails: any;
  cveId: any;
  cveDetails: any;
  showSidebar: any;
  product: any;
  data: any;
  reportsData: any;
  totalCount: number = 0;
  scannerName: string = 'tenable';
  vulnerabilityTitle: any;
  cveGroupDetails: any;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  attackDefend: any;
  exploitCode: any;
  ransomwareData: any;
  chartData = [
    {
      label: 'Bar Three',
      categories: [
        { name: 'High', value: '1', color: '#433878', width: '25%' },
        { name: 'Medium', value: '1', color: '#7E60BF', width: '25%' },
        { name: 'Low', value: '1', color: '#CB80AB', width: '25%' },
      ],
    },
  ];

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

  showList: boolean = false;
  type!: string;
  pathParam!: string;
  items!: MenuItem[];
  exportColumns: ColumnInput[] = [];
  previousScanRefNumber: any;
  total: any;
  fields: any[] = [
    { name: 'Host IP', code: 'IpAddress' },
    { name: 'Vulnerability Title', code: 'Name' },
    { name: 'Scanner Severity', code: 'Severity' },
    { name: 'Vulnerability Discovery Score', code: 'VulDiscoveryScore' },
    { name: 'Environmental Discovery Score', code: 'EnvScore' },
    { name: 'CPR Score', code: 'CytwinRiskScore' }, 
    { name: 'Package Name', code: 'packageName' },
    { name: 'Package Version', code: 'packageVersion'},
  ];  
  selectedFields: any;
  orderBy: any [] = [
    { name: 'Ascending', code: 'ASC' },
    { name: 'Descending', code: 'DESC' },
  ]
  selectedOrder:any = this.orderBy[0];
  private _subscriptions: Subscription[] = [];
  selectedRecords: any = {};

  activeSearchParamKey: string = '';
  activeSearchValue: string = '';

  constructor(
    public commonService: CommonService,
    private loaderService: LoaderService,
    private router: Router,
    public dialogService: DialogService,
    private cdRef: ChangeDetectorRef,
    private messageService: MessageService
  ) {
    // route.params.subscribe((p) => (this.pathParam = p['type']));
    this.options = {
      indexAxis: 'y',
      plugins: {
        legend: {
          display: false,
        },
      },
    };
    this.pieoptions = {
      plugins: {
        legend: {
          position: 'right',
          labels: {
            usePointStyle: true,
            font: {
              size: 14,
            },
            color: 'white',
          },
          color: 'white',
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
        this.columns = vulnerability.model.patches.reports;
          
        this.initializePatches();
      }
    });
    this._subscriptions.push(zoneScannerSub);
    // this.initializePatches();
  }

  initializePatches() {
    this.loadPatches();
    this.getPatchesBySeverity();
    this.getPatchesList();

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
      {
        label: 'pageReport',
        command: () => {
          setTimeout(() => {
            this.downloadPDF();
          }, 500);
        },
      },
    ];
  }

  onListSearch(event: SearchEvent): void {
    this.activeSearchParamKey = event.paramKey;
    this.activeSearchValue = event.value;
    this.listData = [];
    this.pageNumber = 1;
    this.totalRecords = 0;
    this.getPatchesList();
  }

  onListSearchClear(): void {
    this.activeSearchParamKey = '';
    this.activeSearchValue = '';
    this.listData = [];
    this.pageNumber = 1;
    this.totalRecords = 0;
    this.getPatchesList();
  }

  private buildSearchPayload(): Record<string, string> {
    const payload: Record<string, string> = {};
    if (this.activeSearchParamKey && this.activeSearchValue.trim()) {
      payload[this.activeSearchParamKey] = this.activeSearchValue.trim();
    }
    return payload;
  }

  toggleExportButton() {
    this.exportButtonIcon = 'pi pi-download';
  }

  exportToExcel(selectedFormat: string) {
    this.messageService.add({
      key: 'exportToast',
      severity: 'info',
      summary: 'Exporting...',
      detail: 'Preparing data for export.',
      sticky: true, // Keep the toast visible until updated
    });

    this.loaderService.show();

    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'patchesList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        severity: this.severity,
        pageNumber: this.pageNumber,
        pageSize: this.totalRecords,
      })
      .subscribe(
        (res) => {
          this.reportsData = res?.payload;
          this.totalRecords = res?.netCount;
          this.loaderService.hide();
          this.severity = '';

          if (!this.reportsData?.length) {
            this.messageService.clear('exportToast');
            this.messageService.add({
              key: 'exportToast',
              severity: 'warn',
              summary: 'Export Canceled',
              detail: 'No data available for export.',
              life: 3000,
            });
            return;
          }
          try {
            this.commonService.downloadReport(
              this.reportsData,
              this.columns,
              selectedFormat,
              'Patches'
            );
            this.messageService.clear('exportToast');
            this.messageService.add({
              key: 'exportToast',
              severity: 'success',
              summary: 'Export Complete',
              detail: `Your file has been downloaded in ${selectedFormat} format.`,
              life: 3000,
            });
          } catch (error) {
            this.messageService.clear('exportToast');
            this.messageService.add({
              key: 'exportToast',
              severity: 'error',
              summary: 'Export Failed',
              detail:
                'An error occurred while exporting the data. Please try again.',
              life: 3000,
            });
          }
        },
        (err) => {
          this.loaderService.hide();
          this.messageService.clear('exportToast');
          this.messageService.add({
            key: 'exportToast',
            severity: 'error',
            summary: 'Export Failed',
            detail: 'An error occurred while fetching data.',
            life: 3000,
          });
        }
      );
  }

  download() {
    const exportFields = [
      'IpAddress',
      'name',
      'packageName',
      'severity',
      'cytwinRiskScore',
      'vulnerabilityDiscoveryScore',
    ];
    const tabledata = this.data.map((row: any) => {
      let rowData: any = {};
      exportFields.forEach((fieldName: string) => {
        rowData[fieldName] = row[fieldName];
      });
      return rowData;
    });

    const doc = new jsPDF();

    const temp = Object.keys(tabledata[0]);
    const transformedDataForPDF = tabledata.reduce((acc: [any], row: {}) => {
      const values = Object.values(row);
      return [...acc, values];
    }, []);
    autoTable(doc, {
      head: [['Index', ...temp]],
      theme: 'striped',
      body: transformedDataForPDF.map((row: any, index: number) => [
        index + 1,
        ...row,
      ]),
    });
    doc.save('selected_rows.pdf');
  }

  loadPatches() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'totalPatchCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.patchNetData = res?.payload[0].Count;
        },
        (err: any) => {
          this.loaderService.hide();
          this.patchNetData = 0;
        }
      );
  }

  getPatchesBySeverity() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'patcheSeverityCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          const counts = {
            critical: 0,
            high: 0,
            medium: 0,
            low: 0,
          };
          const payload = res?.payload || [];
          for (const item of payload) {
            if (!item || item.Count == null || !item.Severity) continue;
            const sev = String(item.Severity).toLowerCase();
            const cnt = Number(item.Count) || 0;
            if (sev === 'critical') counts.critical = cnt;
            else if (sev === 'high') counts.high = cnt;
            else if (sev === 'medium') counts.medium = cnt;
            else if (sev === 'low') counts.low = cnt;
          }
          this.patchesData = counts;
          this.mapDataToChart();

          this.patchData = {
            datasets: [
              {
                data: [
                  this.patchesData.critical,
                  this.patchesData.high,
                  this.patchesData.medium,
                  this.patchesData.low,
                ],
                backgroundColor: ['#E82410', '#F48105', '#1083e8', '#17ea33'],
                hoverBackgroundColor: [
                  '#E82410',
                  '#F48105',
                  '#1083e8',
                  '#17ea33',
                ],
              },
            ],
          };
        },
        (err: any) => {
          this.loaderService.hide();
          this.patchesData = {
            critical: 0,
            high: 0,
            medium: 0,
            low: 0,
          };
        }
      );
  }

  routeToPatches() {
    this.router.navigate(['/cytwin/vulnerabilities/patches']);
  }

  patchListBySeverity(event: any) {
    let data = this.PatchessData[event.element.index];
    this.getPatchListBySeverity(data);
  }

  getPatchesList(field?:String, order?:String) {
    this.loaderService.show();
    let payload: any = {
      zoneId: this.zoneId,
      scannerId: this.scannerId,
      pageNumber: this.pageNumber,
      pageSize: this.pageSize,
      ...this.buildSearchPayload(),
    }
     
    if (field && field.trim() !== '' && order && order.trim() !== '') {
      payload.sortField = field;
      payload.sortOrder = order;
    }
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'patchesList', payload)
      .subscribe(
        (res) => {
          if (res.payload?.length) {
            this.listData = res.payload.map((row: any, index: number) => {
              return { ...row, id: index + 1 };
            });
          }
          this.totalRecords = res?.netCount;
          this.loaderService.hide();
          this.severity = '';
        },
        (err) => {
          this.loaderService.hide();
          this.listData = [];
        }
      );
  }

  getSeverity(status: string) {
    if (!status) {
      return 'secondary';
    }
    switch (status.toLowerCase()) {
      case 'critical':
        return 'danger';
      case 'high':
        return 'warning';
      case 'medium':
        return 'info';
      case 'low':
        return 'success';
      case 'negligible':
        return 'secondary';
      case 'unknown':
        return 'secondary';
      default:
        return 'secondary';
    }
  }

  getSeverityForChart(severity: any, count: any) {
    this.severity = severity;
    this.getPatchListBySeverity(this.severity);
  }

  getPatchListBySeverity(severity: string, totalCount = 0) {
    this.activeSearchParamKey = '';
    this.activeSearchValue = '';
    this.pageNumber = 1;
    if (severity === '') {
      this.getPatchesList();
    } else {
      this.loaderService.show();
      this.commonService
        .commonApiMethod('assetUrl', 'GET', 'patchesList', {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
          severity: severity,
          pageNumber: this.pageNumber,
          pageSize: this.pageSize,
        })
        .subscribe(
          (res) => {
            const patches = res?.payload || [];
            this.listData = patches;
            if (totalCount) {
              this.totalCount = totalCount;
              this.totalRecords = totalCount;
            } else {
              this.totalRecords = res?.netCount || patches.length;
            }
            if (patches.length === 0) {
              this.totalRecords = 0;
            }
            this.loaderService.hide();
            this.severity = severity;
          },
          (err) => {
            this.loaderService.hide();
            this.listData = [];
            this.totalRecords = 0;
          }
        );
    }
  }

  routeToCVEDetail(cveID: string) {
    this.cveId = cveID;
    this.getSidebarDetails();
    this.getSidebarExploitCode();
    this.getSidebarRansomDetails();
    this.getSidebarAttackDefend();
  }

  routeToTitleDetail(name: any) {
    const selectedRow = this.listData?.find((item: any) => item.name === name);
    this.vulnerabilityTitle = name;
    this.pathParam = selectedRow?.IpAddress || '';
    this.getSidebarDetails();
    this.getSidebarExploitCode();
    this.getSidebarRansomDetails();
    if (this.pathParam) {
      this.getSidebarAttackDefend();
    } else {
      console.warn('No host IP found for vulnerability:', name);
    }
  }

  routeToIpDetail(hostIP: string) {
    this.showDetails = true;
    this.pathParam = hostIP;
    this.items = [
      {
        label: 'Patches List',
        command: () => {
          this.items = [];
          this.showDetails = false;
        },
      },
      { label: 'Asset Details' },
    ];
  }

   onChangeField(event: any) {
    this.listData = [];
      this.getPatchesList(this.selectedFields.code,this.selectedOrder.code)
   }

  onClearField(){
    this.selectedFields = null
    this.selectedOrder  = null
    this.getPatchesList();
  }

  getSidebarDetails() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'sideBarDetailsRansomware', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        vulgroupname: this.vulnerabilityTitle,
        type: 'cve',
      })
      .subscribe(
        (res: any) => {
          this.cveGroupDetails = res?.payload;
          this.loaderService.hide();
          this.showSidebar = true;
        },
        (err) => {
          console.log(err);
          this.loaderService.hide();
        }
      );
  }

  getSidebarRansomDetails() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'sideBarDetailsRansomware', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        vulgroupname: this.vulnerabilityTitle,
        type: 'ransomware',
      })
      .subscribe(
        (res: any) => {
          this.ransomwareData = res?.payload;
          this.loaderService.hide();
          this.showSidebar = true;
        },
        (err) => {
          console.log(err);
          this.loaderService.hide();
        }
      );
  }

  getSidebarExploitCode() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'sideBarDetailsRansomware', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        vulgroupname: this.vulnerabilityTitle,
        type: 'exploitCode',
      })
      .subscribe(
        (res: any) => {
          this.exploitCode = res?.payload;
          this.loaderService.hide();
          this.showSidebar = true;
        },
        (err) => {
          console.log(err);
          this.loaderService.hide();
        }
      );
  }

  getSidebarAttackDefend() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'attackDefendByHostIp', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.pathParam,
      })
      .subscribe(
        (res: any) => {
          this.attackDefend = res?.payload;
          this.loaderService.hide();
          this.showSidebar = true;
        },
        (err) => {
          console.log(err);
          this.loaderService.hide();
        }
      );
  }

  getCveGroupDetails() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'vulnTitleSideBar', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        vulgroupname: this.vulnerabilityTitle,
      })
      .subscribe(
        (res: any) => {
          this.cveGroupDetails = res?.payload;
          this.loaderService.hide();
          this.showSidebar = true;
        },
        (err) => {
          console.log(err);
          this.loaderService.hide();
        }
      );
  }

  getCveDetails() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'cveDetails', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        cveid: this.cveId,
      })
      .subscribe(
        (res: any) => {
          this.cveDetails = res?.payload[0];
          this.loaderService.hide();
          this.showSidebar = true;
        },
        (err) => {
          this.loaderService.hide();
        }
      );
  }

  onPageChange(event: any) {
    let currentPage = this.pageNumber;
    let currentPageSize = this.pageSize;
    this.pageNumber = event.first / event.rows + 1;
    this.pageSize = event.rows;
    if (this.pageNumber !== currentPage || this.pageSize !== currentPageSize) {
      this.getPatchListBySeverity(this.severity);
    }
  }

  showPopup() {
    if (!this.selectedPatches || this.selectedPatches.length === 0) {
      this.messageService.add({
        key: 'checkbox',
        severity: 'warn',
        summary: 'Warning',
        detail: 'You must select at least one item to create a ticket.',
        life: 3000,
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

  navigateToWorkflow(data: any) {
    this.router.navigate(['/cytwin/workflow/create'], { queryParams: data });
  }

  onSelectionChange(event: any): void {
    this.cdRef.detectChanges();
  }

  downloadPDF(): void {
    const pdf = new jsPDF('p', 'mm', 'a4');
    let currentY = 0;

    const captureDiv = (): Promise<void> => {
      return new Promise((resolve) => {
        const data = document.getElementById('contentToExport');
        if (!data) {
          return resolve();
        }
        html2canvas(data, {
          scrollX: 0,
          scrollY: -window.scrollY,
          useCORS: true,
        }).then((canvas) => {
          const imgData = canvas.toDataURL('image/png');
          const imgWidth = 210;
          const imgHeight = (canvas.height * imgWidth) / canvas.width;

          pdf.addImage(imgData, 'PNG', 0, currentY, imgWidth, imgHeight);
          currentY += imgHeight;
          resolve();
        });
      });
    };

    const captureTable = (): Promise<void> => {
      return new Promise<void>((resolve) => {
        const originalPageSize = this.pageSize;
        const totalRecords = this.totalRecords;

        // Temporarily set pageSize to load all rows
        this.pageSize = totalRecords;

        const event = {
          first: 0,
          rows: totalRecords,
          lazyEvent: {},
        };
        this.onPageChange(event);

        setTimeout(() => {
          const table = document.querySelector(
            '.p-datatable-wrapper'
          ) as HTMLElement;
          if (!table) {
            return resolve();
          }

          html2canvas(table, {
            scrollX: 0,
            scrollY: -window.scrollY,
            useCORS: true,
          }).then((canvas) => {
            const imgWidth = 210; // A4 width
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            const pageHeight = 297; // A4 height
            const sliceHeight = pageHeight - 10; // Allow for margins

            let currentHeight = 0;

            while (currentHeight < canvas.height) {
              const slicePixelHeight = Math.min(
                (sliceHeight * canvas.height) / imgHeight,
                canvas.height - currentHeight
              );

              const sliceCanvas = document.createElement('canvas');
              sliceCanvas.width = canvas.width;
              sliceCanvas.height = slicePixelHeight;
              const sliceCtx = sliceCanvas.getContext('2d')!;
              sliceCtx.drawImage(
                canvas,
                0,
                currentHeight,
                canvas.width,
                slicePixelHeight,
                0,
                0,
                sliceCanvas.width,
                sliceCanvas.height
              );

              const imgData = sliceCanvas.toDataURL('image/png');
              const sliceMMHeight =
                (slicePixelHeight * imgHeight) / canvas.height;

              if (currentY + sliceMMHeight > pageHeight) {
                pdf.addPage();
                currentY = 0;
              }

              pdf.addImage(
                imgData,
                'PNG',
                0,
                currentY,
                imgWidth,
                sliceMMHeight
              );
              currentY += sliceMMHeight;

              currentHeight += slicePixelHeight;
            }

            // Restore the original page size
            this.pageSize = originalPageSize;
            this.onPageChange({
              first: 0,
              rows: originalPageSize,
              lazyEvent: {},
            });

            resolve();
          });
        }, 1000); // Wait for data to load
      });
    };

    const captureTablePages = async (): Promise<void> => {
      await captureTable();
    };

    captureDiv()
      .then(() => captureTablePages())
      .then(() => {
        pdf.save('patches.pdf');
      });
  }

  // getChartData(patchesData: any) {
  //   this.total = Object.values(this.patchesData).reduce((sum, val) => sum + val, 0);

  //   this.chartData = [
  //     {
  //       label: 'Bar Three',
  //       categories: Object.keys(this.patchesData).map((key) => ({
  //         name: key,
  //         value: ((this.patchesData[key] / this.total) * 100).toFixed(2) + '%',
  //         color: colorMap[key] || '#ccc'
  //       })),
  //     },
  //   ];
  // }

  mapDataToChart(): void {
    const totalCount =
      this.patchesData.critical +
      this.patchesData.high +
      this.patchesData.low +
      this.patchesData.medium;
    this.chartData[0].categories = [
      {
        name: 'Critical',
        value: this.patchesData.critical,
        color: '#433878',
        width: `${((this.patchesData.critical / totalCount) * 100).toFixed(
          0
        )}%`,
      },
      {
        name: 'High',
        value: this.patchesData.high,
        color: '#7E60BF',
        width: `${((this.patchesData.high / totalCount) * 100).toFixed(0)}%`,
      },
      {
        name: 'Medium',
        value: this.patchesData.medium,
        color: '#CB80AB',
        width: `${((this.patchesData.medium / totalCount) * 100).toFixed(0)}%`,
      },
      {
        name: 'Low',
        value: this.patchesData.low,
        color: '#E4B1F0',
        width: `${((this.patchesData.low / totalCount) * 100).toFixed(0)}%`,
      },
    ];
  }

  selectRA(index: number, ischeck: CheckboxChangeEvent) {
    if (ischeck.checked?.length) {
      this.selectedRecords[index] = this.listData[index];
    } else {
      delete this.selectedRecords[index];
    }
  }

  showRiskPopup() {
    this.dialogService
      .open(RiskPopupComponent, {
        header: 'Risk Acceptance',
        width: '70vw',
        height: '65vh',
        closable: true,
        data: Object.values(this.selectedRecords),
      })
      .onClose.subscribe(() => {
        this.showCheckBoxes = false;
      });
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
