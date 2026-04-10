import { Component, OnInit } from '@angular/core';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { LoaderService } from '../../../services/loader.service';
import { CommonService } from '../../../services/common.service';

@Component({
  selector: 'app-attackttp-popup',
  templateUrl: './attackttp-popup.component.html',
  styleUrl: './attackttp-popup.component.scss',
})
export class AttackttpPopupComponent implements OnInit {
  cveData: any = [];
  showSidebar = false;
  cveId = '';
  cveDetails: any;
  display: boolean = false;

  constructor(
    private config: DynamicDialogConfig,
    private loaderService: LoaderService,
    private dialogRef: DynamicDialogRef,
    public commonService: CommonService
  ) {}

  ngOnInit(): void {
    this.cveData = this.config.data;
  }

  openDialogLink(cve: string) {
    this.cveId = cve;
    this.display = true;
  }

  goToLink() {
    let linkToNavigate = `https://nvd.nist.gov/vuln/detail/${this.cveId}`;
    window.open(linkToNavigate, '_blank');
    this.closeDialogLink();
  }

  closeDialogLink() {
    this.display = false;
  }

  getCveDetails(cve: string) {
    this.cveId = cve;
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'cveDetails', {
        scanner: 'grype',
        cveid: this.cveId,
      })
      .subscribe(
        (res: any) => {
          this.cveDetails = res?.payload[0];
          this.loaderService.hide();
          this.showSidebar = true;
        },
        (err) => {
          this.loaderService.hide();
        }
      );
  }
}
