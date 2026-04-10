import { Component, OnInit } from '@angular/core';
import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { CommonService } from '../../../services/common.service';
import { Subscription } from 'rxjs';
import { LoaderService } from '../../../services/loader.service';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-file-data-mapper',
  templateUrl: './file-data-mapper.component.html',
  styleUrl: './file-data-mapper.component.scss',
})
export class FileDataMapperComponent implements OnInit {
  uploadedCSVFields!: string[];
  uploadTemplate!: any;
  templateKeys: string[] = [];
  availableCSVFields: string[] = [];
  currentDragOver: string | null = null;
  highlightedField: string | null = null;
  validationErrors: string[] = [];
  zoneId: number = 1;
  scannerId: number = 1;
  previousScanRefNumber: any;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  private _subscriptions: Subscription[] = [];
  showMappingUI: boolean = true;
  uploadType: string = '';
  selectedScanner: any = 1;
  selectedZoneId: any = 1;
  mappedCSVFields: string[] = [];

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    private messageService: MessageService,
    private config: DynamicDialogConfig,
    private dialogRef: DynamicDialogRef
  ) {}

  ngOnInit() {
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
    this.uploadedCSVFields = this.config.data.uploadedCSVFields;
    this.uploadTemplate = this.config.data.uploadTemplate;
    this.uploadType = this.config.data.type;
    this.selectedScanner = this.config.data.scannerId;
    this.selectedZoneId = this.config.data.zoneId;
    this.templateKeys = Object.keys(this.uploadTemplate);
    this.updateAvailableFields();
  }

  updateAvailableFields() {
    const mapped = Object.values(this.uploadTemplate).map(
      (f: any) => f.sourceCSVCol
    );
    this.mappedCSVFields = this.uploadedCSVFields.filter((f) =>
      mapped.includes(f)
    );
    this.availableCSVFields = this.uploadedCSVFields.filter(
      (f) => !mapped.includes(f)
    );
  }

  dropToTarget(event: CdkDragDrop<string[]>, targetField: string) {
    const draggedField = event.item.data;

    Object.keys(this.uploadTemplate).forEach((key) => {
      if (this.uploadTemplate[key].sourceCSVCol === draggedField) {
        this.uploadTemplate[key].sourceCSVCol = '';
      }
    });

    this.uploadTemplate[targetField].sourceCSVCol = draggedField;

    this.updateAvailableFields();
    this.validationErrors = this.missingRequiredFields();

    this.highlightedField = targetField;
    setTimeout(() => {
      this.highlightedField = null;
    }, 700);
  }

  unmapField(fieldName: string) {
    this.uploadTemplate[fieldName].sourceCSVCol = '';
    this.updateAvailableFields();
    this.validationErrors = this.missingRequiredFields();
  }

  resetAllMappings() {
    for (const key of this.templateKeys) {
      this.uploadTemplate[key].sourceCSVCol = '';
    }
    this.updateAvailableFields();
    this.validationErrors = this.missingRequiredFields();
  }

  missingRequiredFields(): string[] {
    return this.templateKeys.filter(
      (key) =>
        this.uploadTemplate[key].mandatory &&
        !this.uploadTemplate[key].sourceCSVCol
    );
  }

  isFormValid(): boolean {
    return this.missingRequiredFields().length === 0;
  }

  submitMappings() {
    const missing = this.missingRequiredFields();

    if (missing.length > 0) {
      this.validationErrors = missing;
      return;
    }
    this.loaderService.show();
    const updatedUploadTemplate: any = {};

    for (const key of this.templateKeys) {
      const original = this.uploadTemplate[key];
      updatedUploadTemplate[key] = {
        ...original,
        sourceCSVCol: original.sourceCSVCol,
      };
    }
    const payload = { ...this.config.data };
    payload.uploadTemplate = updatedUploadTemplate;
    switch (this.uploadType) {
      case 'asset':
        this.commonService
          .commonApiMethod('assetUrl', 'POST', 'uploadAssetFile', {
            zoneId: this.selectedZoneId
          }, payload)
          .subscribe(
            (res) => {
              this.loaderService.hide();
              this.dialogRef.close(res.status);
            },
            (err: Error) => {
              this.loaderService.hide();
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'Failed to update Asset Data',
              });
            }
          );
        break;
      case 'vulnerability':
        this.commonService
          .commonApiMethod(
            'assetUrl',
            'POST',
            'uploadFieldMapping',
            { zoneId: this.selectedZoneId,
              scannerId: this.selectedScanner },
            payload
          )
          .subscribe(
            (res) => {
              this.loaderService.hide();
              this.dialogRef.close(res.status);
              this.commonService
                .commonApiMethod('assetUrl', 'GET', 'solrIpAddressIndexInitalize', {
                  zoneId: this.selectedZoneId,
                  scannerId: this.selectedScanner,
                })
                .subscribe((res) => {});
              this.commonService
                .commonApiMethod('assetUrl', 'GET', 'solrVulnTitleIndexInitalize', {
                  zoneId: this.selectedZoneId,
                  scannerId: this.selectedScanner,
                })
                .subscribe((res) => {});
              this.commonService
                .commonApiMethod('assetUrl', 'GET', 'solrCveIndexIntialize', {
                  zoneId: this.selectedZoneId,
                  scannerId: this.selectedScanner,
                })
                .subscribe((res) => {});
              this.commonService
                .commonApiMethod('assetUrl', 'GET', 'solrAttackIndexFeeder', {
                  zoneId: this.selectedZoneId,
                  scannerId: this.selectedScanner,
                })
                .subscribe((res) => {});
              this.commonService
                .commonApiMethod('assetUrl', 'GET', 'solrDefenceIndexFeeder', {
                  zoneId: this.selectedZoneId,
                  scannerId: this.selectedScanner,
                })
                .subscribe((res) => {});
              this.setZoneAndScanner();
            },
            (err: Error) => {
              this.loaderService.hide();
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'Failed to update Vulnerabilities',
              });
            }
          );
        break;
      case 'finance':
        this.commonService
          .commonApiMethod(
            'assetUrl',
            'POST',
            'uploadFinanceFile',
            { scannerId: this.scannerId },
            payload
          )
          .subscribe(
            (res) => {
              this.loaderService.hide();
              this.dialogRef.close(res.status);
            },
            (err: Error) => {
              this.loaderService.hide();
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'Failed to update Finance Data',
              });
            }
          );
        break;
    }
  }

  setZoneAndScanner() {
    localStorage.setItem('scannerId', this.selectedScanner);
    this.commonService.currentScanner = this.selectedScanner;
    localStorage.setItem('zoneId', this.selectedZoneId);
    this.commonService.currentZone.next(this.selectedZoneId);
  }
}
