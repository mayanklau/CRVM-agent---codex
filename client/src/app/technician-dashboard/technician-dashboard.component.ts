import { Component, NgZone, OnInit } from '@angular/core';
import { CommonService } from '../services/common.service';
import { LoaderService } from '../services/loader.service';
import { ThemeService } from '../services/theme.service';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';

@Component({
  selector: 'app-technician-dashboard',
  templateUrl: './technician-dashboard.component.html',
  styleUrl: './technician-dashboard.component.scss',
})
export class TechnicianDashboardComponent implements OnInit {
  userEmail: any;

  violatedRequest: any;
  violatedRequestCount: any;

  requestDue: any;
  dueTodayNetCount: any;

  ticketdonutdata: any;
  doughnutOptions: any;
  lineChartOptions: any;
  horizontalBarOptions: any;

  request: any;
  requestHistory!: any;
  selectedRecievedCompletedData: any;
  selectRecieveCompletedData: any;

  selectedRequestByTime: any;
  requestDropdown: any[] = [];
  requestByTimeDropdown: any[] = [];
  requestByTimeDetails!: any;

  ticketCreatedLast5Days: any;

  requestStatusData: any;
  totalRequestsCount: any;

  pageNumber: number = 1;
  pageSize: number = 20;
  totalRecords: number = 0;

  tickets: any[] = [];
  priority: any;
  status: any;
  showStatusTable: boolean = false;
  showPriorityTable: boolean = false;

