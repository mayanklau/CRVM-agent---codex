import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonService } from '../../services/common.service';
import { MenuItem, MessageService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { LoaderService } from '../../services/loader.service';
import { ListComponent } from '../../rbvm/list/list.component';
import {
  colorMappingBorder,
  colorMappingAsset,
} from '../../rbvm/shared/constants/colorMapping';
import { ConfigPopupComponent } from '../config-popup/config-popup.component';
import { vulnerability } from '../../rbvm/shared/models/vulnerability-list';
export interface SshActiveSystem {
  totalCount: number;
  CpmAssetId: string;
  IpAddress: string;
  HostName: string;
  SerialNumber: string;
  patchCount: number;
  patchStatus: string;
  patchAvailability: string;
  OperatingSystem: string;
  Department: string;
  environmentScore: string;
  scannerVulnerabilityScore: string;
  vulnerabilityDiscoveryScore: string;
  cytwinRiskScore: string;
  OccurrenceDate: string;
  Exploitability: string;
  Ransomware: string;
  Priority: string;
}
@Component({
  selector: 'app-tap-discovery',
  templateUrl: './tap-discovery.component.html',
  styleUrl: './tap-discovery.component.scss',
})
export class TapDiscoveryComponent implements OnInit {
  @ViewChild(ListComponent) listComponent!: ListComponent;
  isBarClicked: boolean = false;
  devicesIdentified: any;
  devicesWithVulnerabilities: any;
  devicesWithPatches: any;
  filteredDevicesData: any[] = [];
  barOptionsDevices: any;
  autohostCount: any;
  listTitle = 'Tap Discovery Host List';
  pathParam!: any;
  items: MenuItem[] = [];
  selectedWidget: string | null = null;
  deviceCount: any;
  isFocused: boolean = false;
  isHovered: boolean = false;
  ipAddress: string = '';
  zoneId: number = 1;
  scannerId: number = 1;
  previousScanRefNumber: any;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  sshActiveCount: number = 0;
  uniqueMacHostCount: number = 0;
  uniqueHostCount: number = 0;
  donughtOptions: any;
  osCategory: any;
  systemData: SshActiveSystem[] = [];
  showScan: boolean = false;
  totalAssetCount: number = 0;
  selectedListType: string = 'assets';
  autoHostListData: any;
  showAutoHostList: boolean = true;
  pageNumber: number = 1;
  pageSize: number = 50;
  totalRecords: number = 0;
  showList: boolean = true;
  showClose: boolean = false;
  type = 'autoHost';
  showActiveList: boolean = false;
  searchHostIp: string = '';
  searchTimeout: any = null;
  filteredSystemData: SshActiveSystem[] = [];

  constructor(
    private commonService: CommonService,
    private messageService: MessageService,
    private loaderService: LoaderService,
    public dialogService: DialogService,
  ) {
    this.osCategory = {
      labels: [
        'Windows',
        'Linux',
        'macOS',
        'Unix',
        'Network OS',
        'Virtual Appliances',
      ],
      datasets: [
        {
          data: [0, 0, 0, 0, 0, 0],
          backgroundColor: [
            '#23232f',
            '#33333e',
            '#1275c1',
            '#737387',
            '#083153',
            '#ffe600',
          ],
          borderWidth: 0,
        },
      ],
    };

    this.donughtOptions = {
      plugins: {
        legend: {
          display: false,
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
        this.intializeAutoDiscovery();
      }
    });
  }

  intializeAutoDiscovery() {
    this.getAutoHostCount();
    this.totalAssets();
    this.getSshActiveCount();
    this.getMacHostCount();
    this.getHostnameCount();
  }

  getSshActiveCount() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'sshHostCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.sshActiveCount = res?.payloadCount.count;
        },
        (err: any) => {
          this.loaderService.hide();
          this.sshActiveCount = 0;
        },
      );
  }

  getMacHostCount() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'tapMacHostCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.uniqueMacHostCount = res.payload[0].Count;
        },
        (err: any) => {
          this.loaderService.hide();
          this.uniqueMacHostCount = 0;
        },
      );
  }

  getHostnameCount() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'tapHostCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.uniqueHostCount = res.payload[0].Count;
        },
        (err: any) => {
          this.loaderService.hide();
          this.uniqueHostCount = 0;
        },
      );
  }

  getSshActiveList(hostIp?: string) {
    this.loaderService.show();
    const params: any = {
      zoneId: this.zoneId,
      scannerId: this.scannerId,
    };
    if (hostIp && hostIp.trim() !== '') {
      params.hostIp = hostIp.trim();
    }
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'sshActiveList', params)
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          if (res?.success && res?.payload) {
            this.systemData = res.payload;
          } else {
            this.systemData = [];
          }
        },
        () => {
          this.loaderService.hide();
          this.systemData = [];
        },
      );
  }

  onSearchHostIp() {
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }

    this.searchTimeout = setTimeout(() => {
      this.getSshActiveList(this.searchHostIp);
    }, 500);
  }

  clearSshSearch() {
    this.searchHostIp = '';
    this.getSshActiveList();
  }

  applyPatch(ipAddress: string) {
    this.loaderService.show();
    const payload = {
      targetIp: ipAddress,
    };
    this.commonService
      .commonApiMethod('assetUrl', 'POST', 'applyPatch', {}, payload)
      .subscribe(
        (res: any) => {
          if (
            res?.message == 'Patch Started Please Check Back After 30 Minutes'
          ) {
            this.loaderService.hide();
            this.messageService.add({
              key: 'menuToast',
              severity: 'success',
              summary: 'Success',
              detail: `Patch applied successfully for ${ipAddress}, Please check back after 30 minutes`,
            });
            this.getSshActiveList();
          } else {
            this.loaderService.hide();
            this.messageService.add({
              key: 'menuToast',
              severity: 'error',
              summary: 'Error',
              detail: `Failed to apply patch for ${ipAddress}`,
            });
          }
        },
        (err: any) => {
          this.loaderService.hide();
          this.messageService.add({
            key: 'menuToast',
            severity: 'error',
            summary: 'Error',
            detail: `Error applying patch for ${ipAddress}`,
          });
        },
      );
  }

  isPatchButtonDisabled(item: SshActiveSystem): boolean {
    return (
      item.patchStatus?.toLowerCase() === 'applied' ||
      item.patchAvailability?.toLowerCase() !== 'yes'
    );
  }

  getAutoHostCount() {
    this.loaderService.show();
    this.autohostCount = null;
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'autoHostCount')
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.autohostCount = res.payload[0].Count;
        },
        (err: any) => {
          this.autohostCount = 0;
          this.loaderService.hide();
        },
      );
  }

  totalAssets() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'hostCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.totalAssetCount = res.payload.mappedAssetCount;
        },
        (err: any) => {
          this.loaderService.hide();
          this.totalAssetCount = 0;
        },
      );
  }

  autoVulnList() {
    if (this.listComponent) {
      this.listComponent.reportsData = [];
    }
    this.type = 'autoHost';
    this.listTitle = 'Tap Discovery Host List';
    this.showActiveList = false;
    this.showList = true;
  }

  uniqueMacList() {
    if (this.listComponent) {
      this.listComponent.reportsData = [];
    }
    this.type = 'tapMacList';
    this.listTitle = 'Tap Discovery Host List';
    this.showActiveList = false;
    this.showList = true;
  }

  hostList() {
    if (this.listComponent) {
      this.listComponent.reportsData = [];
    }
    this.type = 'host';
    this.listTitle = 'Inventorised Host List';
    this.showActiveList = false;
    this.showList = true;
  }

  autoMacList() {
    if (this.listComponent) {
      this.listComponent.reportsData = [];
    }
    this.type = 'autoHost';
    this.listTitle = 'Total Unique Mac List';
    this.showActiveList = false;
    this.showList = true;
  }

  sshActiveList() {
    if (this.listComponent) {
      this.listComponent.reportsData = [];
    }
    this.type = 'sshActive';
    this.getSshActiveList();
    this.showActiveList = true;
    this.showList = false;
  }

  uniqueHostNameList() {
    if (this.listComponent) {
      this.listComponent.reportsData = [];
    }
    this.type = 'tapHostname';
    this.listTitle = 'Unique Hostname List';
    this.showActiveList = false;
    this.showList = true;
  }

  uniqueHostMacList() {
    if (this.listComponent) {
      this.listComponent.reportsData = [];
    }
    this.type = 'tapHostMacList';
    this.listTitle = 'Unique Hostname and Mac List';
    this.showActiveList = false;
    this.showList = true;
  }

  openPopUp(hostIp: any) {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'getInv', { hostIp: hostIp })
      .subscribe((res: any) => {
        this.loaderService.hide();
        this.dialogService.open(ConfigPopupComponent, {
          data: {
            details: res.payload[0],
            ipAddress: hostIp,
          },
          width: '60vw',
          contentStyle: { overflow: 'auto' },
        });
      });
  }

  showPopupForScan() {
    this.showScan = true;
  }
}
