import { Component, OnInit } from '@angular/core';
import { CommonService } from '../../../../services/common.service';
import { LoaderService } from '../../../../services/loader.service';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { MessageService, TreeNode, ConfirmationService } from 'primeng/api';
@Component({
  selector: 'app-rbac-menu',
  templateUrl: './rbac-menu.component.html',
  styleUrl: './rbac-menu.component.scss',
})
export class RbacMenuComponent implements OnInit {
  zoneId: number = 1;
  scannerId: number = 1;
  previousScanRefNumber: any;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  selectedMenu: any;
  isParentMenu: boolean = false;
  submitted = false;
  menuForm!: FormGroup;
  isEditMenu: boolean = false;
  popup: boolean = false;
  menuName: string = '';
  showMenuForm: boolean = false;
  menuUrl: string = '';
  filterMenuList: TreeNode[] = [];
  roleId: any;
  selectedStatus: boolean = true;
  menuurl: string[] = [];
  parentId: string[] = [];
  navParentMenu = [];
  filteredParentMenu: any[] = [];
  menuTree: TreeNode[] = [];
  searchTerm: string = '';

  constructor(
    private fb: FormBuilder,
    private loaderService: LoaderService,
    private commonService: CommonService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService
  ) {}

  ngOnInit(): void {
    this.roleId = this.commonService.getItem('roleId');
    this.fetchParentMenuItems();
    this.fetchListTreeMenuItems();
    this.menuForm = this.fb.group({
      menuId: [null],
      menuname: ['', Validators.required],
      menuurl: ['', Validators.required],
      parentId: [null],
      isParentMenu: [false],
      isSidebarMenu: [true],
    });
  }

  toggleParent(status: boolean) {
    this.isParentMenu = status;
    if (!status) {
      this.menuForm.get('parentId')?.reset();
    }
  }

  onUpdateSubmit(): void {
    this.submitted = true;
    if (this.menuForm.invalid) {
      return;
    }
    const formData = {
      ids: [this.menuForm.get('menuId')?.value],
      menuNames: [this.menuForm.get('menuname')?.value],
      menuUrls: [this.menuForm.get('menuurl')?.value],
      parentIds: [
        this.menuForm.get('parentId')?.value
          ? this.menuForm.get('parentId')?.value
          : null,
      ],
      onSidebar: !this.menuForm.get('isSidebarMenu')?.value ? 0 : 1,
    };
    this.updateMenuItems(formData);
  }

  onAddSubmit(): void {
    this.submitted = true;
    if (this.menuForm.invalid) {
      return;
    }
    const formData = {
      menuName: [this.menuForm.get('menuname')?.value],
      menuUrl: [this.menuForm.get('menuurl')?.value],
      parentId: this.menuForm.get('parentId')?.value
        ? [this.menuForm.get('parentId')?.value]
        : [],
      onSidebar: [!this.menuForm.get('isSidebarMenu')?.value ? 0 : 1],
    };
    this.addMenuItems(formData);
    this.fetchParentMenuItems();
    this.fetchListTreeMenuItems();
  }

  cancel() {
    this.showMenuForm = false;
  }

