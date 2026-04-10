import { Component, Input, OnInit, ViewChild, Inject } from '@angular/core';
import { asset } from '../shared/models/vulnerability-list';
import { DynamicDialogConfig } from 'primeng/dynamicdialog';
import { CommonService } from '../../services/common.service';
import { LoaderService } from '../../services/loader.service';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem } from 'primeng/api';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Subscription } from 'rxjs';
import { TieredMenu } from 'primeng/tieredmenu';
import { PopupComponentComponent } from '../popup-component/popup-component.component';
import * as ExcelJS from 'exceljs';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-detail-popup',
  templateUrl: './detail-popup.component.html',
  styleUrl: './detail-popup.component.scss',
})
export class DetailPopupComponent implements OnInit {
  model: any;
  @ViewChild('downloadMenu') downloadMenu!: TieredMenu;
  @Input() totalRecords: any = 0;
  @Input() severity: string = '';
  @Input() tableData: any;
  addressNetwork: any = 0;
  type: string = '';
  modelHeaders: any;
  popupData: any;
  pageNumber: number = 1;
  pageSize: number = 20;
  cveId: any;
  cveDetails: any;
  showSidebar: any;
  pathParam: any;
  currentSource: string = 'tenable';
  scanner: string = 'tenable';
  fileName = this.config.data.fileName;
  downloadItems: MenuItem[] = [];
  selectedFormat: string = '';
  showLoader: boolean = false;
  reportsData: any = [];
  zoneId: number = 1;
  scannerId: number = 1;
  scannerName: string = 'tenable';
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  previousScanRefNumber: any;
  menuItems: MenuItem[] = [];
  showCheckBoxes: any;
  selectedPatches: any[] = [];
  case: any;

  constructor(
    public config: DynamicDialogConfig,
    private commonService: CommonService,
    private loaderService: LoaderService,
    private dialogService: DialogService,
    private messageService: MessageService,
  ) {}

  private _subscriptions: Subscription[] = [];

