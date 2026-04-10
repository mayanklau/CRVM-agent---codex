import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonService } from '../../services/common.service';
import { ConfirmationService, MenuItem, MessageService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { Subscription } from 'rxjs';
import { LoaderService } from '../../services/loader.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ValidatorFn,
  Validators,
  FormBuilder,
  ValidationErrors,
} from '@angular/forms';
import { HttpHeaders } from '@angular/common/http';
import { EditIncidentComponent } from '../workflow/workflow-internal/edit-incident/edit-incident.component';
import { reports } from '../shared/models/reports-model';

@Component({
  selector: 'app-admin-panel',
  templateUrl: './admin-panel.component.html',
  styleUrls: ['./admin-panel.component.scss'],
  providers: [MessageService],
})
export class AdminPanelComponent implements OnInit {
  incidentList: any[] = [];
  ticketList: any[] = [];
  priorities: any[] = [];
  departments: any[] = [];
  technicians: any[] = [];
  private technicianCache: { [departmentId: number]: any[] } = {};
  selectedIncident: any[] = [];
  scanner: string = 'tenable';
  totalRecordsIncident: any;
  totalRecordsTicket: any;
  pageNumberIncident = 1;
  pageNumberTicket = 1;
  pageSizeIncident = 20;
  pageSizeTicket: number = 20;
  zoneId: number = 1;
  scannerId: number = 1;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  previousScanRefNumber: any;
  newScanRefNumber: any;
  tabIndex = 0;
  firstIncident = 0;
  firstTicket = 0;
  pagedIncidentData: any[] = [];
  allIncidentData: any = {};
  incidentData: any[] = [];
  selectedDepartmentId: any = 'all';
  selectTechId: any;
  private _subscriptions: Subscription[] = [];
  submitted = false;
  technicianForm!: FormGroup;
  showTechnicianPopup = false;
  showAddDepartmentPopup = false;
  newDepartmentName = '';
  techieList: any;
  ticketId: any;
  showDetails: boolean = false;
  allTickets: any;
  pageNumber: number = 1;
  pageSize: number = 50;
  totalRecords: number = 0;
  selectedRequest: any;

  showEvidenceDialog: boolean = false;
  evidencePreviewUrl: SafeResourceUrl | null = null;
  evidenceType: string = '';
  evidenceName: string = '';
  isLoadingEvidence: boolean = false;

