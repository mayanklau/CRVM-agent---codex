import { EventEmitter, Component, OnInit, Output } from '@angular/core';
import { CommonService } from '../../services/common.service';
import { LoaderService } from '../../services/loader.service';
import { DynamicDialogRef, DialogService } from 'primeng/dynamicdialog';
import { Router } from '@angular/router';
import { ClickwrapAgreementComponent } from '../clickwrap-agreement/clickwrap-agreement.component';
import { LoginComponent } from '../login/login.component';

@Component({
  selector: 'app-user-agreement',
  templateUrl: './user-agreement.component.html',
  styleUrl: './user-agreement.component.scss',
})
export class UserAgreementComponent {
  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    private router: Router,
    public dialogService: DialogService,
    private dialogRef: DynamicDialogRef
  ) {}

  agreeAndProceed() {
    const userId = this.commonService.getItem('id');

    if (userId !== null) {
      const payload = {
        user_id: userId,
        confirmation: 'yes',
      };

      this.commonService
        .commonApiMethod(
          'assetUrl',
          'POST',
          'acceptSupportAgreement',
          {},
          payload,
          ''
        )
        .subscribe(
          (res: any) => {
            console.log(res);
            this.dialogService.open(ClickwrapAgreementComponent, {
              header: 'Click Wrap Agreement',
              width: '50%',
              contentStyle: { overflow: 'auto' },
              closable: false,
              closeOnEscape: false,
            });
            this.dialogRef.close();
          },
          (error) => {
            console.error('API call failed', error);
          }
        );
    } else {
      console.error('User ID is null.');
    }
  }

  // disagreeAndBack() {
  //   const userId = localStorage.getItem('id');
  //   if (userId !== null) {
  //     const payload = {
  //       user_id: userId,
  //       confirmation: 'no'
  //     };
  //     this.commonService.acceptSupportAgreement(payload).subscribe(
  //       (res : any) => {
  //         console.log(res);
  //         this.router.navigate(['/login']);
  //         this.dialogRef.close();
  //         localStorage.clear();
  //       },
  //       error => {
  //         console.error('API call failed', error);
  //       }
  //     );
  //   } else {
  //     console.error('User ID is null.');
  //   }
  // }
}
