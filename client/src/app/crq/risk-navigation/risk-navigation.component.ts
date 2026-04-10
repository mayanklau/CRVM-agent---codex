import { Component, Inject, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { CommonService } from '../../services/common.service';

@Component({
  selector: 'app-risk-navigation',
  templateUrl: './risk-navigation.component.html',
  styleUrl: './risk-navigation.component.scss'
})

export class RiskNavigationComponent {

  activeTab: number = 0; 
  activeSubTab: number = 0;
  tabType: string = ''
  roleId: any;
  dynamicTabs: any;
  manualTabChange: any;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private commonService: CommonService,
  ) {
    this.tabType =
      this.router.url.split('/')[this.router.url.split('/').length - 1];
  }



  ngOnInit(): void {
    this.roleId = this.commonService.getItem('roleId');
    this.getTabs();
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.tabType = event.url.split('/')[3];
        // this.setTab(this.tabType);
      }
    });
  }

  getTabs() {
    const storedPermissions = this.commonService.getItem('permissions');
    const permissionsArray: any[] = JSON.parse(storedPermissions ?? '[]');
    const parentTab = permissionsArray.find(
      (item: any) => item.MenuName === 'Quantification' && item.ParentId === null
    );
    if (parentTab) {
      this.dynamicTabs = permissionsArray.filter(
        (item: any) => item.ParentId === parentTab.MenuId
      );
    }
    if (this.dynamicTabs.length > 0) {
      this.setTab(this.router.url);
    } else {
      this.router.navigate(['/cytwin/crq']);
    }
  }

  setTab(url: string): void {
    if (!url.includes('/crq')) {
      return;
    }
    const segment = url.split('/')[3];
    const matchedTab = this.dynamicTabs.findIndex((tab: any) =>
      tab.MenuUrl.includes(segment)
    );
    if (matchedTab !== -1) {
      this.activeTab = matchedTab;
    } else if (this.dynamicTabs.length > 0) {
      this.activeTab = 0;
      this.router.navigate([this.dynamicTabs[0].MenuUrl]);
    }
  }

  onTabChange(event: any) {
    if (this.dynamicTabs[event.index]) {
      this.manualTabChange = true;
      this.router.navigate([this.dynamicTabs[event.index].MenuUrl]);
    }
  }

  onSubTabChange(event: any) {
    this.activeSubTab = event.index;
  }

  navigateToTab(route: string) {
    this.router.navigateByUrl(`/cytwin/${route}`);
  }
}


