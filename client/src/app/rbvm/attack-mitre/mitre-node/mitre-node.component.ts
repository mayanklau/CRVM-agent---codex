import {
  Component,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
} from '@angular/core';
import { MitreDetailPopupComponent } from '../../mitre-detail-popup/mitre-detail-popup.component';
import { LoaderService } from '../../../services/loader.service';
import { CommonService } from '../../../services/common.service';
import { DialogService } from 'primeng/dynamicdialog';
import { Subscription } from 'rxjs';
import { AttackttpPopupComponent } from '../attackttp-popup/attackttp-popup.component';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-mitre-node',
  templateUrl: './mitre-node.component.html',
  styleUrl: './mitre-node.component.scss',
})
export class MitreNodeComponent implements OnInit, OnChanges {
  @Input() data: any = {};
  @Input() associatedIPCounts: any;
  @Input() expanded: boolean = false;
  expandedNodes: any = {};
  popupData: any;
  toolTipData: any;
  scanner: string = 'tenable';
  cvePopupDetails = [];
  zoneId: number = 1;
  scannerId: number = 1;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  previousScanRefNumber: any;

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    public dialogService: DialogService,
    private messageService: MessageService
  ) {}

  private _subscriptions: Subscription[] = [];

  public ngOnInit(): void {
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

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['expanded'] && changes['expanded'].currentValue !== undefined) {
      this.expanded = changes['expanded'].currentValue;
    }
  }

  isChildAvailable(data: []): boolean {
    return data?.length ? true : false;
  }

  getAvailableChilds(data: []): number {
    return data?.length;
  }

  isExpanded() {
    return this.expanded;
  }

  expandCompress(data: any) {
    if (!data.child?.length) {
      return;
    }
    if (this.expanded) {
      this.expanded = false;
      return false;
    } else {
      this.expanded = true;
      return true;
    }
  }

  getMitreDetails(techniqueName: any) {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'attackDetailsByTechniqueName', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        attacktechniquename: techniqueName,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.popupData = res.payload;
          this.dialogService.open(MitreDetailPopupComponent, {
            header: `Attack MITRE - Technique Name: ${techniqueName}`,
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
        (error: any) => {
          this.loaderService.hide();
        }
      );
  }

  getAttackTtpDetails(techniqueName: string, id: string) {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'associatedIpByAttackId', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        attacktechniqueid: id,
      })
      .subscribe(
        (res: any) => {
          this.toolTipData = res?.payload;
          this.cvePopupDetails = res?.payload;
          if (this.cvePopupDetails?.length) {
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
          } else {
            this.messageService.add({
              severity: 'warning',
              summary: 'Error',
              detail: 'Unable to fetch Vulnerability Details',
            });
          }
        },
        (err) => {
          this.messageService.add({
            severity: 'warning',
            summary: 'Error',
            detail: 'Unable to fetch Vulnerability Details',
          });
        }
      );
  }

  getIPAssociatedCount(id: string) {
    return this.associatedIPCounts[id];
  }

  // Removed Tooltip code
  getAssociatedIPs(id: string) {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'associatedIpByAttackId', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        attacktechniqueid: id,
      })
      .subscribe((res: any) => {
        this.toolTipData = res?.payload;
        this.cvePopupDetails = res?.payload;
      });
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
