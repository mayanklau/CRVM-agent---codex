import { Component } from '@angular/core';
import {
  FormGroup,
  FormBuilder,
  Validators,
  FormArray,
  FormControl,
} from '@angular/forms';
import { MessageService } from 'primeng/api';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { CommonService } from '../../../services/common.service';
import { LoaderService } from '../../../services/loader.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-risk-reject-popup',
  templateUrl: './risk-reject-popup.component.html',
  styleUrl: './risk-reject-popup.component.scss',
})
export class RiskRejectPopupComponent {
  rejectForm!: FormGroup;
  riskAcceptedFor = 'vulnerability';
  submitted = false;
  zoneId: number = 1;
  scannerId: number = 1;  
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  previousScanRefNumber: any;
  private _subscriptions: Subscription[] = [];

  constructor(
    private config: DynamicDialogConfig,
    private commonService: CommonService,
    private messageService: MessageService,
    private loaderService: LoaderService,
    private fb: FormBuilder,
    private dialog: DynamicDialogRef
  ) {}

  ngOnInit(): void {
    let zoneScannerSub = this.commonService.currentZone.subscribe((zoneId) => {
      this.zoneId = zoneId;
      this.scannerId = Number(this.commonService.currentScanner);
      const newScanRefNumber = Number(this.commonService.currentRefNumber);
      if (
        newScanRefNumber !== this.previousScanRefNumber ||
        this.zoneId !== this.previousZoneId ||
        this.scannerId !== this.previousScannerId
      ) {
        this.previousScanRefNumber = newScanRefNumber;
        this.previousZoneId = this.zoneId;
        this.previousScannerId = this.scannerId;
        this.rejectForm = this.fb.group({
          records: this.fb.array([]), // Initialize an empty FormArray
        });

        this.riskAcceptedFor = this.config.data[0]?.VulnerabilityTitle
          ? 'vulnerability'
          : 'ip';
        this.config.data.forEach((element: any) => {
          let item: FormGroup = this.fb.group({
            ip: [element.IpAddress],
            Id: [element.Id],
            Feedback: ['', [Validators.required]],
            // Add more form controls as needed
          });
          if (this.riskAcceptedFor === 'vulnerability') {
            item.addControl(
              'vulnerability',
              this.fb.control(element.VulnerabilityTitle)
            );
          }
          this.records.push(item);
        });
      }
    });
    this._subscriptions.push(zoneScannerSub);
  }

  display(control: any, key: string) {
    return control.get(key) ? control.get(key).value : '';
  }

  get records(): FormArray {
    return this.rejectForm.get('records') as FormArray;
  }

  submit() {
    this.submitted = true;
    const postData = {
      data: {
        rejected: this.rejectForm.value.records,
        approved: [],
      },
    };
    this.commonService
      .commonApiMethod('assetUrl', 
        'POST',
        this.riskAcceptedFor === 'vulnerability'
          ? 'aprroveRAVulnerability'
          : 'aprroveRAIp',
        {zoneId: this.zoneId, scannerId: this.scannerId},
        postData
      )
      .subscribe((res: any) => {
        if (res) {
          if (res.message === 'Vulnerability Risk Acceptance process completed successfully.') {
            this.messageService.add({
              severity: 'success',
              summary: 'Records are updated',
              detail: '',
            });
            this.dialog.close(true);
          } else {
            this.messageService.add({
              severity: 'success',
              summary: 'Rejected',
              detail: '',
            });
            this.dialog.close(true);
          }
        } else {
          this.messageService.add({
            severity: 'warning',
            summary: 'Some Error Occured',
            detail: '',
          });
          this.loaderService.hide();
        }
      });
  }
}
