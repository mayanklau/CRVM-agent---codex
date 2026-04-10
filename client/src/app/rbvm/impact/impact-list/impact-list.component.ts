import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { CommonService } from '../../../services/common.service';
import { ActivatedRoute, Router } from '@angular/router';
import { asset } from '../../shared/models/vulnerability-list';
import { LoaderService } from '../../../services/loader.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-impact-list',
  templateUrl: './impact-list.component.html',
  styleUrl: './impact-list.component.scss',
})
export class ImpactListComponent {
  searchCompleted: boolean = false;
  model: any;
  modelHeaders: any;
  popupData: any;
  totalRecords: number = 0;
  @Input() type!: string;
  @Input() pathParam: string = '';
  selectedRows: any[] = [];
  selectedFormat: string = '';
  result: any;
  pageNumber: number = 1;
  pageSize: number = 50;
  assetId: string = '';
  zoneId: number = 1;
  scannerId: number = 1;
  scannerName: string = 'tenable';
  previousScanRefNumber: any;
  newScanRefNumber: any;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  private _subscriptions: Subscription[] = [];

  @Input() showDetails: boolean = false;
  @Input() parameterData: any;
  @Output() changeDetail = new EventEmitter<boolean>();
  @Output() closeList: EventEmitter<void> = new EventEmitter<void>();

