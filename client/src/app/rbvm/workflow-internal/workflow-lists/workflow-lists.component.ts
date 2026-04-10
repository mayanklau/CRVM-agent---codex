import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonService } from '../../../services/common.service';
import { LoaderService } from '../../../services/loader.service';

@Component({
  selector: 'app-workflow-lists',
  templateUrl: './workflow-lists.component.html',
  styleUrls: ['./workflow-lists.component.scss'],
})
export class WorkflowListsComponent implements OnInit {
  priority: string | null = null;
  status: string | null = null;
  departmentId: string | null = null;
  tickets: any[] = [];
  isLoading: boolean = false;
  zoneId: number = 1;
  scannerId: number = 1;
  pageNumber: number = 1;
  pageSize: number = 20;
  totalRecords: number = 0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private commonService: CommonService,
    private loaderService: LoaderService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      this.priority = params.get('priority');
      this.status = params.get('status');
      this.departmentId = params.get('departmentId');

      this.loadList();
    });
  }

  loadList() {
    if (this.priority) {
      this.loadTicketsByPriority(this.priority);
    } else if (this.status) {
      this.loadTicketsByStatus(this.status);
    } else if (this.departmentId) {
      this.loadTicketsByDepartment(this.departmentId);
    }
  }

  loadTicketsByPriority(priority: string) {
    this.isLoading = true;
    this.loaderService.show();
    this.commonService
      .commonHttpMethod(
        'GET',
        `getTicketDetailsByPriority`,
        false,
        {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
          pageNumber: this.pageNumber,
          pageSize: this.pageSize,
        },
        {},
        priority
      )
      .subscribe(
        (response: any) => {
          if (response.success === 'True') {
            this.tickets = response.payload;
            this.totalRecords = response.payload[0]?.TotalCount || response.payloadCount || 0;
          } else {
            this.tickets = [];
            this.totalRecords = 0;
          }
          this.isLoading = false;
          this.loaderService.hide();
        },
        (error: any) => {
          console.error('Error fetching tickets by priority:', error);
          this.isLoading = false;
          this.loaderService.hide();
        }
      );
  }

  loadTicketsByStatus(status: string) {
    this.isLoading = true;
    this.loaderService.show();
    this.commonService
      .commonHttpMethod('GET', `getTicketStatusDetails`, false, {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        statusName: status,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe(
        (response: any) => {
          if (response.success === 'True') {
            this.tickets = response.payload;
            this.totalRecords = response.payload[0]?.TotalCount || response.payloadCount || 0;
          } else {
            this.tickets = [];
            this.totalRecords = 0;
          }
          this.isLoading = false;
          this.loaderService.hide();
        },
        (error: any) => {
          console.error('Error fetching tickets by status:', error);
          this.isLoading = false;
          this.loaderService.hide();
        }
      );
  }

  loadTicketsByDepartment(departmentId: string) {
    this.isLoading = true;
    this.loaderService.show();
    this.commonService
      .commonHttpMethod(
        'GET',
        `getOpenTicketDepartmentDetails`,
        false,
        {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
          pageNumber: this.pageNumber,
          pageSize: this.pageSize,
        },
        {},
        departmentId
      )
      .subscribe(
        (response: any) => {
          if (response.success === 'True') {
            this.tickets = response.payload;
            this.totalRecords = response.payload[0]?.TotalCount || response.payloadCount || 0;
          } else {
            this.tickets = [];
            this.totalRecords = 0;
          }
          this.isLoading = false;
          this.loaderService.hide();
        },
        (error: any) => {
          console.error('Error fetching tickets by department:', error);
          this.isLoading = false;
          this.loaderService.hide();
        }
      );
  }

  goBack() {
    this.router.navigate(['/cytwin/workflow-internal']);
  }

  onPageChange(event: any) {
    let currentPage = this.pageNumber;
    let currentPageSize = this.pageSize;
    this.pageNumber = event.first / event.rows + 1;
    this.pageSize = event.rows;
    if (this.pageNumber !== currentPage || this.pageSize !== currentPageSize) {
      this.loadList();
    }
  }

  //Helper for Tags
  getPriorityTagClass(priority: string): string {
    const priorityMap: { [key: string]: string } = {
      'Critical': 'tag-failure',
      'High': 'tag-high',
      'Medium': 'tag-purple',
      'Low': 'tag-blue',
      'Normal': 'tag-label'
    };
    
    return priorityMap[priority] || 'tag-label';
  }

  getStatusTagClass(statusName: string): string {
    const statusMap: { [key: string]: string } = {
      'Open': 'tag-failure',
      'Resolved': 'tag-success',
      'UnResolved': 'tag-failure',
      'Closed': 'tag-label',
      'On Hold': 'tag-high'
    };
    
    return statusMap[statusName] || 'tag-label'; 
  }
}