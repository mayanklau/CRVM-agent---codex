import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonService } from '../../services/common.service';
import { MenuItem } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { LoaderService } from '../../services/loader.service';
import { ListComponent } from '../../rbvm/list/list.component';

@Component({
  selector: 'app-auto-discovery',
  templateUrl: './auto-discovery.component.html',
  styleUrl: './auto-discovery.component.scss',
})
export class AutoDiscoveryComponent {
  @ViewChild(ListComponent) listComponent!: ListComponent;
  isBarClicked: boolean = false;
  devicesIdentified: any;
  devicesWithVulnerabilities: any;
  devicesWithPatches: any;
  filteredDevicesData: any[] = [];
  barOptionsDevices: any;
  autohostCount: any;
  autoVulnerableCount: any;
  autoKevCount: any;
  autoCweCount: any;
  autoRansomwareCount: any;
  autoEpssCount: any;
  autoExpoiltCount: any;
  type!: any;
  listTitle!: any;
  pathParam!: any;
  items: MenuItem[] = [];
  showList: boolean = false;
  selectedWidget: string | null = null;
  patchByDevice: {
    key: string;
    count: number;
    ipAddresses: { key: string; count: number }[];
  }[] = [];
  vulnByDevice: {
    key: string;
    count: number;
    ipAddresses: { key: string; count: number }[];
  }[] = [];
  deviceCount: any;
  patchByDeviceChartDetails: any;
  vulnByDeviceChartDetails: any;
  deviceTypeChartDetails: any;
  isFocused:boolean = false;
  isHovered:boolean = false;
  patchStatus: string = '';
  printerValue: number = 3;
  routerValue: number = 14;
  ipAddress: string = '';
  totalVulnBySeverity: any;
  autoVulnSeverity = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    none: 0
  };
  
  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    public dialogService: DialogService,
  ) {}

  ngOnInit(): void {
    this.getAutoHostCount();
    this.getVulnerableCount();
    this.getAutoKevCount();
    this.getAutoCweCount();
    this.getAutoEpssCount();
    this.getAutoExploitCount();
    this.getAutoRansomwareCount();
    this.getPatchByDevice();
    this.getVulnByDevice();
    this.getDeviceTypeCount();  
    this.getAutoDiscVulnSeverity();
  }

  getPatchByDevice() {
    this.loaderService.show();
    this.commonService.commonApiMethod('assetUrl', 'GET', 'autoDevicePatchByOsIp').subscribe((res: any) => {
      this.loaderService.hide();
      this.patchByDevice = res.payload;
    }) 
  }

  getVulnByDevice() {
    this.loaderService.show();
    this.commonService.commonApiMethod('assetUrl', 'GET', 'autoDeviceVulnByOsIp').subscribe((res: any) => {
      this.vulnByDevice = res.payload;
      this.loaderService.hide();
    }) 
  }

  getDeviceTypeCount() {
    this.loaderService.show();
    this.commonService.commonApiMethod('assetUrl', 'GET', 'autoDeviceCountByOs').subscribe((res: any) => {
      this.deviceCount = res.payload;
      this.loaderService.hide();
    }) 
  }

  getAutoDiscVulnSeverity() {
    this.loaderService.show();
    this.commonService.commonApiMethod('assetUrl', 'GET', 'autoDiscoveryVulnSeverity')
      .subscribe((res: any) => {
        this.loaderService.hide();

        const data = res?.result;

        this.autoVulnSeverity = {
          critical: data?.find((x: any) => x.key === 'Critical')?.count || 0,
          high: data?.find((x: any) => x.key === 'High')?.count || 0,
          medium: data?.find((x: any) => x.key === 'Medium')?.count || 0,
          low: data?.find((x: any) => x.key === 'Low')?.count || 0,
          none: data?.find((x: any) => x.key === 'None')?.count || 0,
        };
      }, (err: any) => {
        this.loaderService.hide();
      });
  }

  getProgressForDeviceCount(count: number): number {
    if (!this.autohostCount) return 0;
    return Math.min(Math.round((count / this.autohostCount) * 100), 100);
  }

  getAutoHostCount() {
    this.loaderService.show();
    this.autohostCount = null;
    this.commonService
      .commonApiMethod( 'assetUrl', 'GET', 'autoHostCountEy')
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.autohostCount = res.payload[0].Count;
        },
        (err: any) => {
          this.autohostCount = 0;
          this.loaderService.hide();
        }
      );
  }

  autoHostList() {
    if (this.listComponent) {
      this.listComponent.reportsData = [];
    }
    this.type = 'eyAutoHost';
    this.listTitle = 'Host List';
    this.showList = true;
    this.selectedWidget = 'div1';
  }

  autoVulnerabilityList() {
    if (this.listComponent) {
      this.listComponent.reportsData = [];
    }
    this.type = 'autoVulnerabilityList';
    this.listTitle = 'Vulnerability List';
    this.showList = true;
    this.selectedWidget = 'div1';
  }

  getVulnerableCount() {
    this.loaderService.show();
    this.autoVulnerableCount = null;
    this.commonService
      .commonApiMethod( 'assetUrl', 'GET', 'autoVulnerabilityCount')
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.autoVulnerableCount = res.payload[0].Count;
        },
        (err: any) => {
          this.autoVulnerableCount = 0;
          this.loaderService.hide();
        }
      );
  }

  getAutoKevCount() {
    this.loaderService.show();
    this.autoKevCount = null;
    this.commonService
      .commonApiMethod( 'assetUrl', 'GET', 'autoKevCount')
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.autoKevCount = res.payload[0].Count;
        },
        (err: any) => {
          this.autoKevCount = 0;
          this.loaderService.hide();
        }
      );
  }

  getAutoEpssCount() {
    this.loaderService.show();
    this.autoEpssCount = null;
    this.commonService
      .commonApiMethod( 'assetUrl', 'GET', 'autoEpssCount')
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.autoEpssCount = res.payload[0].Count;
        },
        (err: any) => {
          this.autoEpssCount = 0;
          this.loaderService.hide();
        }
      );
  }

  getAutoRansomwareCount() {
    this.loaderService.show();
    this.autoRansomwareCount = null;
    this.commonService
      .commonApiMethod( 'assetUrl', 'GET', 'autoRansomwareCount')
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.autoRansomwareCount = res.payload[0].netRansomwareDetections;
        },
        (err: any) => {
          this.autoRansomwareCount = 0;
          this.loaderService.hide();
        }
      );
  }

  getAutoExploitCount() {
    this.loaderService.show();
    this.autoExpoiltCount = null;
    this.commonService
      .commonApiMethod( 'assetUrl', 'GET', 'autoExpoiltCount')
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.autoExpoiltCount = res.payload[0].Count;
        },
        (err: any) => {
          this.autoExpoiltCount = 0;
          this.loaderService.hide();
        }
      );
  }

  getAutoCweCount() {
    this.loaderService.show();
    this.autoCweCount = null;
    this.commonService
      .commonApiMethod( 'assetUrl', 'GET', 'autoCweCount')
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.autoCweCount = res.payload[0].Count;
        },
        (err: any) => {
          this.autoCweCount = 0;
          this.loaderService.hide();
        }
      );
  }

  clickUni() {
    let data = '';
    this.type = 'unique-vuln';
    this.listTitle = 'Unique Vulnerability List';
    this.pathParam = data;
    this.showList = true;
    this.selectedWidget = 'div3';
  }
  
  closeTable() {
    this.isBarClicked = false;
  }

  hideAssetList() {
    this.showList = false;
  }
}