import { Component, Inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DOCUMENT } from '@angular/common';
import { CommonService } from '../services/common.service';

@Component({
  selector: 'app-nav-discovery',
  templateUrl: './nav-discovery.component.html',
  styleUrl: './nav-discovery.component.scss'
})
export class NavDiscoveryComponent implements OnInit {
  activeTab: number = 0; 
  activeSubTab: number = 0;
  tabType: string = '';
  dynamicTabs: any[] = [];
  dynamicSubTabs: any[] = [];
  roleId: any;
  zoneId: number = 1;
  scannerId: number = 1;
  manualTabChange = false;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private commonService: CommonService,
    @Inject(DOCUMENT) public document: any
  ) {}

  ngOnInit(): void {
    this.roleId = this.commonService.getItem('roleId');
    this.getTabs();
  }

  getTabs() {
    const storedPermissions = this.commonService.getItem('permissions');
    const permissionsArray: any[] = JSON.parse(storedPermissions ?? '[]');
    const parentTab = permissionsArray.find(
      (item: any) => item.MenuName === 'Discovery Insights' && item.ParentId === null
    );
    if (parentTab) {
      this.dynamicTabs = permissionsArray.filter(
        (item: any) => item.ParentId === parentTab.MenuId
      );
    }
    if (this.dynamicTabs.length > 0) {
      this.setTab(this.router.url);
      this.loadSubTabs(this.activeTab);
    } else {
      this.router.navigate(['/cytwin/discovery-insights']);
    }
  }

  loadSubTabs(tabIndex: number): void {
    const storedPermissions = this.commonService.getItem('permissions');
    const permissionsArray: any[] = JSON.parse(storedPermissions ?? '[]');
    
    const currentTab = this.dynamicTabs[tabIndex];
    if (currentTab) {
      this.dynamicSubTabs = permissionsArray.filter(
        (item: any) => item.ParentId === currentTab.MenuId
      );
      if (this.dynamicSubTabs.length > 0) {
        const currentUrl = this.router.url;
        const hasSubRoute = this.dynamicSubTabs.some((subTab: any) => 
          currentUrl.includes(subTab.MenuUrl)
        );
        
        if (!hasSubRoute) {
          this.activeSubTab = 0;
        } else {
          this.setSubTab(currentUrl);
        }
      } else {
        this.dynamicSubTabs = [];
        this.activeSubTab = 0;
      }
    }
  }

  setTab(url: string): void {
    if (!url.includes('/discovery-insights')) {
      return;
    }
    
    const matchedTab = this.dynamicTabs.findIndex((tab: any) => {
      return url.includes(tab.MenuUrl);
    });
    
    if (matchedTab !== -1) {
      this.activeTab = matchedTab;
    } else if (this.dynamicTabs.length > 0) {
      this.activeTab = 0;
      this.router.navigate([this.dynamicTabs[0].MenuUrl]);
    }
  }

  setSubTab(url: string): void {
    const matchedSubTab = this.dynamicSubTabs.findIndex((subTab: any) =>
      url.includes(subTab.MenuUrl)
    );
    
    if (matchedSubTab !== -1) {
      this.activeSubTab = matchedSubTab;
    } else if (this.dynamicSubTabs.length > 0) {
      this.activeSubTab = 0;
    }
  }

  onTabChange(event: any): void {
    if (this.dynamicTabs[event.index]) {
      this.manualTabChange = true;
      this.activeTab = event.index;
      this.loadSubTabs(event.index);
      if (this.dynamicSubTabs.length > 0) {
        this.router.navigate([this.dynamicSubTabs[0].MenuUrl]);
      } else {
        this.router.navigate([this.dynamicTabs[event.index].MenuUrl]);
      }
    }
  }

  onSubTabChange(event: any): void {
    if (this.dynamicSubTabs[event.index]) {
      this.activeSubTab = event.index;
      this.router.navigate([this.dynamicSubTabs[event.index].MenuUrl]);
    }
  }

  hasSubTabs(tabName: string): boolean {
    return tabName === 'AD Management';
  }
}