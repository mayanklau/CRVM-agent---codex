import { Component, OnInit } from '@angular/core';
import { DialogService } from 'primeng/dynamicdialog';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { ScanDetailsComponent } from './scan-details/scan-details.component';
import { CommonService } from '../../services/common.service';
import { MessageService } from 'primeng/api';
import { LoaderService } from '../../services/loader.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-scanapprove',
  templateUrl: './scanapprove.component.html',
  styleUrls: ['./scanapprove.component.scss'],
  providers: [DialogService, MessageService],
})
export class ScanapproveComponent implements OnInit {
  pendingScans: any[] = [];
  approvedScans: any[] = [];
  ref?: DynamicDialogRef;
  zoneId: number = 1;
  scannerId: number = 1;
  previousScanRefNumber: any;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  private _subscriptions: Subscription[] = [];

  constructor(
    public dialogService: DialogService,
    private commonService: CommonService,
    private messageService: MessageService,
    private loaderService: LoaderService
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
        this.intializeScanApprove();
      }
    });
    this._subscriptions.push(zoneScannerSub);
  }

  intializeScanApprove() {
    this.getPendingScanFeedList();
    this.getApprovedScanFeedList();
  }

  getPendingScanFeedList(): void {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'pendingScanFeedList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        type: 'create',
      })
      .subscribe(
        (response: any) => {
          if (response.success == true) { 
            this.pendingScans = response.payload.map((item: any) => ({
              zoneNumber: item.ZoneId,
              dateOfScan: item.OccurrenceDate,
              requestId: item.ScanRefNumber,
              requesterEmail: item.EmailId,
              scanner: item.ScannerName,
              scannerId: item.ScannerId,
              rejected: false,
              loading: false,
            }));
          } else {
            console.error('Failed to fetch pending scan feed list');
          }
        },
        (error) => {
          console.error('Error fetching pending scan feed list:', error);
        }
      );
  }
  

  getApprovedScanFeedList(): void {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'approvedDataFeed', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        type: 'approve',
      })
      .subscribe(
        (response: any) => {
          if (response.success == true) {
            this.approvedScans = response.payload.map((item: any) => ({
              zoneNumber: item.ZoneId,
              dateOfScan: item.OccurrenceDate,
              dateOfApproval: item.OccurrenceDate,
              requestId: item.ScanRefNumber,
              requesterEmail: item.EmailId,
              scanner: item.ScannerName,
              scannerId: item.ScannerId,
              loading: false, 
            }));
          } else {
            console.error('Failed to fetch approved scan feed list');
          }
        },
        (error) => {
          console.error('Error fetching approved scan feed list:', error);
        }
      );
  }

  approveScan(scan: any): void {
    scan.loading = true;
    const zoneId = scan.zoneNumber;
    const scannerId = scan.scannerId;
    const scanRefNumber = scan.requestId;
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'scannerAcceptance', {
        zoneId: zoneId,
        scannerId: scannerId,
        type: 'approve',
        scannerRef: scanRefNumber,
      })
      .subscribe(
        (response: any) => {
          scan.loading = false;
          if (response && response.success === 'True') {
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: response.message,
            });
            this.pendingScans = this.pendingScans.filter(
              (s) => s.requestId !== scan.requestId
            );
            this.getApprovedScanFeedList();
            this.commonService.commonApiMethod('assetUrl', 'GET', 'workflowAutomation', {zoneId: zoneId, scannerId: scannerId}).subscribe((res) => {});
          } else {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: response.message || 'Failed to approve scan',
            });
          }
        },
        (error) => {
          scan.loading = false;
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error approving scan',
          });
          console.error('Error approving scan:', error);
        }
      );
  }

  rejectScan(scan: any): void {
    scan.loading = true;
    const zoneId = scan.zoneNumber;
    const scannerId = scan.scannerId;
    const scanRefNumber = scan.requestId;
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'scannerAcceptance', {
        zoneId: zoneId,
        scannerId: scannerId,
        type: 'reject',
        scannerRef: scanRefNumber,
      })
      .subscribe(
        (response: any) => {
          scan.loading = false; 
          if (response && response.success === 'True') {
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: response.message, 
            });
            scan.rejected = true; 
          } else {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: response.message || 'Failed to reject scan',
            });
          }
        },
        (error) => {
          scan.loading = false;
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error rejecting scan',
          });
          console.error('Error rejecting scan:', error);
        }
      );
  }
  
  showDetailsforScan(scan: any) {
    const scanRefNumber = scan.requestId;
    this.dialogService.open(ScanDetailsComponent, {
      header: 'Vulnerability Details',
      width: '70%',
      closable: true,
      data: scanRefNumber,
    });
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
