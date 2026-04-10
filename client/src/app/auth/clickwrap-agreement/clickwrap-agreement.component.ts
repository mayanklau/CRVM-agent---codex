import { Component } from '@angular/core';
import { CommonService } from '../../services/common.service';
import { LoaderService } from '../../services/loader.service';
import { Router } from '@angular/router';
import { DynamicDialogRef, DialogService } from 'primeng/dynamicdialog';

@Component({
  selector: 'app-clickwrap-agreement',
  templateUrl: './clickwrap-agreement.component.html',
  styleUrl: './clickwrap-agreement.component.scss',
})
export class ClickwrapAgreementComponent {
  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    private router: Router,
    public dialogService: DialogService,
    private dialogRef: DynamicDialogRef
  ) {}

  // navigateToHome() {
  //   this.dialogRef.close();
  //   if (this.commonService.getRole() !== 'user') {
  //     this.router.navigate(['/home']);
  //   }
  // }

  // navigateToLogin() {
  //   this.dialogRef.close();
  //   this.router.navigate(['/login'])
  //   localStorage.clear();
  // }

  // TO DO: Check this and route based on RBAC
  navigateToHome() {
    const userId = this.commonService.getItem('id');
    if (userId !== null) {
      const payload = {
        user_id: userId,
        confirmation: 'yes',
      };
      this.commonService
        .commonApiMethod(
          'assetURL',
          'POST',
          'acceptClickwrapAgreement',
          {},
          payload,
          ''
        )
        .subscribe({
          next: (res: any) => {
            console.log(res);
            this.dialogRef.close();
            window.dispatchEvent(new Event('showChangeCred'));
          },
          error: (error) => {
            console.error(error);
          },
        });
    } else {
      console.error('User ID is null.');
    }
  }

  // navigateToLogin() {
  //   const userId = localStorage.getItem('id');
  //   if (userId !== null) {
  //     const payload = {
  //       user_id: userId,
  //       confirmation: 'no'
  //     };
  //     this.commonService.acceptClickwrapAgreement(payload).subscribe(
  //       (res: any) => {
  //         console.log(res);
  //         this.dialogRef.close();
  //         this.router.navigate(['/login'])
  //         localStorage.clear();
  //       },
  //       error => {
  //         console.error(error);
  //       }
  //     );
  //   } else {
  //     console.error('User ID is null.');
  //   }
  // }
}
