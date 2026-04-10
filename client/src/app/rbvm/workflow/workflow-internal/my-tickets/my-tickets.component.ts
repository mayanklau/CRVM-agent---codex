import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { CommonService } from '../../../../services/common.service';
import { LoaderService } from '../../../../services/loader.service';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';

@Component({
  selector: 'app-my-tickets',
  templateUrl: './my-tickets.component.html',
  styleUrls: ['./my-tickets.component.scss'],
})
export class MyTicketsComponent implements OnInit {
  tickets: any[] = [];
  isLoading: boolean = false;
  error: boolean = false;
  errorMessage: string = '';
  scanner: string = 'tenable';
  zoneId: number = 1;
  scannerId: number = 1;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  previousScanRefNumber: any;
  private _subscriptions: Subscription[] = [];
  ticketId: any;
  showDetails: boolean = false;
  crossButton: boolean = false;
  @Output() ticketClicked = new EventEmitter<string>();

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    private router: Router,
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
        this.loadMyTickets();
      }
    });
    this._subscriptions.push(zoneScannerSub);
  }

  loadMyTickets() {
    this.isLoading = true;
    const userId = localStorage.getItem('id');
    this.commonService
      .commonHttpMethod('GET', 'loadMyTicketDetails', false, {
        zoneId: this.zoneId, 
        scannerId: this.scannerId,
        userId: userId
      })
      .subscribe(
        (res: any) => {
          if (res.success) {
            this.tickets = res.payload;
          } else {
            this.error = true;
            this.errorMessage = 'Failed to load tickets.';
          }
          this.isLoading = false;
        },
        (error) => {
          console.error('Error fetching my tickets:', error);
          this.error = true;
          this.errorMessage = 'Failed to load tickets.';
          this.isLoading = false;
        }
      );
  }

  viewTicketDetails(ticketId: number) {
    this.ticketId = ticketId;
    this.showDetails = true;
  }

  backToList() {
    this.showDetails = false;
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

  onSubjectClick(id: string) {
    this.ticketClicked.emit(id);
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
