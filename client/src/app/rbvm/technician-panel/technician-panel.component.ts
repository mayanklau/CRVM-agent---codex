import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonService } from '../../services/common.service';
import { LoaderService } from '../../services/loader.service';
import { MessageService } from 'primeng/api';
import { Subscription } from 'rxjs';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { HttpHeaders } from '@angular/common/http';
@Component({
  selector: 'app-technician-panel',
  templateUrl: './technician-panel.component.html',
  styleUrls: ['./technician-panel.component.scss'],
  providers: [MessageService],
})
export class TechnicianPanelComponent implements OnInit {
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  openTickets: any[] = [];
  allTickets: any[] = [];
  technicianEmail: any;
  showEditDialog: boolean = false;
  selectedTicket: any = {};
  scanner: string = 'tenable';
  statusOptions: any[] = [];
  selectedStatusId: number | null = null;
  zoneId: number = 1;
  scannerId: number = 1;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  pageNumber: number = 1;
  pageSize: number = 20;
  totalRecords: number = 0;
  previousScanRefNumber: any;
  private _subscriptions: Subscription[] = [];
  selectedTicketView: string = 'open';
  ticketViewOptions = [
    { label: 'Open Tickets', value: 'open' },
    { label: 'All Tickets', value: 'all' },
  ];
  ticketId: any;
  showDetails: boolean = false;

  selectedFile: File | null = null;
  filePreviewUrl: string | null = null;
  isFileUploaded: boolean = false;