  ngOnInit(): void {
    this.menuItems = [
      {
        label: 'Export to Excel',
        icon: 'pi pi-file-excel excel-icon',
        command: () => this.exportToExcel(),
      },
    ];
    this.popupData = this.config.data.details;
    this.tableData = this.config.data.tableData || this.config.data.details;
    this.case = this.config.data.type;
    this.severity = this.config.data.severity;
    this.totalRecords = this.config.data.totalRecords;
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
          asset[
            this.scannerName === 'tenable'
              ? 'tenable'
              : this.scannerName === 'grype'
              ? 'grype'
              : 'qualys'
          ];
        this.getDetails();
      }
    });
    this._subscriptions.push(zoneScannerSub);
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

  getDetails() {
    this.totalRecords = this.config.data.totalRecords;
    this.type = this.config.data.type;
    this.severity = this.config.data.severity;
    this.addressNetwork = this.config.data.ipAddress;
    switch (this.type) {
      case 'vulnlist':
        this.vulnList();
        break;
      case 'patchlist':
        this.patchbyseverity();
        break;
      case 'vulnBySeverity':
        this.getHostVulnerabilityBySeverity();
        break;
      case 'aes':
        this.getAesList();
        break;
      case 'prioritized-asset-list':
        this.getPrioritizedAssetList();
        break;
      case 'aesListBySeverity':
        this.getAesBySeverity();
        break;
      case 'tenablePreview':
        this.tenablePreview();
        break;
      case 'qualyspreview':
        this.qualysPreview();
        break;
      case 'uploadedVulnList':
        this.getUploadScannerData();
        break;
      default:
        this.popupData = this.config.data.details;
        break;
    }
  }

  onPageChange(event: any) {
    console.log(event);
    let currentPage = this.pageNumber;
    let currentPageSize = this.pageSize;
    // Extract page number and page size from the event
    this.pageNumber = event.first / event.rows + 1;
    this.pageSize = event.rows;
    if (this.pageNumber !== currentPage || this.pageSize !== currentPageSize) {
      this.getDetails();
    }
  }

  getUploadScannerData() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'vulnChartUploadList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        type: this.severity,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.popupData = res.result;
          this.totalRecords = res.totalCount[0]?.Count;
        },
        (err: any) => {
          this.loaderService.hide();
        }
      );
  }

  patchbyseverity() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'patchesList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.addressNetwork,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe((res: any) => {
        this.loaderService.hide();
        this.popupData = res.payload;
        this.totalRecords = res.hostVulnerabilityPatchesCount[0]?.Count;
      });
  }

  vulnList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'vulnerabilityList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.addressNetwork,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe((res: any) => {
        this.loaderService.hide();
        this.popupData = res.payload;
        this.totalRecords = res.hostVulnerabilityNetCount[0]?.Count;
      });
  }

  kevbyseverity() {
    this.loaderService.show();
    console.log('Current Source', this.currentSource);
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'kevList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.addressNetwork,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe((res: any) => {
        this.loaderService.hide();
        this.popupData = res.payload;
        this.totalRecords = res.netCount;
      });
  }

  getHostVulnerabilityBySeverity() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'vulnerabilityList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        severity: this.severity,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe((res: any) => {
        this.popupData = res.payload;
        this.totalRecords = res?.netCount;
        this.loaderService.hide();
      });
  }

  getPrioritizedAssetList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'prioritizedAssetList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe((res: any) => {
        this.popupData = res?.result?.Count;
        this.totalRecords = res?.totalCount?.Count;
        this.loaderService.hide();
      });
  }

  getAesBySeverity() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'aesList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        severity: this.severity,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe((res: any) => {
        this.popupData = res.payload;
        this.totalRecords = res.netCount;
        this.loaderService.hide();
      });
  }

  getAesList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'aesList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe((res: any) => {
        this.popupData = res.payload;
        this.totalRecords = res.netCount;
        this.loaderService.hide();
      });
  }

  tenablePreview() {
    const scanner = 'tenable';
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'uploadCsvFilePreviewIntegration', {
        scanner: scanner,
        filename: this.fileName,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe((res: any) => {
        this.popupData = res.payload;
        this.totalRecords = res.netCount;
        this.loaderService.hide();
      });
  }

  qualysPreview() {
    const scanner = 'qualys';
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'uploadCsvFilePreviewIntegration', {
        scanner: scanner,
        filename: this.fileName,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe((res: any) => {
        this.popupData = res.payload;
        this.totalRecords = res.netCount;
        this.loaderService.hide();
      });
  }
  toggleDownloadMenu(event: Event) {
    this.downloadMenu.toggle(event);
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
  exportToExcel() {
    if (!this.tableData || this.tableData.length === 0) {
      return;
    }

    // Create a new workbook and worksheet
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Exported Data');

    // Define columns
    worksheet.columns = this.model[this.case].tableHeaders.map(
      (header: any, i: number) => ({
        header: header.tableHeader, // Display Name
        key: `col_${i}`, // Unique key for referencing row data
        width: 20,
      })
    );

    // Map table data to match worksheet column keys
    const exportData = this.tableData.map((row: any, index: number) => {
      let rowData: any = {};
      this.model[this.case].tableHeaders.forEach((header: any, i: number) => {
        const key = this.model[this.case].tableDetails[i]?.tableDetail;
        if (key && key in row) {
          rowData[`col_${i}`] = row[key]; // Match key used in worksheet.columns
        } else {
          rowData[`col_${i}`] = 'N/A'; // Prevent undefined errors
        }
      });
      return rowData;
    });


    // Add rows to worksheet
    exportData.forEach((row: any) => {
      worksheet.addRow(row);
    });

    // Generate Excel file and save
    workbook.xlsx.writeBuffer().then((buffer) => {
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      saveAs(blob, `ExportedData_${new Date().toISOString()}.xlsx`);
    });

  }
}
