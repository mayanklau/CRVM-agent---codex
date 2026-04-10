import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonService } from '../../services/common.service';

@Component({
  selector: 'app-auth-callback',
  templateUrl: './auth-callback.component.html',
  styleUrl: './auth-callback.component.scss'
})
export class AuthCallbackComponent implements OnInit { 
  constructor(private router: Router, private commonService: CommonService) { }

  ngOnInit(): void {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    const role = urlParams.get('roleName');
    const roleId = urlParams.get('roleId');
    const userId = urlParams.get('id'); 
    const userEmail = urlParams.get('emailId');

    if (token) {
      this.commonService.setItem('token', 'Bearer '+ token);
      this.commonService.setItem('role', role || '');
      this.commonService.setItem('roleId', roleId || '');
      this.commonService.setItem('id', userId || '');
      this.commonService.setItem('userEmail', userEmail || '' );
      this.getMenuAccess();
    } else {
      this.router.navigate(['/login']); 
    }
  }

  getMenuAccess() {
    const roleId = this.commonService.getItem('roleId');
    const zoneId: number = 1;
    const scannerId: number = 1;
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'listPermission', {
        zoneId: zoneId,
        scannerId: scannerId,
        roleId: roleId,
      })
      .subscribe(
        (response: any) => {
          if (response.roles) {
            const permissions = response.roles;
            this.commonService.setItem('permissions', JSON.stringify(permissions));
            const sidebarMenu = permissions.find((item: any) => item.OnSidebar === 1);
            
            if (sidebarMenu) {
              this.router.navigateByUrl(sidebarMenu.MenuUrl);
            } else if (
              permissions.some((item: any) => item.MenuName === 'Dashboard')
            ) {
              this.router.navigate(['/cytwin/landing-page']);
            } else {
              this.router.navigateByUrl(permissions[0].MenuUrl);
            }
          } else {
            this.router.navigate(['/unauthorized']);
          }
        },
        (error: any) => {
        }
      );
  }

}