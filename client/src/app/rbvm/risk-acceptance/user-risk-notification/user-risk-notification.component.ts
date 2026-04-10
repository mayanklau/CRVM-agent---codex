import { Component, OnInit } from '@angular/core';
import { MessageService } from 'primeng/api';
import { CommonService } from '../../../services/common.service';
import { LoaderService } from '../../../services/loader.service';

@Component({
  selector: 'app-user-risk-notification',
  templateUrl: './user-risk-notification.component.html',
  styleUrl: './user-risk-notification.component.scss',
})
export class UserRiskNotificationComponent implements OnInit {
  ipList: any = [];
  vulnList: any = [];
  totalRecords: number = 0;
  totalRecordsVuln: number = 0;
  pageNumber: number = 1;
  pageSize: number = 50;
  userId: any;
  selectedStatus: string[] = ['Approved'];

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.userId = this.commonService.getItem('id');
    this.getUserIpList();
    this.getUserVulnList();
  }

  updateFilters() {
    this.getUserIpList();
    this.getUserVulnList();
  }

  getUserIpList() {
    const statusParam = this.selectedStatus;
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', `getIpListByUser`, {
        userid: this.userId,
        status: statusParam,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          if (res.message === 'success') {
            this.ipList = res.result;
            this.totalRecords = res.totalCount;
          } else {
            console.error('Unexpected response message:', res.message);
          }
        },
        (err) => {
          this.loaderService.hide();
          console.error('Error fetching IP list:', err);
        }
      );
  }

  getUserVulnList() {
    const statusParam = this.selectedStatus;
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', `getVulnListByUser`, {
        userid: this.userId,
        status: statusParam,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          if (res.message === 'success') {
            this.vulnList = res.result;
            this.totalRecordsVuln = res.totalCount;
          } else {
            console.error('Unexpected response message:', res.message);
          }
        },
        (err) => {
          this.loaderService.hide();
          console.error('Error fetching IP list:', err);
        }
      );
  }

  onPageChange(event: any, type: 'ip' | 'vuln') {
    if (type === 'ip') {
      this.pageNumber = event.first / event.rows + 1;
      this.pageSize = event.rows;
      this.getUserIpList();
    } else if (type === 'vuln') {
      this.pageNumber = event.first / event.rows + 1;
      this.pageSize = event.rows;
      this.getUserVulnList();
    }
  }
}
