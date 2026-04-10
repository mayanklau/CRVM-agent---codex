import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ValidatorFn,
  Validators,
  FormBuilder,
  ValidationErrors,
} from '@angular/forms';
import { Router } from '@angular/router';
import { CommonService } from '../../../services/common.service';
import { LoaderService } from '../../../services/loader.service';
import { MessageService, ConfirmationService } from 'primeng/api';
import CryptoJS from 'crypto-js';
import { environment } from '../../../../environments/environment';

interface User {
  FirstName: string;
  LastName: string;
  EmailId: string;
}
@Component({
  selector: 'app-users',
  templateUrl: './users.component.html',
  styleUrl: './users.component.scss',
})
export class UsersComponent implements OnInit {
  userForm!: FormGroup;
  submitted = false;
  zoneId: number = 1;
  scannerId: number = 1;
  userList = [];
  roles = [];
  selectedUser: any = null;
  cpDialog = false;
  showPopup = false;
  filteredUsers: any[] = [];
  searchTerm: string = '';
  isEdit: boolean = false;
  today: Date = new Date();
  statusOptions = [
    { label: 'Active Users', value: 'Active' },
    { label: 'InActive Users', value: 'Inactive' },
  ];
  selectedStatus = this.statusOptions[0];

  constructor(
    private router: Router,
    private commonService: CommonService,
    private loaderService: LoaderService,
    private fb: FormBuilder,
    private messageService: MessageService, // Inject MessageService
    private confirmationService: ConfirmationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.getuser();
    this.getRoles();
    this.createEditUserForm();
  }

  createEditUserForm(user?: any) {
    this.userForm = this.fb.group({
      id: [this.isEdit && user ? user.Id : ''],
      first_name: [
        this.isEdit && user ? user.FirstName : '',
        Validators.required,
      ],
      last_name: [
        this.isEdit && user ? user.LastName : '',
        Validators.required,
      ],
      email_id: [
        this.isEdit && user ? user.EmailId : '',
        [Validators.required, Validators.email],
      ],
      roleId: [this.isEdit && user ? user.RoleId : '', Validators.required],
    });

    if (!this.isEdit) {
      this.userForm.addControl(
        'roleExpirationDate',
        new FormControl('', Validators.required)
      );
    }
  }

  getuser(): void {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'user', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.userList = res.result;
          this.filterUsersByStatus();
          this.loaderService.hide();
        },
        (err: Error) => {
          this.loaderService.hide();
          this.messageService.add({
            key: 'userToast',
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to load users',
          });
        }
      );
  }

  getStatus(user: any) {
    if (user.IsRejected) return 'Rejected';
    else if (user.IsPending) return 'Approval Pending';
    return 'Deleted';
  }

  filterUsersByStatus() {
    const selectedLabel = this.selectedStatus?.value || '';
    if (selectedLabel === 'Active') {
      this.filteredUsers = this.userList.filter(
        (user: any) => user.IsActive === 1
      );
    } else {
      this.filteredUsers = this.userList.filter((user: any) => !user.IsActive);
    }
    this.cdr.detectChanges();
  }

  getRoles(): void {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'getRoles', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.roles = res.payload.map((role: any) => ({
            Id: role.Id,
            RoleName: role.RoleName,
          }));
          this.loaderService.hide();
        },
        (err: Error) => {
          this.loaderService.hide();
          this.messageService.add({
            key: 'userToast',
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to load Roles',
          });
        }
      );
  }

  showToast(severity: string, summary: string, detail: string) {
    this.messageService.add({
      key: 'userToast',
      severity,
      summary,
      detail,
      life: 5000,
    });
  }

  onAddSubmit(): void {
    this.submitted = true;

    if (this.userForm.invalid) {
      return;
    }

    if (this.isEdit && !this.userForm.dirty) {
      this.messageService.add({
        key: 'userToast',
        severity: 'warn',
        summary: 'No Changes',
        detail: 'No changes were made to the user.',
      });
      return;
    }

    this.messageService.add({
      key: 'userToast',
      severity: 'info',
      summary: 'Processing',
      detail: 'Processing User...',
      sticky: true,
    });

    let formData = { ...this.userForm.value };

    this.loaderService.show();
    this.commonService
      .commonApiMethod(
        'assetUrl',
        this.isEdit ? 'PUT' : 'POST',
        'user',
        {},
        formData
      )
      .subscribe(
        (res: any) => {
          this.showToast(
            'success',
            this.isEdit ? 'User Updated' : 'User Added',
            `User has been successfully ${this.isEdit ? 'updated' : 'added'}.`
          );
          this.loaderService.hide();
          this.submitted = false;
          this.showPopup = false;
          this.getuser();
          this.userForm.reset();
        },
        (err: any) => {
          this.loaderService.hide();
          if (err.error?.errors) {
            err.error.errors.forEach((error: any) => {
              this.showToast('error', 'Validation Error', error.message);
            });
          } else if (err.error) {
            this.showToast('error', 'Error', err.error.message);
          }
        }
      );
  }

  confirmDeleteUser(user: any): void {
    this.confirmationService.confirm({
      message: `Are you sure you want to delete user ${user.FirstName} ${user.LastName}`,
      header: 'Confirm Deletion',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Yes',
      rejectLabel: 'No',
      acceptIcon:"none",
      rejectIcon: 'none',   
      acceptButtonStyleClass: 'ey-secondary-button',
      rejectButtonStyleClass: 'ey-primary-button',
      accept: () => {
        this.deleteUser(user);
      },
      reject: () => {},
    });
  }

  deleteUser(user: any): void {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'DELETE', 'user', {}, {}, user.Id)
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.getuser();
          this.messageService.add({
            key: 'userToast',
            severity: 'success',
            summary: 'Deleted',
            detail: 'User deleted successfully',
          });
        },
        (err: Error) => {
          this.loaderService.hide();
          this.messageService.add({
            key: 'userToast',
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to delete user',
          });
        }
      );
  }

  showUserDialog(isEdit: boolean, user?: any): void {
    this.isEdit = isEdit;
    this.submitted = false;
    this.createEditUserForm(user);
    this.showPopup = true;
  }
  filterUsers() {
    if (this.searchTerm.trim()) {
      this.filteredUsers = this.filteredUsers.filter((user: User) =>
        user.EmailId.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    } else {
      this.filterUsersByStatus();
    }
  }
}