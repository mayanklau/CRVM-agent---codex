import { Component, OnInit } from '@angular/core';
import { LoaderService } from '../../../../services/loader.service';
import { Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { MessageService } from 'primeng/api';
import { CommonService } from '../../../../services/common.service';
import { FormBuilder, FormGroup } from '@angular/forms';
import { DynamicDialogConfig } from 'primeng/dynamicdialog';
import { DynamicDialogRef } from 'primeng/dynamicdialog'; 

import { Subscription } from 'rxjs';

@Component({
  selector: 'app-edit-incident',
  templateUrl: './edit-incident.component.html',
  styleUrl: './edit-incident.component.scss'
})
export class EditIncidentComponent implements OnInit{

  requestForm!: FormGroup;
  departments: any;
  selectedDepartmentId: any;
  priorityd: any;
  propertyName: any;
  statusOptions: any;

  priority = [
    { name: 'High', code: 'High' },
    { name: 'Medium', code: 'Medium' },
    { name: 'Low', code: 'Low' },
    { name: 'Normal', code: 'Normal' },
  ];

  status = [
    { name: 'Open', code: 1 },
    { name: 'Resolved', code: 3 },
    { name: 'UnResolved', code: 4 },
    { name: 'Closed', code: 5 },
    { name: 'On Hold', code: 6 }
  ];

  department = [
    { name: 'IT', code: 3 },
    { name: 'Network', code: 4 },
    { name: 'Security', code: 5 },
    { name: 'Business', code: 1 },
    { name: 'DevOps', code: 2 }
  ];
  zoneId: number = 1;
  scannerId: number = 1;
  previousScanRefNumber: any;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  private _subscriptions: Subscription[] = [];

  constructor(
    private loaderService: LoaderService,
    private router: Router,
    private commonService: CommonService,
    public messageService: MessageService,
    private datePipe: DatePipe,
    private fb: FormBuilder,
    private dialogConfig: DynamicDialogConfig,
    private dialogRef: DynamicDialogRef
  ) {
    const requestData = this.dialogConfig.data.selectedRequest;
    this.requestForm = this.fb.group({
      ticketId: [requestData?.Id],
      subject: [requestData?.subject],
      Priority: [requestData?.Priority],
      RequesterEmailId: [requestData?.RequesterEmailId],
      TechnicianEmailId:[ requestData?.TechnicianEmailId],
      DepartmentId: [requestData?.DepartmentId],
      StatusId: [requestData?.StatusId],
      dueDate: [requestData?.dueDate],
      createdDate:[requestData?.createdDate],
      adminRemarks:[requestData?.AdminRemarks]
    });
  }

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
    this.getDepartmentsInternal();
    this.getPriorityList();
    this.getStatus();
    this._subscriptions.push(zoneScannerSub);
  }

  getDepartmentsInternal() {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'loadDepartmentList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (response) => {
          if (response.success === 'True') {
            this.departments = response.payload.map((dept: any) => ({
              label: dept.DepartmentName,
              value: dept.Id,
            }));
          }
        },
        (error) => {
          console.error('Error fetching departments:', error);
        }
      );
  }

  getPriorityList(): void {
    this.loaderService.show();
    this.commonService
      .commonHttpMethod('GET', 'loadPriorityList', true, {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.priorityd = (res.payload || []).map((item: any) => ({
            name: item.Priority,
            code: item.Priority,
          }));
          this.loaderService.hide();
        },
        (error) => {
          this.loaderService.hide();
        }
      );
  }

  getStatus(): void {
    this.loaderService.show();
    this.commonService
      .commonHttpMethod('GET', 'loadStatusList', true, {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.statusOptions = (res.payload || [])
            .filter((item: any) =>
              item.StatusName === 'Closed' || item.StatusName === 'Rejected'
            )
            .map((item: any) => ({
              name: item.StatusName,
              code: item.StatusId,
            }));

          this.loaderService.hide();
        },
        (error) => {
          this.loaderService.hide();
        }
      );
  }

  updateRequest() {
    if (this.requestForm.valid) {
      const formValue = this.requestForm.value;

      const updatedRequest = {
        ticketId: formValue.ticketId,
        adminRemarks: formValue.adminRemarks,
        statusId: formValue.StatusId,
      };

      this.loaderService.show();
      this.commonService
        .commonApiMethod('assetUrl', 'PUT', 'adminTicketApproval', {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
        }, updatedRequest)
        .subscribe(
          (response: any) => {
            this.loaderService.hide();
            this.messageService.add({
              severity: 'success',
              summary: 'Updated',
              detail: 'Request updated successfully',
            });
            this.dialogRef.close(); 
          },
          (error: any) => {
            this.loaderService.hide();
            console.error('Error updating request', error);
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Failed to update request',
            });
          }
        );
    }
  }
}