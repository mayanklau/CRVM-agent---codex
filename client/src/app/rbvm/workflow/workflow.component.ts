import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CommonService } from '../../services/common.service';
import { LoaderService } from '../../services/loader.service';
import { MessageService } from 'primeng/api';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { MenuItem } from 'primeng/api';

import { forkJoin, Subscription } from 'rxjs';
import { Router } from '@angular/router';

@Component({
  selector: 'app-workflow',
  templateUrl: './workflow.component.html',
  styleUrl: './workflow.component.scss',
})
export class WorkflowComponent implements OnInit {
  isLoadingRequestStatus: boolean = false;
  errorRequestStatus: boolean = false;
  errorMessageRequestStatus: string = '';

  isLoadingRequestCategory: boolean = false;
  errorRequestCategory: boolean = false;
  errorMessageRequestCategory: string = '';

  isLoadingRequestDepartment: boolean = false;
  errorRequestDepartment: boolean = false;
  errorMessageRequestDepartment: string = '';

  isLoadingRequestLevel: boolean = false;
  errorRequestLevel: boolean = false;
  errorMessageRequestLevel: string = '';

  ref: DynamicDialogRef | undefined;
  requestStatusData: any;
  requestOpen: any;
  requestClosed: any;
  requestOnHold: any;
  requestDue: any;
  requestResolved: any;
  requestStatusDetails: any;
  requestStatus: any;
  selectedTicketsData: any[] = [];
  selectedStatus: string = '';
  showTicketsTable: boolean = false;

  items: MenuItem[];

  stages = [
    { label: 'Stage 1', height: 100 },
    { label: 'Stage 2', height: 80 },
    { label: 'Stage 3', height: 60 },
    { label: 'Stage 4', height: 40 },
    { label: 'Stage 5', height: 20 },
  ];

  markerConfig: any = {
    '0': { color: '#555', size: 4, label: '0', type: 'line' },
    '200': { color: '#555', size: 8, label: '200', type: 'line' },
    '400': { color: '#555', size: 4, label: '400', type: 'line' },
    '600': { color: '#555', size: 4, type: 'line' },
    '800': { color: '#555', size: 6, label: '800', type: 'line' },
    '1000': { color: '#555', size: 4, label: '1000', type: 'line' },
  };

