import { Component, OnInit } from '@angular/core';
import { CommonService } from '../../../services/common.service';
import { LoaderService } from '../../../services/loader.service';
import { MessageService } from 'primeng/api';
import { RiskRejectPopupComponent } from '../risk-reject-popup/risk-reject-popup.component';
import { DialogService } from 'primeng/dynamicdialog';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-risk-approval',
  templateUrl: './risk-approval.component.html',
  styleUrl: './risk-approval.component.scss',
})
export class RiskApprovalComponent implements OnInit {
  vulnerabilityList: any = [];
  ipList: any = [];
  selectedItems: any[] = [];
  selectedItemsIp: any[] = [];
  activeTab: string = 'IP';
  totalRecords: number = 0;
  totalRecordsVuln: number = 0;
  pageNumber: number = 1;
  pageSize: number = 20;
  scanner: string = 'tenable';
  zoneId: number = 1;
  scannerId: number = 1;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  previousScanRefNumber: any;

  private _subscriptions: Subscription[] = [];

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    private messageService: MessageService,
    public dialogService: DialogService,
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
        this.intializeRiskApproval();
      }
    });
    this._subscriptions.push(zoneScannerSub);
  }

  intializeRiskApproval() {
    this.getIPList();
    this.getVulnerabilityList();
  }

  onTabChange(event: any) {
    this.activeTab = event.index === 0 ? 'IP' : 'Vulnerability';
  }

  transformFieldNames(items: any[]): any[] {
    return items.map((item) => {
      let result: any = {
        Id: item.Id,
        UserId: item.UserId,
        IpAddress: item.IpAddress,
        StartDate: item.StartDate,
        EndDate: item.ExpiryDate,
        Reason: item.Reason,
      };
      if (this.activeTab !== 'IP') {
        result['VulnerabilityTitle'] = item.VulnerabilityTitle;
      }
      return result;
    });
  }

  getIds(items: any[]) {
    const result: any[] = [];
    items.forEach((item) => {
      result.push(item.Id);
    });
    return result;
  }

  getIPList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'getIPsRA', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          if (res.result) {
            this.ipList = res.result;
            this.totalRecords = res.totalCount;
          }
        },
        (err) => {
          this.loaderService.hide();
        },
      );
  }

  getVulnerabilityList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'getVulnerabilityRA', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          if (res.result) {
            this.vulnerabilityList = res.result.reverse();
            this.totalRecordsVuln = res.totalCount;
            console.log('vuln totalcount', this.totalRecordsVuln);
          }
        },
        (err) => {
          this.loaderService.hide();
        },
      );
  }

  reject(isIp = true) {
    this.dialogService
      .open(RiskRejectPopupComponent, {
        header: 'Reject Risks',
        width: '70vw',
        height: '65vh',
        closable: true,
        data: isIp ? this.selectedItemsIp : this.selectedItems,
      })
      .onClose.subscribe((result) => {
        if (result) {
          isIp ? this.getIPList() : this.getVulnerabilityList();
        }
      });
  }

  onSubmitIp(isAccept = true) {
    this.loaderService.show();
    // const transformedItems = ;
    const postData = {
      data: {
        rejected: !isAccept ? this.getIds(this.selectedItemsIp) : [],
        approved: isAccept
          ? this.transformFieldNames(this.selectedItemsIp)
          : [],
      },
    };
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'POST',
        'aprroveRAIp',
        { zoneId: this.zoneId, scannerId: this.scannerId },
        postData,
      )
      .subscribe(
        (res: any) => {
          if (res && res.success) {
            this.messageService.add({
              severity: 'success',
              summary: 'Approved',
              detail: res.message || 'Risk acceptance processed successfully.',
            });
            this.getIPList();
            this.loaderService.hide();
          } else {
            this.messageService.add({
              severity: 'warning',
              summary: 'Some Error Occured',
              detail:
                res.message ||
                'An error occurred while processing the request.',
            });
            this.loaderService.hide();
          }
        },
        (err) => {
          this.loaderService.hide();
          this.messageService.add({
            severity: 'warning',
            summary: 'Some Error Occured',
            detail:
              err.message || 'An error occurred while processing the request.',
          });
        },
      );
  }

  onSubmitVulnerability(isAccept = true) {
    this.loaderService.show();
    const postData = {
      data: {
        rejected: !isAccept ? this.getIds(this.selectedItems) : [],
        approved: isAccept ? this.transformFieldNames(this.selectedItems) : [],
      },
    };
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'POST',
        'aprroveRAVulnerability',
        { zoneId: this.zoneId, scannerId: this.scannerId },
        postData,
      )
      .subscribe(
        (res: any) => {
          if (res && res.success) {
            this.messageService.add({
              severity: 'success',
              summary: 'Approved',
              detail: '',
            });
            this.getVulnerabilityList();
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
        },
      );
  }

  onPageChange(event: any) {
    this.pageNumber = event.first / event.rows + 1;
    this.pageSize = event.rows;
    this.getVulnerabilityList();
    this.getIPList();
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
