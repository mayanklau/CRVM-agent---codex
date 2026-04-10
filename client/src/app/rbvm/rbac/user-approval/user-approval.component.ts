import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { MessageService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { CommonService } from '../../../services/common.service';
import { LoaderService } from '../../../services/loader.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-user-approval',
  templateUrl: './user-approval.component.html',
  styleUrl: './user-approval.component.scss',
})
export class UserApprovalComponent implements OnInit {
  selectedUsers: any[] = [];
  filteredUsers: any[] = [];
  usersList: any = [];
  pageNumber: number = 1;
  pageSize: number = 50;
  totalRecords: number = 0;
  scanner: string = 'tenable';
  zoneId: number = 1;
  scannerId: number = 1;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  previousScanRefNumber: any;

  private _subscriptions: Subscription[] = [];

  statusOptions = [
    { label: 'Pending For Approval', value: 'ForApproval' },
    { label: 'Rejected', value: 'Rejected' },
    { label: 'Approved', value: 'Approved' },
  ];

  selectedStatus = this.statusOptions[0];

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    private messageService: MessageService,
    public dialogService: DialogService,
    private cdr: ChangeDetectorRef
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
        this.getUsersForApproval();
      }
    });
    this._subscriptions.push(zoneScannerSub);
  }

  getUsersForApproval() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'user', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          if (res.result) {
            this.usersList = res.result;
            this.totalRecords = res.payload;
            this.filterUsersByStatus();
            this.loaderService.hide();
          }
        },
        (err) => {
          this.loaderService.hide();
        }
      );
  }

  onApproveUser() {
    if (this.selectedUsers.length === 0) return;
    this.loaderService.show();
    const postData = {
      userIds: this.selectedUsers.map((user) => user.Id),
    };
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'PUT',
        'approveUser',
        { zoneId: this.zoneId, scannerId: this.scannerId },
        postData
      )
      .subscribe(
        (res: any) => {
          if (res && res.message === 'Users approved successfully') {
            this.messageService.add({
              severity: 'success',
              summary: 'Approved',
              detail: 'Users approved successfully',
            });
            this.getUsersForApproval();
            this.loaderService.hide();
          } else {
            this.getUsersForApproval();
            // this.messageService.add({
            //   severity: 'warning',
            //   summary: 'Some Error Occured',
            //   detail: '',
            // });
            this.loaderService.hide();
          }
        },
        (err) => {
          this.loaderService.hide();
          // this.messageService.add({
          //   severity: 'warning',
          //   summary: 'Some Error Occured',
          //   detail: '',
          // });
        }
      );
    this.selectedUsers = [];
  }

  onRejectUser() {
    if (this.selectedUsers.length === 0) return;
    this.loaderService.show();
    const postData = {
      userIds: this.selectedUsers.map((user) => user.Id),
    };
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'PUT',
        'rejectUser',
        { zoneId: this.zoneId, scannerId: this.scannerId },
        postData
      )
      .subscribe(
        (res: any) => {
          if (res && res.message === 'Users rejected successfully') {
            this.messageService.add({
              severity: 'info',
              summary: 'Rejected',
              detail: 'Users rejected successfully',
            });
            this.getUsersForApproval();
            this.loaderService.hide();
          } else {
            this.messageService.add({
              severity: 'warning',
              summary: 'Some Error Occured',
              detail: '',
            });
            this.loaderService.hide();
          }
        },
        (err) => {
          this.loaderService.hide();
          this.messageService.add({
            severity: 'warning',
            summary: 'Some Error Occured',
            detail: '',
          });
        }
      );
    this.selectedUsers = [];
  }

  filterUsersByStatus() {
    const selectedLabel = this.selectedStatus?.value || '';

    if (selectedLabel === 'ForApproval') {
      this.filteredUsers = this.usersList.filter(
        (user: any) =>
          user.IsPending === 1 && user.IsApproved === 0 && user.IsRejected === 0
      );
    } else if (selectedLabel === 'Rejected') {
      this.filteredUsers = this.usersList.filter(
        (user: any) => user.IsRejected === 1
      );
    } else if (selectedLabel === 'Approved') {
      this.filteredUsers = this.usersList.filter(
        (user: any) => user.IsApproved === 1 && user.IsRejected === 0
      );
    } else {
      this.filteredUsers = [...this.usersList];
    }
    this.totalRecords = this.filteredUsers.length;
    this.cdr.detectChanges();
  }

  onPageChange(event: any) {
    this.pageNumber = event.first / event.rows + 1;
    this.pageSize = event.rows;
    this.getUsersForApproval();
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }
}