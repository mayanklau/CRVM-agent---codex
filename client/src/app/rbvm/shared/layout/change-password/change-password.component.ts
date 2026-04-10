import { Component, Inject } from '@angular/core';
import { CommonService } from '../../../../services/common.service';
import { ConfirmationService, MessageService } from 'primeng/api';
import { DOCUMENT } from '@angular/common';
import CryptoJS from 'crypto-js';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-change-password',
  templateUrl: './change-password.component.html',
  styleUrl: './change-password.component.scss',
})
export class ChangePasswordComponent {
  data: any;
  passwordChange: boolean = false;
  submitLoad: boolean = false;
  currentPswd: string = '';
  initialPswd: string = '';
  confirmPswd: string = '';
  changeForm!: FormGroup;

  constructor(
    private commonService: CommonService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private fb: FormBuilder,
    @Inject(DOCUMENT) public document: any
  ) {
    this.changeForm = this.fb.group(
      {
        currentPswd: ['', [Validators.required]],
        initialPswd: ['', [Validators.required, Validators.minLength(8)]],
        confirmPswd: ['', [Validators.required]],
      },
      { validator: this.checkPasswords }
    );
  }

  checkPasswords(group: FormGroup) {
    const initialPswd = group.get('initialPswd')?.value;
    const confirmPswd = group.get('confirmPswd')?.value;
    return initialPswd === confirmPswd ? null : { notSame: true };
  }

  confirmSubmit(event: Event) {
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: 'Are you sure that you want to proceed?',
      header: 'Confirmation',
      icon: 'pi pi-exclamation-triangle',
      acceptIcon: 'none',
      rejectIcon: 'none',
      rejectButtonStyleClass: 'p-button-text',
      accept: () => {
        this.submit();
      },
      reject: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Rejected',
          detail: 'You have rejected',
          life: 3000,
        });
      },
    });
  }

  submit() {
    if (this.changeForm.invalid) {
      this.messageService.add({
        severity: 'error',
        summary: 'Form Error',
        detail: 'Please fill out all fields correctly.',
      });
      return;
    }

    const { currentPswd, initialPswd } = this.changeForm.value;
    const oldPswd = CryptoJS.AES.encrypt(currentPswd, environment.PASS_key, {
      encoding: CryptoJS.enc.Utf8,
    }).toString();
    const newPswd = CryptoJS.AES.encrypt(initialPswd, environment.PASS_key, {
      encoding: CryptoJS.enc.Utf8,
    }).toString();
    const rolename = this.commonService.getItem('role')?.toString();
    this.submitLoad = true;
    const userId = this.commonService.getUserID();
    const payload = {
      id: userId,
      old_password: oldPswd,
      new_password: newPswd,
      roleName: rolename,
    };

    this.commonService
      .commonApiMethod('assetUrl', 'POST', 'changePassword', {}, payload)
      .subscribe(
        (res: any) => {
          this.submitLoad = false;
          if (res.message === 'Password changed successfully') {
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: 'Password changed successfully',
            });
            this.changeForm.reset();
          } else {
            this.messageService.add({
              severity: 'error',
              summary: 'Password Error',
              detail: 'Failed to change password',
            });
          }
        },
        (err: any) => {
          this.submitLoad = false;
          let errorMessage = 'Something went wrong. Please try again later.';
          if (err.status === 422 && err.error.message === 'Validation error.') {
            errorMessage = err.error.errors?.length
              ? err.error.errors[0].message
              : errorMessage;
          } else if (
            err.status === 401 &&
            err.error.message === 'Old password is incorrect'
          ) {
            errorMessage = 'Old password is incorrect.';
          } else if (
            err.status === 400 &&
            err.error.message ===
              'New password should not be similar to previous passwords'
          ) {
            errorMessage =
              'New password should not be similar to previous passwords.';
          }
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: errorMessage,
          });
        }
      );
  }
}
