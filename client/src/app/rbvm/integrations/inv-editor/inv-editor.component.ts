import { Component, OnInit } from '@angular/core';
import { CommonService } from '../../../services/common.service';
import { Subscription } from 'rxjs';
import { ConfirmationService, MessageService } from 'primeng/api';
import { inventory } from '../../../rbvm/shared/models/editable';
import { LoaderService } from '../../../services/loader.service';

@Component({
  selector: 'app-inv-editor',
  templateUrl: './inv-editor.component.html',
  styleUrl: './inv-editor.component.scss',
})
export class InvEditorComponent implements OnInit {
  private _subscriptions: Subscription[] = [];
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  scannerName: string = 'tenable';
  zoneId: number = 1;
  scannerId: number = 1;
  previousScanRefNumber: any;
  pageNumber: number = 1;
  pageSize: number = 50;
  listData: any;
  totalRecords: number = 0;
  selectedData: any[] = [];
  schemaTemplate: any = {};
  model: any;
  type: string = 'asset';
  editTypes: any[] = [
    { name: 'Asset', code: 'asset' },
    { name: 'Finance', code: 'finance' },
  ];
  selectedEdit: any;
  rowBeingEdited: any = null;
  editingRowIndex: number = -1;
  originalRowData: any = {}; 
  changedFields: Set<string> = new Set(); 

