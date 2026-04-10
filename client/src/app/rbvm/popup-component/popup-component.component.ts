import { DatePipe } from '@angular/common';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonService } from '../../services/common.service';
import { LoaderService } from '../../services/loader.service';
import { ToastService } from '../../services/toast.service';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { MessageService } from 'primeng/api';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-popup-component',
  templateUrl: './popup-component.component.html',
  styleUrls: ['./popup-component.component.scss'],
})
export class PopupComponentComponent implements OnInit {
  @Output() selectedData = new EventEmitter<any>();
  popupForm!: FormGroup;
  selectedPatches: any[];
  sited: any;
  groupd: any;
  techniciand: any;
  departments: any[] = [];
  priority: any[] = [];
  technicians: any[] = [];
  email: any;
  buttonDisabled = false;
  loading: boolean = false;
  zoneId: number = 1;
  scannerId: number = 1;
  previousScanRefNumber: any;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  private _subscriptions: Subscription[] = [];

  constructor(
    private fb: FormBuilder,
    private loaderService: LoaderService,
    private commonService: CommonService,
    private config: DynamicDialogConfig,
    private datePipe: DatePipe,
    private toastService: ToastService,
    private router: Router,
    private messageService: MessageService,
    private dialogRef: DynamicDialogRef
  ) {
    this.selectedPatches = this.config.data.selectedPatches;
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
        this.intializePopup();
      }
    });
    this._subscriptions.push(zoneScannerSub);
  }

  intializePopup() {
    this.createForm();
    this.getSiteData();
    this.getUserDetails();
    this.getPriorityList();
    this.getDepartmentsInternal();
  }

  createForm() {
    this.popupForm = this.fb.group({
      request_type: ['Incident'],
      description: ['second request should be resolved asap'],
      status: ['Open'],
      mode: ['E-Mail'],
      level: ['Tier 1'],
      impact: ['Affects Business'],
      impact_details: ['Impact on business'],
      urgency: ['Low'],
      priority: [''],
      subject: [''],
      requester: [''],
      requester_email: [''],
      site: ['Base Site'],
      group: [''],
      technician: [''],
      email_ids_to_notify: [''],
      category: ['Desktop Hardware'],
      resolution: ['Not provided'],
      remarks: [''],
    });
  }

  getSiteData() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('rbvmURL', 'GET', 'siteData', {}, {}, '')
      .subscribe((res: any) => {
        this.sited = res?.result;
        this.loaderService.hide();
      });
  }

  getgroupData(siteID: any) {
    if (!siteID) {
      this.loaderService.hide();
      return;
    }
    this.loaderService.show();
    this.commonService
      .commonApiMethod('rbvmURL', 'GET', 'groupData', {}, {}, siteID)
      .subscribe({
        next: (res: any) => {
          this.groupd = res?.result;
          this.loaderService.hide();
        },
        error: (err) => {
          this.loaderService.hide();
        },
      });
  }

  getPriorityList(): void {
    this.loaderService.show();
    this.commonService
      .commonHttpMethod('GET', 'loadPriorityList', true, {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (response) => {
          if (response.success === 'True') {
            this.priority = response.payload.map((priority: any) => ({
              label: priority.Priority,
              value: priority.Priority,
            }));
          }
        },
        (error) => {
          console.error('Error fetching departments:', error);
        }
      );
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

  getTechniciansInternal(departmentId: string) {
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'GET',
        'getTechnicianList',
        {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
        },
        {},
        departmentId
      )
      .subscribe(
        (response) => {
          if (response.success === true) {
            this.technicians = response.payload.map((tech: any) => ({
              label: tech.Name,
              value: tech.TechnicianEmail,
            }));
          }
        },
        (error) => {
          console.error('Error fetching technicians:', error);
        }
      );
  }

  OnDepartmentChange(departmentId: any) {
    this.getTechniciansInternal(departmentId);
  }

  gettechnicianData(technicianID: any) {
    if (!technicianID) {
      this.loaderService.hide();
      console.warn('No technicianID provided');
      return;
    }

    this.loaderService.show();

    this.commonService
      .commonApiMethod('rbvmURL', 'GET', 'technicianData', {}, {}, technicianID)
      .subscribe({
        next: (res: any) => {
          this.techniciand = res?.result;
          this.loaderService.hide();
        },
        error: (err) => {
          this.loaderService.hide();
          console.error('getTechnicianData error:', err);
        },
      });
  }

  getUserDetails() {
    this.loaderService.show();
    const id = this.commonService.getItem('id');

    if (!id) {
      this.loaderService.hide();
      return;
    }

    this.commonService
      .commonHttpMethod('GET', 'getUserDetails', true, {}, {}, id)
      .subscribe(
        (response: any) => {
          this.email = response.user.EmailId;
          this.loaderService.hide();
        },
        (error: any) => {
          this.loaderService.hide();
        }
      );
  }

  OnSiteChange(event: any) {
    this.getgroupData(event.id);
  }

  OnGroupChange(technicianID: any) {
    this.getTechniciansInternal(technicianID.Id);
  }

  closePopup() {
    this.dialogRef.close();
  }

  go() {
    this.buttonDisabled = true;
    this.loaderService.show();

    if (this.popupForm.valid) {

      const userEmail = this.email;

      const assets = this.selectedPatches
      .filter(patch => (patch.hostIp || patch.IpAddress) && (patch.cveId || patch.name))
      .map(patch => ({
        IpAddress: patch.hostIp ?? patch.IpAddress ?? null,
        vulnerability: patch.cveId ?? patch.name ?? null
      }));

      const selectedGroupId = this.popupForm.value.group;
      const selectedGroup = this.departments.find(
        (dept) => dept.value === selectedGroupId
      )?.label;

      const internalRequests = {
        request: {
          subject: this.popupForm.value.subject,
          requester: { email_id: userEmail },
          group: {
            name: selectedGroup ? selectedGroup : '',
            id: this.popupForm.value.group,
          },
          technician: { email_id: this.popupForm.value.technician },
          asset: assets,
          priority: { name : this.popupForm.value.priority },
          remarks: this.popupForm.value.remarks,
        },
      };

      this.commonService
        .commonApiMethod(
          'assetUrl',
          'POST',
          'sendInternalBulkTicketRequest',
          { zoneId: this.zoneId, scannerId: this.scannerId },
          internalRequests
        )
        .subscribe(
          (internalResponse: any) => {
              this.loaderService.hide();
              if (internalResponse && internalResponse.message?.trim() === 'Bulk request created successfully') {
              this.messageService.add({
                key: 'exportToast',
                severity: 'success',
                summary: 'Tickets Created Successfully',
                detail:
                  'Internal Ticket created successfully',
              });
              this.dialogRef.close('Ticket created successfully!');
            } 
          },
          (error) => {
            this.messageService.add({
              key: 'exportToast',
              severity: 'error',
              summary: 'Error',
              detail: 'Failed to create internal ticket',
            });
          }
        );
    } else {
      this.loaderService.hide();
      this.buttonDisabled = false;
    }
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