  scanner: string = 'tenable';
  zoneId: number = 1;
  scannerId: number = 1;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  previousScanRefNumber: any;
  lightTheme: boolean = false;
  private _subscriptions: Subscription[] = [];

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    private router: Router,
    private ngZone: NgZone,
    private themeService: ThemeService,
  ) {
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
      onHover: (event: any, chartElement: any) => {
        event.native.target.style.cursor = chartElement.length
          ? 'pointer'
          : 'default';
      },
     
      onClick: (event: any, activeElements: any[], chart: any) =>
          this.onPriorityClick(event, activeElements, chart)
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

    this.selectedRecievedCompletedData = [
      { name: 'Requests recieved in last 20 days', code: 'recieved' },
      { name: 'Requests completed in last 20 days', code: 'completed' },
    ];

    this.selectRecieveCompletedData =
      this.selectedRecievedCompletedData.find(
        (option: any) => option.code === 'recieved',
      )?.code || 'recieved';

    this.requestByTimeDropdown = [
      { name: 'Requests Last Week', code: '7' },
      { name: 'Requests Last Month', code: '30' },
    ];

    this.selectedRequestByTime =
      this.requestByTimeDropdown.find((option: any) => option.code === '7')
        ?.code || '7';
  }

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
        this.getUserDetails();
      }
    });
    this._subscriptions.push(zoneScannerSub);
    let themeSub = this.themeService.themeSubject.subscribe((res: any) => {
      this.lightTheme = res === 'light-theme';
      this.violatedRequests();
    });
    this._subscriptions.push(themeSub);
  }

  intializeWorkflowInternal() {
    this.loadTicketStatusCount();
    this.loadRequestDueDate();
    this.getViolatedRequestCount();
    this.loadOpenTicketsByPriority();
    this.loadTicketsByDateStatusCount();
    this.getRequestHistory(this.selectRecieveCompletedData);
    this.getRequestByTime(this.selectedRequestByTime);
  }

  getUserDetails() {
    this.loaderService.show();
    const id = this.commonService.getItem('id');

    if (!id) {
      this.loaderService.hide();
      return;
    }

    this.commonService
      .commonHttpMethod('GET', 'getUserDetails', true, {}, {}, id)
      .subscribe(
        (response: any) => {
          this.userEmail = response.user.EmailId;
          console.log(this.userEmail);
          this.intializeWorkflowInternal();
          this.loaderService.hide();
        },
        (error: any) => {
          this.loaderService.hide();
        },
      );
  }

  loadList() {
    if (this.priority) {
      this.loadTicketsByPriority(this.priority);
    } else if (this.status === 'Due Today') {
      this.loadRequestDueDate();
    } else if (this.status) {
      this.loadTicketsByStatus(this.status);
    }
  }

  getViolatedRequestCount() {
    this.loaderService.show();
    let color = this.lightTheme ? '#b8b9be' : '#1e2742';
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'getSlaByTechnician', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        technician: this.userEmail,
        type: 'technician',
      })
      .subscribe(
        (res: any) => {
          this.violatedRequestCount = res?.payload[0]?.count;
          this.violatedRequests();
          this.loaderService.hide();
        },
        (err: any) => {
          this.loaderService.hide();
        },
      );
  }

  violatedRequests() {
    let currentPercentage = Number(this.violatedRequestCount) / 30;

    let dynamicColors: [number, any][] = [
      [currentPercentage, '#ea011d'],
      [1, '#737387'],
    ];

    this.violatedRequest = {
      series: [
        {
          type: 'gauge',
          min: 0,
          max: 30,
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

  loadOpenTicketsByPriority() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'loadTicketPriorityCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        technician: this.userEmail,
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
              (item: any) => `${item.Priority}: ${item.Count}`,
            ),
            datasets: [
              {
                data: res.payload.map((item: any) => item.Count),
                backgroundColor: res.payload.map(
                  (item: any) => colorMapping[item.Priority] || '#3498db',
                ),
                hoverBackgroundColor: res.payload.map(
                  (item: any) => colorMapping[item.Priority] || '#3498db',
                ),
                borderColor: ['transparent'],
              },
            ],
          };
          this.loaderService.hide();
        },
        (error) => {
          this.loaderService.hide();
        },
      );
  }

  onPriorityClick(event: any, activeElements: any[], chart: any) {
    if (!activeElements || activeElements.length === 0) return;

    const index = activeElements[0].index;
    const label = (chart?.data?.labels?.[index] as string) || '';
    const priorityName = label.split(':')[0].trim().toLowerCase();

    this.ngZone.run(() => {
      this.status = null;
      this.pageNumber = 1;
      this.showPriorityTable = true;
      this.showStatusTable = false;
      this.loadTicketsByPriority(priorityName);
    });
  }

  loadRequestDueDate() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'loadTicketsDueTodayDetails', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        technician: this.userEmail,
      })
      .subscribe({
        next: (res: any) => {
          if (this.status === 'Due Today') {
            this.tickets = res.payload || [];
            this.totalRecords = res?.payload[0]?.TotalCount || 0;
          } else {
            this.requestDue = res.payload;
            this.dueTodayNetCount = res?.payload[0]?.TotalCount;
          }
          this.loaderService.hide();
        },
        error: (error: any) => {
          this.loaderService.hide();
        },
      });
  }

  showDueTodayTickets() {
    this.pageNumber = 1;
    this.priority = null;
    this.status = 'Due Today';

    this.showStatusTable = true;
    this.showPriorityTable = false;

    this.loadRequestDueDate();
  }

  getRequestHistory(selectRecieveCompletedData: any) {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'getRequestHistoryBydays', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        days: 20,
        type: selectRecieveCompletedData,
        technician: this.userEmail,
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
        },
      );
  }

  onRequestChangeByHistory(): void {
    if (this.selectRecieveCompletedData) {
      this.getRequestHistory(this.selectRecieveCompletedData);
    }
  }

  getRequestByTime(selectedRequestByTime: any) {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'getRequestByTime', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        days: selectedRequestByTime,
        technician: this.userEmail,
      })
      .subscribe(
        (res: any) => {
          const payload = res.payload;

          const getWeekday = (dateString: string): string => {
            const date = new Date(dateString);
            return new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(
              date,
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
        },
      );
  }

  onRequestChangeByTime(): void {
    if (this.selectedRequestByTime) {
      this.getRequestByTime(this.selectedRequestByTime);
    }
  }

  getCssVariableValue(variableName: string): string {
    return getComputedStyle(document.documentElement)
      .getPropertyValue(variableName)
      .trim();
  }

  loadTicketsByDateStatusCount() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'ticketbydatestatuscount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        days: '5',
        technician: this.userEmail,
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

  loadTicketStatusCount() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'loadTicketStatusCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        technician: this.userEmail,
      })
      .subscribe(
        (res: any) => {
          this.requestStatusData = res.payload;
          this.totalRequestsCount = this.requestStatusData.reduce(
            (sum: number, item: any) => sum + parseInt(item.Count, 10),
            0,
          );
          this.loaderService.hide();
        },
        (error) => {
          this.loaderService.hide();
        },
      );
  }

  loadTicketsByStatus(status: string) {
    this.loaderService.show();
    this.status = status;
    this.showStatusTable = true;
    this.showPriorityTable = false;
    this.commonService
      .commonHttpMethod('GET', 'getTicketStatusDetails', false, {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        statusName: status,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        technician: this.userEmail,
      })
      .subscribe(
        (response: any) => {
          if (response.success === 'True') {
            this.tickets = response.payload;
            this.totalRecords =
              response.payload[0]?.TotalCount || response.payloadCount || 0;
          } else {
            this.tickets = [];
            this.totalRecords = 0;
          }
          this.loaderService.hide();
        },
        (error: any) => {
          this.loaderService.hide();
        },
      );
  }

  loadTicketsByPriority(priority: string) {
    this.loaderService.show();
    this.priority = priority;
    this.status=null;
    this.showPriorityTable = true;
    this.showStatusTable = false;
    this.commonService
      .commonHttpMethod(
        'GET',
        'getTicketDetailsByPriority',
        false,
        {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
          pageNumber: this.pageNumber,
          pageSize: this.pageSize,
          technician: this.userEmail,
        },
        {},
        priority,
      )
      .subscribe(
        (response: any) => {
          if (response.success === 'True') {
            this.tickets = response.payload;
            this.totalRecords =
              response.payload[0]?.TotalCount || response.payloadCount || 0;
          } else {
            this.tickets = [];
            this.totalRecords = 0;
          }
          this.loaderService.hide();
        },
        (error: any) => {
          console.error('Error fetching tickets by priority:', error);
          this.loaderService.hide();
        },
      );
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

  closeTicketList() {   
    this.showStatusTable = false;
    this.showPriorityTable = false;
    this.status = null;
    this.priority = null;
    this.tickets = [];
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

  getStatusCardClass(status: string): string {
    const classMap: { [key: string]: string } = {
      Open: 'border-left-blue-500',
      Resolved: 'border-left-teal-400',
      Closed: 'border-left-green-400',
      UnResolved: 'border-left-red-400',
      'On Hold': 'border-left-orange-400',
    };

    return classMap[status] || 'border-left-teal-400';
  }
}
