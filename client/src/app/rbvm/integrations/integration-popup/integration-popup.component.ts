import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonService } from '../../../services/common.service';
import {
  DynamicDialogRef,
  DialogService,
  DynamicDialogConfig,
} from 'primeng/dynamicdialog';
import { Message, MessageService } from 'primeng/api';
import { LoaderService } from '../../../services/loader.service';
import { DetailPopupComponent } from '../../detail-popup/detail-popup.component';
import { Subscription } from 'rxjs';
import { HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-integration-popup',
  templateUrl: './integration-popup.component.html',
  styleUrl: './integration-popup.component.scss',
})
export class IntegrationPopupComponent implements OnInit {
  @ViewChild('fileInputQualys') fileInputQualys:
    | ElementRef<HTMLInputElement>
    | undefined;
  @ViewChild('fileInputTenable') fileInputTenable:
    | ElementRef<HTMLInputElement>
    | undefined;
  @ViewChild('fileInputAssetHardware') fileInputAssetHardware:
    | ElementRef<HTMLInputElement>
    | undefined;
  @ViewChild('fileInputHumanResource') fileInputHumanResource:
    | ElementRef<HTMLInputElement>
    | undefined;
  @ViewChild('fileInputVulnerability') fileInputVulnerability:
    | ElementRef<HTMLInputElement>
    | undefined;
  @ViewChild('fileInputFinance') fileInputFinance:
    | ElementRef<HTMLInputElement>
    | undefined;

  integrationForm: FormGroup = this.fb.group({
    base_url: ['', [Validators.required]],
    access_key: ['', [Validators.required]],
    scc_key: ['', [Validators.required]],
    scan_name: ['', [Validators.required]],
  });
  integrationType: string = '';
  integrationTypes = [
    { label: 'Tenable', value: 'tenable' },
    { label: 'Qualys', value: 'qualys' },
    { label: 'Rapid7', value: 'rapid7' },
    { label: 'Grype', value: 'grype' },
  ];

  scannerOptions = [
    { label: 'Tenable', value: '1' },
    { label: 'Qualys', value: '3' },
  ];
  zoneOptions: any[] = [];
  selectedZone: any;
  zoneName: string = '';
  selectedZoneId: any;
  selectedScanner = this.scannerOptions[0];

  messages: Message[] | undefined;
  fileUploadedQualys: File | null = null;
  fileUploadedTenable: File | null = null;
  fileUploadedAssetHardware: File | null = null;
  fileUploadedHumanResource: File | null = null;
  fileUploadedAssetApi: File | null = null;
  fileUploadedVulnerability: File | null = null;
  fileUploadedFinance: File | null = null;

  fileName: any;
  integration = this.config.data;
  uploadCsv: boolean = false;
  loading: boolean = false;
  isHumanResourceUploaded: boolean = false;
  zoneId: number = 1;
  scannerId: number = 1;
  previousScanRefNumber: any;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  addZone: boolean = false;
  private _subscriptions: Subscription[] = [];