  ticketdonutdata: any;
  requestCategoryData: any;
  requestCategoryDetails: any;
  requestCategoryDataSecurity: any;
  requestLevelData: any;
  requestLevelDetails: any;
  ticketmodedata: any;
  totalRequestsCount: any;
  totalCategoryCount: any;
  requestDepartmentData: any;
  totalDepartmentCount: any;
  doughnutOptions: any;
  requestDepartmentDataSecurity: any;
  pieOptions: any;
  mclData: any;
  horizontalBarOptions: any;
  lineOptions: any;
  requestDueDate: any;
  zoneId: number = 1;
  scannerId: number = 1;
  previousScanRefNumber: any;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  private _subscriptions: Subscription[] = [];

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    public dialogService: DialogService,
    public messageService: MessageService,
    private router: Router
  ) {
    this.items = [];

    this.pieOptions = {
      plugins: {
        legend: {
          display: true,
          position: 'right',
          labels: {
            usePointStyle: true,
            font: {
              family: '"ey_interstate", sans-serif',
              size: (2 * window.innerHeight) / 100,
            },
            color: '#a1a1aa',
          },
          color: '#a1a1aa',
        },
      },
    };

    this.doughnutOptions = {
        maintainAspectRatio: false,
        aspectRatio: 1.3,
        responsive: true,
        cutout: '70%',
        plugins: {
          legend: {
            position: 'right',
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
    }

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
            color: '#8a8a9b',
            font: {
              family: '"ey_interstate", sans-serif',
              size: (2 * window.innerHeight) / 100,
              weight: 500,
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

    this.lineOptions =  {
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
    }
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
        this.initializeWorkflow();
      }
    });
    this._subscriptions.push(zoneScannerSub);

  }

  initializeWorkflow() 
  {
    this.loadRequestStatus();
    this.loadRequestDueDate();
    this.loadRequestDepartment();
    this.loadMCLData();
  }

  loadMCLData(){
    this.loaderService.show();
    this.commonService.commonApiMethod('assetUrl', 'GET', 'requestMlc').subscribe(
      (res: any) => {
      const result = res.result;

      const modeLabels = Object.keys(result.mode).map(
        key => `${key}: ${result.mode[key]}`
      );
      const modeValues = Object.values(result.mode);

      this.ticketmodedata = {
        labels: modeLabels,
        datasets: [
          {
            data: modeValues,
            backgroundColor: this.generateColors(modeValues.length, '--red-'),
            hoverBackgroundColor: this.generateColors(modeValues.length, '--red-'),
            borderColor: ['transparent'],
          },
        ],
      };

      const priorityLabels = Object.keys(result.priority).map(
        key => `${key}: ${result.priority[key]}`
      );
      const priorityValues = Object.values(result.priority);

      this.ticketdonutdata = {
        labels: priorityLabels,
        datasets: [
          {
            data: priorityValues,
            backgroundColor: this.generateColors(modeValues.length, '--blue-'),
            hoverBackgroundColor: this.generateColors(modeValues.length, '--blue-'),
            borderColor: ['transparent'],
          },
        ],
      };

      const levelLabels = Object.keys(result.level).map(
        key => `${key}: ${result.level[key]}`
      );
      const levelValues = Object.values(result.level);

      this.requestLevelDetails = {
        labels: levelLabels,
        datasets: [
          {
            data: levelValues,
            backgroundColor: this.generateColors(modeValues.length, '--purple-'),
            hoverBackgroundColor: this.generateColors(modeValues.length, '--purple-'),
            borderColor: ['transparent'],
          },
        ],
      };

      this.requestCategoryData = Object.keys(result.category).map((key) => ({
          categoryName: key,
          Count: result.category[key],
        }));
      });
  }

  loadRequestDueDate() {
    this.loaderService.show();
    this.errorRequestStatus = false;
     this.commonService
     .commonApiMethod('assetUrl', "GET", "requestDueDate", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      }).subscribe({
      next: (res: any) => {
        this.requestDueDate = res.resultData;
        this.requestDue = res?.resultData.DueToday.requestList.reverse();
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
  }

  showTable() {
    this.showTicketsTable = true;
  }

  loadRequestStatus() {
    this.loaderService.show();
    this.errorRequestStatus = false;
    this.commonService.commonApiMethod('assetUrl', 'GET', 'requestStatus').subscribe({
      next: (res: any) => {
      const data = res.result;
      this.requestStatusData = Object.keys(data)
        .filter(key => key !== 'netRequestCount')
        .map(key => ({
          StatusName: key,
          Count: data[key].count,
          requestList: data[key].requestList
        }));

        this.totalRequestsCount = res.result.netRequestCount;

        this.requestStatusDetails = {
        labels: this.requestStatusData.map((d:any) => `${d.StatusName}: ${d.Count}`),
        datasets: [
          {
            label: 'Ticket Count',
            backgroundColor: '#1275c1',
            data: this.requestStatusData.map((d:any) => d.Count),
            barThickness: 3,
            borderRadius: 6
          }
        ]
      };

      this.requestStatus = [
        {
          label: 'Tickets Resolved',
          count: data?.Resolved?.count ?? 0
        },
        {
          label: 'Open Tickets',
          count: data?.Open?.count ?? 0
        },
        {
          label: 'Closed Tickets',
          count: data?.Closed?.count ?? 0
        },
        {
          label: 'Tickets Due today',
          count: this.requestDueDate?.DueToday?.count ?? 0
        },
        {
          label: 'Tickets on Hold',
          count: data?.['On Hold']?.count ?? 0
        },
        {
          label: 'Tickets Over Due',
          count: this.requestDueDate?.Overdue?.count ?? 0
        }
      ];
      },
      error: (error) => {
        this.errorRequestStatus = true;
        this.errorMessageRequestStatus = 'Failed to load request status data.';
        this.loaderService.hide();
      },
    });
  }

showTickets(status: string) {
  this.selectedStatus = status;
  this.showTicketsTable = true;

  switch (status) {
    case 'Open Tickets':
      this.selectedTicketsData = this.requestStatusData.find((item:any) => item.StatusName === 'Open')?.requestList || [];
      break;
    case 'Tickets on Hold':
      this.selectedTicketsData = this.requestStatusData.find((item:any) => item.StatusName === 'On Hold')?.requestList || [];
      break;
    case 'Closed Tickets':
      this.selectedTicketsData = this.requestStatusData.find((item:any) => item.StatusName === 'Closed')?.requestList || [];
      break;
    case 'Tickets Resolved':
      this.selectedTicketsData = this.requestStatusData.find((item:any) => item.StatusName === 'Resolved')?.requestList || [];
      break;
    case 'Tickets Due today':
      this.selectedTicketsData = this.requestDueDate?.DueToday?.requestList || [];
      break;
    case 'Tickets Over Due':
      this.selectedTicketsData = this.requestDueDate?.Overdue?.requestList || [];
      break;
    default:
      this.selectedTicketsData = [];
  }
}

  calculateVisibleWidth(count: number, totalCount: number): number {
    const basePercentage = (count / totalCount) * 100;
    const minVisiblePercentage = 5;
    return Math.max(basePercentage, minVisiblePercentage);
  }

  loadRequestDepartment() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'getDept')
      .subscribe((res: any) => {
        const result = res.resultData;
        
        this.requestDepartmentData = Object.keys(result)
          .filter(key => key !== 'netRequestCount')
          .map(key => ({
            DepartmentName: key,
            Count: result[key].count
          }));

        this.totalDepartmentCount = this.requestDepartmentData.reduce(
          (sum: number, item: any) => sum + item.Count,
          0
        );

        this.loaderService.hide();
      });
  }

  newticket() {
    this.router.navigate(['cytwin/workflow/create']);
  }

  getSelected($event: any) {
    console.log($event, 'chartContext==');
  }

  downloadpage() {
    this.messageService.add({
      key: 'downloadToast',
      severity: 'info',
      summary: 'Downloading...',
      detail: 'Your download is in progress.',
      sticky: true,
    });
    this.commonService
      .downloadPDF('workflow-external', 'Workflow Dashboard')
      .then(() => {
        this.messageService.clear('downloadToast');
        this.messageService.add({
          key: 'downloadToast',
          severity: 'success',
          summary: 'Download Complete',
          detail: 'Your PDF has been downloaded successfully.',
          life: 3000,
        });
      })
      .catch((error) => {
        this.messageService.clear('downloadToast');
        this.messageService.add({
          key: 'downloadToast',
          severity: 'error',
          summary: 'Download Failed',
          detail: 'An error occurred while downloading the PDF.',
          life: 3000,
        });
      });
    // this.commonService.downloadPDF("workflow-external", "Workflow Dashboard");
  }

  getCssVariableValue(variableName: string): string {
    return getComputedStyle(document.documentElement)
      .getPropertyValue(variableName)
      .trim();
  }

  generateColors(count: number, colorPrefix: string): string[] {
    const shades = [300, 400, 500, 600, 700, 800, 900];
    const colors: string[] = [];
    
    for(let i = 0; i < count; i++) {
      const shade = shades[i % shades.length];
      const color = this.getCssVariableValue(`${colorPrefix}${shade}`);
      colors.push(color || '#000000');
    }
    
    return colors;
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'Open':
        return 'open';
      case 'Closed':
        return 'closed';
      case 'On Hold':
        return 'onHold';
      case 'Resolved':
        return 'resolved';
      case 'OverDue':
        return 'overDue';
      default:
        return '';
    }
  }

  ngOnDestroy(): void {}
}
