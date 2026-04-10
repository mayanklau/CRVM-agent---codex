import {
  Component,
  EventEmitter,
  OnInit,
  Output,
  ViewChild,
  ChangeDetectorRef,
} from '@angular/core';
// import { MenuDataService } from '../../../services/menu-data.service';
import { Router } from '@angular/router';
import { MenuDataService } from '../../../../services/menu-data.service';
import { LoaderService } from '../../../../services/loader.service';
import { CommonService } from '../../../../services/common.service';
import { MenuItem } from 'primeng/api';
import { ThemeService } from '../../../../services/theme.service';
// import { LoaderService } from '../../../services/loader.service';
// import {SelectItem} from 'primeng/api';
import { MessageService } from 'primeng/api';
import { TieredMenu } from 'primeng/tieredmenu';

const ansibleHostUpdatedKey = 'ansibleHostUpdated';
@Component({
  selector: 'header',
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent implements OnInit {
  @ViewChild('datasourcemenu') datasourcemenu!: TieredMenu;
  userData: any;
  userDetail: any;
  selectedOption!: string;
  message: any;
  dataSourceItems: MenuItem[] = [];
  items: MenuItem[] = [];
  systemAdminMenus: MenuItem[] | undefined;
  selectedWidget: string = '';
  scanner: string = 'tenable';
  isUploadData: any;
  userMenuItems: MenuItem[] | undefined;
  dateItems: MenuItem[] = [];
  zoneId: number = 1;
  scannerId: number = 1;
  showSidebar: boolean = false;
  isSidebarVisible = false;
  Search: boolean = false;
  tokenExpiry: boolean = false;
  showIntegration: boolean = false;
  eyLogoDarkSrc: string = 'assets/images/EY-logo-black.png';
  eyLogoLightSrc: string = 'assets/images/ey-logo-white-1.png';
  eyLogoSrc: string = this.eyLogoLightSrc;

  constructor(
    private menuDataService: MenuDataService,
    private loaderService: LoaderService,
    private router: Router,
    private commonService: CommonService,
    private themeService: ThemeService,
    private messageService: MessageService,
    private cdr: ChangeDetectorRef
  ) {
    var selectedTheme = 'theme-teal';
    if (selectedTheme) {
      // this.selectTheme(selectedTheme);
    }
  }

  ngOnInit(): void {
    this.commonService.showSessionExpired.subscribe((show: boolean) => {
      this.tokenExpiry = show;
    });
    this.commonService.showSidebarSubject.subscribe((show: boolean) => {
      this.showSidebar = show;
    });
    this.commonService.currentDatasource.subscribe((source) => {
      this.scanner = source;
      this.isUploadData = JSON.parse(
        localStorage.getItem('csvData') || 'false'
      );
    });
    this.commonService.currentZone.subscribe((zoneId) => {
      this.zoneId = zoneId;
      this.loadDate();
    });
    this.loadDate();
    this.scannerId = Number(this.commonService.currentScanner);
    this.loadZones();
    const permissions = JSON.parse(
      this.commonService.getItem('permissions') || '[]'
    );
    this.showIntegration = permissions.some(
      (perm: any) => perm.MenuName === 'Integrations'
    );
    this.getUserDetails();
    this.updateAnsibleHostOnce();
    this.themeService.getTheme().subscribe((theme) => {
      this.eyLogoSrc =
        theme === 'dark-theme' ? this.eyLogoLightSrc : this.eyLogoDarkSrc;
    });
  }

  toggleTheme() {
    this.themeService.toggleTheme();
  }

  get themeIcon(): string {
    return this.themeService.themeIcon;
  }

  get themeTooltip(): string {
    return this.themeService.themeTooltip;
  }

  navigateToSearch(): void {
    this.router.navigate(['cytwin/search']);
  }

  toggleSidebar(): void {
    this.menuDataService.toggleMenuBar.next(true);
  }

  logout() {
    this.loaderService.show();
    this.commonService.logout().subscribe(
      (res: any) => {
        this.message = res?.message;
        this.commonService.clearStorage();
        setTimeout(() => {
          this.loaderService.hide();
          this.router.navigate(['/login']);
        }, 1000);
        this.messageService.add({
          severity: 'success',
          detail: 'You Have Successfully Logged out ',
        });
      },
      (error) => {
        console.error('Logout failed:', error);
      }
    );
  }

  continue() {
    this.tokenExpiry = false;
    this.loaderService.show();
    let userMail = this.commonService.getItem('userEmail');
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'POST',
        'confirmation',
        {},
        { email_id: userMail, confirmation: 'yes' }
      )
      .subscribe(
        (response: any) => {
          this.loaderService.hide();
          this.commonService.setItem('token', 'Bearer ' + response.token);
          window.location.reload();
        },
        (err: any) => {
          // error block
          this.loaderService.hide();
        },
        () => {
          // complete block
        }
      );
  }

  logoutUser() {
    this.loaderService.show();
    this.commonService.clearStorage();
    this.loaderService.hide();
    this.router.navigate(['/login']);
  }

  userDetails(op: any) {
    op.hide();
    this.router.navigate(['/cytwin/application-settings']);
  }

  adminPanel() {
    this.router.navigate(['/cytwin/admin-panel']);
  }

  scannerApprove() {
    this.router.navigate(['/cytwin/scanner-approve']);
  }

  navigateToAnalystPanel() {
    this.router.navigate(['/cytwin/analyst-panel']);
  }

  integration() {
    this.router.navigate(['/cytwin/integrations']);
  }

  info() {
    this.router.navigate(['/cytwin/info']);
  }

  search() {
    this.Search = true;
  }

  searchClose() {
    this.Search = false;
  }

  navigateToZones() {
    this.router.navigate(['/cytwin/zones']);
  }

  loadDate() {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'zoneDate', { zoneId: this.zoneId })
      .subscribe((res: any) => {
        const dates = res.result[this.scannerId] || [];

        const dateItems = [
          {
            label: 'Latest',
            ScanRefNumber: 0,
            command: () => {
              this.setScanRefNumber(0);
              this.updateDateTick(0);
            },
          },
        ];

        dates.forEach((date: any) => {
          dateItems.push({
            label: date.ScanDate,
            ScanRefNumber: date.ScanRefNumber,
            command: () => {
              this.setScanRefNumber(date.ScanRefNumber);
              this.updateDateTick(date.ScanRefNumber);
            },
          });
        });

        const dateMenuItem = this.items.find(
          (item) => item.label === 'Select Date'
        );
        if (dateMenuItem) {
          dateMenuItem.items = dateItems;
        }

        this.cdr.detectChanges();
      });
  }

  loadZones() {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'zone')
      .subscribe((response: any) => {
        const zones = response.result;
        this.dataSourceItems = [];
        zones.forEach((zone: any) => {
          const displayLabel = zone.ZoneName;
          this.dataSourceItems.push({
            label: displayLabel,
            zoneId: zone.Id,
            items: [],
          });
          this.loadScannersForZone(zone.Id);
        });
      });
  }

  loadScannersForZone(zoneId: any) {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'zone', {}, {}, zoneId)
      .subscribe((response: any) => {
        const scanners = response.result;
        const zone = this.dataSourceItems.find(
          (item) => item['zoneId'].toString() === zoneId.toString()
        );
        if (zone) {
          zone.items = scanners.map((scanner: any) => ({
            label: scanner.ScannerName,
            scannerId: scanner.ScannerId,
            command: () =>
              this.setScanner(
                scanner.ScannerId,
                scanner.ZoneId,
                scanner.ScannerName
              ),
          }));
          this.updateDataSourceItems(
            localStorage.getItem('zoneId') || '',
            localStorage.getItem('scannerId') || ''
          );
          setTimeout(() => {
            this.datasourcemenu.model = [...this.dataSourceItems];
          }, 0);
          this.cdr.detectChanges();
        }
      });
  }

  setZone(zoneId: string) {
    localStorage.setItem('zoneId', zoneId);
    this.commonService.currentZone.next(zoneId);
  }

  setScanner(scannerId: string, zoneId: string, scannerName: string) {
    localStorage.setItem('scannerId', scannerId);
    this.commonService.currentScanner = scannerId;
    localStorage.setItem('scannerName', scannerName);
    this.commonService.currentScannerName.next(scannerName);
    this.setZone(zoneId);
    this.updateDataSourceItems(zoneId, scannerId);
  }

  updateDataSourceItems(selectedZoneId: string, selectedScannerId: string) {
    const storedSelectedZoneId = String(selectedZoneId);
    const storedSelectedScannerId = String(selectedScannerId);
    this.dataSourceItems.forEach((item) => {
      const isZoneSelected = String(item['zoneId']) === storedSelectedZoneId;
      item.icon = isZoneSelected ? 'pi pi-check custom-check-icon' : '';
      if (item.items) {
        item.items.forEach((subItem) => {
          const isScannerSelected =
            isZoneSelected &&
            String(subItem['scannerId']) === storedSelectedScannerId;
          subItem.icon = isScannerSelected
            ? 'pi pi-check custom-check-icon'
            : '';
        });
      }
    });
  }

  setScanRefNumber(scanRefNumber: any) {
    this.commonService.setItem('scanRefNumber', scanRefNumber);
    this.commonService.currentRefNumber = scanRefNumber;
    const zoneId = localStorage.getItem('zoneId') || '1';
    this.setZone(zoneId);
  }

  updateDateTick(scanRefNumber: any) {
    const storedScanRefNumber = String(scanRefNumber);
    this.dateItems.forEach((item) => {
      const isDateSelected =
        String(item['ScanRefNumber']) === storedScanRefNumber;
      item.icon = isDateSelected ? 'pi pi-check custom-check-icon' : '';
    });
  }

  onInputChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input) {
      const query = input.value;
      this.selectedWidget = query;
    }
  }

  searchGlobal(searchKey: any) {
    this.router.navigateByUrl(`${searchKey.value}`);
  }

  clearCSVData() {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'clearCsvData', {
        scanner: this.scanner,
      })
      .subscribe((res: any) => {});
  }

  clearAssetCSVData() {
    const scanner = 'asset';
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'clearCsvData', { scanner: scanner })
      .subscribe((res: any) => {});
  }

  toggleSideBar() {
    this.isSidebarVisible = !this.isSidebarVisible;
    this.commonService.toggleSidebar(this.isSidebarVisible);
  }

  getUserDetails() {
    this.loaderService.show();
    const id = this.commonService.getItem('id');

    if (!id) {
      this.loaderService.hide();
      return;
    }

    this.commonService
      .commonApiMethod('assetURL','GET', 'getUserDetails', {}, {}, id)
      .subscribe({
        next: (response: any) => {
          this.userDetail = response.user;
          this.userData = response.user.Name.charAt(0).toUpperCase();
          this.loaderService.hide();
        },
        error: (error: any) => {
          this.loaderService.hide();
        },
      });
  }

  updateAnsibleHostOnce() {
    const isAlreadyCalled = localStorage.getItem(ansibleHostUpdatedKey);

    if (isAlreadyCalled) {
      return;
    }

    this.commonService
      .commonApiMethod('assetURL', 'GET', 'updateAnsibleHost', {
        zoneId: this.zoneId,
        scannerId: this.scannerId
      })
      .subscribe({
        next: () => {
          localStorage.setItem(ansibleHostUpdatedKey, 'true');
        },
        error: () => {
          this.loaderService.hide();
        }
      });
  }
}