  showEvidenceDialog: boolean = false;
  evidencePreviewUrl: SafeResourceUrl | null = null;
  evidenceType: string = '';
  evidenceName: string = '';
  isLoadingEvidence: boolean = false;

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    private messageService: MessageService,
    private sanitizer: DomSanitizer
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
        this.technicianEmail = localStorage.getItem('userEmail');
        this.initializetechnician();
      }
    });
    this._subscriptions.push(zoneScannerSub);
  }

  initializetechnician() {
    this.getOpenTickets();
    this.loadStatusOptions();
  }

  getOpenTickets() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'GET',
        `getTechOpenTickets`,
        {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
          pageNumber: this.pageNumber,
          pageSize: this.pageSize,
        },
        {},
        this.technicianEmail
      )
      .subscribe(
        (response) => {
          if (response.success === 'True') {
            this.openTickets = response.payload.map((ticket: any) => ({
              ...ticket,
              Resolution: ticket.Resolution || 'Not provided',
              TechnicianEmailId: ticket.TechnicianEmailId || 'Not provided',
            }));
            this.totalRecords = response.netCount;
          }
          this.loaderService.hide();
        },
        (error) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error fetching open tickets',
          });
          this.loaderService.hide();
        }
      );
  }

  onTicketViewChange() {
    this.totalRecords = 0;
    this.pageNumber = 1;
    if (this.selectedTicketView === 'all') {
      this.getTechTicketList();
    } else {
      this.getOpenTickets();
    }
  }

  getTechTicketList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'GET',
        'technicianTicketListing',
        {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
          pageNumber: this.pageNumber,
          pageSize: this.pageSize,
        },
        {},
        this.technicianEmail
      )
      .subscribe(
        (response) => {
          if (response.success === 'True') {
            this.allTickets = response.payload.map((ticket: any) => ({
              ...ticket,
              Resolution: ticket.Resolution || 'Not provided',
              TechnicianEmailId: ticket.TechnicianEmailId || 'Not provided',
              TechnicianRemarks: ticket.latestComment?.role === 'technician' 
                ? ticket.latestComment?.comment || 'No remarks' 
                : 'Not provided',
              AdminRemarks: ticket.latestComment?.role === 'admin' 
                ? ticket.latestComment?.comment || 'No remarks' 
                : 'Not provided',
              AdminStatus: ticket.AdminStatus || 'N/A',
              AnalystStatus: ticket.AnalystStatus || 'N/A',
            }));
            this.totalRecords = response.netCount;
          }
          this.loaderService.hide();
        },
        (error) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error fetching all tickets',
          });
          this.loaderService.hide();
        }
      );
  }

  viewEvidence(ticketId: number) {
    this.isLoadingEvidence = true;
    this.showEvidenceDialog = true;
    this.evidencePreviewUrl = null;
    this.evidenceType = '';
    this.evidenceName = '';

    this.commonService
      .commonApiMethod(
        'assetUrl',
        'GET',
        'previewEvidence',
        { 
          ticketId: ticketId,
          zoneId: this.zoneId,
          scannerId: this.scannerId 
        },
        {},
        '', 
        new HttpHeaders(),
        'blob'
      )
      .subscribe(
        (response: Blob) => {
          this.isLoadingEvidence = false;
          const blobUrl = URL.createObjectURL(response);
          this.evidencePreviewUrl = this.sanitizer.bypassSecurityTrustResourceUrl(blobUrl);
          const contentType = response.type;
          if (contentType.startsWith('image/')) {
            this.evidenceType = 'image';
          } else if (contentType === 'application/pdf') {
            this.evidenceType = 'pdf';
          } else {
            this.evidenceType = 'other';
          }
          
          this.evidenceName = `Evidence_Ticket_${ticketId}`;
        },
        (error) => {
          this.isLoadingEvidence = false;
          this.showEvidenceDialog = false;
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: error.error?.message || 'Failed to load evidence',
          });
        }
      );
  }

  closeEvidenceDialog() {
    this.showEvidenceDialog = false;
    this.evidencePreviewUrl = null;
    this.evidenceType = '';
    this.evidenceName = '';
  }
  
  loadStatusOptions() {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'loadTicketStatusCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (response) => {
          const allowedStatuses = ['Resolved', 'UnResolved', 'On Hold'];

          this.statusOptions = response.payload
            .filter((status: any) =>
              allowedStatuses.includes(status.StatusName)
            )
            .map((status: any) => ({
              label: status.StatusName,
              value: status.StatusId,
            }));
        },
        (error) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error fetching Status Options',
          });
        }
      );
  }

  onPageChange(event: any) {
    let currentPage = this.pageNumber;
    let currentPageSize = this.pageSize;
    this.pageNumber = event.first / event.rows + 1;
    this.pageSize = event.rows;
    if (this.pageNumber !== currentPage || this.pageSize !== currentPageSize) {
      if (this.selectedTicketView === 'all') {
        this.getTechTicketList();
      } else {
        this.getOpenTickets();
      }
    }
  }

  editTicket(ticket: any) {
    this.selectedTicket = { ...ticket };
    this.selectedStatusId = this.selectedTicket.StatusId;
    this.showEditDialog = true;
  }

  cancelEdit() {
    this.showEditDialog = false;
    this.removeFile();
    this.selectedTicket = {};
    this.selectedStatusId = null;
  }

  viewTicketDetails(ticketId: number) {
    this.ticketId = ticketId;
    this.showDetails = true;
  }

  backToList() {
    this.showDetails = false;
  }

  onFileSelect(event: any) {
    event.preventDefault();
    event.stopPropagation();
    const file = event.target.files[0];
    if (!file) {
      return;
    }
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'File size exceeds 10MB limit',
      });
      if (this.fileInput) {
        this.fileInput.nativeElement.value = '';
      }
      return;
    }
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Only JPEG, PNG, and PDF files are allowed',
      });
      if (this.fileInput) {
        this.fileInput.nativeElement.value = '';
      }
      return;
    }
    this.selectedFile = file;
    this.isFileUploaded = true;
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.filePreviewUrl = e.target.result;
      };
      reader.readAsDataURL(file);
    } else if (file.type === 'application/pdf') {
      this.filePreviewUrl = 'pdf';
    }
  }

  removeFile() {
    this.selectedFile = null;
    this.filePreviewUrl = null;
    this.isFileUploaded = false;
    if (this.fileInput) {
      this.fileInput.nativeElement.value = '';
    }
  }

  triggerFileUpload() {
    const fileInput = document.getElementById('evidenceFileInput') as HTMLInputElement;
    if (fileInput) {
      fileInput.click();
    }
  }

  submitEditForm() {
    if (!this.selectedStatusId) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Please select a status',
      });
      return;
    }
    this.loaderService.show();
    const formData = new FormData();
    formData.append('ticketId', this.selectedTicket.Id.toString());
    formData.append('technicianEmailId', this.selectedTicket.TechnicianEmailId);
    formData.append('statusId', this.selectedStatusId.toString());
    formData.append('remarks', this.selectedTicket.remarks || '');
    if (this.selectedFile) {
      formData.append('evidence', this.selectedFile, this.selectedFile.name);
    }
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'PUT',
        'getTechUpdateTickets',
        { zoneId: this.zoneId, scannerId: this.scannerId },
        formData
      )
      .subscribe(
        (response) => {
          this.loaderService.hide();
          if (response.message === 'Ticket updated successfully and sent for admin review.') {
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: 'Ticket updated successfully and sent for admin review.',
            });
            this.showEditDialog = false;
            const index = this.openTickets.findIndex(
              (ticket) => ticket.Id === this.selectedTicket.Id
            );
            if (index !== -1) {
              this.openTickets[index] = {
                ...this.selectedTicket,
                StatusName: this.statusOptions.find(
                  (status) => status.value === this.selectedStatusId
                )?.label,
              };
            }
            this.removeFile();
            if (this.selectedTicketView === 'all') {
              this.getTechTicketList();
              this.getOpenTickets();
            } else {
              this.getOpenTickets();
            }
          } else {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: response.message || 'Failed to update ticket',
            });
          }
        },
        (error) => {
          this.loaderService.hide();
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: error.error?.message || 'Failed to update ticket',
          });
        }
      );
  }

  //Helpers to get Tag Colors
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

  getAdminStatusTagClass(adminStatus: string): string {
    const adminStatusMap: { [key: string]: string } = {
      'Pending': 'tag-high',
      'Approved': 'tag-success',
      'Closed': 'tag-label',
      'Rejected': 'tag-failure'
    };
    return adminStatusMap[adminStatus] || 'tag-label';
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }
}