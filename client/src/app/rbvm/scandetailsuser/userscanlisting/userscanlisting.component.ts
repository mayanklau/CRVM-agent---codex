import { Component, OnInit } from '@angular/core';
import { DynamicDialogConfig } from 'primeng/dynamicdialog';
import { CommonService } from '../../../services/common.service'; 
import { MessageService } from 'primeng/api'; 
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-userscanlisting',
  templateUrl: './userscanlisting.component.html',
  styleUrls: ['./userscanlisting.component.scss'],
  providers: [MessageService], 
})
export class UserscanlistingComponent implements OnInit {
  vulnerabilities: any[] = [];
  feedID: string = ''; 
  userId: string = ''; 
  zoneId: number = 1;
  scannerId: number = 1;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  previousScanRefNumber: any;
  private _subscriptions: Subscription[] = [];

  constructor(
    public config: DynamicDialogConfig,
    private commonService: CommonService, 
    private messageService: MessageService 
  ) {}

  ngOnInit(): void {
    this.feedID = this.config.data.feedID; 
    this.userId = this.config.data.userId;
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
        this.fetchUserScanDetails();
      }
    });
    this._subscriptions.push(zoneScannerSub);
  }

  fetchUserScanDetails(): void {
    if (!this.userId || !this.feedID) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'User ID or Feed ID not found. Unable to load scan details.',
      });
      return;
    }

    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'scannerUserData', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        userId: this.userId,
        feedid: this.feedID,
      })
      .subscribe(
        (response: any) => {
          if (response.success === 'True') {
            this.vulnerabilities = response.payload.map((item: any) => ({
              Id: item.Id,
              feedID: item.feedID,
              cveID: item.cveID,
              name: item.name,
              severity: item.severity,
              synopsis: item.synopsis,
              requesterEmail: item.userEmailID,
              ingestionMode: item.Method,
              createdDate: item.createdDate,
            }));
          } else {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Failed to load scan details',
            });
          }
        },
        (error: any) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error fetching scan details',
          });
        }
      );
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
