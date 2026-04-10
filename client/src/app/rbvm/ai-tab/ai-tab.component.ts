import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';

@Component({
  selector: 'app-ai-tab',
  templateUrl: './ai-tab.component.html',
  styleUrl: './ai-tab.component.scss'
})
export class AiTabComponent {

  activeTab: number = 0; // Initially set to the first tab
  tabType: string = '';

  constructor(private router: Router, private route: ActivatedRoute) {
    this.tabType =
      this.router.url.split('/')[this.router.url.split('/').length - 1];
    console.log(this.tabType);
  }

  ngOnInit(): void {
    this.setTab();
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.tabType = event.url.split('/')[3];
        this.setTab();
      }
    });
  }

  setTab() {
    switch (this.tabType) {
      case 'ai':
        this.activeTab = 0;
        break;
      case 'phishing':
        this.activeTab = 1;
        break;
      case 'pdfDownload':
        this.activeTab = 2;
        break;
      case 'pdfComparer':
        this.activeTab = 3;
        break;
      case 'RAG':
        this.activeTab = 4;
        break;
      case 'domain': 
        this.activeTab = 5;
        break;
      default:
        this.activeTab = 0;
    }
  }

  onTabChange(event: any) {
    switch (event.index) {
      case 0:
        this.router.navigateByUrl('/cytwin/ai-tab/ai');
        this.activeTab = event.index;
        break;
      case 1:
        // this.router.navigateByUrl('/cytwin/ai-tab/ai');
        this.activeTab = event.index;
        break;
      case 2:
        // this.router.navigateByUrl('/cytwin/ai-tab/ai');
        this.activeTab = event.index;
        break;
      case 3:
        // this.router.navigateByUrl('/cytwin/ai-tab/ai');
        this.activeTab = event.index;
        break;
      case 4: 
        this.activeTab = event.index;
        break;
      case 5: 
        this.activeTab = event.index;
        break;
      default:
        this.activeTab = event.index;
    }
  }

  navigateToTab(route: string) {
    console.log(route);
    this.router.navigateByUrl(`/cytwin/${route}`);
  }
}


