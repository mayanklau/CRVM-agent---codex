import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { DialogService } from 'primeng/dynamicdialog';
import { CommonService } from '../../../services/common.service';
import { LoaderService } from '../../../services/loader.service';
import { AtlasPopupComponent } from '../atlas-popup/atlas-popup.component';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-atlas-node',
  templateUrl: './atlas-node.component.html',
  styleUrl: './atlas-node.component.scss'
})
export class AtlasNodeComponent {
  @Input() data: any = {};
  expandedNodes: any = {};
  counter = 0;
  popupData: any;
  zoneId: number = 1;
  scannerId: number = 1;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  previousScanRefNumber: any;
  private _subscriptions: Subscription[] = [];

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    public dialogService: DialogService,
    private router: Router
  ) {}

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

  isChildAvailable(data: []): boolean {
    return data?.length ? true : false;
  }

  getAvailableChilds(data: []): number {
    return data?.length;
  }

  isExpanded() {
    return this.counter;
  }

  expandCompress(data: any) {
    if (!data.child?.length) {
      return;
    }
    if (this.counter) this.counter--;
    else this.counter++;
    return this.counter;
  }
  
  getAtlasDetails(techniqueName: any) {
    this.loaderService.show();
    this.commonService.commonApiMethod('assetUrl', 'GET', 'atlasTtpByTechniqueName', {zoneId: this.zoneId, scannerId: this.scannerId, atlastechniquename: techniqueName}).subscribe(
      (res: any) => {
        this.loaderService.hide();
        this.popupData = res?.payload;
        console.log("Popup data:",this.popupData);
        this.dialogService.open(AtlasPopupComponent, {
          header: `Technique Name: ${techniqueName}`,
          data: {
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

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
