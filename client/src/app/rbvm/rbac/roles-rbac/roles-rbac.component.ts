import { Component, OnInit } from '@angular/core';
import { CommonService } from '../../../services/common.service';
import { LoaderService } from '../../../services/loader.service';
import { DialogService } from 'primeng/dynamicdialog';
import { ConfirmationService, MessageService } from 'primeng/api';
import { PrivilegesComponent } from '../privileges/privileges.component';
import { combineLatest } from 'rxjs';

@Component({
  selector: 'app-roles-rbac',
  templateUrl: './roles-rbac.component.html',
  styleUrl: './roles-rbac.component.scss',
})
export class RolesRbacComponent implements OnInit {
  totalRecords: number = 0;
  roleName: string = '';
  roleDescription = '';
  isEdit: boolean = false;
  permissions: any = [];
  roles: any = [];
  showRolePopup: boolean = false;
  showUsersPopup: boolean = false;
  showAssignUsersPopup: boolean = false;
  editingRoleId: string | null = null;
  zoneId: number = 1;
  scannerId: number = 1;
  associatedUsersList: any = [];
  unassociatedUsers: any = [];
  selectedUnassociated: any = [];
  selectedRoleId: any;

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    private dialogService: DialogService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.getRolePermission();
    this.getUnassociatedUsers();
  }

  getRolePermission() {
    combineLatest([
      this.commonService.commonApiMethod('assetUrl', 'GET', 'getRoles', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      }),
      this.commonService.commonApiMethod(
        'assetUrl',
        'GET',
        'listAllPermissions',
        {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
          roleId: 1,
        }
      ),
    ]).subscribe(
      ([rolesData, permissionsData]) => {
        this.roles = rolesData.payload;
        this.permissions = permissionsData.roles;
        this.mapMenuNamesToRoles();
      },
      (error) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail:
            'Failed to fetch roles and permissions. Please try again later.',
        });
      }
    );

    //--------- Use below code if single API isn't working
    // this.commonService
    //   .commonApiMethod('assetUrl', 'GET', 'getRoles', {
    //     zoneId: this.zoneId,
    //     scannerId: this.scannerId,
    //   })
    //   .subscribe(
    //     (rolesData: any) => {
    //       const roles = rolesData?.payload;
    //       this.roles = roles;
    //       if (roles?.length) {
    //         roles.map((role: any, idx: number) => {
    //           this.commonService
    //             .commonApiMethod('assetUrl', 'GET', 'listPermission', {
    //               zoneId: this.zoneId,
    //               scannerId: this.scannerId,
    //               roleId: role.Id,
    //             })
    //             .subscribe(
    //               (permissionsData: any) => {
    //                 if (permissionsData?.roles?.length) {
    //                   let menus = permissionsData.roles.map(
    //                     (permission: any) => permission.MenuName
    //                   );
    //                   this.roles[idx] = this.mapMenuNamesToRoles(menus, role);
    //                 }
    //               },
    //               (error) => {
    //                 this.messageService.add({
    //                   severity: 'error',
    //                   summary: 'Error',
    //                   detail: 'Failed to fetch permissions for roles',
    //                 });
    //               }
    //             );
    //         });
    //         this.totalRecords = roles?.length;
    //       } else {
    //         this.messageService.add({
    //           severity: 'warn',
    //           summary: 'Warning',
    //           detail: 'Unable to fetch roles. No roles found.',
    //         });
    //       }
    //     },
    //     (error) => {
    //       this.messageService.add({
    //         severity: 'error',
    //         summary: 'Error',
    //         detail: 'Failed to fetch roles. Please try again later.',
    //       });
    //     }
    //   );
  }

  getUnassociatedUsers() {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'unassociatedUsers', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (usersData: any) => {
          const users = usersData?.payload;
          this.unassociatedUsers = users;
        },
        (error) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to fetch Users. Please try again later.',
          });
        }
      );
  }

  addSelectedUsers() {
    this.loaderService.show();
    const idArray = this.selectedUnassociated.map(
      (user: { Id: any }) => user.Id
    );
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'PUT',
        'assignUsers',
        {},
        {
          userIds: idArray,
          roleId: this.selectedRoleId,
        }
      )
      .subscribe({
        next: (data: any) => {
          this.loaderService.hide();
        },
        error: (error) => {
          this.loaderService.hide();
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to fetch Users. Please try again later.',
          });
        },
        complete: () => {
          this.OnCancelUnAssociated();
          this.getRolePermission();
        },
      });
  }

  //--------- Use below code if single API isn't working
  // mapMenuNamesToRoles(menus: any, role: any) {
  //   const visibleMenus = menus.slice(0, 10); // Get the first 10 menus
  //   const hiddenMenusCount = menus.length - 10; // Count remaining menus

  //   return {
  //     Id: role.Id,
  //     RoleName: role.RoleName,
  //     associatedUserCount: role.UserCount,
  //     MenuNames: visibleMenus,
  //     HiddenMenusCount: hiddenMenusCount, // Store the number of hidden items
  //     TotalMenuCount: menus.length, // Store total number of menus
  //   };
  // }

  mapMenuNamesToRoles(): void {
    this.roles = this.roles.map((role: any) => {
      let roleData: any = {
        Id: role.Id,
        RoleName: role.RoleName,
        RoleDescription: role.RoleDescription,
        associatedUserCount: role.UserCount,
      };
      if (this.permissions[role.RoleName]) {
        const menus: any = this.permissions[role.RoleName].map(
          (permission: any) => permission.MenuName
        );
        const visibleMenus = menus.slice(0, 8); // Get the first 10 menus
        const hiddenMenusCount = menus.length - 8;
        roleData = {
          ...roleData,
          HiddenMenusCount: hiddenMenusCount, // Store the number of hidden items
          TotalMenuCount: menus.length, // Store total number of menus
          MenuNames: visibleMenus,
        };
      }
      return roleData;
    });
  }

  openRolePopup(role?: any) {
    if (role) {
      this.roleName = role.RoleName;
      this.roleDescription = role.RoleDescription || '';
      this.isEdit = true;
      this.editingRoleId = role.Id;
    } else {
      this.roleName = '';
      this.isEdit = false;
      this.editingRoleId = null;
    }
    this.showRolePopup = true;
  }

  closeRolePopup() {
    this.showRolePopup = false;
    this.roleName = '';
    this.isEdit = false;
    this.editingRoleId = null;
  }

  submitRole() {
    if (this.roleName.length < 3) return;
    this.loaderService.show();
    const payload = { roleDescription: this.roleDescription };
    if (this.isEdit && this.editingRoleId) {
      this.commonService
        .commonApiMethod(
          'assetUrl',
          'PUT',
          `updateRole`,
          { zoneId: this.zoneId, scannerId: this.scannerId },
          payload,
          this.editingRoleId
        )
        .subscribe(
          () => {
            this.loaderService.hide();
            this.getRolePermission();
            this.messageService.add({
              key: 'role',
              severity: 'success',
              summary: 'Success',
              detail: 'Role updated successfully',
            });
            this.closeRolePopup();
          },
          (error) => {
            this.loaderService.hide();
            const errorMessage =
              error?.error?.message || 'Failed to update role';
            this.messageService.add({
              key: 'role',
              severity: 'error',
              summary: 'Error',
              detail: errorMessage,
            });
          }
        );
    } else {
      this.commonService
        .commonApiMethod(
          'assetUrl',
          'POST',
          'addRole',
          { zoneId: this.zoneId, scannerId: this.scannerId },
          { roleName: this.roleName, ...payload }
        )
        .subscribe(
          () => {
            this.getRolePermission();
            this.loaderService.hide();
            this.messageService.add({
              key: 'role',
              severity: 'success',
              summary: 'Success',
              detail: 'Role created successfully',
            });
            this.closeRolePopup();
          },
          (error) => {
            this.loaderService.hide();

            const errorMessage = error?.error?.message;
            if (errorMessage === 'Role already exists') {
              this.messageService.add({
                key: 'role',
                severity: 'warn',
                summary: 'Warning',
                detail:
                  'This role already exists. Please use a different name.',
              });
            } else {
              this.messageService.add({
                key: 'role',
                severity: 'error',
                summary: 'Error',
                detail: 'Failed to create role',
              });
            }
          }
        );
    }
  }

  getAssociatedUsers(role: any) {
    this.associatedUsersList = [];
    if (role.associatedUserCount === '0') return;
    this.roleName = role.RoleName;
    this.loaderService.show();
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'GET',
        'associatedUsers',
        {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
        },
        {},
        role.Id
      )
      .subscribe(
        (res: any) => {
          if (res.payload?.length) {
            this.associatedUsersList = res.payload[0].users;
            this.showUsersPopup = true;
          } else {
            const errorMessage = res?.message || 'Failed to fetch User details';
            this.messageService.add({
              key: 'role',
              severity: 'error',
              summary: 'Error',
              detail: errorMessage,
            });
          }
          this.loaderService.hide();
        },
        (error) => {
          this.loaderService.hide();
          const errorMessage =
            error?.error?.message || 'Failed to fetch User details';
          this.messageService.add({
            key: 'role',
            severity: 'error',
            summary: 'Error',
            detail: errorMessage,
          });
        }
      );
  }

  assignUsers(role: any) {
    this.selectedRoleId = role.Id;
    this.roleName = role.RoleName;
    this.showAssignUsersPopup = true;
  }

  OnCancelUnAssociated() {
    this.selectedRoleId = '';
    this.roleName = '';
    this.selectedUnassociated = [];
    this.showAssignUsersPopup = false;
  }

  unAssignUsers(event: Event, role: any) {
    if (!role.associatedUserCount) {
      return;
    }
    this.confirmationService.confirm({
      target: event.target as EventTarget, // Explicitly cast to EventTarget
      message: `Are you sure about UnAssigning ${role.associatedUserCount} users from ${role.RoleName}?`,
      header: 'Confirm UnAssigning',
      icon: 'pi pi-exclamation-triangle',
      acceptIcon: "none",
      rejectIcon: "none",
      acceptButtonStyleClass: 'ey-secondary-button', 
      rejectButtonStyleClass: 'ey-primary-button',
      accept: () => {
        this.loaderService.show();
        this.commonService
          .commonApiMethod('assetUrl', 'PUT', 'unAssignUsers', {}, {}, role.Id)
          .subscribe(
            (res) => {
              this.loaderService.hide();
              if (res.success) {
                this.messageService.add({
                  key: 'role',
                  severity: 'success',
                  summary: 'Success',
                  detail: `Successfully UnAssign Users from ${role.RoleName}`,
                });
                this.getRolePermission();
                this.getUnassociatedUsers();
              } else {
                this.messageService.add({
                  key: 'role',
                  severity: 'error',
                  summary: 'Error',
                  detail: 'Failed to UnAssign Users',
                });
              }
            },
            (err: Error) => {
              this.loaderService.hide();
              this.messageService.add({
                key: 'role',
                severity: 'error',
                summary: 'Error',
                detail: 'Failed to UnAssign Users',
              });
            }
          );
      },
    });
  }

  deleteRole(id: string) {
    this.loaderService.show();
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'DELETE',
        'deleteRole',
        { zoneId: this.zoneId, scannerId: this.scannerId },
        {},
        id
      )
      .subscribe(
        (res: any) => {
          this.getRolePermission();
          this.loaderService.hide();
          this.messageService.add({
            key: 'role',
            severity: 'success',
            summary: 'Success',
            detail: 'Role deleted successfully',
          });
        },
        (err: Error) => {
          this.loaderService.hide();
          this.messageService.add({
            key: 'role',
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to delete role',
          });
        }
      );
  }

  confirmDelete(event: Event, role: any) {
    if (!event.target) return; 
    if (role.associatedUserCount) {
      return;
    } else {
      this.confirmationService.confirm({
        target: event.target as EventTarget, 
        header: 'Confirm Deletion',
        icon: 'pi pi-exclamation-triangle',
        message: `Are you sure you want to delete the role ${role.RoleName}`,
        acceptIcon: "none",
        rejectIcon: "none",
        acceptButtonStyleClass: 'ey-secondary-button', 
        rejectButtonStyleClass: 'ey-primary-button',
        accept: () => {
          this.deleteRole(role.Id); 
        },
      });
    }
  }

  setPrivileges(role: any, isEdit = false) {
    const ref = this.dialogService.open(PrivilegesComponent, {
      header: `Assign Privileges to ${role.RoleName}`,
      data: { ...role, isEdit },
      contentStyle: { overflow: 'auto' },
      closable: true,
      closeOnEscape: false,
    });

    ref.onClose.subscribe((result) => {
      if (result) {
        this.getRolePermission();
      }
    });
  }
}
