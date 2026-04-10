import { Component, OnInit } from '@angular/core';
import { CommonService } from '../../../services/common.service';
import { LoaderService } from '../../../services/loader.service';
import { DialogService } from 'primeng/dynamicdialog';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { SlaListComponent } from '../sla-list/sla-list.component';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-sla-overview',
  templateUrl: './sla-overview.component.html',
  styleUrl: './sla-overview.component.scss',
})
export class SlaOverviewComponent implements OnInit {
  currentMonth: Date = new Date();
  monthData: any;
  data: any;
  options: any;
  totalFindings: any;
  zoneId: number = 1;
  scannerId: number = 1;
  previousScanRefNumber: any;
  private _subscriptions: Subscription[] = [];
  findingUnderSla: any;
  findingNotUnderSla: any;
  metSlaData = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  };
  missedSlaData = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  };
  withinSlaMoreData = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  };
  withinSlaLessData = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  };
  overDueMoreData = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  };
  overDueLessData = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  };
  totalPriorityData = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  };
  totalFindingsCount: any;
  totalOverdueCount: any;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  dateCounts: { [key: string]: number } = {};
  formattedDate: any;

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    private router: Router,
    public dialogService: DialogService,
    private messageService:MessageService
  ) {}

  ngOnInit() {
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
        this.intializeSla();
      }
    });
    this._subscriptions.push(zoneScannerSub);
    this.updateCalendar(this.currentMonth);
    this.data = {
      datasets: [
        {
          data: [1000],
          backgroundColor: '#C40C0C',
          hoverBackgroundColor: '#C40C0C',
          borderColor: ['transparent'],
        },
      ],
    };
    this.options = {
      cutout: '60%',
      plugins: {
        legend: {
          labels: {
            usePointStyle: true,
            font: {
              size: 14,
            },
            color: 'white',
          },
          color: 'white',
        },
      },
    };
  }

  intializeSla() {
    this.slaTotalFindings();
    this.metSla();
    this.missedSla();
    this.withinSlaMorethan30Days();
    this.withinSlaLess30Days();
    this.totalFindingsByPriority();
    this.overDueMoreThan30Days();
    this.overDueLessThan30Days();
    this.calendarData();
    this.missedSlaListtest();
  }

  slaTotalFindings() {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'slaTotal', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.totalFindings = res.totalFindings;
          this.findingUnderSla = res.findingUnderSLA;
          this.findingNotUnderSla = res.findingNotUnderSLA;
        },
        (err: any) => {
          this.totalFindings = 0;
          this.findingUnderSla = 0;
          this.findingNotUnderSla = 0;
        }
      );
  }

  metSla() {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'metSla', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.metSlaData = {
            critical: res.payload[0]?.Critical || 0,
            high: res.payload[1]?.High || 0,
            medium: res.payload[2]?.Medium || 0,
            low: res.payload[3]?.Low || 0,
          };
        },
        (err: any) => {
          this.metSlaData = {
            critical: 0,
            high: 0,
            medium: 0,
            low: 0,
          };
        }
      );
  }

  metSlaList(priority: any) {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'metSlaList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        priority: priority,
      })
      .subscribe((res: any) => {
        this.dialogService.open(SlaListComponent, {
          header: 'Met SLA List',
          data: {
            details: res.payload,
            totalRecords: res.totalCount,
          },
          width: '90vw',
          contentStyle: { overflow: 'auto' },
        });
      });
  }

  missedSlaListtest() {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'missedSlaList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe((res: any) => {
        // this.dialogService.open(SlaListComponent, {
        //   header: 'Missed SLA List',
        //   data: {
        //     details: res.payload,
        //     totalRecords: res.totalCount,
        //   },
        //   width: '90vw',
        //   contentStyle: { overflow: 'auto' },
        // });
      });
  }

  missedSlaList(priority: any) {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'missedSlaList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        priority: priority,
      })
      .subscribe((res: any) => {
        this.dialogService.open(SlaListComponent, {
          header: 'Missed SLA List',
          data: {
            details: res.payload,
            totalRecords: res.totalCount,
          },
          width: '90vw',
          contentStyle: { overflow: 'auto' },
        });
      });
  }

  missedSla() {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'missedSla', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.missedSlaData = {
            critical: res.payload[0]?.Critical || 0,
            high: res.payload[1]?.High || 0,
            medium: res.payload[2]?.Medium || 0,
            low: res.payload[3]?.Low || 0,
          };
        },
        (err: any) => {
          this.missedSlaData = {
            critical: 0,
            high: 0,
            medium: 0,
            low: 0,
          };
        }
      );
  }

  withinSlaMorethan30Days() {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'withinSla', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        overdueType: 'moreThan30Days',
      })
      .subscribe(
        (res: any) => {
          this.withinSlaMoreData = {
            critical: res.payload[0]?.Critical || 0,
            high: res.payload[1]?.High || 0,
            medium: res.payload[2]?.Medium || 0,
            low: res.payload[3]?.Low || 0,
          };
        },
        (err: any) => {
          this.withinSlaMoreData = {
            critical: 0,
            high: 0,
            medium: 0,
            low: 0,
          };
        }
      );
  }

  withinSlaLess30Days() {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'withinSla', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        overdueType: 'lessThan30Days',
      })
      .subscribe(
        (res: any) => {
          this.withinSlaLessData = {
            critical: res.payload[0]?.Critical || 0,
            high: res.payload[1]?.High || 0,
            medium: res.payload[2]?.Medium || 0,
            low: res.payload[3]?.Low || 0,
          };
        },
        (err: any) => {
          this.withinSlaLessData = {
            critical: 0,
            high: 0,
            medium: 0,
            low: 0,
          };
        }
      );
  }

  withinSlaList(overdueType: any, priority: any) {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'withinSlaList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        overdueType: overdueType,
        priority: priority,
      })
      .subscribe((res: any) => {
        this.dialogService.open(SlaListComponent, {
          header: 'Within SLA List',
          data: {
            details: res.payload,
            totalRecords: res.totalCount,
          },
          width: '90vw',
          contentStyle: { overflow: 'auto' },
        });
      });
  }

  overDueMoreThan30Days() {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'overDueSla', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        overdueType: 'moreThan30Days',
      })
      .subscribe(
        (res: any) => {
          this.overDueMoreData = {
            critical: res.payload[0]?.Critical || 0,
            high: res.payload[1]?.High || 0,
            medium: res.payload[2]?.Medium || 0,
            low: res.payload[3]?.Low || 0,
          };
        },
        (err: any) => {
          this.overDueMoreData = {
            critical: 0,
            high: 0,
            medium: 0,
            low: 0,
          };
        }
      );
  }

  overDueLessThan30Days() {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'overDueSla', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        overdueType: 'lessThan30Days',
      })
      .subscribe(
        (res: any) => {
          this.overDueLessData = {
            critical: res.payload[0]?.Critical || 0,
            high: res.payload[1]?.High || 0,
            medium: res.payload[2]?.Medium || 0,
            low: res.payload[3]?.Low || 0,
          };
          this.totalOverdueCount =
            this.overDueLessData.critical +
            this.overDueLessData.high +
            this.overDueLessData.medium +
            this.overDueLessData.low +
            this.overDueMoreData.critical +
            this.overDueMoreData.high +
            this.overDueMoreData.medium +
            this.overDueMoreData.low;
        },
        (err: any) => {
          this.overDueLessData = {
            critical: 0,
            high: 0,
            medium: 0,
            low: 0,
          };
          this.totalOverdueCount = 0;
        }
      );
  }

  overDueSlaList(overdueType: any, priority: any) {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'overDueSlaList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        overdueType: overdueType,
        priority: priority,
      })
      .subscribe((res: any) => {
        this.dialogService.open(SlaListComponent, {
          header: 'OverDue SLA List',
          data: {
            details: res.payload,
            totalRecords: res.totalCount,
          },
          width: '90vw',
          contentStyle: { overflow: 'auto' },
        });
      });
  }

  totalFindingsByPriority() {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'slaPriority', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.totalPriorityData = {
            critical: res.payload[0]?.Critical || 0,
            high: res.payload[1]?.High || 0,
            medium: res.payload[2]?.Medium || 0,
            low: res.payload[3]?.Low || 0,
          };
          this.totalFindingsCount =
            this.totalPriorityData.critical +
            this.totalPriorityData.high +
            this.totalPriorityData.medium +
            this.totalPriorityData.low;
        },
        (err: any) => {
          this.totalPriorityData = {
            critical: 0,
            high: 0,
            medium: 0,
            low: 0,
          };
          this.totalFindingsCount = 0;
        }
      );
  }

  calendarData() {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'calendarData', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        // priority: 'Low',
      })
      .subscribe((res: any) => {
        this.dateCounts = this.mapCountsToDates(res.payload);
      });
  }


  selectDate(day: number) {
    const selectedDate = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth(), day);
    const istOffset = 5.5 * 60 * 60 * 1000; 
    const istDate = new Date(selectedDate.getTime() + istOffset);
    const formattedDate = istDate.toISOString().split('T')[0]; 
    this.datePriority(formattedDate);
    console.log("Selected Date (IST):", formattedDate);
  }
  // date priority api 
  datePriority(date: any) {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'datePriority', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        date : date,
      })
      .subscribe((res: any) => {
        this.dialogService.open(SlaListComponent, {
          header: `Organisational Overview - ${date}`,
          data: {
            details: res.payload,
            totalRecords: res.totalCount,
          },
          width: '90vw',
          contentStyle: { overflow: 'auto' },
        });
      });
  }
  mapCountsToDates(data: any[]): { [key: string]: number } {
    const dateCounts: { [key: string]: number } = {};
    data.forEach((item) => {
      const localDate = new Date(item.date).toLocaleDateString('en-CA'); 
      dateCounts[localDate] = item.count;
    });
    return dateCounts;
  }
  
  getCountForDay(day: number): number | null {
    if (!this.dateCounts) {
      return null;
    }
    const dayDate = new Date(
      this.currentMonth.getFullYear(),
      this.currentMonth.getMonth(),
      day
    );
    const formattedDate = dayDate.toLocaleDateString('en-CA'); 
    return this.dateCounts[formattedDate] || null;
  }

  updateCalendar(date: Date) {
    this.monthData = this.getMonthData(date);
  }

  getMonthData(date: Date) {
    const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
    const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);

    return {
      name: this.formatMonthYear(monthStart),
      days: this.getDaysInMonth(monthStart, monthEnd),
    };
  }

  formatMonthYear(date: Date): string {
    const options = {
      year: 'numeric',
      month: 'long',
    } as Intl.DateTimeFormatOptions;
    return new Intl.DateTimeFormat('en-US', options).format(date);
  }

  getDaysInMonth(start: Date, end: Date): number[] {
    const days = [];
    for (
      let date = new Date(start);
      date <= end;
      date.setDate(date.getDate() + 1)
    ) {
      days.push(date.getDate());
    }
    return days;
  }

  nextMonth() {
    this.currentMonth.setMonth(this.currentMonth.getMonth() + 1);
    this.updateCalendar(this.currentMonth);
  }

  previousMonth() {
    this.currentMonth.setMonth(this.currentMonth.getMonth() - 1);
    this.updateCalendar(this.currentMonth);
  }

  isToday(day: number): boolean {
    const today = new Date();
    return (
      today.getDate() === day &&
      today.getMonth() === this.currentMonth.getMonth() &&
      today.getFullYear() === this.currentMonth.getFullYear()
    );
  }



  downloadpage() {
    this.messageService.add({
      key: 'downloadToast',
      severity: 'info',
      summary: 'Downloading...',
      detail: 'Your download is in progress.',
      sticky: true, // Keep the toast open until updated
    });
    this.commonService.downloadPDF("sla")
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
  
  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }
} 