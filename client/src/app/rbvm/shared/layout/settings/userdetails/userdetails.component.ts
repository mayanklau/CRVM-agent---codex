import { Component, Inject } from '@angular/core';
import { CommonService } from '../../../../../services/common.service';
import { LoaderService } from '../../../../../services/loader.service';

import { DOCUMENT } from '@angular/common';

@Component({
  selector: 'app-userdetails',
  templateUrl: './userdetails.component.html',
  styleUrl: './userdetails.component.scss',
})
export class UserdetailsComponent {
  data: any;

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    @Inject(DOCUMENT) public document: any
  ) {}

  ngOnInit(): void {
    this.getUserDetails();
  }

  getUserDetails() {
    this.loaderService.show();
    const id = this.commonService.getItem('id') || '1';
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'getUserDetails', {}, {}, id)
      .subscribe(
        (response: any) => {
          this.data = response.user;
          this.loaderService.hide();
        },
        (error: any) => {
          this.loaderService.hide();
        }
      );
  }
}
