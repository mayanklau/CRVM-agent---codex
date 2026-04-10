import { Component, OnInit, AfterViewInit, NgZone } from '@angular/core';
import { CommonService } from '../../../services/common.service';
import { LoaderService } from '../../../services/loader.service';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ThemeService } from '../../../services/theme.service';
import { gray } from 'd3';
import { graphic } from 'echarts';
import { MenuItem, MessageService } from 'primeng/api';
import { saveAs } from 'file-saver';
import * as ExcelJS from 'exceljs';
import {
  AppRoutes,
  buildCytwinPath,
} from '../../../shared/constants/app-routes';

@Component({
  selector: 'app-workflow-internal',
  templateUrl: './workflow-internal.component.html',
  styleUrls: ['./workflow-internal.component.scss'],
})
export class WorkflowInternalComponent implements OnInit, AfterViewInit {
  AppRoutes = AppRoutes;
  buildCytwinPath = buildCytwinPath;

  isLoadingRequestStatus: boolean = false;
  errorRequestStatus: boolean = false;
  errorMessageRequestStatus: string = '';

  hideImg: boolean = true;
  requestStatusData: any;
  requestOpen: any;
  requestClosed: any;
  requestOnHold: any;
  requestDue: any;
  requestResolved: any;
  resolvedNetCount: any;
  closedNetCount: any;
  dueTodayNetCount: any;
  onHoldNetCount: any;
  doughnutOptions: any;
  lineChartOptions: any;
  averageLineChartData: any;
  selectRecieveCompletedData: any;
  selectedRecievedCompletedData: any;
  ticketCreatedLast5Days: any;
  myIncidentList: any;
  ticketCategories: any;
  selectedTicketsData: any;
  showTicketsTable: boolean = false;
  isAdmin: boolean = false;
  slaData: any;
  requestByTimeData: any;
  violatedRequest: any;
  violatedRequestCount: any;
  openCount: number = 0;
  lightTheme: boolean = false;
  onHoldCount: number = 0;
  overdueCount: number = 0;
  requestDropdown: any[] = [];
  requestByTimeDropdown: any[] = [];
  requestData: any[] = [];
  selectedRequest: any;
  selectedRequestByTime: any;
  selectedSla: any;
  requestByTimeDetails!: any;
  slaDetails!: {
    labels: string[];
    datasets: {
      label: string;
      data: any[];
      backgroundColor: string;
      hoverBackgroundColor: string;
      barThickness: number;
      borderRadius: number;
    }[];
  };
  request: any;
  completedRequest: any;
  requestHistory!: any;
  completedRequestHistory!: any;
  horizontalBarOptions: any;
  verticalOptions: any;
  ticketdonutdata: any;
  requestDepartmentData: any;
  totalRequestsCount: any;
  totalDepartmentCount: any;
  pieoptions: any;
  scanner: string = 'tenable';
  zoneId: number = 1;
  scannerId: number = 1;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  previousScanRefNumber: any;
  private _subscriptions: Subscription[] = [];
  openRequestCount: any;
  pageNumber: number = 1;
  pageSize: number = 50;
  showExportExcel: boolean = false;
  downloadItems: any;
  myTickets: boolean = false;
  myIncidents: boolean = false;
  selectedCategory: any;
  breadcrumbItems: MenuItem[] = [];
  breadcrumbHome: MenuItem = {
    icon: 'pi pi-home',
    command: () => this.backToHome(),
  };
  ticketId: any;
  showDetails: boolean = false;
  crossButton: boolean = false;

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    private router: Router,
    private ngZone: NgZone,
    private themeService: ThemeService,
    private messageService: MessageService
  ) {
    this.ticketCategories = [
      {
        key: 'Resolved',
        label: 'Tickets Resolved',
        count: this.resolvedNetCount || 0,
      },
      { key: 'Open', label: 'Open Tickets', count: this.openRequestCount || 0 },
      {
        key: 'Closed',
        label: 'Closed Tickets',
        count: this.closedNetCount || 0,
      },
      {
        key: 'Due',
        label: 'Tickets Due today',
        count: this.dueTodayNetCount || 0,
      },
      {
        key: 'On Hold',
        label: 'Tickets on Hold',
        count: this.onHoldNetCount || 0,
      },
    ];

    this.requestDropdown = [
      { name: 'Request By Department ', code: 'department' },
      { name: 'Request By Priority', code: 'priority' },
      { name: 'Request By Technician', code: 'technician' },
    ];

    this.requestByTimeDropdown = [
      { name: 'Requests Last Week', code: '7' },
      { name: 'Requests Last Month', code: '30' },
    ];

    this.selectedRecievedCompletedData = [
      { name: 'Requests recieved in last 20 days', code: 'recieved' },
      { name: 'Requests completed in last 20 days', code: 'completed' },
    ];

    this.selectedSla =
      this.slaDropdown.find((option) => option.code === 'technician')?.code ||
      'technician';

    this.selectedRequest =
      this.requestDropdown.find((option) => option.code === 'technician')
        ?.code || 'technician';

    this.selectedRequestByTime =
      this.requestByTimeDropdown.find((option: any) => option.code === '7')
        ?.code || '7';

    this.selectRecieveCompletedData =
      this.selectedRecievedCompletedData.find(
        (option: any) => option.code === 'recieved'
      )?.code || 'recieved';

    this.doughnutOptions = {
      maintainAspectRatio: false,
      aspectRatio: 1.3,
      responsive: true,
      cutout: '70%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            usePointStyle: true,
            font: {
              size: (2 * window.innerHeight) / 100,
              family: '"ey_interstate", sans-serif',
            },
            color: '#8a8a9b',
          },
        },
      },
      onClick: this.onPriorityClick.bind(this),
    };

    this.lineChartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            color: '#8a8a9b',
            usePointStyle: true,
            font: {
              family: '"ey_interstate", sans-serif',
              size: (2 * window.innerHeight) / 100,
            },
          },
        },
      },
      scales: {
        x: {
          ticks: {
            color: '#8a8a9b',
            font: {
              family: '"ey_interstate", sans-serif',
              size: (2 * window.innerHeight) / 100,
              weight: 500,
            },
          },
          grid: {
            color: 'transparent',
            drawBorder: false,
          },
        },
        y: {
          ticks: {
            color: '#8a8a9b',
            font: {
              family: '"ey_interstate", sans-serif',
              size: (2 * window.innerHeight) / 100,
              weight: 500,
            },
          },
          grid: {
            color: '#1a1a24',
            drawBorder: false,
          },
        },
      },
    };
  }

  ngOnInit(): void {
    this.isAdmin = this.commonService.getItem('role') === 'Admin';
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
        this.intializeWorkflowInternal();
      }
    });
    this._subscriptions.push(zoneScannerSub);
    let themeSub = this.themeService.themeSubject.subscribe((res: any) => {
      this.lightTheme = res === 'light-theme';
      this.violatedRequests();
    });
    this._subscriptions.push(themeSub);

    this.downloadItems = [
      {
        label: 'Export to Excel',
        icon: 'pi pi-file-excel',
        command: () => {
          this.exportToExcel();
        },
      },
      {
        label: 'Snapshot (PDF)',
        icon: 'pi pi-file-pdf',
        command: () => {
          this.downloadpage();
        },
      },
    ];

    this.updateDownloadMenu();
  }

  intializeWorkflowInternal() {
    this.loadTicketStatusCount();
    this.loadOpenTicketsByPriority();
    this.onSlaChange();
    this.loadOpenTicketsByDepartment();
    this.loadRequestDueDate();
    this.loadClosedTickets();
    this.loadOpenTickets();
    this.loadResolvedTickets();
    this.loadOnHoldTickets();
    this.getViolatwedRequestCount();
    this.getIncidentById();
    this.getRequestHistory(this.selectRecieveCompletedData);
    this.getRequestByTime(this.selectedRequestByTime);
    this.getRequest(this.selectedRequest);
  }

  getCssVariableValue(variableName: string): string {
    return getComputedStyle(document.documentElement)
      .getPropertyValue(variableName)
      .trim();
  }

  slaDropdown = [
    { name: 'SLA violation by Department ', code: 'department' },
    { name: 'SLA violation by Priority', code: 'priority' },
    { name: 'SLA violation by Technician', code: 'technician' },
  ];

  ngAfterViewInit(): void {
    this.loadTicketsByDateStatusCount();
    this.loadAverageDatePriority();
  }

  backToHome() {
    this.myTickets = false;
    this.myIncidents = false;
    this.breadcrumbItems = [];
  }

  loadTicketsByDateStatusCount() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'ticketbydatestatuscount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        days: '5',
      })
      .subscribe({
        next: (res: any) => {
          const createdTickets: number[] = [];
          const closedTickets: number[] = [];
          const categories: string[] = [];

          res.payload.forEach((item: any) => {
            if (!categories.includes(item.CreatedDate)) {
              categories.push(item.CreatedDate);
            }
            if (item.StatusName === 'Open') {
              createdTickets.push(item.Count);
            } else if (item.StatusName === 'Closed') {
              closedTickets.push(item.Count);
            }
          });

          this.ticketCreatedLast5Days = {
            labels: categories,
            datasets: [
              {
                label: 'Open Tickets',
                data: createdTickets,
                fill: false,
                borderColor: this.getCssVariableValue('--blue-500'),
                tension: 0.4,
              },
              {
                label: 'Closed Tickets',
                data: closedTickets,
                fill: false,
                borderColor: this.getCssVariableValue('--neutral-700'),
                tension: 0.4,
              },
            ],
          };

          this.loaderService.hide();
        },
        error: (error: any) => {
          this.loaderService.hide();
        },
      });
  }

  loadAverageDatePriority() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'averagedatepriority', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe({
        next: (res: any) => {
          const priorities: string[] = [];
          const avgDays: number[] = [];

          res.payload.forEach((item: any) => {
            priorities.push(item.Priority);
            avgDays.push(parseInt(item.AvgDaysToResolve, 10));
          });

          this.averageLineChartData = {
            labels: priorities,
            datasets: [
              {
                label: 'Avg Days to Resolve',
                data: avgDays,
                fill: false,
                borderColor: '#42A5F5',
                tension: 0.4,
                pointBackgroundColor: '#42A5F5',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: '#42A5F5',
              },
            ],
          };
          this.loaderService.hide();
        },
        error: (error: any) => {
          this.loaderService.hide();
        },
      });
  }

  getSlaByTechnician(selectedSla: any) {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'getSlaByTechnician', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        type: selectedSla,
      })
      .subscribe(
        (res: any) => {
          this.slaData = res.payload;
          this.slaDetails = {
            labels: this.slaData.map((item: any) => {
              switch (selectedSla) {
                case 'department':
                  return item.DepartmentName;
                case 'priority':
                  return item.Priority;
                default:
                  return item.TechnicianName;
              }
            }),
            datasets: [
              {
                label: '',
                data: this.slaData.map((item: any) => item.count),
                backgroundColor: '#ea011d',
                hoverBackgroundColor: '#ff4136',
                barThickness: 3,
                borderRadius: 6,
              },
            ],
          };
          this.horizontalBarOptions = {
            indexAxis: 'y',
            maintainAspectRatio: false,
            aspectRatio: 1.3,
            plugins: {
              legend: {
                display: false,
                position: 'top',
                labels: {
                  usePointStyle: true,
                  font: {
                    size: 9,
                    color: '#a1a1aa',
                  },
                  color: '#a1a1aa',
                },
              },
            },
            scales: {
              x: {
                ticks: {
                  color: '#8a8a9b',
                  font: {
                    family: '"ey_interstate", sans-serif',
                    size: (2 * window.innerHeight) / 100,
                    weight: 500,
                  },
                },
                grid: {
                  color: 'transparent',
                  drawBorder: false,
                },
              },
              y: {
                ticks: {
                  color: '#8a8a9b',
                  font: {
                    family: '"ey_interstate", sans-serif',
                    size: (2 * window.innerHeight) / 100,
                    weight: 500,
                  },
                },
                grid: {
                  color: '#1a1a24',
                  drawBorder: false,
                },
              },
            },
          };
          this.loaderService.hide();
        },
        (err: any) => {
          this.loaderService.hide();
          this.slaData = [];
          this.slaDetails = {
            labels: [],
            datasets: [
              {
                label: '',
                data: [],
                backgroundColor: '',
                hoverBackgroundColor: '',
                barThickness: 0,
                borderRadius: 0,
              },
            ],
          };
        }
      );
  }

  onRequestChangeByTime(): void {
    if (this.selectedRequestByTime) {
      this.getRequestByTime(this.selectedRequestByTime);
    }
  }

  getRequestByTime(selectedRequestByTime: any) {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'getRequestByTime', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        days: selectedRequestByTime,
      })
      .subscribe(
        (res: any) => {
          const payload = res.payload;

          const getWeekday = (dateString: string): string => {
            const date = new Date(dateString);
            return new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(
              date
            );
          };

          const openedData: number[] = [];
          const resolvedData: number[] = [];
          const overdueData: number[] = [];
          const uniqueDates: string[] = [];

          Object.values(payload).forEach((category: any) => {
            category.forEach((item: any) => {
              if (!uniqueDates.includes(item.date)) {
                uniqueDates.push(item.date);
              }
            });
          });

          uniqueDates.sort();
          const weekdayLabels = uniqueDates.map(getWeekday);

          uniqueDates.forEach((date) => {
            const opened =
              payload.Opened.find((item: any) => item.date === date)
                ?.ticketCount || 0;
            const resolved =
              payload.Resolved.find((item: any) => item.date === date)
                ?.ticketCount || 0;
            const overdue =
              payload.Overdue.find((item: any) => item.date === date)
                ?.ticketCount || 0;

            openedData.push(opened);
            resolvedData.push(resolved);
            overdueData.push(overdue);
          });

          this.requestByTimeDetails = {
            labels: weekdayLabels,
            datasets: [
              {
                label: 'Opened',
                data: openedData,
                backgroundColor: '#1275c1',
                barThickness: 3,
                borderRadius: 6,
              },
              {
                label: 'Resolved',
                data: resolvedData,
                backgroundColor: '#1f893f',
                barThickness: 3,
                borderRadius: 6,
              },
              {
                label: 'Overdue',
                data: overdueData,
                backgroundColor: '#ea011d',
                barThickness: 3,
                borderRadius: 6,
              },
            ],
          };
          this.loaderService.hide();
        },
        (err: any) => {
          this.loaderService.hide();
        }
      );
  }

  getRequest(selectedRequest: any) {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'getTicketData', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        type: selectedRequest,
      })
      .subscribe(
        (res: any) => {
          this.requestData = res.payload;
          this.updateTableData();
          this.loaderService.hide();
        },
        (err: any) => {
          this.loaderService.hide();
        }
      );
  }

  onRequestChangeByHistory(): void {
    if (this.selectRecieveCompletedData) {
      this.getRequestHistory(this.selectRecieveCompletedData);
    }
  }

  getRequestHistory(selectRecieveCompletedData: any) {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'getRequestHistoryBydays', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        days: 20,
        type: selectRecieveCompletedData,
      })
      .subscribe(
        (res: any) => {
          this.request = res.payload;
          const violatedData: number[] = [];
          const nonViolatedData: number[] = [];
          const dates: string[] = [];

          const formatDate = (dateString: string): string => {
            const date = new Date(dateString);
            return new Intl.DateTimeFormat('en-US', {
              month: 'short',
              day: '2-digit',
            }).format(date);
          };

          this.request.forEach((item: any) => {
            if (item.slaStatus === 'SLA Violated') {
              violatedData.push(item.count);
              nonViolatedData.push(0);
            } else if (item.slaStatus === 'Non Violated') {
              nonViolatedData.push(item.count);
              violatedData.push(0);
            }

            const formattedDate = formatDate(item.date);
            if (!dates.includes(formattedDate)) {
              dates.push(formattedDate);
            }
          });

          this.requestHistory = {
            labels: dates,
            datasets: [
              {
                label: 'Non Violated',
                data: nonViolatedData,
                backgroundColor: '#724bc3',
                hoverBackgroundColor: '#724bc3',
                barThickness: 3,
                borderRadius: 6,
              },
              {
                label: 'SLA Violated',
                data: violatedData,
                backgroundColor: '#ea011d',
                hoverBackgroundColor: '#ea011d',
                barThickness: 3,
                borderRadius: 6,
              },
            ],
          };
          this.loaderService.hide();
        },
        (err: any) => {
          this.loaderService.hide();
        }
      );
  }

  recentRequestByTime() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'getRequestByTime', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.completedRequest = res.payload;
          const violatedData: number[] = [];
          const nonViolatedData: number[] = [];
          const dates: string[] = [];

          this.completedRequest.forEach((item: any) => {
            if (item.slaStatus === 'SLA Violated') {
              violatedData.push(item.count);
              nonViolatedData.push(0);
            } else if (item.slaStatus === 'Non Violated') {
              nonViolatedData.push(item.count);
              violatedData.push(0);
            }

            if (!dates.includes(item.date)) {
              dates.push(item.date);
            }
          });
          this.completedRequestHistory = {
            labels: this.request.map((item: any) => item.date),
            datasets: [
              {
                label: 'Non Violated',
                data: violatedData,
                backgroundColor: 'gray',
                hoverBackgroundColor: 'gray',
                barThickness: 10,
                borderRadius: 2,
              },
              {
                label: 'SLA Violated',
                data: nonViolatedData,
                backgroundColor: '#ffe600',
                hoverBackgroundColor: '#ffe600',
                barThickness: 10,
                borderRadius: 2,
              },
            ],
          };
          this.verticalOptions = {
            indexAxis: 'x',
            plugins: {
              legend: {
                display: true,
                color: '#a1a1aa',
                font: {
                  size: '9',
                },
              },
            },
            scales: {
              x: {
                ticks: {
                  color: '#a1a1aa',
                  font: {
                    size: '9',
                  },
                  grid: {
                    color: '#a1a1aa',
                  },
                },
              },
              y: {
                ticks: {
                  color: '#a1a1aa',
                  font: {
                    size: '9',
                  },
                  grid: {
                    color: '#a1a1aa',
                  },
                },
              },
            },
          };
          this.loaderService.hide();
        },
        (err: any) => {
          this.loaderService.hide();
        }
      );
  }

  onSlaChange(): void {
    if (this.selectedSla) {
      this.getSlaByTechnician(this.selectedSla);
    }
  }

  onRequestChange(): void {
    if (this.selectedRequest) {
      this.getRequest(this.selectedRequest);
    }
  }

  getCountForCategory(category: string | null): number {
    if (!category) return 0;
    const item = this.ticketCategories.find((c: any) => c.key === category);
    return item ? item.count : 0;
  }

  showTicket(category: string): void {
    this.selectedCategory = category;
    this.showTable();
  }

  updateTableData() {
    this.openCount = 0;
    this.onHoldCount = 0;
    this.overdueCount = 0;

    if (this.requestData) {
      this.openCount = this.requestData.filter(
        (item) => item.status === 'Open'
      ).length;
      this.onHoldCount = this.requestData.filter(
        (item) => item.status === 'On Hold'
      ).length;
      this.overdueCount = this.requestData.filter(
        (item) => item.status === 'Overdue'
      ).length;
    }
  }

  loadTicketStatusCount() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'loadTicketStatusCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.requestStatusData = res.payload;
          this.totalRequestsCount = this.requestStatusData.reduce(
            (sum: number, item: any) => sum + parseInt(item.Count, 10),
            0
          );
          this.loaderService.hide();
        },
        (error) => {
          this.loaderService.hide();
        }
      );
  }

  loadOpenTicketsByPriority() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'loadTicketPriorityCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          const colorMapping: any = {
            Critical: '#064372',
            High: '#1275c1',
            Medium: '#33333e',
            Low: '#0a558e',
            Normal: '#5f5f72',
          };

          this.ticketdonutdata = {
            labels: res.payload.map(
              (item: any) => `${item.Priority}: ${item.Count}`
            ),
            datasets: [
              {
                data: res.payload.map((item: any) => item.Count),
                backgroundColor: res.payload.map(
                  (item: any) => colorMapping[item.Priority] || '#3498db'
                ),
                hoverBackgroundColor: res.payload.map(
                  (item: any) => colorMapping[item.Priority] || '#3498db'
                ),
                borderColor: ['transparent'],
              },
            ],
          };
          this.loaderService.hide();
        },
        (error) => {
          this.loaderService.hide();
        }
      );
  }

  loadOpenTicketsByDepartment() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'loadTicketDepartmentCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.requestDepartmentData = res.payload;
          this.totalDepartmentCount = this.requestDepartmentData.reduce(
            (sum: number, item: any) => sum + parseInt(item.Count, 10),
            0
          );
          this.loaderService.hide();
        },
        (error) => {
          this.loaderService.hide();
        }
      );
  }

  loadRequestDueDate() {
    this.loaderService.show();
    this.errorRequestStatus = false;
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'loadTicketsDueTodayDetails', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe({
        next: (res: any) => {
          this.requestDue = res.payload;
          this.dueTodayNetCount = res.payload[0].TotalCount;
          this.loaderService.hide();
        },
        error: (error: any) => {
          this.errorRequestStatus = true;
          this.loaderService.hide();
        },
      });
  }

  goBack() {
    this.showTicketsTable = false;
    this.showExportExcel = false;
    this.getViolatwedRequestCount();

    this.loadAverageDatePriority();
    this.updateDownloadMenu();
  }

  back() {
    this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
      this.router.navigate(['/cytwin/workflow-internal']);
    });
  }

  updateDownloadMenu() {
    this.downloadItems = [
      {
        label: 'Download PDF',
        icon: 'pi pi-file-pdf red-icon',
        command: () => this.downloadpage(),
      },
    ];
  }

  showTable() {
    this.showTicketsTable = true;
    this.showExportExcel = true;
    this.updateDownloadMenu();
  }

  loadClosedTickets() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'loadMyTicketDetails', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        statusName: 'closed',
      })
      .subscribe({
        next: (res: any) => {
          this.requestClosed = res.payload;
          this.closedNetCount = res.netCount;
          this.loaderService.hide();
        },
        error: (error) => {
          this.errorRequestStatus = true;
          this.loaderService.hide();
        },
      });
  }

  loadOpenTickets() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'loadMyTicketDetails', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        statusName: 'open',
      })
      .subscribe({
        next: (res: any) => {
          this.requestOpen = res.payload;
          this.openRequestCount = this.requestOpen[0].TotalCount;
          this.loaderService.hide();
        },
        error: (error) => {
          this.errorRequestStatus = true;
          this.loaderService.hide();
        },
      });
  }

  loadResolvedTickets() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'loadMyTicketDetails', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        statusName: 'resolved',
      })
      .subscribe({
        next: (res: any) => {
          this.requestResolved = res.payload;
          this.resolvedNetCount = res.netCount;
          this.loaderService.hide();
        },
        error: (error) => {
          this.errorRequestStatus = true;
          this.loaderService.hide();
        },
      });
  }

  loadOnHoldTickets() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'loadMyTicketDetails', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        statusName: 'onhold',
      })
      .subscribe({
        next: (res: any) => {
          this.requestOnHold = res.payload;
          this.onHoldNetCount = res.netCount;
          this.loaderService.hide();
        },
        error: (error) => {
          this.errorRequestStatus = true;
          this.loaderService.hide();
        },
      });
  }

  getViolatwedRequestCount() {
    this.loaderService.show();
    let color = this.lightTheme ? '#b8b9be' : '#1e2742';
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'getSlaByTechnician', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        type: 'id',
      })
      .subscribe(
        (res: any) => {
          this.violatedRequestCount = res.payload[0].count;
          this.violatedRequests();
          this.loaderService.hide();
        },
        (err: any) => {
          this.loaderService.hide();
        }
      );
  }

  violatedRequests() {
    let currentPercentage = Number(this.violatedRequestCount) / 100;

    let dynamicColors: [number, any][] = [
      [currentPercentage, '#ea011d'],
      [1, '#737387'],
    ];

    this.violatedRequest = {
      series: [
        {
          type: 'gauge',
          min: 0,
          max: 100,
          axisLine: {
            lineStyle: {
              width: 10,
              color: dynamicColors,
            },
          },
          pointer: {
            width: 5,
            length: '69%',
            itemStyle: {
              color: this.lightTheme ? '#F8F8FF' : 'grey',
            },
          },
          axisTick: {
            show: false,
          },
          splitLine: {
            distance: -10,
            length: 10,
            lineStyle: {
              color: this.lightTheme ? '#1B1B1B' : 'transparent-black',
              width: 2,
            },
          },
          axisLabel: {
            color: 'white',
            distance: -13,
            fontSize: 10,
            formatter: function (value: number): string {
              return Math.round(value).toString();
            },
          },
          detail: {
            fontSize: 20,
            valueAnimation: true,
            color: this.lightTheme ? 'black' : 'white',
          },
          data: [
            {
              value: this.violatedRequestCount,
            },
          ],
        },
      ],
    };
  }

  getIncidentById() {
    this.loaderService.show();
    const userId = localStorage.getItem('id');
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'loadIncidentList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        userId: userId,
      })
      .subscribe({
        next: (res: any) => {
          this.myIncidentList = res.payload;
          this.loaderService.hide();
        },
        error: (error) => {
          this.errorRequestStatus = true;
          this.loaderService.hide();
        },
      });
  }

  showTickets(status: string, event?: Event) {
    this.showTicketsTable = true;
    this.showExportExcel = true;
    this.updateDownloadMenu();
    event?.stopPropagation();
    this.selectedTicketsData = status;

    switch (status) {
      case 'Open':
        this.selectedTicketsData = this.requestOpen;
        break;
      case 'On Hold':
        this.selectedTicketsData = this.requestOnHold;
        break;
      case 'Closed':
        this.selectedTicketsData = this.requestClosed;
        break;
      case 'Resolved':
        this.selectedTicketsData = this.requestResolved;
        break;
      case 'Due':
        this.selectedTicketsData = this.requestDue;
        break;
      default:
        this.selectedTicketsData = [];
    }
  }

  viewTicketDetails(ticketId: number) {
    this.ticketId = ticketId;
    this.showDetails = true;
    this.crossButton = true;
  }

  backToList() {
    this.crossButton = false;
    this.showDetails = false;
  }

  calculateVisibleWidth(count: number, totalCount: number): number {
    const basePercentage = (count / totalCount) * 100;
    const minVisiblePercentage = 5;
    return Math.max(basePercentage, minVisiblePercentage);
  }

  newticket() {
    this.router.navigate(['cytwin/workflow-internal/create-ticket']);
  }

  ticketList() {
    this.myTickets = true;
    this.myIncidents = false;
    this.breadcrumbItems = [{ label: 'Tickets' }];
  }

  incidentList() {
    this.myIncidents = true;
    this.myTickets = false;
    this.breadcrumbItems = [{ label: 'Incidents' }];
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

  onPriorityClick(event: any, elements: any) {
    if (elements && elements.length) {
      const priorityIndex = elements[0].index;
      const label = this.ticketdonutdata.labels[priorityIndex];
      const priorityName = label.split(':')[0].toLowerCase();
      this.ngZone.run(() => {
        this.router.navigate([`cytwin/workflow-internal/${priorityName}`]);
      });
    }
  }

  showTicketsByStatus(status: string) {
    const statusName = status.toLowerCase();
    this.ngZone.run(() => {
      this.router.navigate([`cytwin/workflow-internal/status/${statusName}`]);
    });
  }

  showTicketsByDepartment(departmentId: number) {
    this.ngZone.run(() => {
      this.router.navigate([
        `cytwin/workflow-internal/department/${departmentId}`,
      ]);
    });
  }

  downloadpage() {
    if (!this.showExportExcel) {
      this.messageService.add({
        key: 'downloadToast',
        severity: 'info',
        summary: 'Downloading...',
        detail: 'Your download is in progress.',
        sticky: true, // Keep the toast open until updated
      });
      this.commonService
        .downloadPDF('workflow-internal', 'Workflow Dashboard')
        .then(() => {
          this.messageService.clear('downloadToast'); // Remove loading toast
          this.messageService.add({
            key: 'downloadToast',
            severity: 'success',
            summary: 'Download Complete',
            detail: 'Your PDF has been downloaded successfully.',
            life: 3000,
          });
        })
        .catch((error) => {
          this.messageService.clear('downloadToast'); // Remove loading toast
          this.messageService.add({
            key: 'downloadToast',
            severity: 'error',
            summary: 'Download Failed',
            detail: 'An error occurred while downloading the PDF.',
            life: 3000,
          });
        });
    }
  }

  //    this.commonService.downloadPDF("workflow-internal", "Workflow Dashboard");

  exportToExcel() {
    if (!this.selectedTicketsData || this.selectedTicketsData.length === 0) {
      console.warn('No tickets selected for export.');
      return;
    }

    if (this.selectedTicketsData === this.requestOpen) {
      this.commonService
        .commonApiMethod('assetUrl', 'GET', 'loadOpenTicketDetails', {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
          pageNumber: 1, // Fetch all records
          pageSize: this.openRequestCount, // Ensure all records are included
        })
        .subscribe((res: any) => {
          const allOpenTickets = res.payload || [];
          this.generateExcel(allOpenTickets, 'Open_Tickets.xlsx');
        });
    } else {
      this.generateExcel(this.selectedTicketsData, 'Selected_Tickets.xlsx');
    }
  }

  private async generateExcel(data: any[], fileName: string) {
    if (data.length === 0) {
      console.warn('No data available for export.');
      return;
    }

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Tickets');

    // Define columns based on object keys
    const columns = Object.keys(data[0]).map((key) => ({
      header: key,
      key: key,
      width: 20,
    }));

    worksheet.columns = columns;

    // Add rows
    data.forEach((row: Record<string, any>) => {
      worksheet.addRow(row);
    });

    // Generate Excel file and save
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });

    saveAs(blob, fileName);
  }
  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
