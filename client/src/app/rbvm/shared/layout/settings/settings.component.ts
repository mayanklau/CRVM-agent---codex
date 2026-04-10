import { Component, Inject } from '@angular/core';
import { Router } from '@angular/router';
import { CommonService } from '../../../../services/common.service';
import { DOCUMENT } from '@angular/common';
import { ThemeService } from '../../../../services/theme.service';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss',
})
export class SettingsComponent {
  data: any;
  // activeTab: number = 0; // Main tab (e.g., Attack Landscape, Attack Path, etc.)
  activeSubTab: number = 0; // Sub-tab under Attack Path (e.g., Knowledge Graph, Attack Path Analysis)
  tabType: string = '';
  selectedOption: string = '';
  isAdmin: boolean = false;
  isUser: boolean = false;
  isSystemTechnician: boolean = false;
  isSystemAdmin: boolean = false;
  dynamicMenus: any[] = [];
  activeTab: string = '';
  roleId: any;

  constructor(
    private router: Router,
    private commonService: CommonService,
    private themeService: ThemeService,
    @Inject(DOCUMENT) public document: any
  ) {}

  ngOnInit(): void {
    this.roleId = this.commonService.getItem('roleId');
    this.getDynamicMenus();
    const id = this.commonService.getItem('id');
    if (!id) {
      return;
    }
    this.commonService
      .commonApiMethod('assetURL','GET', 'getUserDetails', {}, {}, id)
      .subscribe({
        next: (res: any) => {
          this.data = res.user;
        },
      });
  }

  getDynamicMenus() {
    const storedPermissions = this.commonService.getItem('permissions');
    const permissionsArray: any[] = JSON.parse(storedPermissions ?? '[]');
    const parentMenu = permissionsArray.find(
      (item: any) =>
        item.MenuName === 'Application Settings' && item.ParentId === null
    );
    if (parentMenu) {
      this.dynamicMenus = permissionsArray.filter(
        (item: any) => item.ParentId === parentMenu.MenuId
      );
    }
    this.dynamicMenus.forEach((menu) => {
      if (!menu.MenuUrl) {
        menu.MenuUrl = menu.MenuName;
      }
    });
    if (this.dynamicMenus.length > 0) {
      this.setActiveTab(this.router.url);
    } else {
      this.router.navigate(['/application-settings']);
    }
  }

  onTabChange(tab: string) {
    this.activeTab = tab;
    this.router.navigate([tab], { replaceUrl: true });
  }

  setActiveTab(currentUrl: string) {
    const normalizedUrl = currentUrl.startsWith('/')
      ? currentUrl.slice(1)
      : currentUrl;
    const lastSegment = normalizedUrl.split('/').pop();
    const matchedMenu = this.dynamicMenus.find((menu) => {
      const menuLastSegment = menu.MenuUrl?.split('/').pop();
      return menuLastSegment === lastSegment;
    });
    if (matchedMenu) {
      this.activeTab = matchedMenu.MenuUrl;
    } else if (this.dynamicMenus.length > 0) {
      this.activeTab = this.dynamicMenus[0].MenuUrl;
      this.router.navigate([this.activeTab], { replaceUrl: true });
    }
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
}
