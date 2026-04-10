import { LoaderService } from '../../../services/loader.service';
import { Component, Input, OnInit } from '@angular/core';
import { CommonService } from '../../../services/common.service';
import { DialogService } from 'primeng/dynamicdialog';
import { DefenceDetailPopupComponent } from '../../defence-detail-popup/defence-detail-popup.component';
import { Subscription } from 'rxjs';
import { AttackttpPopupComponent } from '../../attack-mitre/attackttp-popup/attackttp-popup.component';

@Component({
  selector: 'app-defend-node',
  templateUrl: './defend-node.component.html',
  styleUrl: './defend-node.component.scss',
})
export class DefendNodeComponent implements OnInit {
  @Input() data: any = {};
  @Input() associatedIPCounts: any;
  popupData: any;
  toolTipData: any;
  scanner: string = 'tenable';
  cvePopupDetails: any;
  zoneId: number = 1;
  scannerId: number = 1;
  previousScanRefNumber: any;
  previousZoneId: number = 1;
  previousScannerId: number = 1;

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    public dialogService: DialogService
  ) {}

  private _subscriptions: Subscription[] = [];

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
    this._subscriptions.push(zoneScannerSub);
  }

  getDefenceDetails(techniqueID: any) {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'defendDetailsByTechniqueId', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        defendtechniqueid: techniqueID,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.popupData = res.payload;
          this.dialogService.open(DefenceDetailPopupComponent, {
            header: `Defend MITRE -Technique ID: ${techniqueID}`,
            data: {
              type: 'defenceDetails',
              details: this.popupData,
            },
            width: '75vw',
            contentStyle: { overflow: 'auto' },
            breakpoints: {
              '960px': '75vw',
              '640px': '90vw',
            },
          });
        },
        (error) => {
          this.loaderService.hide();
        }
      );
  }

  getDefendDetails(techniqueName: string, id: string) {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'associatedIpByDefendId', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        defendtechniqueid: id,
      })
      .subscribe((res: any) => {
        this.loaderService.hide();
        this.toolTipData = res?.payload;
        this.cvePopupDetails = res?.payload;
        this.dialogService.open(AttackttpPopupComponent, {
          header: techniqueName,
          data: this.cvePopupDetails,
          width: '30vw',
          contentStyle: { overflow: 'auto' },
          breakpoints: {
            '960px': '75vw',
            '640px': '90vw',
          },
        });
      });
  }

  getIPAssociatedCount(id: string) {
    return this.associatedIPCounts[id];
  }

  getAssociatedIPs(id: string) {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'associatedIpByDefendId', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        defendtechniqueid: id,
      })
      .subscribe((res: any) => {
        this.toolTipData = res?.payload;
        this.cvePopupDetails = res?.payload;
      });
  }

  isChildAvailable(data: []): boolean {
    return data?.length ? true : false;
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
