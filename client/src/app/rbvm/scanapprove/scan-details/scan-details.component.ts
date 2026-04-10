import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DynamicDialogConfig } from 'primeng/dynamicdialog';
import { CommonService } from '../../../services/common.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-scan-details',
  templateUrl: './scan-details.component.html',
  styleUrls: ['./scan-details.component.scss'],
})
export class ScanDetailsComponent implements OnInit {
  vulnerabilities: any[] = [];
  zoneId: number = 1;
  scannerId: number = 1;
  previousScanRefNumber: any;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  totalRecords: any;
  pageNumber: number = 1;
  pageSize: number = 20;
  scanRefNumber: any;
  private _subscriptions: Subscription[] = [];

  constructor(
    public config: DynamicDialogConfig,
    private commonService: CommonService,
    private cdRef: ChangeDetectorRef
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
        this.intializeScanDetails();
      }
    });
    this._subscriptions.push(zoneScannerSub);
  }

  intializeScanDetails() {
    this.scanRefNumber = this.config.data; 
    this.detailsOfScan(this.scanRefNumber);
  }

  detailsOfScan(scanRefNumber: any) {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'previewDataForApproval', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        scannerRef: scanRefNumber,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize
      })
      .subscribe(
        (response: any) => {
          if (response.success === true && response.payload) {
            this.vulnerabilities = response.payload;
            this.totalRecords = response.netCount;
          } else {
            console.error(
              'Error fetching approved vulnerabilities:',
              response.message
            );
          }
        },
        (error) => {
          console.error('Error fetching approved vulnerabilities:', error);
        }
      );
  }

  onPageChange(event: any) {
    this.pageNumber = event.first / event.rows + 1;
    this.pageSize = event.rows;
    this.detailsOfScan(this.scanRefNumber);
  }

  onSelectionChange(event: any): void {
    this.cdRef.detectChanges();
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
