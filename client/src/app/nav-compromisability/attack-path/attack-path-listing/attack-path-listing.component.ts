import { Component, OnInit } from '@angular/core';
import { DynamicDialogConfig } from 'primeng/dynamicdialog';
import { CommonService } from '../../../services/common.service';
import { LoaderService } from '../../../services/loader.service';

@Component({
  selector: 'app-attack-path-listing',
  templateUrl: './attack-path-listing.component.html',
  styleUrls: ['./attack-path-listing.component.scss'],
})
export class AttackPathListingComponent implements OnInit {
  listData: any[] = [];
  columns: any[] = [];
  loading: boolean = true;

  totalRecords: number = 0;
  pageSize: number = 20;

  private ipAddress: string;
  private type: string;

  private apiMap: any = {
    CWE: 'KgCweList',
    Patch: 'KgPatchList',
    Ransomware: 'KgRansomewareList',
    EPSS: 'KgEPSSList',
    KEV: 'KgKEVList',
    ExploitDB: 'KgExploitDBList',
    Vulnerability: 'vulnerabilityList',
  };
  pageNumber: number = 1;

  constructor(
    private config: DynamicDialogConfig,
    private loaderService: LoaderService,
    private commonService: CommonService
  ) {
    this.ipAddress = this.config.data.ipAddress;
    this.type = this.config.data.nodeType;
  }

  ngOnInit(): void {
    this.initializeColumns();

    if (this.ipAddress && this.type) {
      this.loadPageData();
    } else {
      this.loading = false;
    }
  }

  private initializeColumns(): void {
    this.columns = [
      { field: 'name', header: 'Name' },
      { field: 'severity', header: 'Severity' },
      { field: 'cytwinRiskScore', header: 'Risk Score' },
      { field: 'OccurrenceDate', header: 'Occurrence Date' },
    ];

    if (this.type === 'CWE') {
      this.columns.unshift({ field: 'CWEID', header: 'CWE ID' });
    } else if (this.type === 'Patch') {
      this.columns.push({ field: 'packageName', header: 'Package Name' });
      this.columns.push({ field: 'packageVersion', header: 'Package Version' });
    } else if (this.type === 'EPSS') {
      this.columns.push({
        field: 'environmentScore',
        header: 'Environment Score',
      });
      this.columns.push({
        field: 'scannerVulnerabilityScore',
        header: 'Scanner Score',
      });
      this.columns.push({
        field: 'vulnerabilityDiscoveryScore',
        header: 'Discovery Score',
      });
    }
  }

  loadPageData(): void {
    this.loaderService.show();
    const apiEndpoint = this.apiMap[this.type];
    if (!apiEndpoint) {
      this.loading = false;
      this.loaderService.hide();
      return;
    }

    const requestBody = {
      zoneId: 1,
      scannerId: 1,
      hostip: this.ipAddress,
      pageNumber: this.pageNumber,
      pageSize: this.pageSize,
    };

    this.commonService
      .commonApiMethod('assetUrl', 'GET', apiEndpoint, requestBody)
      .subscribe(
        (response: any) => {
          this.listData = response?.payload ?? [];
          this.totalRecords = response?.netCount ?? 0;
          this.loading = false;
          this.loaderService.hide();
        },
        () => (this.loading = false)
      );
  }

  onPageChange(event: any) {
    let currentPage = this.pageNumber;
    let currentPageSize = this.pageSize;
    this.pageNumber = event.first / event.rows + 1;
    this.pageSize = event.rows;
    if (this.pageNumber !== currentPage || this.pageSize !== currentPageSize) {
      this.loadPageData();
    }
  }
}
