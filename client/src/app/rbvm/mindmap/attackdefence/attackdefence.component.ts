import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { CommonService } from '../../../services/common.service';
import { LoaderService } from '../../../services/loader.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-attackdefence',
  templateUrl: './attackdefence.component.html',
  styleUrls: ['./attackdefence.component.scss'],
})
export class AttackdefenceComponent implements OnInit, OnChanges {
  @Input() searchIP!: string;

  attackData: any = [];
  defendData: any = [];
  scanner: string = 'tenable';
  zoneId: number = 1;
  scannerId: number = 1;
  previousScanRefNumber: any;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  private _subscriptions: Subscription[] = [];

  constructor(
    private commonService: CommonService,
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
        this.intializeAttackDefence();
      }
    });
    this._subscriptions.push(zoneScannerSub);
  }

  intializeAttackDefence(){
    this.getAttackIP();
    this.getDefenceIP();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['searchIP'] && changes['searchIP'].currentValue) {
      this.getAttackIP();
      this.getDefenceIP();
    }
  }

  getAttackIP() {
    this.loaderService.show();
    this.commonService.commonApiMethod('assetUrl', 'GET','attackChartbyIP',{zoneId: this.zoneId, scannerId: this.scannerId, hostip: this.searchIP}).subscribe(
      (res: any) => {
        let newArray: any = res?.payload;
        newArray.forEach((element: any) => {
          if (this.attackData.length) {
            let obj = this.attackData.find((ele: any) => {
              return element.tacticName === ele.tacticName;
            });
            if (obj) {
              obj.child.push(element);
            } else {
              const newElement = { ...element, child: [element] };
              this.attackData.push(newElement);
            }
          } else {
            const newElement = { ...element, child: [element] };
            this.attackData.push(newElement);
          }
        });
        this.loaderService.hide();
      },
      (err) => {
        this.loaderService.hide();
      }
    );
  }

  getDefenceIP() {
    this.loaderService.show();
    this.commonService.commonApiMethod('assetUrl', 'GET','defenenceChartbyIP',{zoneId: this.zoneId, scannerId: this.scannerId, hostip: this.searchIP}).subscribe(
      (res: any) => {
        let newArray: any = res?.payload;
        newArray.forEach((element: any) => {
          if (this.defendData.length) {
            let obj = this.defendData.find((ele: any) => {
              return element.tacticName === ele.tacticName;
            });
            if (obj) {
              obj.child.push(element);
            } else {
              const newElement = { ...element, child: [element] };
              this.defendData.push(newElement);
            }
          } else {
            const newElement = { ...element, child: [element] };
            this.defendData.push(newElement);
          }
        });
        this.loaderService.hide();
      },
      (err) => {
        this.loaderService.hide();
      }
    );
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
