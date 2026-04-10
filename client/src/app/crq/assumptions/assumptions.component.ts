import { Component, OnInit } from '@angular/core';
import { CommonService } from '../../services/common.service';
import { LoaderService } from '../../services/loader.service';
import { MessageService } from 'primeng/api';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-assumptions',
  templateUrl: './assumptions.component.html',
  styleUrl: './assumptions.component.scss',
})
export class AssumptionsComponent implements OnInit {
  assumptions: any[] = [
    { id: 1, name: 'Asset Value', selected: false, value: '' },
    { id: 2, name: 'Compensatory Control Amount', selected: false, value: '' },
    { id: 3, name: 'Compensatory Control Count', selected: false, value: '' },
    { id: 4, name: 'TotalYear', selected: false, value: '' },
    { id: 5, name: 'Depreciation', selected: false, value: '' },
    { id: 6, name: 'Number Of Past Incidents', selected: false, value: '' },
    { id: 7, name: 'Total Observed Period', selected: false, value: '' },
    { id: 8, name: 'EconomicCapital', selected: false, value: '' },
    { id: 9, name: 'Impact Per Hour', selected: false, value: '' },
    { id: 10, name: 'Asset DownTime Hours', selected: false, value: '' },
    { id: 11, name: 'RPO', selected: false, value: '' },
    { id: 12, name: 'RTO', selected: false, value: '' },
    { id: 13, name: 'Security Costs', selected: false, value: '' },
    { id: 14, name: 'CPMScore', selected: false, value: '' },
    {
      id: 15,
      name: 'Infra Structure & technology Cost',
      selected: false,
      value: '',
    },
    {
      id: 16,
      name: 'Frequency Of Threat Incident ( ARO )',
      selected: false,
      value: '',
    },
    { id: 17, name: 'Actual Loss Magnitude', selected: false, value: '' },
    { id: 18, name: 'Risk Score Appetite', selected: false, value: '' },
    { id: 19, name: 'Net Profit', selected: false, value: '' },
  ];

  selectedAssumptionIds: number[] = [];
  currentSubmittedAssumptions: any[] = [];
  newAssumptionName = '';
  newAssumptionValue = '';
  showAddField = false;

  zoneId: number = 1;
  scannerId: number = 1;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  previousScanRefNumber: any;

  private _subscriptions: Subscription[] = [];

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    const zoneScannerSub = this.commonService.currentZone.subscribe(
      (zoneId) => {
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
          this.loadPreviousAssumptions();
        }
      }
    );
    this._subscriptions.push(zoneScannerSub);
  }

  loadPreviousAssumptions() {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'getAssumptions', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe((response) => {
        if (response.success && response.payload) {
          this.currentSubmittedAssumptions = response.payload.map(
            (item: any) => ({
              FieldName: item.FieldName,
              FieldValue: item.FieldValue,
              id: item.Id,
              editing: false,
              tempValue: item.FieldValue,
            })
          );
        }
      });
  }

  addAssumption() {
    if (this.newAssumptionName.trim() !== '') {
      const newItem = {
        id: this.assumptions.length + 1,
        name: this.newAssumptionName,
        value: this.newAssumptionValue,
        selected: true,
      };

      this.assumptions.push(newItem);
      this.selectedAssumptionIds.push(newItem.id);

      this.newAssumptionName = '';
      this.newAssumptionValue = '';
      this.showAddField = false;
    }
  }

  onCheckboxChange(assumption: any) {
    if (assumption.selected) {
      this.selectedAssumptionIds.push(assumption.id);
    } else {
      this.selectedAssumptionIds = this.selectedAssumptionIds.filter(
        (id) => id !== assumption.id
      );

      this.currentSubmittedAssumptions =
        this.currentSubmittedAssumptions.filter(
          (p) => p.FieldName !== assumption.name
        );
    }
  }

  submitAssumptions() {
    const selected = this.assumptions.filter((a) =>
      this.selectedAssumptionIds.includes(a.id)
    );

    if (selected.length === 0) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Warning',
        detail: 'No considerations selected',
      });
      return;
    }

    const payload = {
      fieldName: selected[0].name,
      fieldValue: selected[0].value,
    };

    this.commonService
      .commonApiMethod(
        'assetUrl',
        'POST',
        'inputAssumptions',
        { zoneId: this.zoneId, scannerId: this.scannerId },
        payload
      )
      .subscribe((response) => {
        if (response.success) {
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Considerations updated',
          });

          this.loadPreviousAssumptions();
          this.assumptions.forEach((a) => {
            a.selected = false;
            a.value = '';
          });

          this.selectedAssumptionIds = [];
        }
      });
  }

  deleteAssumption(assumption: any) {
    console.log('Deleting assumption:', assumption);
    const payload = {
      id: assumption.id,
      action: 'delete',
    };

    this.commonService
      .commonApiMethod(
        'assetUrl',
        'POST',
        'inputAssumptions',
        { zoneId: this.zoneId, scannerId: this.scannerId },
        payload
      )
      .subscribe((response) => {
        if (response.success) {
          this.messageService.add({
            severity: 'success',
            summary: 'Deleted',
            detail: 'Consideration deleted successfully',
          });

          this.loadPreviousAssumptions();
        }
      });
  }

  enableEdit(item: any) {
    item.editing = true;
    item.tempValue = item.FieldValue;
  }

  saveEdit(item: any) {
    const payload = {
      fieldName: item.FieldName,
      fieldValue: item.tempValue,
    };

    this.commonService
      .commonApiMethod(
        'assetUrl',
        'POST',
        'inputAssumptions',
        { zoneId: this.zoneId, scannerId: this.scannerId },
        payload
      )
      .subscribe((response) => {
        if (response.success) {
          item.FieldValue = item.tempValue;
          item.editing = false;

          this.messageService.add({
            severity: 'success',
            summary: 'Updated',
            detail: 'Consideration saved successfully',
          });

          this.loadPreviousAssumptions();
        }
      });
  }

  cancelEdit(item: any) {
    item.tempValue = item.FieldValue;
    item.editing = false;
  }
}
