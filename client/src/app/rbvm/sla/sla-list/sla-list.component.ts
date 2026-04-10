import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DynamicDialogConfig } from 'primeng/dynamicdialog';
import { CommonService } from '../../../services/common.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-sla-list',
  templateUrl: './sla-list.component.html',
  styleUrl: './sla-list.component.scss'
})
export class SlaListComponent implements OnInit {

  details: any;
  totalRecords: any;
  pageNumber: number = 1;
  pageSize: number = 20;

  constructor(
    public config: DynamicDialogConfig,
    private commonService: CommonService,
    private cdRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.getDetails();
  }

  getDetails() {
    this.details = this.config.data.details;
    this.totalRecords = this.config.data.totalRecords;
  }

  onPageChange(event: any) {
    let currentPage = this.pageNumber;
    let currentPageSize = this.pageSize;
    this.pageNumber = event.first / event.rows + 1;
    this.pageSize = event.rows;
    if (this.pageNumber !== currentPage || this.pageSize !== currentPageSize) {
      this.getDetails();
    }
  }

}
