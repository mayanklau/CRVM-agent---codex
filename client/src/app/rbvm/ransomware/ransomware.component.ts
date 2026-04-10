import { ChangeDetectorRef, Component, OnInit, Input } from '@angular/core';
import { CommonService } from '../../services/common.service';
import { LoaderService } from '../../services/loader.service';
import { Router } from '@angular/router';
import { saveAs } from 'file-saver';
import { MenuItem, SelectItem, MessageService } from 'primeng/api';
import jsPDF from 'jspdf';
import autoTable, { ColumnInput } from 'jspdf-autotable';
import { PopupComponentComponent } from '../popup-component/popup-component.component';
import { DialogService } from 'primeng/dynamicdialog';
import { Subscription } from 'rxjs';
import html2canvas from 'html2canvas';
import * as ExcelJS from 'exceljs';
import { AppRoutes, buildCytwinPath } from '../../shared/constants/app-routes';
import { CheckboxChangeEvent } from 'primeng/checkbox';
import { RiskPopupComponent } from '../risk-acceptance/risk-popup/risk-popup.component';
import { SearchEvent } from '../../shared/components/list-search/list-search.component';

@Component({
  selector: 'app-ransomware',
  templateUrl: './ransomware.component.html',
  styleUrls: ['./ransomware.component.scss'],
})
export class RansomwareComponent implements OnInit {
  AppRoutes = AppRoutes;
  buildCytwinPath = buildCytwinPath;
  ransomData: any;
  listData: any[] = [];
  data: any;
  totalRecords: any;
  pageNumber: number = 1;
  pageSize: number = 20;
  showSidebar: boolean = false;
  @Input() cveId: string = '';
  cveDetails: any;
  showDetails: any;
  items: MenuItem[] = [];
  @Input() pathParam: string = '';
  showCheckBoxes: boolean = false;
  selectedPatches: any[] = [];
  scannerName: string = 'tenable';
  scanner: string = 'tenable';
  zoneId: number = 1;
  scannerId: number = 1;
  previousScanRefNumber: any;
  hostIp: any;
  exploitCode: any;
  ransomwareData: any;
  attackDefend: any;
  isLoading: boolean = false;
  @Input() type: string = '';
  exportButtonIcon: string = 'pi pi-download';
  Types = [
    { name: '.xlsx', code: '.xlsx' },
    { name: '.csv', code: '.csv' },
    { name: '.json', code: '.json' },
    { name: '.pdf', code: '.pdf' },
  ];

  downloadItems: MenuItem[] | undefined;

  columns: SelectItem[] = [
    { label: 'Host IP', value: 'IpAddress' },
    { label: 'Vulnerability Title', value: 'name' },
    { label: 'Severity', value: 'severity' },
    { label: 'CPM Score', value: 'cytwinRiskScore' },
    { label: 'Vulnerability Score', value: 'vulnerabilityDiscoveryScore' },
    { label: 'Environment Score', value: 'environmentScore' },
    { label: 'Ransomware Status', value: 'ransomwareStatus' },
    { label: 'Department', value: 'Department' },
  ];