  constructor(
    public commonService: CommonService,
    private loaderService: LoaderService,
    private confirmationService: ConfirmationService,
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
        this.getSchemaData();
        this.getRecords();
        this.model = inventory;
        this.selectedEdit = this.editTypes.find(e => e.code === 'asset');
      }
    });
    this._subscriptions.push(zoneScannerSub);
  }

  getSchemaData() {
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'GET',
        'schemaData',
        {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
          pageNumber: this.pageNumber,
          pageSize: this.pageSize,
        },
        {},
        this.type
      )
      .subscribe((res: any) => {
        this.schemaTemplate = res.payload;
      });
  }

  onRowEditInit(rowData: any, rowIndex: number): void {
    this.editingRowIndex = rowIndex;
    this.changedFields.clear();
    this.originalRowData = { ...rowData };
    console.log('Started editing row:', rowData.CpmAssetId);
  }

  onRowEditSave(rowData: any, rowIndex: number): void {
    if (this.changedFields.size > 0) {
      this.logUpdatedData(rowData);
      this.updateFieldValue(rowData);
    }
    this.editingRowIndex = -1;
    this.changedFields.clear();
    this.originalRowData = {};
  }

  onRowEditCancel(rowData: any, rowIndex: number): void {
    this.changedFields.forEach(fieldName => {
      if (this.originalRowData.hasOwnProperty(fieldName)) {
        rowData[fieldName] = this.originalRowData[fieldName];
      }
    });
    this.editingRowIndex = -1;
    this.changedFields.clear();
    this.originalRowData = {};
  }

  onFieldChange(rowData: any, fieldName: string, newValue: any): void {
    const oldValue = rowData[fieldName];
    rowData[fieldName] = newValue;
    if (oldValue !== newValue) {
      this.changedFields.add(fieldName);
    }
  }

  logUpdatedData(rowData: any): void {
    const cpmAssetId = rowData.CpmAssetId;
    const updatedData = {
      "updatedData": {
        [cpmAssetId]: {
          ...rowData
        }
      }
    };
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'PUT',
        'editRecords',
        {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
        },
        updatedData,
        this.type
      )
      .subscribe((res: any) => {
        this.messageService.add({
          key: 'downloadToast',
          severity: 'success',
          summary: 'Success',
          detail: 'Data exported successfully, Score will update soon'
        });
        this.listData = [];
        this.getRecords();
      });
  }

  isFieldEditable(tableDetail: string): boolean {
    const currentTypeConfig = this.model[this.type];
    const fieldConfig = currentTypeConfig.tableDetails.find(
      (detail: any) => detail.tableDetail === tableDetail
    );
    return fieldConfig?.edit === true;
  }

  hasValidValues(tableDetail: string): boolean {
    const schemaField = this.schemaTemplate[tableDetail];
    return schemaField?.validValues && schemaField.validValues.length > 0;
  }

  getValidValues(tableDetail: string): any[] {
    const schemaField = this.schemaTemplate[tableDetail];
    if (schemaField?.validValues && schemaField.validValues.length > 0) {
      return schemaField.validValues.map((value: string) => ({
        label: value,
        value: value
      }));
    }
    return [];
  }

  getFieldValue(rowData: any, tableDetail: string): any {
    return rowData[tableDetail] || '-';
  }

  updateFieldValue(rowData: any): void {
    
    // Example API call (uncomment and modify as needed):
    /*
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'PUT',
        'updateRecord',
        {},
        rowData,
        this.type
      )
      .subscribe((res: any) => {
        console.log('Update response:', res);
        if (res.success) {
          // Handle success
          console.log('Record updated successfully');
        } else {
          // Handle error
          console.error('Failed to update record');
        }
      });
    */
  }

  confirmDelete(rowData: any): void {
    const cpmAssetId = rowData.CpmAssetId || 'N/A';
    const ipAddress = rowData.IpAddress || 'N/A';
    
    this.confirmationService.confirm({
      message: `Are you sure you want to delete the <strong>${cpmAssetId}</strong> and <strong>${ipAddress}</strong>?`,
      header: 'Delete Confirmation',
      icon: 'pi pi-exclamation-triangle',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-text',
      accept: () => {
        // this.deleteAsset(rowData);
      },
      reject: () => {
        console.log('Delete cancelled');
      }
    });
  }

  deleteAsset(rowData: any): void {
    console.log('Deleting asset:', rowData.CpmAssetId);
    this.loaderService.show();
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'DELETE',
        'deleteRecord',
        {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
          assetId: rowData.CpmAssetId
        },
        {},
        this.type
      )
      .subscribe({
        next: (res: any) => {
          this.loaderService.hide();      
          if (res.success) {
            const index = this.listData.findIndex((item: any) => 
              item.CpmAssetId === rowData.CpmAssetId
            );
            if (index > -1) {
              this.listData.splice(index, 1);
              this.totalRecords--;
            }
            console.log(`Asset ${rowData.CpmAssetId} deleted successfully`);
          } else {
            console.error('Failed to delete asset:', res.message);
          }
        },
        error: (error) => {
          this.loaderService.hide();
          console.error('Error deleting asset:', error);
        }
      });
  }

  getRecords() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'GET',
        'fetchRecord',
        {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
          pageNumber: this.pageNumber,
          pageSize: this.pageSize,
        },
        {},
        this.type
      )
      .subscribe((res: any) => {
        this.loaderService.hide();
        this.listData = res.payload;
        this.totalRecords = res.netCount
      });
  }

  onEditTypeChange(event: any) {
    this.type = event.value.code;
    this.listData = [];
    this.pageNumber = 1;
    this.pageSize = 50;
    this.getRecords();
  }

  onCellEdit(row: any) {
    const cpmAssetId = row['CpmAssetId']; 
    console.log('Saving row for CPM Asset ID:', cpmAssetId);
    console.log('Row Data:', row);

    // TODO: Call your API here with row data
    // this.commonService
    //   .commonApiMethod(
    //     'assetUrl',
    //     'POST', // or PUT
    //     'updateAssetRow',
    //     {},     // query params
    //     row     // send entire row as body
    //   )
    //   .subscribe((res) => {
    //     console.log('Save response:', res);
    //     this.rowBeingEdited = null;
    //   });
  }

  isDropdown(colKey: string): boolean {
    return (
      this.schemaTemplate[colKey]?.validValues &&
      this.schemaTemplate[colKey].validValues.length > 0
    );
  }

  onPageChange(event: any) {
    let currentPage = this.pageNumber;
    let currentPageSize = this.pageSize;
    this.pageNumber = event.first / event.rows + 1;
    this.pageSize = event.rows;
    if (this.pageNumber !== currentPage || this.pageSize !== currentPageSize) {
      this.getRecords();
    }
  }
}