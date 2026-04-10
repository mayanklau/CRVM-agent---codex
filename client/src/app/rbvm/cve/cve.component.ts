import { Component, Input, OnInit } from '@angular/core';
import { CommonService } from '../../services/common.service';
import { ActivatedRoute, Router } from '@angular/router';
import { LoaderService } from '../../services/loader.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-cve',
  templateUrl: './cve.component.html',
  styleUrl: './cve.component.scss',
})
export class CveComponent implements OnInit {
  @Input() cveId!: string;
  @Input() cveDetails: any;
  listData: any;
  hostcvedata: any;
  affectedIps: string[] = [];
  scanner: string = 'tenable';
  zoneId: number = 1;
  scannerId: number = 1;
  previousScanRefNumber: any;
  previousZoneId: number = 1;
  previousScannerId: number = 1;

  constructor(
    private commonService: CommonService,
    private route: ActivatedRoute,
    private loaderService: LoaderService,
    private router: Router
  )  
  {}

  private _subscriptions: Subscription[] = [];
  
  public ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const newCveId = params['cveId'];

      if (newCveId && newCveId !== this.cveId) {
        this.cveId = newCveId;

        this.cveDetails = null;
        this.affectedIps = [];

        this.getCveDetails();
      }
    });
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

  getCveDetails() {
    this.loaderService.show();
    this.commonService.commonApiMethod('assetUrl', 'GET','cveDetails', 
      { 
        scannerId: this.scannerId, 
        zoneId: this.zoneId,
        cveid: this.cveId
      }
    ).subscribe(
      (res: any) => {
        this.cveDetails = res.payload?.[0];
        this.affectedIps = this.cveDetails?.AffectedAssets
          ?.split(',')
          .map((ip:any) => ip.trim());
        this.loaderService.hide();
      },
      (err) => {
        this.loaderService.hide();
      }
    );
  }

  getClass(value: number): string {
    if (value <= 2.5) {
      return 'low';
    } else if (value <= 5) {
      return 'moderate';
    } else if (value <= 7.5) {
      return 'high';
    } else {
      return 'very-high';
    }
  }

}