  showEditTechnicianDeptPopup = false;
  selectedDepartment: any = null;
  selectedTechnician: any = null;
  editTechnicianForm!: FormGroup;
  filteredTechnicians: any[] = [];
  departmentsWithAll: any[] = [];
  departmentsWithNone: any[] = [];
  selectedTechDepartment: any = 'all';
  downloadItems: MenuItem[] | undefined;
  openTicketList: any = [];
  closedTicketList: any = [];
  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    private messageService: MessageService,
    private cdRef: ChangeDetectorRef,
    private fb: FormBuilder,
    private sanitizer: DomSanitizer,
    private dialogService: DialogService,
    private confirmationService: ConfirmationService,
  ) {}

  ngOnInit(): void {
    this.downloadItems = [
      {
        label: 'Export Open Tickets',
        items: [
          {
            label: '.xlsx',
            command: () => {
              this.downloadReport('open', '.xlsx');
            },
          },
          {
            label: '.csv',
            command: () => {
              this.downloadReport('open', '.csv');
            },
          },
          {
            label: '.pdf',
            command: () => {
              this.downloadReport('open', '.pdf');
            },
          },
          {
            label: '.json',
            command: () => {
              this.downloadReport('open', '.json');
            },
          },
        ],
      },
      {
        label: 'Export Closed Tickets',
        items: [
          {
            label: '.xlsx',
            command: () => {
              this.downloadReport('closed', '.xlsx');
            },
          },
          {
            label: '.csv',
            command: () => {
              this.downloadReport('closed', '.csv');
            },
          },
          {
            label: '.pdf',
            command: () => {
              this.downloadReport('closed', '.pdf');
            },
          },
          {
            label: '.json',
            command: () => {
              this.downloadReport('closed', '.json');
            },
          },
        ],
      },
    ];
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
        this.initializeadmin();
      }
    });
    this._subscriptions.push(zoneScannerSub);
  }

  initializeadmin() {
    this.getIncidentList();
    this.getTicketList();
    this.getDepartments();
    this.getPriorities();
    this.getListByDepartment();
    this.getAdminTicketList();
    this.getTechnicians();
  }

  initDepartmentDropdown() {
    this.departmentsWithAll = [...this.departments];
    this.selectedTechDepartment = 'all';
    this.departmentsWithNone = [
      { label: 'None', value: null },
      ...this.departments.filter((d: any) => d.value !== 'all'),
    ];
  }

  createTechnicianForm() {
    this.technicianForm = this.fb.group({
      userId: ['', Validators.required],
      deptId: ['', Validators.required],
    });
  }

  getDepartments() {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'loadDepartmentList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (response) => {
          if (response.success === 'True') {
            this.departments = [
              { label: 'All', value: 'all' },
              ...response.payload.map((dept: any) => ({
                label: dept.DepartmentName,
                value: dept.Id,
              })),
            ];
            this.initDepartmentDropdown();
          }
        },
        (error) => {
          console.error('Error fetching departments:', error);
        },
      );
  }

  getPriorities() {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'loadPriorityList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (response) => {
          if (response.success === 'True') {
            this.priorities = response.payload.map((priority: any) => ({
              label: priority.Priority,
              value: priority.Priority,
            }));
          }
        },
        (error) => {
          console.error('Error fetching priorities:', error);
        },
      );
  }

  getIncidentList() {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'loadIncidentList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        pageNumber: this.pageNumberIncident,
        pageSize: this.pageSizeIncident,
      })
      .subscribe(
        (response) => {
          this.totalRecordsIncident = response.netCount;
          if (response.success === 'True') {
            this.incidentData = response.payload.map(
              (incident: {
                Resolution: any;
                TechnicianEmailId: any;
                HostIP: any;
              }) => ({
                ...incident,
                Resolution: incident.Resolution || '',
                TechnicianEmailId: incident.TechnicianEmailId || 'Not provided',
                Asset: incident.HostIP || 'Not provided',
              }),
            );
            this.cdRef.detectChanges();
          }
        },
        (error) => {
          console.error('Error fetching incident list:', error);
        },
      );
  }

  getTicketList(
    status: string = '',
    isDownload: boolean = false,
    format: string = '',
  ) {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'loadMyTicketDetails', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        pageNumber: isDownload ? 1 : this.pageNumberTicket,
        pageSize: isDownload ? this.totalRecordsTicket : this.pageSizeTicket,
        statusName: status,
      })
      .subscribe(
        (response) => {
          if (response.success === 'True') {
            if (status === 'open' && isDownload) {
              this.openTicketList = response.payload;
              this.downloadReport('open', format);
            } else if (status === 'closed' && isDownload) {
              this.closedTicketList = response.payload;
              this.downloadReport('closed', format);
            } else {
              this.totalRecordsTicket = response.netCount;
              this.ticketList = response.payload.map(
                (ticket: { Resolution: any; TechnicianEmailId: any }) => ({
                  ...ticket,
                  Resolution: ticket.Resolution || 'Not provided',
                  TechnicianEmailId: ticket.TechnicianEmailId || 'Not provided',
                }),
              );
            }
          }
        },
        (error) => {
          console.error('Error fetching ticket list:', error);
        },
      );
  }

  createTicket(incident: any) {
    const department = this.departments.find(
      (d) => d.label === incident.DepartmentName,
    );
    const priority = this.priorities.find((p) => p.value === incident.Priority);
    const payload = {
      request: {
        incidentId: incident.Id,
        subject: incident.Subject,
        description: incident.Description,
        priority: {
          name: priority ? priority.label : incident.Priority,
        },
        requester: {
          email_id: incident.RequesterEmailId,
        },
        group: {
          name: incident.DepartmentName,
          id: department ? department.value : null,
        },
        technician: {
          email_id: incident.TechnicianEmailId || 'Not provided',
        },
        asset: {
          name: incident.HostIP,
        },
        resolution: incident.Resolution || '',
        comment: incident.Comment || 'No comments',
        dueDate: incident.DueDate || new Date().toISOString().split('T')[0],
      },
    };

    this.commonService
      .commonApiMethod(
        'assetUrl',
        'POST',
        'approveIncident',
        { zoneId: this.zoneId, scannerId: this.scannerId },
        payload,
      )
      .subscribe(
        (response) => {
          if (response.message === 'Incident approved successfully') {
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: 'Incident approved successfully',
            });
            this.getTicketList();
            this.incidentData = this.incidentData.filter(
              (i) => i.Id !== incident.Id,
            );
          } else {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Failed to approve incident',
            });
          }
        },
        (error) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error approving incident',
          });
          console.error('Error approving incident:', error);
        },
      );
  }

  onAccept() {
    console.log(this.selectedIncident[0]);
    const approvedTickets = this.selectedIncident.map((incident) => ({
      Id: incident.Id,
      subject: incident.Subject,
      description: incident.Description,

      departmentId:
        this.selectedDepartmentId === 'all'
          ? incident.DepartmentId
          : this.selectedDepartmentId,

      priority: incident.Priority,
      requesterEmailId: incident.RequesterEmailId,
      technicianEmailId: incident.TechnicianEmailId,
      resolution: incident.Resolution,
      comment: incident.Comment,
      dueDate: incident.DueDate,
    }));

    console.log('Approved Tickets:', approvedTickets);

    const payload = {
      data: {
        approved: approvedTickets,
        rejected: [],
      },
    };

    this.loaderService.show();

    this.commonService
      .commonApiMethod(
        'assetUrl',
        'POST',
        'approveRejectIncident',
        { zoneId: this.zoneId, scannerId: this.scannerId },
        payload,
      )
      .subscribe(
        (response) => {
          this.loaderService.hide();
          if (response.success === true) {
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: 'Incident accepted successfully',
            });

            this.selectedIncident = [];
            this.getListByDepartment();
            this.filterIncidentData(this.selectedDepartmentId);
            this.getTicketList();
            this.cdRef.detectChanges();
          }
        },
        (error) => {
          this.loaderService.hide();
          console.error('Error accepting tickets:', error);
        },
      );
  }

  onReject() {
    const rejectedTickets = this.selectedIncident.map((ticket) => ({
      Id: ticket.Id,
    }));

    const payload = {
      data: {
        approved: [],
        rejected: rejectedTickets,
      },
    };

    this.loaderService.show();
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'POST',
        'approveRejectIncident',
        { zoneId: this.zoneId, scannerId: this.scannerId },
        payload,
      )
      .subscribe(
        (response) => {
          this.loaderService.hide();
          if (response.success === true) {
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: 'Incident rejected successfully',
            });
            this.selectedIncident = [];
            this.getListByDepartment();
            this.filterIncidentData(this.selectedDepartmentId);
            this.getTicketList();
            this.cdRef.detectChanges();
          }
        },
        (error) => {
          this.loaderService.hide();
          console.error('Error rejecting tickets:', error);
        },
      );
  }

  getListByDepartment() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'getListByDepartment', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          if (res.payload && res.payload.Department) {
            this.allIncidentData = res.payload.Department;
            let selectedDeptName = 'all';

            if (this.selectedDepartmentId !== 'all') {
              const dept = this.departments.find(
                (d) => d.value === this.selectedDepartmentId,
              );
              selectedDeptName = dept ? dept.label : 'all';
            }
            this.filterIncidentData(selectedDeptName);
          }
          this.loaderService.hide();
        },
        (err: any) => {
          this.loaderService.hide();
        },
      );
  }

  filterIncidentData(department: string) {
    this.incidentData = [];

    const getTechnicians = (deptId: any, callback: (techs: any[]) => void) => {
      if (this.technicianCache[deptId]) {
        callback(this.technicianCache[deptId]);
      } else {
        this.commonService
          .commonApiMethod(
            'assetUrl',
            'GET',
            'getTechnicianList',
            { zoneId: this.zoneId, scannerId: this.scannerId },
            {},
            deptId,
          )
          .subscribe(
            (response) => {
              let techs = [];
              if (response.success) {
                techs = response.payload.map((tech: any) => ({
                  label: tech.Name,
                  value: tech.TechnicianEmail,
                }));
              }
              this.technicianCache[deptId] = techs;
              callback(techs);
            },
            () => {
              this.technicianCache[deptId] = [];
              callback([]);
            },
          );
      }
    };

    if (department.toLowerCase() === 'all') {
      Object.values(this.allIncidentData).forEach((incidents: any) => {
        if (incidents.length > 0) {
          const deptName = incidents[0].DepartmentName;
          const dept = this.departments.find((d) => d.label === deptName);
          const deptId = dept ? dept.value : null;

          if (deptId) {
            getTechnicians(deptId, (techs) => {
              incidents.forEach((incident: any) => {
                const dept = this.departments.find(
                  (d) => d.label === incident.DepartmentName,
                );

                this.incidentData.push({
                  ...incident,
                  DepartmentId: dept ? dept.value : null,
                  technicians: techs,
                });
              });
              this.cdRef.detectChanges();
              this.firstIncident = 0;
              this.totalRecordsIncident = this.incidentData.length;
              this.updatePagedIncidentData();
            });
          } else {
            incidents.forEach((incident: any) => {
              incident.technicians = [];
              this.incidentData.push(incident);
            });
            this.cdRef.detectChanges();
            this.firstIncident = 0;
            this.totalRecordsIncident = this.incidentData.length;
            this.updatePagedIncidentData();
          }
        }
      });
    } else if (this.allIncidentData[department]) {
      const incidents = this.allIncidentData[department];
      if (incidents.length > 0) {
        const deptName = incidents[0].DepartmentName;
        const dept = this.departments.find((d) => d.label === deptName);
        const deptId = dept ? dept.value : null;

        if (deptId) {
          getTechnicians(deptId, (techs) => {
            incidents.forEach((incident: any) => {
              incident.technicians = techs;
              this.incidentData.push(incident);
            });
            this.cdRef.detectChanges();
            this.firstIncident = 0;
            this.totalRecordsIncident = this.incidentData.length;
            this.updatePagedIncidentData();
          });
        } else {
          incidents.forEach((incident: any) => {
            incident.technicians = [];
            this.incidentData.push(incident);
          });
          this.cdRef.detectChanges();
          this.firstIncident = 0;
          this.totalRecordsIncident = this.incidentData.length;
          this.updatePagedIncidentData();
        }
      }
    }
  }

  updatePagedIncidentData() {
    if (!this.incidentData || this.incidentData.length === 0) {
      this.pagedIncidentData = [];
      return;
    }
    const start = this.firstIncident;
    const end = this.firstIncident + this.pageSizeIncident;
    this.pagedIncidentData = this.incidentData.slice(start, end);
    this.cdRef.detectChanges();
  }

  onDepartmentDropdownChange(event: any) {
    this.selectedDepartmentId = event.value;
    this.selectedIncident = [];

    const departmentName = this.departments.find(
      (dept) => dept.value === this.selectedDepartmentId,
    )?.label;

    if (departmentName) {
      this.filterIncidentData(departmentName);
    } else {
      this.filterIncidentData('all');
    }
  }

  onTechChange(event: any) {
    console.log('Event', event);
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'Open':
        return 'blue';
      case 'Rejected':
        return 'red';
      case 'UnResolved':
        return 'neutral';
      case 'Resolved':
        return 'green';
      default:
        return '';
    }
  }

  onPageChange(event: any, type: string) {
    const pageNumber = event.first / event.rows + 1;
    const pageSize = event.rows;

    if (type === 'incident') {
      this.firstIncident = event.first;
      this.pageNumberIncident = pageNumber;
      this.pageSizeIncident = pageSize;
      this.updatePagedIncidentData();
    } else if (type === 'ticket') {
      this.firstTicket = event.first;
      this.pageNumberTicket = pageNumber;
      this.pageSizeTicket = pageSize;
      this.getTicketList();
    }
  }

  onPageTicketChange(event: any) {
    let currentPage = this.pageNumber;
    let currentPageSize = this.pageSize;
    this.pageNumber = event.first / event.rows + 1;
    this.pageSize = event.rows;
    if (this.pageNumber !== currentPage || this.pageSize !== currentPageSize) {
      // if (this.selectedTicketView === 'all') {
      //   this.getAdminTicketList();
      // } else {
      //   this.getOpenTickets();
      // }
      this.getAdminTicketList();
    }
  }

  onTabChange(event: any) {
    this.tabIndex = event.index;

    if (this.tabIndex === 0) {
      this.firstIncident = 0;
      this.pageNumberIncident = 1;
      this.onPageChange({ first: 0, rows: this.pageSizeIncident }, 'incident');
    } else if (this.tabIndex === 1) {
      this.firstTicket = 0;
      this.pageNumberTicket = 1;
      this.onPageChange({ first: 0, rows: this.pageSizeTicket }, 'ticket');
    }
  }

  onSelectionChange(event: any): void {
    this.cdRef.detectChanges();
  }

  showTechnicianDialog() {
    this.submitted = false;
    this.createTechnicianForm();
    this.showTechnicianPopup = true;
    this.getTechnicianList();
  }

  getTechnicianList() {
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'GET',
        'userList',
        { zoneId: this.zoneId, scannerId: this.scannerId },
        {},
      )
      .subscribe(
        (res: any) => {
          if (res?.result && Array.isArray(res.result)) {
            this.techieList = res.result
              .filter((user: any) => user.RoleName === 'Technician')
              .map((user: any) => ({
                label: `${user.FirstName} ${user.LastName}`,
                value: user.Id,
                email: user.EmailId,
                fullName: `${user.FirstName} ${user.LastName}`,
              }));
          } else {
            this.techieList = [];
          }
        },
        () => {
          this.techieList = [];
        },
      );
  }

  onTechnicianSubmit() {
    this.submitted = true;
    if (this.technicianForm.invalid) {
      return;
    }
    const formValue = this.technicianForm.value;
    const selectedUser = this.techieList.find(
      (user: any) => user.value === formValue.userId,
    );
    const payload = {
      name: selectedUser?.fullName,
      email: selectedUser?.email,
      deptId: formValue.deptId,
    };
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'POST', 'addTechnician', {}, payload)
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Technician added successfully.',
          });
          this.technicianForm.reset();
          this.showTechnicianPopup = false;
          this.submitted = false;
        },
        (err: any) => {
          this.loaderService.hide();
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: err?.error?.message || 'Something went wrong',
          });
        },
      );
  }

  getAdminTicketList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'GET',
        'adminTicketListing',
        {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
        },
        {},
      )
      .subscribe(
        (response) => {
          if (response.success === 'True') {
            this.allTickets = response.payload.map((ticket: any) => ({
              ...ticket,
              Resolution: ticket.Resolution || 'Not provided',
              TechnicianEmailId: ticket.TechnicianEmailId || 'Not provided',
              AdminStatus: ticket.AdminStatus || 'N/A',
              AnalystStatus: ticket.AnalystStatus || 'N/A',
              TechnicianRemarks:
                ticket.latestComment?.role === 'technician'
                  ? ticket.latestComment?.comment || 'No remarks'
                  : 'Not provided',
              AdminRemarks:
                ticket.latestComment?.role === 'admin'
                  ? ticket.latestComment?.comment || 'No remarks'
                  : 'Not provided',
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
        },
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
          scannerId: this.scannerId,
        },
        {},
        '',
        new HttpHeaders(),
        'blob',
      )
      .subscribe(
        (response: Blob) => {
          this.isLoadingEvidence = false;
          const blobUrl = URL.createObjectURL(response);
          this.evidencePreviewUrl =
            this.sanitizer.bypassSecurityTrustResourceUrl(blobUrl);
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
        },
      );
  }

  closeEvidenceDialog() {
    this.showEvidenceDialog = false;
    this.evidencePreviewUrl = null;
    this.evidenceType = '';
    this.evidenceName = '';
  }

  getPriorityTagClass(priority: string): string {
    const priorityMap: { [key: string]: string } = {
      Critical: 'tag-failure',
      High: 'tag-high',
      Medium: 'tag-purple',
      Low: 'tag-blue',
      Normal: 'tag-label',
    };

    return priorityMap[priority] || 'tag-label';
  }

  getStatusTagClass(statusName: string): string {
    const statusMap: { [key: string]: string } = {
      Open: 'tag-failure',
      Resolved: 'tag-success',
      UnResolved: 'tag-failure',
      Closed: 'tag-label',
      'On Hold': 'tag-high',
    };

    return statusMap[statusName] || 'tag-label';
  }

  getAdminStatusTagClass(adminStatus: string): string {
    const adminStatusMap: { [key: string]: string } = {
      Pending: 'tag-high',
      Approved: 'tag-success',
      Closed: 'tag-label',
      Rejected: 'tag-failure',
    };
    return adminStatusMap[adminStatus] || 'tag-label';
  }

  editRequests(request: any) {
    this.selectedRequest = request;
    const dialogRef = this.dialogService.open(EditIncidentComponent, {
      header: `Edit Request`,
      width: '40vw',
      height: '45vh',
      closable: true,
      data: {
        selectedRequest: this.selectedRequest,
      },
    });
    dialogRef.onClose.subscribe(() => {
      this.getAdminTicketList();
    });
  }

  deleteRequest(request: any, id: any): void {
    this.confirmationService.confirm({
      header: 'Confirm Deletion',
      message: `Are you sure you want to delete request ID: ${request?.Id}?`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Yes',
      rejectLabel: 'No',
      acceptIcon: 'none',
      rejectIcon: 'none',
      acceptButtonStyleClass: 'ey-secondary-button',
      rejectButtonStyleClass: 'ey-primary-button',
      accept: () => {
        this.loaderService.show();
        this.commonService
          .commonHttpMethod('DELETE', 'deleteRequest', false, {
            zoneId: this.zoneId,
            scannerId: this.scannerId,
            id: id,
          })
          .subscribe(
            (response: any) => {
              this.loaderService.hide();
              this.messageService.add({
                severity: 'success',
                summary: 'Deleted',
                detail: 'Request successfully deleted',
              });
              this.getAdminTicketList();
            },
            (error: any) => {
              this.loaderService.hide();
              console.error('Error deleting request', error);
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'Failed to delete request',
              });
            },
          );
      },
      reject: () => {},
    });
  }

  openAddDepartmentPopup() {
    this.showAddDepartmentPopup = true;
  }

  addDepartment() {
    const deptName = this.newDepartmentName?.trim();

    if (!deptName) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Validation',
        detail: 'Please enter department name',
      });
      return;
    }

    const nameRegex = /^[A-Za-z\s]+$/;
    if (!nameRegex.test(deptName)) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Validation',
        detail: 'Department name must contain only letters and spaces.',
      });
      return;
    }

    const payload = { departmentName: deptName };
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'POST', 'addDepartment', {}, payload)
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          console.log(res);
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Department added successfully.',
          });
          const newDept = {
            label: res.payload.departmentName,
            value: res.payload.departmentId,
          };
          this.departments = [...this.departments, newDept];
          this.technicianForm.patchValue({ deptId: res.payload.departmentId });
          this.showAddDepartmentPopup = false;
          this.newDepartmentName = '';
        },
        (err: any) => {
          this.loaderService.hide();
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: err.error?.message || 'Something went wrong.',
          });
        },
      );
  }

  getTechnicians(): void {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'getTechnicians', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.technicians =
            res?.technicians || res?.data || res?.payload || [];
          this.filterTechniciansByDepartment();
          this.loaderService.hide();
        },
        (err: Error) => {
          this.loaderService.hide();
          this.messageService.add({
            key: 'technicianToast',
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to load technicians',
          });
        },
      );
  }

  filterTechniciansByDepartment() {
    if (this.selectedTechDepartment === 'all') {
      this.filteredTechnicians = [...this.technicians];
    } else {
      const selectedId = Number(this.selectedTechDepartment);
      this.filteredTechnicians = this.technicians.filter(
        (technician: any) => technician.deptId === selectedId,
      );
    }
    this.cdRef.detectChanges();
  }

  openEditTechnicianDeptPopup(technician: any) {
    this.selectedTechnician = technician;
    this.editTechnicianForm = this.fb.group({
      userId: [{ value: technician.Id, disabled: true }, Validators.required],
      deptId: [technician.DeptId],
    });
    this.submitted = false;
    this.showEditTechnicianDeptPopup = true;
  }

  onUpdateTechnicianDept() {
    this.submitted = true;
    if (this.editTechnicianForm.invalid) {
      return;
    }
    const rawDeptId = this.editTechnicianForm.getRawValue().deptId;
    const deptId = rawDeptId === null ? 0 : rawDeptId;
    this.loaderService.show();
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'PUT',
        'updateTechnicianDept',
        {
          id: this.selectedTechnician.id,
          zoneId: this.zoneId,
          scannerId: this.scannerId,
        },
        { deptId },
      )
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.messageService.add({
            key: 'technicianToast',
            severity: 'success',
            summary: 'Success',
            detail: 'Department updated successfully',
          });
          this.showEditTechnicianDeptPopup = false;
          this.submitted = false;
          this.getTechnicians();
        },
        (err: any) => {
          this.loaderService.hide();
          this.messageService.add({
            key: 'technicianToast',
            severity: 'error',
            summary: 'Error',
            detail: err?.error?.message || 'Failed to update department',
          });
        },
      );
  }

  viewTicketDetails(ticketId: number) {
    this.ticketId = ticketId;
    this.showDetails = true;
  }

  backToList() {
    this.showDetails = false;
  }

  downloadReport(status: string = '', format: string) {
    let columns = reports['ticket-list'].columns;
    if (status === 'open') {
      if (this.openTicketList.length) {
        this.commonService.downloadReport(
          this.openTicketList,
          columns,
          format,
          `Open_Tickets_Report`,
        );
      } else {
        this.getTicketList(status, true, format);
      }
    } else {
      if (this.closedTicketList.length) {
        this.commonService.downloadReport(
          this.closedTicketList,
          columns,
          format,
          `Closed_Tickets_Report`,
        );
      } else {
        this.getTicketList(status, true, format);
      }
    }
  }
}
