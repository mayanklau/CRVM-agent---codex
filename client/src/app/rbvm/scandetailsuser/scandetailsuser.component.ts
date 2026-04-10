import { Component, OnInit } from '@angular/core';
import { DialogService } from 'primeng/dynamicdialog';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { UserscanlistingComponent } from './userscanlisting/userscanlisting.component';
import { MessageService } from 'primeng/api';
import { CommonService } from '../../services/common.service'; // Import CommonService
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-scandetailsuser',
  templateUrl: './scandetailsuser.component.html',
  styleUrls: ['./scandetailsuser.component.scss'],
  providers: [DialogService, MessageService],
})
export class ScandetailsuserComponent implements OnInit {
  userScans: any[] = [];
  ref?: DynamicDialogRef;
  loading: boolean = false;
  roleId: string = '';
  isAdmin: boolean = false;
  isSystemAdmin: boolean = false;
  zoneId: number = 1;
  scannerId: number = 1;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  previousScanRefNumber: any;
  private _subscriptions: Subscription[] = [];

  constructor(
    public dialogService: DialogService,
    private messageService: MessageService,
    private commonService: CommonService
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
        this.getUserDetailsAndFetchScans();
      }
    });
    this._subscriptions.push(zoneScannerSub);
  }

  getUserDetailsAndFetchScans(): void {
    const id = this.commonService.getItem('id') ?? undefined;

    if (!id) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'User ID not found',
      });
      this.fetchUserScans();
      return;
    }

    this.commonService
      .commonApiMethod('assetURL','GET', 'user', {}, {}, id)
      .subscribe({
        next: (res) => {
          if (res?.result[0].RoleId) {
            this.roleId = res.result[0].RoleId.toString();
            if (this.roleId === '1') {
              this.isAdmin = true;
            } else if (this.roleId === '9') {
              this.isSystemAdmin = true;
            }
            this.fetchUserScans();
          } else {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'RoleId not found in user details',
            });
          }
        },
        error: (error) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to fetch user details',
          });
          this.fetchUserScans();
        },
      });
  }

  fetchUserScans(): void {
    if (!this.roleId) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'User ID not found. Unable to load scans.',
      });
      return;
    }
    this.loading = true;
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'scannerUserList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        userId: this.roleId,
      })
      .subscribe(
        (response: any) => {
          this.loading = false;
          if (response.success === 'True') {
            this.userScans = response.payload.map((item: any) => ({
              zoneNumber: item.Zone,
              dateOfScan: item.feededDate,
              requestId: item.feedID,
              requesterEmail: item.userEmailID,
              scanner: item.Scanner,
              status: item.status || 'Unknown',
            }));
          } else {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Failed to load user scans',
            });
          }
        },
        (error) => {
          this.loading = false;
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error fetching user scans',
          });
        }
      );
  }

  showScanDetails(scan: any): void {
    const feedID = scan.requestId;
    this.ref = this.dialogService.open(UserscanlistingComponent, {
      header: 'Scan Details',
      width: '70%',
      data: {
        feedID: feedID,
        userId: this.roleId,
      },
    });
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
