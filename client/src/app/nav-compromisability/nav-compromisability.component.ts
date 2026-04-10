import { Component, Inject, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { DOCUMENT } from '@angular/common';
import { CommonService } from '../services/common.service';

@Component({
  selector: 'app-nav-compromisability',
  templateUrl: './nav-compromisability.component.html',
  styleUrl: './nav-compromisability.component.scss',
})
export class NavCompromisabilityComponent implements OnInit {
  activeTab: number = 0; // Main tab (e.g., Attack Landscape, Attack Path, etc.)
  activeSubTab: number = 0; // Sub-tab under Attack Path (e.g., Knowledge Graph, Attack Path Analysis)
  tabType: string = '';
  dynamicTabs: any[] = [];
  roleId: any;
  hasAttackKnowledgeGraph: boolean = false;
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
    // this.router.events.subscribe((event) => {
    //   if (event instanceof NavigationEnd) {
    //     if (!this.manualTabChange) {
    //       this.setTab(event.url);
    //     }
    //     this.manualTabChange = false;
    //   }
    // });
  }

  getTabs() {
    const storedPermissions = this.commonService.getItem('permissions');
    const permissionsArray: any[] = JSON.parse(storedPermissions ?? '[]');
    const parentTab = permissionsArray.find(
      (item: any) => item.MenuName === 'Compromisability' && item.ParentId === null
    );
    if (parentTab) {
      this.dynamicTabs = permissionsArray.filter(
        (item: any) => item.ParentId === parentTab.MenuId
      );
    }
    if (this.dynamicTabs.length > 0) {
      this.setTab(this.router.url);
    } else {
      this.router.navigate(['/cytwin/attack-visibility']);
    }
  }

  setTab(url: string): void {
    if (!url.includes('/attack-visibility')) {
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