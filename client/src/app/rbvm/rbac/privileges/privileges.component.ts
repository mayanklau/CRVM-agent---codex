import { Component, OnInit } from '@angular/core';
import { TreeNode } from 'primeng/api';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';

import { CommonService } from '../../../services/common.service';
import { LoaderService } from '../../../services/loader.service';
import { ToastService } from '../../../services/toast.service';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-privilege',
  templateUrl: './privileges.component.html',
  styleUrl: './privileges.component.scss',
})
export class PrivilegesComponent implements OnInit {
  submitted = false;
  selectedFiles!: any;
  record!: TreeNode[];
  finalData!: TreeNode[];
  isEdit: boolean = false;
  selectedNodes!: any;

  constructor(
    private loaderService: LoaderService,
    private commonService: CommonService,
    private toastService: ToastService,
    public config: DynamicDialogConfig,
    private dialogRef: DynamicDialogRef,
    private messageService: MessageService,
  ) {}

  ngOnInit(): void {
    if (this.config.data.isEdit) {
      //TO DO: to open in view mode...without checkboxes
    } else {
      this.getprivilegeList();
      this.getSelectedPrivilege();
    }
  }

  updateJsonData(data: any, globalIndex: number = 0): any[] {
    const defaultChildren = [
      {
        key: '0-0',
        label: 'Read',
        data: 'Read',
        icon: 'pi pi-book',
      },
      {
        key: '0-1',
        label: 'Write',
        data: 'Write',
        icon: 'pi pi-plus',
      },
      {
        key: '0-2',
        label: 'Delete',
        data: 'Delete',
        icon: 'pi pi-delete',
      },
    ];

    return data.map((item: any) => {
      let updatedItem = { ...item };

      if (updatedItem.children && updatedItem.children.length > 0) {
        updatedItem.children = this.updateJsonData(
          updatedItem.children,
          globalIndex,
        );
      }

      if (!updatedItem.children?.length) {
        updatedItem.children = defaultChildren.map((child, index) => {
          return {
            ...child,
            key: `${updatedItem.key}-${globalIndex + index}`,
          };
        });
      }

      return updatedItem;
    });
  }

  getprivilegeList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'getPrivilegeListTree', {
        zoneId: 1,
        scannerId: 1,
      })
      .subscribe(
        (res: any) => {
          this.record = res.result;
          this.finalData = this.updateJsonData(this.record);
          this.loaderService.hide();
        },
        (err) => {
          this.loaderService.hide();
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to fetch privilege list.',
          });
        },
      );
  }

  getSelectedPrivilege() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'getSelectedPrivileges', {
        zoneId: 1,
        scannerId: 1,
        roleId: this.config.data.Id,
      })
      .subscribe(
        (res: any) => {
          this.selectedFiles = this.selectAllNodes(res.roles[0]?.permissions);
          if (res.roles[0]?.permissions && res.roles[0]?.permissions?.length) {
            this.isEdit = true;
          }
          this.loaderService.hide();
        },
        (err) => {
          this.loaderService.hide();
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to fetch selected privileges.',
          });
        },
      );
  }

  selectAllNodes(nodes: TreeNode[]): TreeNode[] {
    let selected: TreeNode[] = [];

    for (const node of nodes) {
      selected.push(node);
      if (node.children && node.children.length > 0) {
        selected = selected.concat(this.selectAllNodes(node.children));
      }
    }

    return selected;
  }

  submit() {
    if (this.submitted) {
      return;
    }
    let payload = this.transformData([...this.selectedFiles]);
    this.loaderService.show();
    this.commonService
      .commonApiMethod(
        'assetUrl',
        'POST',
        'addUpdatePrivileges',
        {
          zoneId: 1,
          scannerId: 1,
        },
        { roleId: this.config.data.Id, permissions: payload },
      )
      .subscribe(
        (response) => {
          this.loaderService.hide();
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Privileges assigned successfully.',
          });
          this.dialogRef.close(this.config.data.Id);
        },
        (err) => {
          this.loaderService.hide();
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to assign privileges.',
          });
        },
      );
  }

  onSelectionChange(currentSelection: any) {
    this.selectedNodes = currentSelection;
    this.fixSelectionHierarchy(this.finalData);
  }

  fixSelectionHierarchy(nodes: TreeNode[]) {
    for (const node of nodes) {
      if (node.children && node.children.length > 0) {
        this.fixSelectionHierarchy(node.children);

        const anyChildSelected = node.children.some((child) =>
          this.selectedNodes.some((sel: any) => sel.key === child.key),
        );

        const allChildrenUnselected = node.children.every(
          (child) =>
            !this.selectedNodes.some((sel: any) => sel.key === child.key),
        );

        const parentSelected = this.selectedNodes.some(
          (sel: any) => sel.key === node.key,
        );

        if (anyChildSelected && !parentSelected) {
          this.selectedNodes.push(node); // add parent
        }

        if (allChildrenUnselected && parentSelected) {
          this.selectedNodes = this.selectedNodes.filter(
            (sel: any) => sel.key !== node.key,
          ); // remove parent
        }
      }
    }
  }

  transformData(inputData: any[]): any[] {
    const result: any = [];

    const processNode = (node: any) => {
      let nodeKey = '';
      let action = '';
      if (this.isEdit) {
        nodeKey = node.key.toString().split('-')[0];
        action = node.key.toString().split('-')[1];
      } else {
        if (
          node.data === 'Read' ||
          node.data === 'Write' ||
          node.data === 'Delete'
        ) {
          nodeKey = node.key.toString().split('-')[0];
        } else {
          nodeKey = node.key.toString();
        }
      }

      let existingNode = result.find((item: any) => item.menuId === nodeKey);

      if (!existingNode) {
        existingNode = {
          menuId: nodeKey,
          read: '0',
          write: '0',
          del: '0',
        };
        if (!node.parent && !action) {
          existingNode = {
            menuId: nodeKey,
            read: '1',
            write: '1',
            del: '1',
          };
        } else {
          if (node.data === 'Read' || action === '0') {
            existingNode.read = 1;
          }
          if (node.data === 'Write' || action === '1') {
            existingNode.write = '1';
          }
          if (node.data === 'Delete' || action === '2') {
            existingNode.del = '1';
          }
        }
        result.push(existingNode);
      } else {
        if (node.data === 'Read') {
          existingNode.read = '1';
        }
        if (node.data === 'Write') {
          existingNode.write = '1';
        }
        if (node.data === 'Delete') {
          existingNode.del = '1';
        }
      }

      if (node.parent) {
        let parentNode = result.find(
          (item: any) => item.menuId == node.parent.key,
        );
        if (!parentNode) {
          parentNode = {
            menuId: node.parent.key,
            read: '1',
            write: '1',
            del: '1',
          };
          result.push(parentNode);
        }
      }

      if (node.parent && node.parent.parent?.key) {
        let grandparentNode = result.find(
          (item: any) => item.menuId == node.parent.parent.key,
        );
        if (!grandparentNode) {
          grandparentNode = {
            menuId: node.parent.parent.key,
            read: '1',
            write: '1',
            del: '1',
          };
          result.push(grandparentNode);
        }
      }
    };

    inputData.forEach((node) => {
      processNode(node);
    });

    return result;
  }

  onCancel() {
    this.dialogRef.close();
  }
}