  constructor(
    private commonService: CommonService,
    private route: ActivatedRoute,
    private loaderService: LoaderService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.commonService.currentScannerName.subscribe((source) => {
      this.scannerName = source;
    });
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
        this.model =
          asset[
            this.scannerName === 'tenable'
              ? 'tenable'
              : this.scannerName === 'grype'
              ? 'grype'
              : 'qualys'
          ];
        this.getDetailedData();
      }
    });
    this._subscriptions.push(zoneScannerSub);
    // let currentSource=localStorage.getItem('dataSource');
    // this.model = asset[currentSource=='tenable'?"tenable":"grype"];
    // this.getDetailedData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (
      changes['showDetails'] &&
      changes['showDetails'].currentValue !== undefined
    ) {
      this.showDetails = changes['showDetails'].currentValue;
    }
  }

  getDetailedData() {
    switch (this.type) {
      case 'hardware-confidentiality':
        this.gethardwareconfidentialityList();
        break;
      case 'hardware-integrity':
        this.gethardwareintegrityList();
        break;
      case 'hardware-availability':
        this.gethardwareavailabilityList();
        break;
      case 'software-confidentiality':
        this.getsoftwareconfidentialityList();
        break;
      case 'software-integrity':
        this.getsoftwareintegrityList();
        break;
      case 'software-availability':
        this.getsoftwareavailabilityList();
        break;
      case 'data-confidentiality':
        this.getdataconfidentialityList();
        break;
      case 'data-integrity':
        this.getdataintegrityList();
        break;
      case 'data-availability':
        this.getdataavailabilityList();
        break;
      case 'database-confidentiality':
        this.getdatabaseconfidentialityList();
        break;
      case 'database-integrity':
        this.getdatabaseintegrityList();
        break;
      case 'database-availability':
        this.getdatabaseavailabilityList();
        break;
      case 'api-confidentiality':
        this.getapiconfidentialityList();
        break;
      case 'api-integrity':
        this.getapiintegrityList();
        break;
      case 'api-availability':
        this.getapiavailabilityList();
        break;
      case 'humanresource-confidentiality':
        this.gethumanresconfidentialityList();
        break;
      case 'humanresource-integrity':
        this.gethumanresintegrityList();
        break;
      case 'humanresource-availability':
        this.gethumanresavailabilityList();
        break;
    }
  }

  getAssetDetailedData(product: any) {
    this.changeDetail.emit(true);
    switch (this.type) {
      case 'hardware-confidentiality':
        this.pathParam = product.IpAddress;
        this.showDetails = true;
        break;
      case 'hardware-integrity':
        this.pathParam = product.IpAddress;
        // this.assetId = product.AssetId;
        this.showDetails = true;
        break;
      case 'hardware-availability':
        this.pathParam = product.IpAddress;
        this.showDetails = true;
        break;
      case 'software-confidentiality':
        this.pathParam = product.IpAddress;
        this.showDetails = true;
        break;
      case 'software-integrity':
        this.pathParam = product.IpAddress;
        this.showDetails = true;
        break;
      case 'software-availability':
        this.pathParam = product.IpAddress;
        this.showDetails = true;
        break;
      case 'data-confidentiality':
        this.pathParam = product.IpAddress;
        this.showDetails = true;
        break;
      case 'data-integrity':
        this.pathParam = product.IpAddress;
        this.showDetails = true;
        break;
      case 'data-availability':
        this.pathParam = product.IpAddress;
        this.showDetails = true;
        break;
      case 'database-confidentiality':
        this.pathParam = product.IpAddress;
        this.showDetails = true;
        break;
      case 'database-integrity':
        this.pathParam = product.IpAddress;
        this.showDetails = true;
        break;
      case 'database-availability':
        this.pathParam = product.IpAddress;
        this.showDetails = true;
        break;
      case 'api-confidentiality':
        this.pathParam = product.IpAddress;
        this.showDetails = true;
        break;
      case 'api-integrity':
        this.pathParam = product.IpAddress;
        this.showDetails = true;
        break;
      case 'api-availability':
        this.pathParam = product.IpAddress;
        this.showDetails = true;
        break;
      case 'humanresource-confidentiality':
        this.pathParam = product.IpAddress;
        this.showDetails = true;
        break;
      case 'humanresource-integrity':
        this.pathParam = product.IpAddress;
        this.showDetails = true;
        break;
      case 'humanresource-availability':
        this.pathParam = product.IpAddress;
        this.showDetails = true;
        break;
    }
  }

  getCIASeverity(status: string) {
    switch (status) {
      case 'Low':
        return 'success';
      case 'Medium':
        return 'warning';
      case 'High':
        return 'danger';
      default:
        return '';
    }
  }

  getClass(value: number): string {
    if (value <= 2.5) {
      return 'low';
    } else if (value <= 5) {
      return 'moderate';
    } else if (value <= 7.5) {
      return 'high';
    } else {
      return 'very-high';
    }
  }

  onPageChange(event: any) {
    let currentPage = this.pageNumber;
    let currentPageSize = this.pageSize;
    this.pageNumber = event.first / event.rows + 1;
    this.pageSize = event.rows;
    if (this.pageNumber !== currentPage || this.pageSize !== currentPageSize) {
      this.getDetailedData();
    }
  }

  gethardwareconfidentialityList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod( 'assetUrl', 'GET', 'hardwareConfidentilaityList', {
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.popupData = res.result;
          this.totalRecords = res.totalCount;
          this.loaderService.hide();
          this.searchCompleted = true;
        },
        (err: any) => {
          this.popupData = [];
          this.loaderService.hide();
          this.searchCompleted = true;
        }
      );
  }

  gethardwareintegrityList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod( 'assetUrl', 'GET', 'hardwareIntegrityList', {
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.popupData = res.result;
          this.totalRecords = res.totalCount;
          this.loaderService.hide();
          this.searchCompleted = true;
        },
        (err: any) => {
          this.popupData = [];
          this.loaderService.hide();
          this.searchCompleted = true;
        }
      );
  }

  gethardwareavailabilityList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod( 'assetUrl', 'GET', 'hardwareAvailabilityList', {
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.popupData = res.result;
          this.totalRecords = this.popupData?.length;
          this.loaderService.hide();
          this.searchCompleted = true;
        },
        (err: any) => {
          this.popupData = [];
          this.loaderService.hide();
          this.searchCompleted = true;
        }
      );
  }

  getsoftwareconfidentialityList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod( 'assetUrl', 'GET', 'softwareConfidentialityList', {
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.popupData = res.result;
          this.totalRecords = res.totalCount;
          this.loaderService.hide();
          this.searchCompleted = true;
        },
        (err: any) => {
          this.popupData = [];
          this.loaderService.hide();
          this.searchCompleted = true;
        }
      );
  }

  getsoftwareintegrityList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod( 'assetUrl', 'GET', 'softwareIntegrityList', {
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.popupData = res.result;
          this.totalRecords = res.totalCount;
          this.loaderService.hide();
          this.searchCompleted = true;
        },
        (err: any) => {
          this.popupData = [];
          this.loaderService.hide();
          this.searchCompleted = true;
        }
      );
  }

  getsoftwareavailabilityList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod( 'assetUrl', 'GET', 'softwareAvailabilityList', {
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.popupData = res.result;
          this.totalRecords = res.totalCount;
          this.loaderService.hide();
          this.searchCompleted = true;
        },
        (err: any) => {
          this.popupData = [];
          this.loaderService.hide();
          this.searchCompleted = true;
        }
      );
  }

  getapiconfidentialityList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod( 'assetUrl', 'GET', 'apiConfidentialityList', {
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.popupData = res.result;
          this.totalRecords = res.totalCount;
          this.loaderService.hide();
          this.searchCompleted = true;
        },
        (err: any) => {
          this.popupData = [];
          this.loaderService.hide();
          this.searchCompleted = true;
        }
      );
  }

  getapiintegrityList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod( 'assetUrl', 'GET', 'apiIntegrityList', {
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.popupData = res.result;
          this.totalRecords = res.totalCount;
          this.loaderService.hide();
          this.searchCompleted = true;
        },
        (err: any) => {
          this.popupData = [];
          this.loaderService.hide();
          this.searchCompleted = true;
        }
      );
  }

  getapiavailabilityList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod( 'assetUrl', 'GET', 'apiAvailabilityList', {
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.popupData = res.result;
          this.totalRecords = res.totalCount;
          this.loaderService.hide();
          this.searchCompleted = true;
        },
        (err: any) => {
          this.popupData = [];
          this.loaderService.hide();
          this.searchCompleted = true;
        }
      );
  }

  getdataconfidentialityList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod( 'assetUrl', 'GET', 'dataConfidentialityList', {
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.popupData = res.result;
          this.totalRecords = res.totalCount;
          this.loaderService.hide();
          this.searchCompleted = true;
        },
        (err: any) => {
          this.popupData = [];
          this.loaderService.hide();
          this.searchCompleted = true;
        }
      );
  }

  getdataintegrityList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod( 'assetUrl', 'GET', 'dataIntegrityList', {
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.popupData = res.result;
          this.totalRecords = res.totalCount;
          this.loaderService.hide();
          this.searchCompleted = true;
        },
        (err: any) => {
          this.popupData = [];
          this.loaderService.hide();
          this.searchCompleted = true;
        }
      );
  }

  getdataavailabilityList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod( 'assetUrl', 'GET', 'dataAvailabilityList', {
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.popupData = res.result;
          this.totalRecords = res.totalCount;
          this.loaderService.hide();
          this.searchCompleted = true;
        },
        (err: any) => {
          this.popupData = [];
          this.loaderService.hide();
          this.searchCompleted = true;
        }
      );
  }

  getdatabaseconfidentialityList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod( 'assetUrl', 'GET', 'databaseConfidentialityList', {
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.popupData = res.result;
          this.totalRecords = res.totalCount;
          this.loaderService.hide();
          this.searchCompleted = true;
        },
        (err: any) => {
          this.popupData = [];
          this.loaderService.hide();
          this.searchCompleted = true;
        }
      );
  }

  getdatabaseintegrityList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod( 'assetUrl', 'GET', 'databaseIntegrityList', {
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.popupData = res.result;
          this.totalRecords = res.totalCount;
          this.loaderService.hide();
          this.searchCompleted = true;
        },
        (err: any) => {
          this.popupData = [];
          this.loaderService.hide();
          this.searchCompleted = true;
        }
      );
  }

  getdatabaseavailabilityList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod( 'assetUrl', 'GET', 'databaseAvailabilityList', {
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.popupData = res.result;
          this.totalRecords = res.totalCount;
          this.loaderService.hide();
          this.searchCompleted = true;
        },
        (err: any) => {
          this.popupData = [];
          this.loaderService.hide();
          this.searchCompleted = true;
        }
      );
  }

  gethumanresconfidentialityList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod( 'assetUrl', 'GET', 'humanResourceConfidentialityList', {
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.popupData = res.result;
          this.totalRecords = res.totalCount;
          this.loaderService.hide();
          this.searchCompleted = true;
        },
        (err: any) => {
          this.popupData = [];
          this.loaderService.hide();
          this.searchCompleted = true;
        }
      );
  }

  gethumanresintegrityList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod( 'assetUrl', 'GET', 'humanResourceIntegrityList', {
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.popupData = res.result;
          this.totalRecords = res.totalCount;
          this.loaderService.hide();
          this.searchCompleted = true;
        },
        (err: any) => {
          this.popupData = [];
          this.loaderService.hide();
          this.searchCompleted = true;
        }
      );
  }

  gethumanresavailabilityList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod( 'assetUrl', 'GET', 'humanResourceAvailabilityList', {
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.popupData = res.result;
          this.totalRecords = res.totalCount;
          this.loaderService.hide();
          this.searchCompleted = true;
        },
        (err: any) => {
          this.popupData = [];
          this.loaderService.hide();
          this.searchCompleted = true;
        }
      );
  }

  goBack() {
    this.closeList.emit();
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
