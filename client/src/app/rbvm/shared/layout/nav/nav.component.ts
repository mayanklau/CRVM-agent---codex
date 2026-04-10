import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { CommonService } from '../../../../services/common.service';
@Component({
  selector: 'app-nav-bar',
  templateUrl: './nav.component.html',
  styleUrl: './nav.component.scss',
})
export class NavbarComponent implements OnInit {
  items: MenuItem[] | undefined;

  selectedItem!: string;
  userRole: string | null = null;
  showSidebar: boolean = false;
  zoneId: number = 1;
  scannerId: number = 1;
  roleId: any;
  roleName: any;

  constructor(private router: Router, private commonService: CommonService) {}

  ngOnInit(): void {
    this.roleId = this.commonService.getItem('roleId');
    this.commonService.showSidebarSubject.subscribe((show: boolean) => {
      this.showSidebar = show;
    });
    this.getParentMenuItem();
  }

  getParentMenuItem() {
    const permissions = JSON.parse(
      this.commonService.getItem('permissions') || '[]'
    );
    this.items = this.transformMenuItems(permissions);
  }

  transformMenuItems(menuData: any[]): MenuItem[] {
    const menuMap: { [key: number]: MenuItem & { originalMenu?: any } } = {};

    //-- Fetch all menus with ParentId = null and OnSidebar = 1
    menuData.forEach((menu) => {
      if (menu.ParentId === null && menu.OnSidebar) {
        menuMap[menu.MenuId] = {
          label: menu.MenuName,
          routerLink: menu.MenuUrl,
          items: [],
          originalMenu: menu,
        };
      }
    });

    // --Fetching child menus with ParentId != null and OnSidebar = 1 and adding them as children to their respective parents
    menuData.forEach((menu) => {
      if (menu.ParentId !== null && menu.OnSidebar === 1) {
        const childItem: MenuItem & { originalMenu?: any } = {
          label: menu.MenuName,
          routerLink: menu.MenuUrl,
          items: [],
          originalMenu: menu,
        };
        menuMap[menu.MenuId] = childItem;
        if (menuMap[menu.ParentId]) {
          menuMap[menu.ParentId].items!.push(childItem);
        }
      }
    });
    const menuItems: MenuItem[] = menuData
      .filter((menu) => menu.ParentId === null && menu.OnSidebar === 1)
      .map((menu) => menuMap[menu.MenuId]);

    return menuItems;
  }

  onItemClick(item: any) {
    if (item.items?.length) {
      this.items?.forEach((i) => {
        if (i !== item) {
          i.expanded = false;
        }
      });
      item.expanded = !item.expanded;
    } else if (item.routerLink) {
      this.items?.forEach((i) => {
        if (i !== item) {
          i.expanded = false;
        }
      });
      this.router.navigate([`/${item.routerLink}`]);
    }
  }

  onSubItemClick(subItem: any, event: Event) {
    event.stopPropagation();
    if (subItem.routerLink) {
      this.router.navigate([`/${subItem.routerLink}`]);
    }
  }

  isActive(item: any): boolean {
    return this.router.url.includes(item.routerLink);
  }

  navigateToFirstItem() {
    if (this.items && this.items.length > 0) {
      const firstItem = this.items[0];
      if (firstItem.items && firstItem.items.length > 0) {
        this.router.navigate([`/${firstItem.items[0].routerLink}`]);
      } else if (firstItem.routerLink) {
        this.router.navigate([`/${firstItem.routerLink}`]);
      }
    }
  }
}
