import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CommonService } from '../../services/common.service';
import { LoaderService } from '../../services/loader.service';
import { MessageService } from 'primeng/api';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { Subscription } from 'rxjs';
import { ThemeService } from '../../services/theme.service';
import { HttpHeaders } from '@angular/common/http';
import { ChangeDetectorRef } from '@angular/core';
import { graphic } from 'echarts';
import { TieredMenu } from 'primeng/tieredmenu';
import { DetailPopupComponent } from '../detail-popup/detail-popup.component';

@Component({
  selector: 'app-zones',
  templateUrl: './zones.component.html',
  styleUrl: './zones.component.scss',
})
export class ZonesComponent implements OnInit {
  @ViewChild('datasourcemenu') datasourcemenu!: TieredMenu;
  pageNumber: number = 1;
  pageSize: number = 20;
  severity: any;
  case: any;
  groupedVulnCount: any;
  totalVulnCount: any;
  totalIndexedVulnCount: any;
  prioritizedAssetCount: any;
  lightTheme: boolean = false;
  showScan: boolean = false;
  zoneId: number = 1;
  scannerId: number = 1;
  previousScanRefNumber: any;
  vulnScore: any;
  EnvScore: any;
  cytwinScore: any;
  vulnCountData: any;
  CVSSV3Count: any;
  epssCount: any;
  hostKevData: any;
  aescount: any;
  zone1Timings: any[] = [];
  zone2Timings: any[] = [];
  zone3Timings: any[] = [];
  zone4Timings: any[] = [];
  selectedZone1Time: any;
  selectedZone2Time: any;
  selectedZone3Time: any;
  selectedZone4Time: any;
  scanRefNumber: any = 0;
  tieredMenuItems: any[] = [];
  private _subscriptions: Subscription[] = [];
  requestOpen: any;
  requestResolved: any;
  requestClosed: any;
  requestOnHold: any;
  totalFindings: any;
  findingUnderSla: any;
  metSlaData: any;
  missedSlaData: any;
  vulnBySeverity: any;
  requestTicketStatusData: any;
  cytwinGuageOption: any;

  envguageOption: any;