  exportColumns: ColumnInput[] = [];
  _selectedColumns: any[] = this.columns;
  cveGroupDetails: any;
  vulnerabilityTitle: any;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  hostRansomwareCount: any;
    fields: any[] = [
    { name: 'Host IP', code: 'IpAddress' },
    { name: 'Vulnerability Title', code: 'Name' },
    { name: 'Scanner Severity', code: 'Severity' },
    { name: 'Vulnerability Discovery Score', code: 'VulDiscoveryScore' },
    { name: 'Environmental Discovery Score', code: 'EnvScore' },
    { name: 'CPR Score', code: 'CytwinRiskScore' }, 
    { name: 'Identified On', code: 'OccurrenceDate' },
    { name: 'CVE', code: 'CveId'},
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
        this.intializeRansomware();
      }
    });
    this._subscriptions.push(zoneScannerSub);
  }

  intializeRansomware() {
    this.loadRansomware();
    this.getRansomList();
    this.getHostRansomwareCount();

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

  exportToExcel(selectedFormat: string) {
    this.messageService.add({
      key: 'exportToast',
      severity: 'info',
      summary: 'Exporting...',
      detail: 'Fetching all data for export.',
      sticky: true,
    });
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'ransomwareList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        pageNumber: 1, // Get all records from the start
        pageSize: this.totalRecords,
      })
      .subscribe(
        (res) => {
          const allData = res.payload || [];

          if (!allData.length) {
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

          const exportFields = [
            'IpAddress',
            'name',
            'severity',
            'cytwinRiskScore',
            'vulnerabilityDiscoveryScore',
            'environmentScore',
            'ransomwareStatus',
            'Department',
          ];

          const tabledata = allData.map((row: any) => {
            let rowData: any = {};
            this._selectedColumns.forEach((element: any) => {
              rowData[element.value] = row[element.value];
            });
            return rowData;
          });

          try {
            if (selectedFormat === '.csv') {
              const csv =
                exportFields.join(',') +
                '\n' +
                tabledata
                  .map((row: any) =>
                    exportFields
                      .map((fieldName: string) => row[fieldName])
                      .join(',')
                  )
                  .join('\n');
              const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
              saveAs(blob, 'ransomware_data.csv');
            } else if (selectedFormat === '.xlsx') {
              const workbook = new ExcelJS.Workbook();
              const worksheet = workbook.addWorksheet('Sheet1');

              worksheet.addRow(exportFields);
              tabledata.forEach((row: Record<string, any>) => {
                worksheet.addRow(exportFields.map((field) => row[field] || ''));
              });

              worksheet.columns.forEach((column) => {
                column.width = 20;
              });

              workbook.xlsx.writeBuffer().then((buffer) => {
                const blob = new Blob([buffer], {
                  type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                });
                saveAs(blob, 'ransomware_data.xlsx');
              });
            } else if (selectedFormat === '.json') {
              const jsonString = JSON.stringify(tabledata, null, 2);
              const blob = new Blob([jsonString], { type: 'application/json' });
              saveAs(blob, 'ransomware_data.json');
            } else if (selectedFormat === '.pdf') {
              const doc = new jsPDF();
              let pageNumber = 1;

              const logo = 'assets/images/EY-logo-black.png';
              const logoWidth = 10;
              const logoHeight = 10;
              const logoX = 10;
              const logoY = 10;
              const headingOffset = 50;
              const marginTop = logoY + logoHeight + 10;

              doc.addImage(logo, 'PNG', logoX, logoY, logoWidth, logoHeight);
              const pageWidth = doc.internal.pageSize.width;
              const headingText = `${this.type} Report`;
              doc.setFontSize(16);
              doc.setFont('helvetica', 'bold');
              const headingWidth = doc.getTextWidth(headingText);
              const headingX = (pageWidth - headingWidth) / 2;
              doc.text(headingText, headingX, logoY + logoHeight / 2 + 5);

              this.exportColumns = this._selectedColumns.map((col) => ({
                header: col.label,
                dataKey: col.value,
              }));

              autoTable(doc, {
                columns: [
                  { header: 'Index', dataKey: 'index' },
                  ...this.exportColumns,
                ],
                body: tabledata.map(
                  (row: Record<string, any>, index: number) => ({
                    index: index + 1,
                    ...row,
                  })
                ),
                theme: 'grid',
                headStyles: {
                  fillColor: [200, 200, 200],
                  fontSize: 8,
                  textColor: [0, 0, 0],
                },
                styles: {
                  fontSize: 8,
                  cellPadding: 2,
                },
                margin: { top: marginTop },
                didDrawPage: (data) => {
                  doc.addImage(
                    logo,
                    'PNG',
                    logoX,
                    logoY,
                    logoWidth,
                    logoHeight
                  );
                  const margin = data.settings.margin;
                  const footerText = `Page ${pageNumber} | Downloaded from ${
                    this.zoneId
                  } on ${new Date().toLocaleString()}`;
                  doc.setFontSize(8);
                  doc.text(
                    footerText,
                    doc.internal.pageSize.width - margin.right,
                    doc.internal.pageSize.height - 10,
                    { align: 'right' }
                  );
                  pageNumber++;
                },
              });

              doc.save('ransomware_data.pdf');
            } else {
              this.messageService.add({
                key: 'exportToast',
                severity: 'warn',
                summary: 'Invalid Format',
                detail: 'Unsupported export format selected.',
                life: 3000,
              });
              return;
            }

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
              detail: 'An error occurred while exporting the data.',
              life: 3000,
            });
          }
        },
        (err) => {
          this.messageService.clear('exportToast');
          this.messageService.add({
            key: 'exportToast',
            severity: 'error',
            summary: 'Export Failed',
            detail: 'Failed to fetch data for export.',
            life: 3000,
          });
        }
      );
  }

  onListSearch(event: SearchEvent): void {
    this.activeSearchParamKey = event.paramKey;
    this.activeSearchValue = event.value;
    this.listData = [];
    this.pageNumber = 1;
    this.totalRecords = 0;
    this.getRansomList();
  }

  onListSearchClear(): void {
    this.activeSearchParamKey = '';
    this.activeSearchValue = '';
    this.listData = [];
    this.pageNumber = 1;
    this.totalRecords = 0;
    this.getRansomList();
  }

  private buildSearchPayload(): Record<string, string> {
    const payload: Record<string, string> = {};
    if (this.activeSearchParamKey && this.activeSearchValue.trim()) {
      payload[this.activeSearchParamKey] = this.activeSearchValue.trim();
    }
    return payload;
  }

  getHostRansomwareCount() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'hostRansomwareCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.hostRansomwareCount = res.netCount;
        },
        (err: any) => {
          this.hostRansomwareCount = 0;
          this.loaderService.hide();
        }
      );
  }

  loadRansomware() {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'totalRansomwareCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.ransomData = res.payload[0].netRansomwareDetections;
        },
        (err: any) => {
          this.ransomData = 0;
        }
      );
  }

  getRansomList(field?:String, order?:String) {
    if (this.isLoading) return;
    this.isLoading = true;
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
      .commonApiMethod('assetUrl', 'GET', 'ransomwareList', payload)
      .subscribe(
        (res) => {
          this.listData = [...this.listData, ...res.payload];
          this.totalRecords = res.netCount;
          this.loaderService.hide();
          this.isLoading = false;
        },
        (err) => {
          this.loaderService.hide();
          this.isLoading = false;
        }
      );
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

  routeToRansom() {
    this.router.navigate(['/cytwin/vulnerabilities/ransom']);
  }

  onScroll(event: any) {
    const scrollPosition = event.target.scrollTop;
    const scrollHeight = event.target.scrollHeight;
    const clientHeight = event.target.clientHeight;

    if (scrollPosition + clientHeight >= scrollHeight - 10) {
      if (this.listData.length < this.totalRecords && !this.isLoading) {
        this.pageNumber++;
        this.getRansomList();
      }
    }
  }

  onPageChange(event: any) {
    // Extract page number and page size from the event
    this.pageNumber = event.first / event.rows + 1;
    this.pageSize = event.rows;
    this.getRansomList();
  }

  onSelectionChange(event: any): void {
    this.cdRef.detectChanges();
  }

  onClearField(){
    this.selectedFields = null
    this.selectedOrder  = null
    this.getRansomList();
  }

  routeToDetail(cveID: any) {
    this.cveId = cveID;
    this.getCveDetails();
  }

  routeToTitleDetail(name: any, CveId: any, IpAddress: any) {
    this.vulnerabilityTitle = name;
    this.cveId = CveId;
    this.hostIp = IpAddress;
    this.getRansomwareSidebarDetails();
    this.getRansomwareSidebarExploitCode();
    this.getRansomwareSidebarRansomDetails();
    this.getRansomwareSidebarAttackDefend();
  }

  routeToDetailByIp(hostIP: any) {
    this.showDetails = true;
    this.pathParam = hostIP;
    this.items = [
      {
        label: 'Ransom Ware List',
        command: () => {
          this.items = [];
          this.showDetails = false;
        },
      },
      { label: 'Asset Details' },
    ];
  }

  getRansomwareSidebarDetails() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'sideBarDetailsRansomware', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        vulgroupname: this.vulnerabilityTitle,
        type: 'cve',
        cve: this.cveId,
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

  getRansomwareSidebarRansomDetails() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'sideBarDetailsRansomware', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        vulgroupname: this.vulnerabilityTitle,
        type: 'ransomware',
        cve: this.cveId,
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

  getRansomwareSidebarExploitCode() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'sideBarDetailsRansomware', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        vulgroupname: this.vulnerabilityTitle,
        type: 'exploitCode',
        cve: this.cveId,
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

  getRansomwareSidebarAttackDefend() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'attackDefendByHostIp', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.hostIp,
        cve: this.cveId,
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

   onChangeField(event: any) {
      this.listData = [];
      this.getRansomList(this.selectedFields.code,this.selectedOrder.code)
   }

  downloadPDF(): void {
    this.messageService.add({
      key: 'pdfToast',
      severity: 'info',
      summary: 'Generating PDF...',
      detail: 'Please wait while the PDF is being generated.',
      sticky: true,
    });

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
          const imgWidth = 210; // A4 width in mm
          const imgHeight = (canvas.height * imgWidth) / canvas.width;

          pdf.addImage(imgData, 'PNG', 0, currentY, imgWidth, imgHeight);
          currentY += imgHeight;
          resolve();
        });
      });
    };

    const loadAllData = (): Promise<void> => {
      return new Promise<void>((resolve) => {
        const loadNextBatch = () => {
          this.pageNumber++;
          this.getRansomList();
          const interval = setInterval(() => {
            if (this.listData.length >= this.totalRecords) {
              clearInterval(interval);
              resolve();
            }
          }, 500);
        };
        loadNextBatch();
      });
    };

    const captureInfiniteScrollTable = (): Promise<void> => {
      return new Promise<void>((resolve) => {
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

            resolve();
          });
        }, 1000);
      });
    };

    loadAllData()
      .then(() => captureDiv())
      .then(() => captureInfiniteScrollTable())
      .then(() => {
        pdf.save('ransom.pdf');
        this.messageService.clear('pdfToast');
        this.messageService.add({
          key: 'pdfToast',
          severity: 'success',
          summary: 'PDF Generated',
          detail: 'Your PDF has been successfully downloaded.',
          life: 3000,
        });
      })
      .catch((err) => {
        console.error('Error generating PDF:', err);
        this.messageService.clear('pdfToast');
        this.messageService.add({
          key: 'pdfToast',
          severity: 'error',
          summary: 'PDF Generation Failed',
          detail: 'An error occurred while generating the PDF.',
          life: 3000,
        });
      });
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