  fetchListTreeMenuItems(): void {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'listTreeMenuItems', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          const permissions = res.permissions;
          this.menuTree = this.transformToTreeNodes([...permissions]);
          this.filterMenuList = this.transformToTreeNodes([...permissions]);
          this.loaderService.hide();
        },
        (err: any) => {
          this.loaderService.hide();
        }
      );
  }

  transformToTreeNodes(data: any[]): TreeNode[] {
    return data.map((item: any) => ({
      key: item.Id,
      data: {
        Id: item.Id,
        MenuName: item.MenuName,
        MenuUrl: item.MenuUrl,
        OnSidebar: item.OnSidebar,
        ParentId: item.ParentId,
      },
      MenuName: item.MenuName,
      MenuUrl: item.MenuUrl,
      OnSidebar: item.OnSidebar,
      children: item.children?.length
        ? this.transformToTreeNodes(item.children)
        : [],
    }));
  }

  onDelete(rowNode: any): void {
    if (!rowNode.children || rowNode.children.length === 0) {
      this.deleteMenuItem(rowNode.data);
    }
  }

  fetchParentMenuItems(): void {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'getAllMenu', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.navParentMenu = res.menus.map((item: any) => {
            return {
              code: item.Id,
              name: item.MenuName,
            };
          });
    this.filteredParentMenu = [...this.navParentMenu];
          this.loaderService.hide();
        },
        (err: any) => {
          this.loaderService.hide();
        }
      );
  }

  filterParentMenu(event: any) {
    const query = event.query.toLowerCase();
    this.filteredParentMenu = this.navParentMenu.filter((item: any) =>
      item.name.toLowerCase().includes(query)
    );
  }

  // onParentSelect(event: any) {
  //   const selectedItem = event.value;
  //   this.menuForm.patchValue({ parentId: selectedItem.code });
  // }

  showAllParentOptions() {
    this.filteredParentMenu = [...this.navParentMenu];
  }


  addMenuItems(formdata: any): void {
    this.loaderService.show();
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'POST',
        'addMenuItem',
        { zoneId: this.zoneId, scannerId: this.scannerId },
        formdata
      )
      .subscribe(
        (res: any) => {
          this.showToast(
            'success',
            'Menu Added',
            'Menu has been successfully added.'
          );
          this.loaderService.hide();
          this.menuForm.reset();
          this.submitted = false;
          this.popup = false;
          this.fetchParentMenuItems();
        },
        (err: Error) => {
          this.loaderService.hide();
          this.showToast('error', 'Error', 'An unexpected error occurred.');
        }
      );
  }

  showToast(severity: string, summary: string, detail: string) {
    this.messageService.add({
      key: 'menuToast',
      severity,
      summary,
      detail,
      life: 5000,
    });
  }

  updateMenuItems(formdata: any) {
    this.loaderService.show();
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'PUT',
        'updateMenuItems',
        { zoneId: this.zoneId, scannerId: this.scannerId },
        formdata
      )
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.menuForm.reset();
          this.submitted = false;
          this.popup = false;
          this.fetchParentMenuItems();
          this.fetchListTreeMenuItems();
        },
        (err: Error) => {
          this.loaderService.hide();
          this.messageService.add({
            key: 'menuToast',
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to update menu',
          });
        }
      );
  }

  confirmDelete(rowNode: any): void {
    const parentName = rowNode.node.data.MenuName;
    const children = rowNode.node.children || [];
    let message = '';
    if (children.length > 0) {
      message = `All the children of "${parentName}" will be deleted:<br>`;
      children.forEach((child: any) => {
        message += `- ${child.MenuName}<br>`;
      });
    } else {
      message = `Are you sure you want to delete "${parentName}"?`;
    }
    this.confirmationService.confirm({
      key: 'deleteConfirm',
      message: message,
      header: 'Confirm Deletion',
      icon: 'pi pi-exclamation-triangle',
      acceptIcon: "none",
      rejectIcon: "none",
      acceptButtonStyleClass: 'ey-secondary-button', 
      rejectButtonStyleClass: 'ey-primary-button',
      accept: () => {
        this.deleteMenuItem(rowNode.node.key);
      },
      reject: () => {
        this.messageService.add({
          severity: 'info',
          summary: 'Cancelled',
          detail: 'Deletion cancelled',
          life: 3000,
        });
      },
    });
  }

  deleteMenuItem(menu: any): void {
    const payload = {
      ids: [menu],
    };
    this.loaderService.show();
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'DELETE',
        'deleteMenuItems',
        { zoneId: this.zoneId, scannerId: this.scannerId },
        payload
      )
      .subscribe(
        (res: any) => {
          this.messageService.add({
            key: 'menuToast',
            severity: 'success',
            summary: 'Deleted',
            detail: 'Menu deleted successfully',
          });
          this.fetchParentMenuItems();
          this.fetchListTreeMenuItems();
          this.loaderService.hide();
        },
        (err: Error) => {
          this.messageService.add({
            key: 'menuToast',
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to delete menu',
          });
          this.loaderService.hide();
        }
      );
  }

  toggleStatus(status: boolean): void {
    this.selectedStatus = status;
  }

  filterMenuItems(items: TreeNode[], searchTerm: string): TreeNode[] {
    const filteredItems: TreeNode[] = [];
    for (const item of items) {
      const children = item.children
        ? this.filterMenuItems(item.children, searchTerm)
        : [];
      if (
        item.data?.MenuName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        children.length
      ) {
        filteredItems.push({
          ...item,
          children: children,
        });
      }
    }
    return filteredItems;
  }

  filterMenu() {
    const trimmed = this.searchTerm.trim();
    if (trimmed) {
      this.menuTree = this.filterMenuItems(this.filterMenuList, trimmed);
    } else {
      this.menuTree = [...this.filterMenuList];
    }
  }

  showAddDialog() {
    this.isEditMenu = false;
    this.menuForm.reset();
    this.popup = true;
  }

  showEditDialog(menu: any) {
    this.isEditMenu = true;
    // Set selectedStatus based on whether ParentId exists
    this.selectedStatus = menu.ParentId ? false : true;
    this.menuForm.patchValue({
      menuId: menu.Id,
      menuname: menu.MenuName,
      menuurl: menu.MenuUrl,
      parentId: menu.ParentId,
      isSidebarMenu: menu.OnSidebar ? true : false,
    });
    this.popup = true;
  }
}
