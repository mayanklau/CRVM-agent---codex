import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { LoaderService } from '../../../../services/loader.service';
import { Subscription } from 'rxjs';
import { CommonService } from '../../../../services/common.service';
import { MessageService, ConfirmationService } from 'primeng/api';
import { DatePipe } from '@angular/common';
// import { request } from 'https';
import { DynamicDialogRef, DynamicDialogConfig, DialogService } from 'primeng/dynamicdialog';
import { EditIncidentComponent } from '../edit-incident/edit-incident.component';
@Component({
  selector: 'app-all-requests',
  templateUrl: './all-requests.component.html',
  styleUrl: './all-requests.component.scss'
})
export class AllRequestsComponent implements OnInit{

  request: any[] = [];
  totalRecords: any;
  zoneId: number = 1;
  scannerId: number = 1;
  previousScanRefNumber: any;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  pageNumber: number = 1;
  pageSize: number = 20;
  ticketId: any;
  showDetails: boolean = false;
  crossButton: boolean = false;
  private _subscriptions: Subscription[] = [];

  selectedRequest: any;
  constructor(
    private loaderService: LoaderService,
    private router: Router,
    private commonService: CommonService,
    public messageService: MessageService,
    private dialogService: DialogService,
    private confirmationService: ConfirmationService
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
        this.getAllRequestsList();
      }
    });
    this._subscriptions.push(zoneScannerSub);
  }

  getAllRequestsList() {
    this.loaderService.show();
    this.commonService
      .commonHttpMethod('GET', 'allRequestsList', false, {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe((res: any) => {
        this.loaderService.hide();
        this.request = res?.payload;
        this.totalRecords = res.totalCount;
      }, 
      (err: any) => {
        this.loaderService.hide();
      });
  }

  onPageChange(event: any) {
    let currentPage = this.pageNumber;
    let currentPageSize = this.pageSize;

    this.pageNumber = event.first / event.rows + 1;
    this.pageSize = event.rows;
    if (this.pageNumber !== currentPage || this.pageSize !== currentPageSize) {
      this.getAllRequestsList();
    }
  }

  viewTicketDetails(ticketId: number) {
    this.ticketId = ticketId;
    this.showDetails = true;
    this.crossButton = true;
  }

  newticket() {
    this.router.navigate(['cytwin/workflow-internal/create-ticket']);
  }

  back() {
    this.router.navigate(['/cytwin/workflow-internal']);
  }

  editRequests(request: any) {
    this.selectedRequest = request;
    const dialogRef = this.dialogService
      .open(EditIncidentComponent, {
        header: `Edit Request`,
        width: '40vw',
        height: '45vh',
        closable: true,
        data: {
          selectedRequest: this.selectedRequest,
        },
      });
  }

  deleteRequest(request: any, id: any): void {
    this.confirmationService.confirm({
      header: 'Confirm Deletion',
      message: `Are you sure you want to delete request ID: ${request?.Id}?`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Yes',
      rejectLabel: 'No',
      acceptIcon: "none",  
      rejectIcon: "none",
      acceptButtonStyleClass: 'ey-secondary-button',
      rejectButtonStyleClass: 'ey-primary-button',
      accept: () => {
        this.loaderService.show();
        this.commonService
          .commonHttpMethod(
            'DELETE',
            'deleteRequest',
            false,
            {
              zoneId: this.zoneId,
              scannerId: this.scannerId,
              id: id
            }
          )
          .subscribe(
            (response: any) => {
              this.loaderService.hide();
              this.messageService.add({
                severity: 'success',
                summary: 'Deleted',
                detail: 'Request successfully deleted'
              });
              this.getAllRequestsList();
            },
            (error: any) => {
              this.loaderService.hide();
              console.error('Error deleting request', error);
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'Failed to delete request'
              });
            }
          );
      },
      reject: () => {
        
      }
    });
  }

  backToList() {
    this.crossButton = false;
    this.showDetails = false;
  }
}
