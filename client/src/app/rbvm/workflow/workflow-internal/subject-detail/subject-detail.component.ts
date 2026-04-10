import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LoaderService } from '../../../../services/loader.service';
import { CommonService } from '../../../../services/common.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-subject-detail',
  templateUrl: './subject-detail.component.html',
  styleUrl: './subject-detail.component.scss'
})
export class SubjectDetailComponent implements OnInit{
  @Input() ticketId: any;
  requesterName: any;
  ticketDetails: any;
  request: any;
  requestDetail: any;
  requesterDetails: any;
  zoneId: number = 1;
  scannerId: number = 1;
  previousScanRefNumber: any;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  showRequesterHistory: boolean = true;
  pageNumber: number = 1;
  pageSize: number = 20;
  totalRecords: any;
  chatRemarks: any[] = [];
  showCommentBox: boolean = false;
  newComment: string = '';
  private _subscriptions: Subscription[] = [];
  linkToNavigate: string = '';
  display: boolean = false;

  constructor(
    private loaderService: LoaderService,
    private route: ActivatedRoute,
    private router: Router,
    private commonService: CommonService,
  ) {}

  ngOnInit(): void {
    // this.route.paramMap.subscribe(params => {
    //   this.ticketId = params.get('id');
    // });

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
        this.getTicketDetails();
      }
    });
    this._subscriptions.push(zoneScannerSub);
  }

  getTicketDetails() {
  this.showRequesterHistory = false;
  this.loaderService.show();
    this.commonService
      .commonHttpMethod('GET', 'detailById', false, {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        id: this.ticketId
      })
      .subscribe((res: any) => {
        this.loaderService.hide();
        this.request = res?.payload[0];
        this.requestDetail = res?.payload;
        this.requesterName = res.payload[0].requesterName;
        this.chatRemarks = res?.payload[0]?.Remarks || [];
      }, 
      (err: any) => {
        this.loaderService.hide();
      });
  }

  getRequestsListByRequester() {
    console.log("Requester Name", this.requesterName);
    this.loaderService.show();
    this.commonService
      .commonHttpMethod('GET', 'allRequestsList', false, {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        requesterName: this.requesterName,
      })
      .subscribe((res: any) => {
        this.loaderService.hide();
        this.requesterDetails = res?.payload;
        this.totalRecords = res.totalCount;
      }, 
      (err: any) => {
        this.loaderService.hide();
      });
  }
  
  back() {
    this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
      this.router.navigate(['/cytwin/workflow-internal']);
    });
  }

  capitalizeFirstLetter(value: any): string {
    if (!value) return '';
    return value.charAt(0).toUpperCase()
  }

  getScoreClass(score: number | null | undefined): string {
    if (!score) return '';
    if (score >= 1 && score <= 3) {
      return 'card-orange-op';
    }
    if (score >= 4 && score <= 6) {
      return 'card-blue-op';
    }
    if (score >= 7 && score <= 10) {
      return 'card-green-op';
    }
    return '';
  }

  
  showTable() {
    this.showRequesterHistory = true;
    this.getRequestsListByRequester();
  }

  hideList() {
    this.showRequesterHistory = false;
  }
  
  onPageChange(event: any) {
    console.log(event);
    let currentPage = this.pageNumber;
    let currentPageSize = this.pageSize;
    this.pageNumber = event.first / event.rows + 1;
    this.pageSize = event.rows;
    if (this.pageNumber !== currentPage || this.pageSize !== currentPageSize) {
      this.getRequestsListByRequester();
    }
  }

  toggleCommentBox() {
    this.showCommentBox = !this.showCommentBox;
    if (!this.showCommentBox) {
      this.newComment = '';
    }
  }
  
  addComment() {
    if (!this.newComment.trim()) return;
    const role = localStorage.getItem('role')?.toLowerCase();
    const payload = {
      ticketId: this.ticketId,
      role: role,
      comments: this.newComment.trim()
    };
    this.loaderService.show();
    this.commonService
      .commonHttpMethod('PUT', 'addRemarksForTickets', false, {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      }, payload)
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.newComment = '';
          this.showCommentBox = false;
          this.getTicketDetails();
        },
        (err: any) => {
          this.loaderService.hide();
        }
      );
  }

  getUniqueRefs(references: string[]): string[] {
    return [...new Set(references)];
  }

  openDialogLink(link: string) {
    this.linkToNavigate = link;
    this.display = true;
  }
 
  closeDialogLink() {
    this.display = false;
  }
 
  goToLink() {
    if (!/^https?:\/\//i.test(this.linkToNavigate)) {
      this.linkToNavigate = 'http://' + this.linkToNavigate;
    }
    window.open(this.linkToNavigate, '_blank');
    this.closeDialogLink();
  }
}