import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonService } from '../../../../../services/common.service';
import { LoaderService } from '../../../../../services/loader.service';

@Component({
  selector: 'app-licensedetail',
  templateUrl: './licensedetail.component.html',
  styleUrl: './licensedetail.component.scss'
})
export class LicensedetailComponent implements OnInit{
  data: any;
  constructor(
    private router: Router,
    private commonService: CommonService,
    private loaderService: LoaderService,
    private cdRef: ChangeDetectorRef
  ) {}
  ngOnInit(): void {
    this.getLicenseInfo();
  }

  getLicenseInfo() {
    this.loaderService.show();
    this.commonService.commonApiMethod('assetUrl', 'GET', 'licenseDetails').subscribe(
      (response: any) => {
        this.data = response.result[0];
        this.loaderService.hide();
      },
      (error: any) => {
        console.error('Error loading hardware data', error);
        this.loaderService.hide();
      }
    );
  }
}
