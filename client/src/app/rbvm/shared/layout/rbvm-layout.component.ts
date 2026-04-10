import { Component } from '@angular/core';
import { NavbarComponent } from './nav/nav.component';
import { CommonService } from '../../../services/common.service';

@Component({
  selector: 'rbvm-layout',
  templateUrl: './rbvm-layout.component.html',
  styleUrl: './rbvm-layout.component.scss',
})
export class RbvmLayoutComponent {
  isChatOpen:boolean=false
  showSidebar: boolean = false;

  menuItem = [
    {
      label: 'Identity',
      items: [
        {
          label: 'Asset Management',
          items: [
            {
              label: 'Hardware',
              items: [
                {
                  label: 'Add Harware',
                  routerLink: '/inventory/hardware/create',
                },
                {
                  label: 'View Hardwares',
                  routerLink: '/inventory/hardware',
                },
              ],
            },
          ],
        },
        {
          label: 'Trie',
        },
        {
          label: 'Array',
        },
      ],
    },
    {
      label: 'Algorithms',
      items: [
        {
          label: 'Sorting',
        },
        {
          label: 'Searching',
        },
      ],
    },
    {
      label: 'Development',

      items: [
        {
          label: 'Android',
        },
        {
          label: 'Web development',
        },
      ],
    },
  ];

  openChat(){
    this.isChatOpen=true;
  }

  closeChat(){
    this.isChatOpen=false;
  }

  constructor(private commonService: CommonService){
    this.commonService.showSidebarSubject.subscribe((show: boolean) => {
      this.showSidebar = show;
    });
  }
}