  constructor(
    private fb: FormBuilder,
    private commonService: CommonService,
    private dialogRef: DynamicDialogRef,
    private messageService: MessageService,
    private dialogService: DialogService,
    private loaderService: LoaderService,
    private config: DynamicDialogConfig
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
      }
    });
    this._subscriptions.push(zoneScannerSub);
    this.loadZones();
    this.integrationForm = this.fb.group({
      base_url: ['', [Validators.required]],
      access_key: ['', [Validators.required]],
      scc_key: ['', [Validators.required]],
      scan_name: ['', [Validators.required]],
    });

    // this.integrationTypes = [
    //   { label: 'Tenable', value: 'tenable' },
    //   { label: 'Qualys', value: 'qualys' },
    //   { label: 'Rapid7', value: 'rapid7' },
    //   { label: 'Grype', value: 'grype' }
    // ];
  }

  // onIntegrationTypeChange(event: any): void {
  //   this.integrationForm.get('integrationType')?.setValue(event.value);
  // }

  onIntegrationTypeChange(event: any): void {
    this.integrationType = event.value;
  }

  onSubmit() {
    if (this.integrationForm.valid) {
      const payload = this.integrationForm.value;
      this.commonService
        .commonApiMethod('assetUrl', 'POST', 'integration', {}, payload)
        .subscribe({
          next: (response) => {
            this.dialogRef.close();
          },
          error: (error) => {
            this.dialogRef.close();
          },
        });
    }
  }

  onFileSelectedQualys(event: any) {
    const file: File = event.target.files[0];
    if (file) {
      const fileType = file.name.split('.').pop()?.toLowerCase();
      if (fileType !== 'xlsx' && fileType !== 'csv') {
        this.fileUploadedQualys = null;
        this.messageService.add({
          severity: 'error',
          summary: 'Unsupported File Format',
          detail: 'Please select a .xlsx or .csv file.',
        });
        return;
      }
      this.fileUploadedQualys = file;
    }
  }

  uploadFileQualys() {
    if (!this.fileUploadedQualys) {
      return;
    }
    const scannerId = 3;
    const formData = new FormData();
    formData.append('file', this.fileUploadedQualys);
    this.loading = true;
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'POST',
        'uploadCsvFileIntegration',
        { zoneId: this.zoneId, scannerId: scannerId },
        formData
      )
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.loading = false;
          this.fileName = res.filename;
          if (res.Status) {
            this.messageService.add({
              severity: 'info',
              summary:
                'The Data has been Uploaded Successfully. Wait for sometime as the data gets populated in the dashbaord. Switch to the Testing Zone to view the data',
              detail: '',
            });
            this.dialogRef.close();
            this.previewQualysData(this.fileName);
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
          this.dialogRef.close();
        }
      );
  }

  previewQualysData(fileName: string) {
    const scannerId = 3;
    const pageNumber = 1;
    const pageSize = 20;
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'uploadCsvFilePreviewIntegration', {
        zoneId: this.zoneId,
        scannerId: scannerId,
        filename: fileName,
        pageNumber: pageNumber,
        pageSize: pageSize,
      })
      .subscribe(
        (res) => {
          this.dialogService.open(DetailPopupComponent, {
            header: 'Qualys Data Preview',
            data: {
              type: 'qualyspreview',
              details: res.payload,
              totalRecords: res.netCount,
              fileName: fileName,
            },
            width: '90vw',
            contentStyle: { overflow: 'auto' },
          });
        },
        (error) => {
          console.error('Error fetching Qualys data:', error);
        }
      );
  }

  triggerFileInputClickQualys() {
    if (this.fileInputQualys) {
      this.fileInputQualys.nativeElement.click();
    }
  }

  resetUploadQualys() {
    this.fileUploadedQualys = null;
    this.messageService.clear();

    if (this.fileInputQualys) {
      this.fileInputQualys.nativeElement.value = '';
    }
  }

  uploadCSVTenable() {
    this.uploadCsv = true;
  }

  onFileSelectedTenable(event: any) {
    const file: File = event.target.files[0];
    if (file) {
      const fileType = file.name.split('.').pop()?.toLowerCase();
      if (fileType !== 'xlsx' && fileType !== 'csv') {
        this.fileUploadedTenable = null;
        this.messageService.add({
          severity: 'error',
          summary: 'Unsupported File Format',
          detail: 'Please select a .xlsx or .csv file.',
        });
        return;
      }
      this.fileUploadedTenable = file;
    }
  }

  triggerFileInputClickVulnerability() {
    if (this.fileInputVulnerability) {
      this.fileInputVulnerability.nativeElement.click();
    }
  }

  onFileSelectedVulnerability(event: any) {
    const file: File = event.target.files[0];
    if (file) {
      const fileType = file.name.split('.').pop()?.toLowerCase();
      if (fileType !== 'xlsx' && fileType !== 'csv') {
        this.fileUploadedVulnerability = null;
        this.messageService.add({
          severity: 'error',
          summary: 'Unsupported File Format',
          detail: 'Please select a .xlsx or .csv file.',
        });
        return;
      }
      this.fileUploadedVulnerability = file;
    }
  }

  uploadVulnerability() {
    if (!this.fileUploadedVulnerability) {
      return;
    }
    const headers = new HttpHeaders({
      scanrefnumber: '0',
    });
    const formData = new FormData();
    formData.append('file', this.fileUploadedVulnerability);
    this.loading = true;
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'POST',
        'uploadCsvFileIntegration',
        {
          scannerId: this.selectedScanner.value,
          zoneId: this.selectedZoneId,
          uploadType: 'vulnerability',
        },
        formData,
        '',
        headers
      )
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.fileName = res.filename;
          this.loading = false;

          this.dialogRef.close({
            scannerId: this.selectedScanner.value,
            ...res,
          });
        },
        (err) => {
          this.loaderService.hide();
          this.messageService.add({
            severity: 'error',
            summary: 'Report File Upload Failed',
            detail: 'An error occurred while uploading the file.',
          });
          this.dialogRef.close();
        }
      );
  }

  resetUploadVulnerability() {
    this.fileUploadedVulnerability = null;
    this.messageService.clear();

    if (this.fileInputVulnerability) {
      this.fileInputVulnerability.nativeElement.value = '';
    }
  }

  triggerFileInputClickFinance() {
    if (this.fileInputFinance) {
      this.fileInputFinance.nativeElement.click();
    }
  }

  onFileSelectedFinance(event: any) {
    const file: File = event.target.files[0];
    if (file) {
      const fileType = file.name.split('.').pop()?.toLowerCase();
      if (fileType !== 'xlsx' && fileType !== 'csv') {
        this.fileUploadedFinance = null;
        this.messageService.add({
          severity: 'error',
          summary: 'Unsupported File Format',
          detail: 'Please select a .xlsx or .csv file.',
        });
        return;
      }
      this.fileUploadedFinance = file;
    }
  }

  uploadFinance() {
    if (!this.fileUploadedFinance) {
      return;
    }
    const headers = new HttpHeaders({
      scanrefnumber: '0',
    });
    const formData = new FormData();
    formData.append('file', this.fileUploadedFinance);
    this.loading = true;
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'POST',
        'uploadCsvFileIntegration',
        { uploadType: 'finance', zoneId: this.zoneId },
        formData,
        '',
        headers
      )
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.fileName = res.filename;
          this.loading = false;

          this.dialogRef.close({ ...res });
        },
        (err) => {
          this.loaderService.hide();
          this.messageService.add({
            severity: 'error',
            summary: 'Report File Upload Failed',
            detail: 'An error occurred while uploading the file.',
          });
          this.dialogRef.close();
        }
      );
  }

  resetUploadFinance() {
    this.fileUploadedFinance = null;
    this.messageService.clear();

    if (this.fileInputFinance) {
      this.fileInputFinance.nativeElement.value = '';
    }
  }

  uploadFileTenable() {
    if (!this.fileUploadedTenable) {
      return;
    }
    const headers = new HttpHeaders({
      scanrefnumber: '0',
    });
    const scannerId = 1;
    const formData = new FormData();
    formData.append('file', this.fileUploadedTenable);
    this.loading = true;
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'POST',
        'uploadCsvFileIntegration',
        { zoneId: this.zoneId, scannerId: scannerId },
        formData,
        '',
        headers
      )
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.fileName = res.filename;
          this.loading = false;
          // if (res.Status) {
          //   this.messageService.add({
          //     severity: 'info',
          //     summary: 'The Data has been Uploaded Successfully',
          //     detail: '',
          //   });
          this.dialogRef.close({ ...res });

          this.previewTenableData(this.fileName);
          // } else {
          //   this.messageService.add({
          //     severity: 'warning',
          //     summary: 'Report File Not Uploaded',
          //     detail: '',
          //   });
          // }
        },
        (err) => {
          this.loaderService.hide();
          this.messageService.add({
            severity: 'error',
            summary: 'Report File Upload Failed',
            detail: 'An error occurred while uploading the file.',
          });
          this.dialogRef.close();
        }
      );
  }

  previewTenableData(fileName: string) {
    const pageNumber = 1;
    const pageSize = 20;
    const scannerId = 1;
    const headers = new HttpHeaders({
      scanrefnumber: '0',
    });
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'GET',
        'uploadCsvFilePreviewIntegration',
        {
          zoneId: this.zoneId,
          scannerId: scannerId,
          filename: fileName,
          pageNumber: pageNumber,
          pageSize: pageSize,
        },
        {},
        '',
        headers
      )
      .subscribe(
        (res) => {
          this.dialogService.open(DetailPopupComponent, {
            header: 'Tenable Data Preview',
            data: {
              type: 'tenablePreview',
              details: res.payload,
              totalRecords: res.netCount,
              fileName: fileName,
            },
            width: '90vw',
            contentStyle: { overflow: 'auto' },
          });
          this.commonService
            .commonApiMethod('assetUrl', 'GET', 'solrIpAddressIndexInitalize', {
              zoneId: this.zoneId,
              scannerId: scannerId,
            })
            .subscribe((res) => {});
          this.commonService
            .commonApiMethod('assetUrl', 'GET', 'solrVulnTitleIndexInitalize', {
              zoneId: this.zoneId,
              scannerId: scannerId,
            })
            .subscribe((res) => {});
          this.commonService
            .commonApiMethod('assetUrl', 'GET', 'solrCveIndexIntialize', {
              zoneId: this.zoneId,
              scannerId: scannerId,
            })
            .subscribe((res) => {});
          this.commonService
            .commonApiMethod('assetUrl', 'GET', 'solrAttackIndexFeeder', {
              zoneId: this.zoneId,
              scannerId: scannerId,
            })
            .subscribe((res) => {});
          this.commonService
            .commonApiMethod('assetUrl', 'GET', 'solrDefenceIndexFeeder', {
              zoneId: this.zoneId,
              scannerId: scannerId,
            })
            .subscribe((res) => {});
        },
        (error) => {
          console.error('Error fetching Tenable data:', error);
        }
      );
  }

  triggerFileInputClickTenable() {
    if (this.fileInputTenable) {
      this.fileInputTenable.nativeElement.click();
    }
  }

  resetUploadTenable() {
    this.fileUploadedTenable = null;
    this.messageService.clear();

    if (this.fileInputTenable) {
      this.fileInputTenable.nativeElement.value = '';
    }
  }

  onFileSelectedAssetHardware(event: any) {
    const file: File = event.target.files[0];
    if (file) {
      const fileType = file.name.split('.').pop()?.toLowerCase();
      if (fileType !== 'xlsx' && fileType !== 'csv') {
        this.fileUploadedAssetHardware = null;
        this.messageService.add({
          severity: 'error',
          summary: 'Unsupported File Format',
          detail: 'Please select a .xlsx or .csv file.',
        });
        return;
      }
      this.fileUploadedAssetHardware = file;
    }
  }

  uploadFileAssetHardware() {
    if (!this.fileUploadedAssetHardware) {
      // if (!this.isHumanResourceUploaded) {
      //   this.messageService.add({
      //     severity: 'warning',
      //     summary: 'Please Upload the Human Resource File',
      //     detail: '',
      //   });
      // }
      return;
    }
    const formData = new FormData();
    formData.append('file', this.fileUploadedAssetHardware);
    this.loading = true;
    const headers = new HttpHeaders({
      scanrefnumber: '0',
    });
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'POST',
        'uploadCsvFileIntegration',
        {
          zoneId: this.selectedZoneId,
          uploadType: 'asset',
        },
        formData,
        '',
        headers
      )
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.fileName = res.filename;
          this.loading = false;

          this.dialogRef.close({ ...res, zoneId: this.selectedZoneId });
        },
        (err) => {
          this.loaderService.hide();
          this.messageService.add({
            severity: 'error',
            summary: 'Report File Upload Failed',
            detail: 'An error occurred while uploading the file.',
          });
          this.dialogRef.close();
        }
      );
  }

  previewAssetHardwareData(fileName: string) {
    const scanner = 'assethardware';
    const pageNumber = 1;
    const pageSize = 20;
    const headers = new HttpHeaders({
      scanrefnumber: '0',
    });
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'GET',
        'uploadCsvFilePreviewIntegration',
        {
          scanner: scanner,
          filename: fileName,
          pageNumber: pageNumber,
          pageSize: pageSize,
        },
        {},
        '',
        headers
      )
      .subscribe(
        (res) => {
          this.dialogService.open(DetailPopupComponent, {
            header: 'Asset Hardware Data Preview',
            data: {
              type: 'assetHardwarePreview',
              details: res.payload,
              totalRecords: res.netCount,
              fileName: fileName,
            },
            width: '90vw',
            contentStyle: { overflow: 'auto' },
          });
        },
        (error) => {
          console.error('Error fetching Asset Hardware data:', error);
        }
      );
  }

  triggerFileInputClickAssetHardware() {
    if (this.fileInputAssetHardware) {
      this.fileInputAssetHardware.nativeElement.click();
    }
  }

  resetUploadAssetHardware() {
    this.fileUploadedAssetHardware = null;
    this.messageService.clear();

    if (this.fileInputAssetHardware) {
      this.fileInputAssetHardware.nativeElement.value = '';
    }
  }

  onFileSelectedHumanResource(event: any) {
    const file: File = event.target.files[0];
    if (file) {
      const fileType = file.name.split('.').pop()?.toLowerCase();
      if (fileType !== 'xlsx' && fileType !== 'csv') {
        this.fileUploadedHumanResource = null;
        this.messageService.add({
          severity: 'error',
          summary: 'Unsupported File Format',
          detail: 'Please select a .xlsx or .csv file.',
        });
        return;
      }
      this.fileUploadedHumanResource = file;
    }
  }

  uploadFileHumanResource() {
    if (!this.fileUploadedHumanResource) {
      return;
    }
    const formData = new FormData();
    formData.append('file', this.fileUploadedHumanResource);
    this.loading = true;
    const headers = new HttpHeaders({
      scanrefnumber: '0',
    });
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'POST',
        'humanResourceUpload',
        { zoneId: this.zoneId, scannerId: this.scannerId },
        formData,
        '',
        headers
      )
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.fileName = res.filename;
          this.loading = false;
          if (res.Status) {
            this.isHumanResourceUploaded = true;
            this.messageService.add({
              severity: 'success',
              summary: 'The Human Resource Data has been Uploaded Successfully',
              detail: '',
            });
          } else {
            this.messageService.add({
              severity: 'warning',
              summary: 'Human Resource File Not Uploaded',
              detail: '',
            });
          }
        },
        (err) => {
          this.loaderService.hide();
          console.error('Human Resource file upload error:', err);
          this.messageService.add({
            severity: 'error',
            summary: 'Human Resource File Upload Failed',
            detail: 'An error occurred while uploading the file.',
          });
          this.dialogRef.close();
        }
      );
  }

  previewHumanResourceData(fileName: string) {
    const pageNumber = 1;
    const pageSize = 20;
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'uploadCsvFilePreviewIntegration', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        filename: fileName,
        pageNumber: pageNumber,
        pageSize: pageSize,
      })
      .subscribe(
        (res) => {
          this.dialogService.open(DetailPopupComponent, {
            header: 'Asset Software Data Preview',
            data: {
              type: 'assetSoftwarePreview',
              details: res.payload,
              totalRecords: res.netCount,
              fileName: fileName,
            },
            width: '90vw',
            contentStyle: { overflow: 'auto' },
          });
        },
        (error) => {
          console.error('Error fetching Asset Software data:', error);
        }
      );
  }

  triggerFileInputClickHumanResource() {
    if (this.fileInputHumanResource) {
      this.fileInputHumanResource.nativeElement.click();
    }
  }

  resetUploadHumanResource() {
    this.fileUploadedHumanResource = null;
    this.messageService.clear();

    if (this.fileInputHumanResource) {
      this.fileInputHumanResource.nativeElement.value = '';
    }
  }

  loadZones() {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'zone')
      .subscribe((response: any) => {
        const zones = response.result || [];

        this.zoneOptions = zones.map((zone: any) => ({
          label: zone.ZoneName, 
          value: zone.Id        
        }));
      });
  }

  addZoneApi() {
    const payload = {
      ZoneName: this.zoneName.trim(),
    };
    this.commonService
      .commonApiMethod('assetUrl', 'POST', 'zone', {}, payload)
      .subscribe(
        (res: any) => {
          this.addZone = false;
          this.zoneName = '';
          this.loadZones();
          this.messageService.add({
            key: 'menuToast',
            severity: 'success',
            summary: 'Success',
            detail: `Zone "${this.zoneName}" created successfully!`,
          });
        },
        (err: any) => {
          this.messageService.add({
            key: 'menuToast',
            severity: 'error',
            summary: 'Error',
            detail: `Failed to create zone "${this.zoneName}". Please try again.`,
          });
        },
      );
  }

  onZoneChange(event: any) {
    console.log('Selected Zone Id:', event.value);
    this.selectedZoneId = event.value;
  }

  showPopupForZone() {
    this.addZone = true;
  }

  closePopUpForZone() {
    this.addZone = false;
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
