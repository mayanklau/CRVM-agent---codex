import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  OnInit,
  ViewChild,
} from '@angular/core';
import { PrimeNGConfig, MessageService, MenuItem } from 'primeng/api';
import { CommonService } from '../../services/common.service';
import { UploadPreviewComponent } from '../upload-preview/upload-preview.component';
import { DialogService } from 'primeng/dynamicdialog';
import { LoaderService } from '../../services/loader.service';
import { Subscription } from 'rxjs';
import { reports } from '../shared/models/reports-model';

@Component({
  selector: 'app-risk-acceptance',
  templateUrl: './risk-acceptance.component.html',
  styleUrl: './risk-acceptance.component.scss',
})
export class RiskAcceptanceComponent implements OnInit {
  @ViewChild('fileInputAsset') fileInputAsset:
    | ElementRef<HTMLInputElement>
    | undefined;
  @ViewChild('fileInputVulnerability') fileInputVulnerability:
    | ElementRef<HTMLInputElement>
    | undefined;

  fileUploadedAsset: File | null = null;
  fileUploadedVulnerability: File | null = null;
  selectedFileNameAsset: string | null = null;
  selectedFileNameVulnerability: string | null = null;

  uploadedFiles: any[] = [];
  fileUploaded: any;
  riskAcceptanceCount: Number = 0;
  fileName: any;
  vulnList: any;
  ipList: any[] = [];
  ipApprovedList: any[] = [];
  vulnApprovedList: any[] = [];
  filteredIpList: any[] = [];
  selectedStatus: string = 'Approved';
  userId: any;
  totalRecords: number = 0;
  totalRecordsVuln: number = 0;
  totalRecordsApprovedIp: number = 0;
  totalRecordsApprovedVuln: number = 0;
  pageNumber: number = 1;
  pageSize: number = 50;
  isAdmin: boolean = false;
  isSystemAdmin: boolean = false;
  scanner: string = 'tenable';
  zoneId: number = 1;
  scannerId: number = 1;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  previousScanRefNumber: any;

  // files = [];

  // totalSize : number = 0;

  // totalSizePercent : number = 0;

  private _subscriptions: Subscription[] = [];
  tabType: string = 'ip';
  reportType: MenuItem[] | undefined;
  ipReportList: any[] = [];
  vulnReportList: any[] = [];