  vulnguageOption: any;
  originalVulnCount: any;
  scanList: any;
  scanDate: any;
  currentView: 'dashboard' | 'alternate' = 'dashboard';

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    public dialogService: DialogService,
    public messageService: MessageService,
    private themeSeverice: ThemeService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.initializeZones();
    this.preloadAllZones();
    this.themeSeverice.themeSubject.subscribe((res: any) => {
      this.lightTheme = res === 'light-theme';
      this.setVulnerabilityScore();
      this.setEnvironmentScore();
      this.setCytwinScore();
    });
      }

  initializeZones() {
    this.getVulnerabilityScore();
    this.getScanList();
    this.getEnvironmentScore();
    this.getCytwinSore();
    this.getHostNetVulnerabilityCount();
    this.getCvss3Count();
    this.getEpssCount();
    this.getKevCount();
    this.getaescount();
    this.slaTotalFindings();
    this.missedSla();
    this.metSla();
    this.getBeforeVulnerabilityCount();
    this.getVulnerabilitySeverityCount();
    this.getTotalVulnerabilityCount();
    this.prioritizedAsset();
    this.loadTicketStatusCount();
  }

  preloadAllZones() {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'zone')
      .subscribe((response: any) => {
        const zones = response.result;
        const zoneLabelMapping: { [key: string]: string } = {
          'Zone 1': 'Production',
          'Zone 4': 'Full Mode Test (All Scanners)',
          'Zone 5': 'Lite Mode Test (Tenable)',
          'Zone 6': 'Lite Mode Test (Qualys)',
        };
        zones.forEach((zone: any) => {
          const zoneId = zone.Id;
          const displayLabel = zoneLabelMapping[zone.ZoneName] || zone.ZoneName;
          const menuItem = {
            label: displayLabel,
            zoneId: zone.Id,
            items: [],
          };
          this.loadScannersForZone(zoneId, menuItem);
          this.tieredMenuItems.push(menuItem);
        });
      });
  }

  loadScannersForZone(zoneId: any, menuItem: any) {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', `zone`, {}, {}, zoneId)
      .subscribe((response: any) => {
        const scanners = response.result;
        scanners.forEach((scanner: any) => {
          const scannerItem = {
            label: scanner.ScannerName,
            scannerId: scanner.ScannerId,
            items: [],
          };
          this.loadDatesForScanner(zoneId, scanner.ScannerId, scannerItem);
          menuItem.items.push(scannerItem);
        });
        this.updateDataSourceItems(
            localStorage.getItem('zoneId') || '',
            localStorage.getItem('scannerId') || '',
            localStorage.getItem('scanRefNumber') || ''
          );
          setTimeout(() => {
            this.datasourcemenu.model = [...this.tieredMenuItems];
          }, 0);
          this.cdr.detectChanges();
      });
  }

  loadDatesForScanner(zoneId: number, scannerId: number, scannerItem: any) {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'zoneDate', { zoneId })
      .subscribe((res: any) => {
       
        
        const dateResults = res.result[scannerId];
        if (!dateResults || dateResults.length === 0) {
          return;
        }
        this.scanDate = dateResults[0].ScanDate;
        const latestOption = {
          label: 'Latest',
          value: 0,
          icon: '',
          command: () => {
              this.setScanRefNumber(0, zoneId, scannerId);
              this.updateDateTick(0);
            },
        };
        const dateItems = dateResults.map((date: any) => ({
          label: date.ScanDate,
          value: date.ScanRefNumber,
          icon: '',
          command: () => {
            this.setScanRefNumber(date.ScanRefNumber, zoneId, scannerId);
            this.updateDateTick(date.ScanRefNumber);
          },
        }));
        scannerItem.items.push(latestOption, ...dateItems);
        setTimeout(() => {
          this.tieredMenuItems = [...this.tieredMenuItems];
          this.cdr.detectChanges();
        }, 0);
      });
  }

  setScanRefNumber(scanRefNumber: number, zoneId: number, scannerId: number) {
    this.scanRefNumber = scanRefNumber;
    this.zoneId = zoneId;
    this.scannerId = scannerId;
    this.initializeZones();
  }

  setZone(zoneId: string) {
    localStorage.setItem('zoneId', zoneId);
    this.commonService.currentZone.next(zoneId);
  }

  setScanner(scannerId: any, zoneId: any, scannerName: any, scanRefNumber: any) {
    localStorage.setItem('scannerId', scannerId);
    this.commonService.currentScanner = scannerId;
    localStorage.setItem('scannerName', scannerName);
    this.commonService.currentScannerName.next(scannerName);
    this.setZone(zoneId);

    localStorage.setItem('scanRefNumber', scanRefNumber);
    this.updateDataSourceItems(zoneId, scannerId, scanRefNumber);
  }

  updateDataSourceItems(selectedZoneId: string, selectedScannerId: string,scanRefNumber: any) {
    const storedSelectedZoneId = String(selectedZoneId);
    const storedSelectedScannerId = String(selectedScannerId);
    const storedSelectedscanRefNumber = String(scanRefNumber);   
    this.tieredMenuItems.forEach((zoneItem: any) => {
      const isZoneSelected = String(zoneItem['zoneId']) === storedSelectedZoneId;
      zoneItem.icon = isZoneSelected ? 'pi pi-check custom-check-icon' : '';
      if (zoneItem.items) {
        zoneItem.items.forEach((scannerItem: any) => {
          const isScannerSelected =
            isZoneSelected &&
            String(scannerItem['scannerId']) === storedSelectedScannerId;
          scannerItem.icon = isScannerSelected ? 'pi pi-check custom-check-icon' : '';
          if (scannerItem.items) {
            scannerItem.items.forEach((dateItem: any) => {
              const isDateSelected =
                isScannerSelected &&
                String(dateItem['value']) === storedSelectedscanRefNumber;
              dateItem.icon = isDateSelected ? 'pi pi-check custom-check-icon' : '';
            });
          }
        });
      }
    });
  }

  updateDateTick(scanRefNumber: any) {
    const storedScanRefNumber = String(scanRefNumber);
    this.tieredMenuItems.forEach((item) => {
      const isDateSelected =
        String(item['ScanRefNumber']) === storedScanRefNumber;
      item.icon = isDateSelected ? 'pi pi-check custom-check-icon' : '';
    });
  }

  getCssVariableValue(variableName: string): string {
    return getComputedStyle(document.documentElement)
      .getPropertyValue(variableName)
      .trim();
  }

  getVulnerabilityScore() {
    const headers = new HttpHeaders({
      scanrefNumber: String(this.scanRefNumber),
    });
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'GET',
        'globalVulnDiscoveryScore',
        {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
        },
        {},
        '',
        headers
      )
      .subscribe(
        (res: any) => {
          this.vulnScore = res.payload[0].globalVulnerabilityDiscoveryScore;
          console.log('Vulnerability Score : ', this.vulnScore);
          this.vulnScore =
            !isNaN(+this.vulnScore) && this.vulnScore
              ? (+this.vulnScore).toFixed(2)
              : 0;
          this.setVulnerabilityScore();
        },
        (err: any) => {
          this.vulnScore = 0;
          this.setVulnerabilityScore();
        }
      );
  }

  getScanList() {
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'GET',
        'scanList',
        {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
        }
      )
      .subscribe(
        (res: any) => {
          this.loaderService.show();
          this.scanList = res.payload.scans;
        },
        (err: any) => {
          this.loaderService.hide();
        }
      );
  }

  setVulnerabilityScore() {
    let vulnScore = Number(this.vulnScore);
    let currentPercentage = vulnScore / 10;

    let gaugeColors: [number, string][] = [
      [0.4, this.getCssVariableValue('--blue-500')],
      [0.6, this.getCssVariableValue('--green-500')],
      [0.8, this.getCssVariableValue('--orange-500')],
      [1.0, this.getCssVariableValue('--red-500')],
    ];

    let selectedColor = gaugeColors[gaugeColors.length - 1][1];

    for (let i = 0; i < gaugeColors.length; i++) {
      if (currentPercentage <= gaugeColors[i][0]) {
        selectedColor = gaugeColors[i][1];
        break;
      }
    }

    this.vulnguageOption = {
      series: [
        {
          type: 'gauge',
          min: 0,
          max: 10,
          startAngle: 90,
          endAngle: -270,

          radius: '100%', 
          center: ['50%', '50%'],

          progress: {
            show: true,
            width: 3,
            roundCap: true,
            itemStyle: {
              color: selectedColor
            }
          },

          axisLine: {
            lineStyle: {
              width: 3,
              color: [[1, '#23232f']]
            }
          },

          pointer: {
            show: false
          },

          axisTick: { show: false },
          splitLine: { show: false },
          axisLabel: { show: false },

          detail: {
            valueAnimation: true,
            fontSize: 20,
            fontWeight: 600,
            offsetCenter: [0, '0%'],
            color: this.lightTheme ? '#000' : '#e5e7eb',
            formatter: (value: number) => value.toFixed(1)
          },

          data: [
            {
              value: vulnScore,
              itemStyle: {
                color: 'red'
              }
            }
          ]
        }
      ]
    };
  }

  getCytwinSore() {
    const headers = new HttpHeaders({
      scanrefNumber: String(this.scanRefNumber),
    });
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'GET',
        'globalCytwinScore',
        {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
        },
        {},
        '',
        headers
      )
      .subscribe(
        (res: any) => {
          this.cytwinScore = res.payload[0].globalCytwinRiskScore;
          this.cytwinScore =
            !isNaN(+this.cytwinScore) && this.cytwinScore
              ? (+this.cytwinScore).toFixed(2)
              : 0;
          this.setCytwinScore();
        },
        (err: any) => {
          this.cytwinScore = 0;
          this.setCytwinScore();
        }
      );
  }

  getEnvironmentScore() {
    const headers = new HttpHeaders({
      scanrefNumber: String(this.scanRefNumber),
    });
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'GET',
        'envScore',
        { zoneId: this.zoneId, scannerId: this.scannerId },
        {},
        '',
        headers
      )
      .subscribe(
        (res: any) => {
          this.EnvScore = res.result.envScore;
          this.EnvScore =
            !isNaN(+this.EnvScore) && this.EnvScore
              ? (+this.EnvScore).toFixed(2)
              : 0;
          this.setEnvironmentScore();
        },
        (err: any) => {
          this.EnvScore = 0;
          this.setEnvironmentScore();
        }
      );
  }

  setEnvironmentScore() {
    let envScore = Number(this.EnvScore);
    let currentPercentage = envScore / 10;

    let gaugeColors: [number, string][] = [
      [0.4, this.getCssVariableValue('--blue-500')],
      [0.6, this.getCssVariableValue('--green-500')],
      [0.8, this.getCssVariableValue('--orange-500')],
      [1.0, this.getCssVariableValue('--red-500')],
    ];

    let selectedColor = gaugeColors[gaugeColors.length - 1][1];

    for (let i = 0; i < gaugeColors.length; i++) {
      if (currentPercentage <= gaugeColors[i][0]) {
        selectedColor = gaugeColors[i][1];
        break;
      }
    }

    this.envguageOption = {
      series: [
        {
          type: 'gauge',
          min: 0,
          max: 10,
          startAngle: 90,
          endAngle: -270,

          radius: '100%', 
          center: ['50%', '50%'],

          progress: {
            show: true,
            width: 3,
            roundCap: true,
            itemStyle: {
              color: selectedColor
            }
          },

          axisLine: {
            lineStyle: {
              width: 3,
              color: [[1, '#23232f']]
            }
          },

          pointer: {
            show: false
          },

          axisTick: { show: false },
          splitLine: { show: false },
          axisLabel: { show: false },

          detail: {
            valueAnimation: true,
            fontSize: 20,
            fontWeight: 600,
            offsetCenter: [0, '0%'],
            color: this.lightTheme ? '#000' : '#e5e7eb',
            formatter: (value: number) => value.toFixed(1)
          },

          data: [
            {
              value: envScore,
              itemStyle: {
                color: 'red'
              }
            }
          ]
        }
      ]
    };
  }

  setCytwinScore() {
    let cytwinScore = Number(this.cytwinScore);
    let currentPercentage = cytwinScore / 10;

    let gaugeColors: [number, string][] = [
      [0.4, this.getCssVariableValue('--blue-500')],
      [0.6, this.getCssVariableValue('--green-500')],
      [0.8, this.getCssVariableValue('--orange-500')],
      [1.0, this.getCssVariableValue('--red-500')],
    ];

    let selectedColor = gaugeColors[gaugeColors.length - 1][1];

    for (let i = 0; i < gaugeColors.length; i++) {
      if (currentPercentage <= gaugeColors[i][0]) {
        selectedColor = gaugeColors[i][1];
        break;
      }
    }

    this.cytwinGuageOption = {
      series: [
        {
          type: 'gauge',
          min: 0,
          max: 10,
          startAngle: 90,
          endAngle: -270,

          radius: '100%', 
          center: ['50%', '50%'],

          progress: {
            show: true,
            width: 3,
            roundCap: true,
            itemStyle: {
              color: selectedColor
            }
          },

          axisLine: {
            lineStyle: {
              width: 3,
              color: [[1, '#23232f']]
            }
          },

          pointer: { show: false },
          axisTick: { show: false },
          splitLine: { show: false },
          axisLabel: { show: false },

          detail: {
            valueAnimation: true,
            fontSize: 20,
            fontWeight: 600,
            offsetCenter: [0, '0%'],
            color: this.lightTheme ? '#000' : '#e5e7eb',
            formatter: (value: number) => value.toFixed(1)
          },

          data: [
            {
              value: cytwinScore,
              itemStyle: { color: 'red' }
            }
          ]
        }
      ]
    };
  }

  getHostNetVulnerabilityCount() {
    const headers = new HttpHeaders({
      scanrefNumber: String(this.scanRefNumber),
    });
    this.vulnCountData = null;
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'GET',
        'totalVulnerabilityCount',
        {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
        },
        {},
        '',
        headers
      )
      .subscribe(
        (res: any) => {
          this.vulnCountData = res.payload[0]?.Count;
        },
        (err) => {
          this.vulnCountData = 0;
        }
      );
  }

  getVulnerabilitySeverityCount() {
    const headers = new HttpHeaders({
      scanrefNumber: String(this.scanRefNumber),
    });

    this.commonService
      .commonApiMethod(
        'assetUrl',
        'GET',
        'vulnerabilitySeverityCount',
        {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
        },
        {},
        '',
        headers
      )
      .subscribe(
        (res: any) => {
          this.vulnBySeverity = res.payload || [];
          this.vulnCountData = this.vulnBySeverity.reduce(
            (sum: any, item: { Count: any }) => sum + item.Count,
            0
          );
        },
        (err: any) => {
          this.vulnBySeverity = [];
          this.vulnCountData = 0;
        }
      );
  }

  getCvss3Count() {
    const headers = new HttpHeaders({
      scanrefNumber: String(this.scanRefNumber),
    });
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'GET',
        'totalCVSSCount',
        {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
        },
        {},
        '',
        headers
      )
      .subscribe(
        (res: any) => {
          this.CVSSV3Count = res?.payload[0]?.Count;
        },
        (err) => {
          this.CVSSV3Count = 0;
        }
      );
  }

  getEpssCount() {
    const headers = new HttpHeaders({
      scanrefNumber: String(this.scanRefNumber),
    });
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'GET',
        'totalEPSSCount',
        {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
        },
        {},
        '',
        headers
      )
      .subscribe(
        (res: any) => {
          this.epssCount = res?.payload[0]?.Count;
        },
        (err) => {
          this.epssCount = 0;
        }
      );
  }

  getKevCount() {
    const headers = new HttpHeaders({
      scanrefNumber: String(this.scanRefNumber),
    });
    this.hostKevData = null;
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'GET',
        'totalKevCount',
        {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
        },
        {},
        '',
        headers
      )
      .subscribe(
        (res: any) => {
          this.hostKevData = res.payload[0].Count;
        },
        (err: any) => {
          this.hostKevData = 0;
        }
      );
  }

  getaescount() {
    const headers = new HttpHeaders({
      scanrefNumber: String(this.scanRefNumber),
    });
    this.aescount = null;
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'GET',
        'totalAESCount',
        {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
        },
        {},
        '',
        headers
      )
      .subscribe(
        (res: any) => {
          this.aescount = res.payload[0].Count;
        },
        (err: any) => {
          this.aescount = 0;
        }
      );
  }
  
  prioritizedAsset() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'prioritizedAssetList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.prioritizedAssetCount = res.totalCount.Count;
        },
        (err: any) => {
          this.loaderService.hide();
          this.prioritizedAssetCount = 0;
        }
      );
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
          this.requestTicketStatusData = res.payload;
          console.log(this.requestTicketStatusData);
          this.loaderService.hide();
        },
        (error) => {
          this.loaderService.hide();
        }
      );
  }

  getTotalVulnerabilityCount() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'totalVulnerabilityCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.groupedVulnCount = res.payload.groupedVulDataCount;
          this.totalVulnCount = res.payload.totalVulDataCount;
          this.totalIndexedVulnCount = res.payload.totalIndexedVulDataCount;
        },
        (err) => {
          this.loaderService.hide();
          this.groupedVulnCount = 0;
          this.totalVulnCount = 0;
          this.totalIndexedVulnCount = 0;
        }
      );
  }

  loadOpenTickets() {
    const headers = new HttpHeaders({
      scanrefNumber: String(this.scanRefNumber),
    });
    this.loaderService.show();
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'GET',
        'loadOpenTicketDetails',
        {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
        },
        {},
        '',
        headers
      )
      .subscribe({
        next: (res: any) => {
          this.requestOpen = res.payload;
          this.loaderService.hide();
        },
        error: (error) => {
          this.requestOpen = 0;
          this.loaderService.hide();
        },
      });
  }

  loadResolvedTickets() {
    const headers = new HttpHeaders({
      scanrefNumber: String(this.scanRefNumber),
    });
    this.loaderService.show();
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'GET',
        'loadResolvedTicketDetails',
        {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
        },
        {},
        '',
        headers
      )
      .subscribe({
        next: (res: any) => {
          this.requestResolved = res.payload;
          this.loaderService.hide();
        },
        error: (error) => {
          this.requestResolved = 0;
          this.loaderService.hide();
        },
      });
  }

  loadClosedTickets() {
    const headers = new HttpHeaders({
      scanrefNumber: String(this.scanRefNumber),
    });
    this.loaderService.show();
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'GET',
        'loadClosedTicketDetails',
        {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
        },
        {},
        '',
        headers
      )
      .subscribe({
        next: (res: any) => {
          this.requestClosed = res.payload;
          this.loaderService.hide();
        },
        error: (error) => {
          this.requestClosed = 0;
          this.loaderService.hide();
        },
      });
  }

  loadOnHoldTickets() {
    const headers = new HttpHeaders({
      scanrefNumber: String(this.scanRefNumber),
    });
    this.loaderService.show();
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'GET',
        'loadTicketsOnHoldDetails',
        {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
        },
        {},
        '',
        headers
      )
      .subscribe({
        next: (res: any) => {
          this.requestOnHold = res.payload;
          this.loaderService.hide();
        },
        error: (error) => {
          this.requestOnHold = 0;
          this.loaderService.hide();
        },
      });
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
        },
        (err: any) => {
          this.totalFindings = 0;
          this.findingUnderSla = 0;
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
          this.metSlaData =
            res.payload[0]?.Critical ||
            0 + res.payload[1]?.High ||
            0 + res.payload[2]?.Medium ||
            0 + res.payload[3]?.Low ||
            0;
        },
        (err: any) => {
          this.metSlaData = 0;
        }
      );
  }

  missedSla() {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'missedSla', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.missedSlaData =
            res.payload[0]?.Critical ||
            0 + res.payload[1]?.High ||
            0 + res.payload[2]?.Medium ||
            0 + res.payload[3]?.Low ||
            0;
        },
        (err: any) => {
          this.missedSlaData = 0;
        }
      );
  }

