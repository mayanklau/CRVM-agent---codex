import {
  Component,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
} from '@angular/core';
// import { MitreDetailPopupComponent } from '../../mitre-detail-popup/mitre-detail-popup.component';
import { LoaderService } from '../../.././../services/loader.service';
import { CommonService } from '../../../../services/common.service';
import { DialogService } from 'primeng/dynamicdialog';
import { Subscription } from 'rxjs';
import { CrqAttackTtpComponent } from '../crq-attack-ttp/crq-attack-ttp.component';
import { MessageService } from 'primeng/api';
import { withDebugTracing } from '@angular/router';


@Component({
  selector: 'app-crq-mitre-node',
  templateUrl: './crq-mitre-node.component.html',
  styleUrl: './crq-mitre-node.component.scss'
})
export class CrqMitreNodeComponent implements OnInit, OnChanges {
  @Input() data: any = {};
  @Input() chartData: any;
  @Input() expanded: boolean = false;
  expandedNodes: any = {};
  popupData: any;
  toolTipData: any;
  scanner: string = 'tenable';
  threatPopupDetails = [];
  zoneId: number = 1;
  scannerId: number = 1;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  previousScanRefNumber: any;
  technique: any;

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

  getAttackTtpDetails(techniqueName: string, id: string) {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'asscoiatedThreatByAttackId', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        ttpId: id,
      })
      .subscribe(
        (res: any) => {
          this.toolTipData = res?.payload;
          this.threatPopupDetails = res?.payload;
          if (this.threatPopupDetails?.length) {
            this.dialogService.open(CrqAttackTtpComponent, {
              header: techniqueName,
              data: this.threatPopupDetails,
              contentStyle: { overflow: 'auto', width: '33vw' },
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

  hasSLEB(data: any): boolean {
    return data?.sleB > 0;
  }

  formatNumberShort(value: number): string {
      if (value === null || value === undefined || isNaN(value)) return '0';

      const absValue = Math.abs(value);

      if (absValue >= 1_000_000_000) {
        return (value / 1_000_000_000).toFixed(2) + ' B';
      } else if (absValue >= 1_000_000) {
        return (value / 1_000_000).toFixed(2) + ' M';
      } else if (absValue >= 1_000) {
        return (value / 1_000).toFixed(2) + ' K';
      } else {
        return value.toString();
      }
    }

  getSleValue(): string {
    if (this.data?.sleB) {
      return this.formatNumberShort(this.data.sleB);
    } else {
      return '0';
    }
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