  constructor(
    private config: PrimeNGConfig,
    private commonService: CommonService,
    private messageService: MessageService,
    private dialogService: DialogService,
    private loaderService: LoaderService,
    private changeDetection: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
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
        this.userId = this.commonService.getItem('id');
        this.intializeRiskAcceptance();
      }
    });
    this._subscriptions.push(zoneScannerSub);

    const id = this.commonService.getItem('id') ?? undefined;

    if (!id) {
      return;
    }

    this.commonService
      .commonHttpMethod('GET', 'user', true, {}, {}, id)
      .subscribe((res) => {
        if (res?.result[0].RoleId === 1) {
          this.isAdmin = true;
        } else if (res?.result[0].RoleId === 9) {
          this.isSystemAdmin = true;
        }
      });

    this.reportType = [
      {
        label: '.xlsx',
        command: () => {
          this.downloadReport('.xlsx');
        },
      },
      {
        label: '.csv',
        command: () => {
          this.downloadReport('.csv');
        },
      },
      {
        label: '.pdf',
        command: () => {
          this.downloadReport('.pdf');
        },
      },
      {
        label: '.json',
        command: () => {
          this.downloadReport('.json');
        },
      },
    ];
  }

  intializeRiskAcceptance() {
    this.getUserIpListByStatus();
    this.getUserVulnListByStatus();
    this.getApprovedIpList();
    this.getApprovedVulnList();
  }

  getRiskAcceptanceList() {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'getUploadedAssetList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe((res: any) => {});
  }

  onFileSelectedAsset(event: any) {
    const file: File = event.target.files[0];
    if (file) {
      const fileType = file.name.split('.').pop()?.toLowerCase();
      if (fileType !== 'xlsx' && fileType !== 'csv') {
        this.fileUploadedAsset = null;
        this.selectedFileNameAsset = null;
        this.messageService.add({
          severity: 'error',
          summary: 'Unsupported File Format',
          detail: 'Please select a .xlsx or .csv file.',
        });
        return;
      }
      this.fileUploadedAsset = file;
      this.selectedFileNameAsset = file.name;
    }
  }

  onFileSelectedVulnerability(event: any) {
    const file: File = event.target.files[0];
    if (file) {
      const fileType = file.name.split('.').pop()?.toLowerCase();
      if (fileType !== 'xlsx' && fileType !== 'csv') {
        this.fileUploadedVulnerability = null;
        this.selectedFileNameVulnerability = null;
        this.messageService.add({
          severity: 'error',
          summary: 'Unsupported File Format',
          detail: 'Please select a .xlsx or .csv file.',
        });
        return;
      }
      this.fileUploadedVulnerability = file;
      this.selectedFileNameVulnerability = file.name;
    }
  }

  uploadFileAsset() {
    if (!this.fileUploadedAsset) {
      return;
    }

    const formData = new FormData();
    formData.append('file', this.fileUploadedAsset);
    this.loaderService.show();
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'POST',
        'uploadRiskIpFile',
        { zoneId: this.zoneId, scannerId: this.scannerId, userid: this.userId },
        formData,
      )
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.fileName = res.filename;
          this.commonService
            .commonApiMethod('assetUrl', 'GET', 'uploadFileIpPreview', {
              filename: this.fileName,
              pageNumber: 1,
              pageSize: 40,
            })
            .subscribe(
              (res: any) => {
                this.previewUploadedFileAsset(res);
              },
              (err) => {
                this.messageService.add({
                  severity: 'warning',
                  summary: 'Some Error Occured.',
                  detail: '',
                });
              },
            );
          if (res.Status) {
            this.messageService.add({
              severity: 'info',
              summary: 'Asset File Uploaded Successfully',
              detail: '',
            });
          } else {
            this.messageService.add({
              severity: 'warning',
              summary: 'Asset File Not Uploaded',
              detail: '',
            });
          }
        },
        (err) => {
          this.loaderService.hide();

          console.error('Asset file upload error:', err);
          this.messageService.add({
            severity: 'error',
            summary: 'Asset File Upload Failed',
            detail: 'An error occurred while uploading the file.',
          });
        },
      );
  }

  uploadFileVulnerability() {
    if (!this.fileUploadedVulnerability) {
      return;
    }

    const formData = new FormData();
    formData.append('file', this.fileUploadedVulnerability);
    this.loaderService.show();

    this.commonService
      .commonApiMethod(
        'assetUrl',
        'POST',
        'uploadRiskFileVuln',
        { userid: this.userId },
        formData,
      )
      .subscribe(
        (res: any) => {
          this.fileName = res.filename;
          this.loaderService.hide();
          this.commonService
            .commonApiMethod('assetUrl', 'GET', 'uploadFileVulnPreview', {
              filename: this.fileName,
              pageNumber: 1,
              pageSize: 40,
            })
            .subscribe(
              (res: any) => {
                if (res.payload) {
                  this.previewUploadedFileVulnerability(res);
                } else {
                  this.messageService.add({
                    severity: 'warning',
                    summary: 'Some Error Occured.',
                    detail: '',
                  });
                }
              },
              (err) => {
                this.messageService.add({
                  severity: 'warning',
                  summary: 'Some Error Occured.',
                  detail: '',
                });
              },
            );
          if (res.Status) {
            this.messageService.add({
              severity: 'info',
              summary: 'Vulnerability File Uploaded Successfully',
              detail: '',
            });
          } else {
            this.messageService.add({
              severity: 'warning',
              summary: 'Vulnerability File Not Uploaded',
              detail: '',
            });
          }
        },
        (err) => {
          this.loaderService.hide();
          console.error('Vulnerability file upload error:', err);
          this.messageService.add({
            severity: 'error',
            summary: 'Vulnerability File Upload Failed',
            detail: 'An error occurred while uploading the file.',
          });
        },
      );
  }

  triggerFileInputClickAsset() {
    if (this.fileInputAsset) {
      this.fileInputAsset.nativeElement.click();
    }
  }

  triggerFileInputClickVulnerability() {
    if (this.fileInputVulnerability) {
      this.fileInputVulnerability.nativeElement.click();
    }
  }

  previewUploadedFileAsset(data: any) {
    if (!this.fileUploadedAsset) {
      return;
    }

    this.dialogService.open(UploadPreviewComponent, {
      header: 'Asset File Preview',
      width: '45vw',
      height: '60vh',
      closable: true,
      data: { ip: true, data },
    });
  }

  previewUploadedFileVulnerability(data: any) {
    if (!this.fileUploadedVulnerability) {
      return;
    }

    this.dialogService.open(UploadPreviewComponent, {
      header: 'Vulnerability File Preview',
      width: '45vw',
      height: '60vh',
      closable: true,
      data: { ip: false, data },
    });
  }

  resetUploadAsset() {
    this.fileUploadedAsset = null;
    this.selectedFileNameAsset = null;
    this.messageService.clear();

    if (this.fileInputAsset) {
      this.fileInputAsset.nativeElement.value = '';
    }
  }

  resetUploadVulnerability() {
    this.fileUploadedVulnerability = null;
    this.selectedFileNameVulnerability = null;
    this.messageService.clear();

    if (this.fileInputVulnerability) {
      this.fileInputVulnerability.nativeElement.value = '';
    }
  }

  getUserIpListByStatus(isDownload: boolean = false, format: string = '') {
    const statusParam = this.selectedStatus;
    this.ipReportList = [];
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', `getIpListByUser`, {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        status: isDownload ? '' : statusParam,
        pageNumber: isDownload ? 1 : this.pageNumber,
        pageSize: isDownload ? 10000 : this.pageSize,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          if (res.message === 'success') {
            if (isDownload) {
              this.ipReportList = res.result;
              this.downloadReport(format);
            } else {
              this.ipList = res.result;
              this.totalRecords = res.totalCount;
            }

            setTimeout(() => {
              this.changeDetection.detectChanges();
            });
          } else {
          }
        },
        (err) => {
          this.loaderService.hide();
          console.error('Error fetching IP list:', err);
        },
      );
  }

  getApprovedIpList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', `getApprovedListIp`, {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          if (res.message === 'success') {
            this.ipApprovedList = res.result;
            this.totalRecordsApprovedIp = res.totalCount;
          } else {
          }
        },
        (err) => {
          this.loaderService.hide();
          console.error('Error fetching IP list:', err);
        },
      );
  }

  getApprovedVulnList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', `getApprovedListVuln`, {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          if (res.message === 'success') {
            this.vulnApprovedList = res.result;
            this.totalRecordsApprovedVuln = res.totalCount;
          } else {
            console.error('Unexpected response message:', res.message);
          }
        },
        (err) => {
          this.loaderService.hide();
          console.error('Error fetching IP list:', err);
        },
      );
  }

  getUserVulnListByStatus(isDownload: boolean = false, format: string = '') {
    const statusParam = this.selectedStatus;
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', `getVulnListByUser`, {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        status: isDownload ? '' : statusParam,
        pageNumber: isDownload ? 1 : this.pageNumber,
        pageSize: isDownload ? 10000 : this.pageSize,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          if (res.message === 'success') {
            if (isDownload) {
              this.vulnReportList = res.result;
              this.downloadReport(format);
            } else {
              this.vulnList = res.result;
              this.totalRecordsVuln = res.totalCount;
            }
          } else {
            console.error('Unexpected response message:', res.message);
          }
        },
        (err) => {
          this.loaderService.hide();
          console.error('Error fetching IP list:', err);
        },
      );
  }

  updateFilters() {
    this.getUserIpListByStatus();
    this.getUserVulnListByStatus();
  }

  onPageChange(event: any, type: 'ip' | 'vuln') {
    if (type === 'ip') {
      this.pageNumber = event.first / event.rows + 1;
      this.pageSize = event.rows;
      this.getUserIpListByStatus();
    } else if (type === 'vuln') {
      this.pageNumber = event.first / event.rows + 1;
      this.pageSize = event.rows;
      this.getUserVulnListByStatus();
    }
  }

  onTabChange($event: any) {
    if ($event.index === 0) {
      this.tabType = 'ip';
    } else if ($event.index === 1) {
      this.tabType = 'vuln';
    }
  }

  downloadReport(format: string = '.xlsx') {
    let columns: any[] = [];
    if (this.tabType === 'ip') {
      columns = reports['asset-risk-acceptance'].columns;
      if (this.ipReportList.length === 0) {
        this.getUserIpListByStatus(true, format);
      } else {
        this.commonService.downloadReport(
          this.ipReportList,
          columns,
          format,
          `Asset Risk Acceptance Report-${this.tabType}`,
        );
      }
    } else {
      columns = reports['vulnerability-risk-acceptance'].columns;
      if (this.vulnReportList.length === 0) {
        this.getUserVulnListByStatus(true, format);
      } else {
        this.commonService.downloadReport(
          this.vulnReportList,
          columns,
          format,
          `Vulnerability Risk Acceptance Report-${this.tabType}`,
        );
      }
    }
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