getBeforeVulnerabilityCount() {
  this.loaderService.hide();
  this.commonService
    .commonApiMethod('assetUrl', 'GET', 'scannerSeverityCount', {
      zoneId: this.zoneId,
      scannerId: this.scannerId,
    })
    .subscribe(
      (res: any) => {
        const data = res.result[0];

        this.originalVulnCount = Object.keys(data)
          .filter(key => key !== 'totalCount')
          .map(key => ({
            label: key,
            value: data[key],
            borderClass: this.getBorderClass(key)
          }));

        this.loaderService.hide();
      },
      () => {
        this.originalVulnCount = [];
        this.loaderService.hide();
      }
    );
}

  getBorderClass(severity: string): string {
    switch (severity.toLowerCase()) {
      case 'critical':
        return 'border-red-400';
      case 'high':
        return 'border-orange-400';
      case 'medium':
        return 'border-green-500';
      case 'low':
        return 'border-blue-500';
      default:
        return 'border-neutral-500';
    }
  }

  getSeverityForVulnChart(event: any) {
    this.severity = event;
    this.getVulnListBySeverity(this.severity);
  }

  groupedVulnList() {
    this.loaderService.show();
    this.dialogService.open(DetailPopupComponent, {
      header: 'Grouped Vuln List',
      data: {
        type: 'groupedVuln',
      },
      width: '90vw',
      contentStyle: { overflow: 'auto' },
    });
  }

  getVulnListBySeverity(severity: any) {
    this.loaderService.show();
    this.dialogService.open(DetailPopupComponent, {
      header: `Vulnerability Severity List - ${severity}`,
      data: {
        type: 'vuln-severity',
        severity: this.severity,
      },
      width: '90vw',
      contentStyle: { overflow: 'auto' },
    });
  }

  getTotalUploadedVulnList() {
    this.loaderService.show();
    this.dialogService.open(DetailPopupComponent, {
      header: 'Full Vulnerability list' ,   
      data: {
        type: 'uploadList',
      },
      width: '90vw',
      contentStyle: { overflow: 'auto' },
    });
  }

  getAesList() {
    this.loaderService.show();
    this.dialogService.open(DetailPopupComponent, {
      header: 'Vulnerabilities' ,   
      data: {
        type: 'aes',
      },
      width: '90vw',
      contentStyle: { overflow: 'auto' },
    });
  }

  getPrioritizedAssetList() {
    this.loaderService.show();
    this.dialogService.open(DetailPopupComponent, {
      header: 'Assets' ,   
      data: {
        type: 'prioritized-asset-list',
      },
      width: '90vw',
      contentStyle: { overflow: 'auto' },
    });
  }

  getIndexedVulnList() {
    this.loaderService.show();
    this.dialogService.open(DetailPopupComponent, {
      header: 'Indexed Vulnerability List' ,   
      data: {
        type: 'IndexedVulnList',
      },
      width: '90vw',
      contentStyle: { overflow: 'auto' },
    });
  }

  getRiskLabel(value: any): string {
    if (value == null || isNaN(value)) return '';
    if (value < 4) return 'Low Risk';
    else if (value < 6) return 'Medium Risk';
    else if (value < 8) return 'High Risk';
    else return 'Critical Risk';
  }

  getProgressForSeverity(count: number): number {
    if (!this.vulnCountData) return 0;
    return Math.round((count / this.vulnCountData) * 100);
  }

  getSeverityColorClass(severity: string): string {
    switch (severity) {
      case 'Critical':
        return 'progress-red';
      case 'High':
        return 'progress-orange';
      case 'Medium':
        return 'progress-blue';
      case 'Low':
        return 'progress-green';
      case 'None':
        return 'progress-white';
      default:
        return '';
    }
  }

  getTicketIcon(statusName: string): string {
    switch(statusName) {
      case 'Open': return 'fa-regular fa-folder-open';
      case 'Closed': return 'fas fa-check-circle';
      case 'Resolved': return 'fas fa-clipboard-check';
      case 'Unresolved': return 'fas fa-exclamation-circle';
      case 'On Hold': return 'fas fa-pause-circle';
      default: return 'fas fa-question-circle';
    }
  }

  getTicketColor(statusName: string): string {
    switch(statusName) {
      case 'Open': return 'var(--blue-500)';
      case 'Closed': return 'var(--green-500)';
      case 'Resolved': return 'var(--teal-500)';
      case 'UnResolved': return 'var(--neutral-500)';
      case 'On Hold': return 'var(--orange-500)';
      default: return 'var(--purple-500)';
    }
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }

  getSeverityBarClass(severity: string) {
    return {
      'critical-bar': severity === 'Critical',
      'high-bar': severity === 'High',
      'medium-bar': severity === 'Medium',
      'low-bar': severity === 'Low',
    };
  }

  toggleView() {
  this.currentView =
    this.currentView === 'dashboard' ? 'alternate' : 'dashboard';
  }

  showPopupForScan() {
    this.showScan = true;
  }
}