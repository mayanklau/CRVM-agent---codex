import {
  Component,
  HostListener,
  OnDestroy,
  OnInit,
  ViewChild,
  AfterViewInit,
  ElementRef,
  Renderer2,
} from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { CommonService } from '../../services/common.service';
import { LoaderService } from '../../services/loader.service';
import { MessagesModule } from 'primeng/messages';
import { ConfirmationService, MessageService } from 'primeng/api';
import { InputOtp } from 'primeng/inputotp';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { UserAgreementComponent } from '../user-agreement/user-agreement.component';
import { ClickwrapAgreementComponent } from '../clickwrap-agreement/clickwrap-agreement.component';
import CryptoJS from 'crypto-js';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('otpInput', { read: ElementRef }) otpInput!: ElementRef;
  loginForm!: FormGroup;
  loginData: any;
  showPwd: boolean = false;
  showOtpPage: boolean = false;
  otpValue: any;
  timeLeft = 30;
  timerInterval: any;
  userId: any;
  messages: any[] = [];
  loginPage: boolean = true;
  changePassword: boolean = false;
  wrongPassword: boolean = false;
  isLoginSubmitted: boolean = false;
  passwordChange: boolean = false;
  submitLoad: boolean = false;
  currentPswd: string = '';
  initialPswd: string = '';
  confirmPswd: string = '';
  changeForm!: FormGroup;
  message: any;
  errorMessage: string = '';
  successMessage: string = '';
  showErrorToast: boolean = false;
  showSuccessToast: boolean = false;
  emailId: string = '';
  authURL: string = '';

  // isReloading!: boolean;

  constructor(
    private router: Router,
    private commonservice: CommonService,
    private loaderService: LoaderService,
    private confirmationService: ConfirmationService,
    private fb: FormBuilder,
    private messageService: MessageService,
    public dialogService: DialogService,
    private renderer: Renderer2 // Added Renderer2
  ) {
    this.changeForm = this.fb.group(
      {
        currentPswd: ['', [Validators.required]],
        initialPswd: ['', [Validators.required, Validators.minLength(8)]],
        confirmPswd: ['', [Validators.required]],
      },
      { validator: this.checkPasswords }
    );

    window.addEventListener('showChangeCred', () => {
      this.loginPage = false;
      this.changePassword = true;
    });
  }

  ngOnInit() {
    const token = this.commonservice.getItem('token');
    if (token) {
      const permissions = JSON.parse(
        this.commonservice.getItem('permissions') || '[]'
      );
      this.router.navigateByUrl(permissions[0].MenuUrl);
      return;
    }
    
    this.commonservice.clearStorage();
    this.createForm();
    this.commonservice.toggleSidebar(true);
  }

  ngAfterViewInit() {
    this.applyPasswordMaskToOtpInputs();
    this.addPasteEventListener();
  }

  ngOnDestroy(): void {
    clearInterval(this.timerInterval);
    window.removeEventListener(
      'beforeunload',
      this.clearlocalStorage.bind(this)
    );
  }

  createForm() {
    this.loginForm = this.fb.group({
      email_id: [
        this.loginData ? this.loginData.EmailId : '',
        [Validators.required],
      ],
      initialPswd: new FormControl('', Validators.required),
    });
    this.showPwd = true;
  }

  timer() {
    this.timeLeft = 60;
    clearInterval(this.timerInterval);
    this.timerInterval = setInterval(() => {
      if (this.timeLeft > 0) {
        this.timeLeft--;
      }
    }, 1000);
  }

  clearMessages() {
    this.messages = [];
  }

  onClickLogin() {
    if (this.loginForm.valid && !this.isLoginSubmitted) {
      this.isLoginSubmitted = true;
      this.loaderService.show();
      const initialPswd = this.loginForm.value.initialPswd;
      const hashedPswd = CryptoJS.AES.encrypt(
        initialPswd,
        environment.PASS_key,
        { encoding: CryptoJS.enc.Utf8 }
      ).toString();

      let formData = {
        email_id: this.loginForm.value.email_id,
        password: hashedPswd,
      };
      this.commonservice.commonApiMethod('assetUrl', 'POST', 'login', {}, formData).subscribe(
        (res: any) => {
          if (res?.userId) {
            this.userId = res?.userId;
            this.timer();
            let email = formData.email_id;
            this.showOtpPage =
              environment.otpFeatureFlag[email] === false ? false : true;
            console.log(this.showOtpPage);
            if (!this.showOtpPage) {
              this.updateStorage(res);
            }
          } else {
            this.loginForm.get('initialPswd')?.reset();
            this.triggerErrorToast('Invalid username or password');
          }
          this.loaderService.hide();
        },
        (err) => {
          this.loaderService.hide();
          this.loginForm.get('initialPswd')?.reset();
          this.triggerErrorToast(err.error.message);
          this.isLoginSubmitted = false;
        }
      );
    }
  }

  otpSubmit() {
    this.loaderService.show();
    const payload = {
      email_id: this.loginForm.value.email_id,
      otp: this.otpValue,
    }
    this.commonservice.commonApiMethod('assetUrl', 'POST', 'verfiyOtp', {}, payload)
      .subscribe(
        (res: any) => {
          this.updateStorage(res);
        },
        (err) => {
          this.loaderService.hide();
          this.triggerErrorToast('Failed to verify OTP');
        }
      );
  }

  updateStorage(res: any) {
    this.commonservice.setItem('userEmail', this.loginForm.value.email_id);
    this.commonservice.setItem('token', 'Bearer ' + res.token);
    this.commonservice.setItem('role', res.roleName);
    this.commonservice.setItem('roleId', res.roleId);
    this.commonservice.setItem('token', 'Bearer ' + res.token);
    this.commonservice.setItem('id', res.userId);
    this.commonservice.storeRole(res.roleName);
    if (res.IsFirstLogin) {
      this.loaderService.hide();
      this.dialogService.open(UserAgreementComponent, {
        header: 'User Agreement',
        width: '50%',
        contentStyle: { overflow: 'auto' },
        closable: false,
        closeOnEscape: false,
      });
      return;
    } else if (res.isFirstPwdChange) {
      this.loaderService.hide();
      this.loginPage = false;
      this.changePassword = true;
      return;
    }
    this.loaderService.hide();
    this.getMenuAccess();
  }

  getMenuAccess() {
    const roleId = this.commonservice.getItem('roleId');
    const zoneId: number = 1;
    const scannerId: number = 1;
    this.commonservice
      .commonApiMethod('assetUrl', 'GET', 'listPermission', {
        zoneId: zoneId,
        scannerId: scannerId,
        roleId: roleId,
      })
      .subscribe(
        (response: any) => {
          console.log("Response of Menu", response.roles)
          if (response.roles) {
            const permissions = response.roles;
            this.commonservice.setItem(
              'permissions',
              JSON.stringify(permissions)
            );
            if (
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
          this.isLoginSubmitted = false;
        }
      );
  }

  resend() {
    if (this.timeLeft) {
      return;
    }
    this.loaderService.show();
    this.commonservice
      .commonHttpMethod(
        'POST',
        'resendOtp',
        true,
        {},
        {
          email_id: this.loginForm.value.email_id,
          user_id: this.userId,
        }
      )
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
        },
        (err) => {
          this.loaderService.hide();
        }
      );
  }

  gotoregister() {
    this.router.navigate(['/user']);
  }

  checkPasswords(group: FormGroup) {
    const initialPswd = group.get('initialPswd')?.value;
    const confirmPswd = group.get('confirmPswd')?.value;
    return initialPswd === confirmPswd ? null : { notSame: true };
  }

  submit() {
    this.loaderService.show();
      if (this.changeForm.invalid) {
        this.triggerErrorToast('Please fill out all fields correctly.');
        return;
      }
  
      const { currentPswd, initialPswd } = this.changeForm.value;
      const oldPswd = CryptoJS.AES.encrypt(currentPswd, environment.PASS_key,
      {encoding: CryptoJS.enc.Utf8}).toString();
      const newPswd =CryptoJS.AES.encrypt(initialPswd, environment.PASS_key,
      {encoding: CryptoJS.enc.Utf8}).toString();
      const rolename= sessionStorage.getItem("role")?.toString();
      this.submitLoad = true;
      const userId = this.commonservice.getUserID();
      const payload = {
        id: userId,
        old_password: oldPswd,
        new_password: newPswd,
        roleName: rolename
      };
  
      this.commonservice
        .commonApiMethod('assetUrl','POST', 'changePassword', {}, payload)
        .subscribe(
          (res: any) => {
            this.submitLoad = false;
            if (res.message === 'Password changed successfully') {
              this.triggerSuccessToast('Password changed successfully');
              this.changeForm.reset();
              this.loaderService.hide();
              this.logout();
            } else {
              this.loaderService.hide();
              this.triggerErrorToast('Failed to change password');
            }
          },
          (err: any) => {
            this.loaderService.hide();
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
            this.triggerErrorToast(errorMessage);
          }
        );
  }

  logout() {
    this.loaderService.show();
    this.commonservice.logout().subscribe(
      (res: any) => {
        this.message = res?.message;
        this.commonservice.clearStorage();
        window.location.reload();
      },
      (error) => {
        console.error('Logout failed:', error);
      }
    );
  }

  goToADLogin() {
    this.loaderService.show();
    const payload = {
      email: this.emailId,
    };
    this.commonservice
      .commonApiMethod( 'assetUrl' ,'POST', 'adLogin', {}, payload)
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.authURL = res.authUrl;
          window.location.href = this.authURL;
        },
        (err: any) => {
          this.loaderService.hide();
          const errorMessage = 'Please Try After Sometime';
          this.triggerErrorToast(errorMessage);
        }
      );
  }

  private applyPasswordMaskToOtpInputs() {
    const otpElement = this.otpInput.nativeElement;
    const inputElements = otpElement.querySelectorAll('input');
    inputElements.forEach((input: HTMLInputElement) => {
      input.type = 'password';
    });
  }

  private addPasteEventListener() {
    if (this.otpInput) {
      const otpElement = this.otpInput.nativeElement;
      this.renderer.listen(otpElement, 'paste', (event: ClipboardEvent) => {
        event.preventDefault();
        const pasteData = event.clipboardData?.getData('text');
        if (pasteData) {
          this.handlePaste(pasteData);
        }
      });

      this.renderer.listen(otpElement, 'keydown', (event: KeyboardEvent) => {
        if (event.ctrlKey && event.key === 'v') {
          event.preventDefault();
          navigator.clipboard.readText().then((text) => {
            this.handlePaste(text);
          });
        }
      });
    }
  }

  private handlePaste(pasteData: string) {
    const otpElement = this.otpInput.nativeElement;
    const inputElements = otpElement.querySelectorAll('input');
    const otpArray = pasteData.trim().split('');

    inputElements.forEach((input: HTMLInputElement) => {
      input.value = '';
    });

    otpArray.forEach((char: string, index: number) => {
      if (inputElements[index]) {
        const input = inputElements[index] as HTMLInputElement;
        input.value = char;
        const event = new Event('input', { bubbles: true });
        input.dispatchEvent(event);
      }
    });

    this.otpValue = otpArray.join('');
  }

  triggerErrorToast(message: string) {
    this.errorMessage = message;
    this.showErrorToast = true;
    setTimeout(() => {
      this.showErrorToast = false;
    }, 4000);
  }

  triggerSuccessToast(message: string) {
    this.successMessage = message;
    this.showSuccessToast = true;
    setTimeout(() => {
      this.showSuccessToast = false;
    }, 4000);
  }

  private clearlocalStorage(event: Event) {
    this.commonservice.clearStorage();
  }
}
