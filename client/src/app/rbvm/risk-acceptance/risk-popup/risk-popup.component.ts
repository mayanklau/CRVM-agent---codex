import { Component, OnDestroy, OnInit } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { MessageService } from 'primeng/api';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { CommonService } from '../../../services/common.service';
import { LoaderService } from '../../../services/loader.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-risk-popup',
  templateUrl: './risk-popup.component.html',
  styleUrl: './risk-popup.component.scss',
})
export class RiskPopupComponent implements OnInit, OnDestroy {
  riskAcceptedFor: string = 'vulnerability';
  details: any = [];
  ipDetails: any = [];
  vulnDetails: any = [];
  approver: any = [{ name: 'System Admin', value: 'aticketsystem@gmail.com' }];
  submitted: boolean = false;
  myForm!: FormGroup;
  ipForm!: FormGroup;
  vulnForm!: FormGroup;
  dropdownVal = 'aticketsystem@gmail.com';
  zoneId: number = 1;
  scannerId: number = 1;  
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  previousScanRefNumber: any;
  private _subscriptions: Subscription[] = [];
  minStartDate!: Date;
  data!: FormGroup;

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
      }
    });
    this._subscriptions.push(zoneScannerSub);
    this.ipForm = this.fb.group({
      records: this.fb.array([]), // Initialize an empty FormArray
    });
    this.vulnForm = this.fb.group({
      records: this.fb.array([]), // Initialize an empty FormArray
    });
    this.setVulnDetails();
    this.minStartDate = new Date();
    this.data = this.fb.group({
      startDate: [null, Validators.required],
      endDate: [null,Validators.required]
    });
  }

  changeDisplay() {
    this.submitted = false;
    if (this.riskAcceptedFor === 'ip') {
      this.setIPDetails();
    } else {
      this.setVulnDetails();
    }
  }

  get records(): FormArray {
    if (this.riskAcceptedFor === 'ip') {
      return this.ipForm.get('records') as FormArray;
    }
    return this.vulnForm.get('records') as FormArray;
  }

  setIPDetails() {
    if (!this.ipDetails.length) {
      const ipRecords = new Map();
      this.details = [];
      this.config.data.forEach((element: any) => {
        if (ipRecords.has(element.IpAddress)) {
          return;
        } else {
          ipRecords.set(element.IpAddress, element);
          let data = { ...element };
          const item = this.fb.group({
            userId: [this.commonService.getUserID()],
            ipAddress: [element.IpAddress, [Validators.required]],
            startDate: [new Date(), [Validators.required]],
            endDate: [new Date(), [Validators.required]],
            reason: ['', [Validators.required]],
            // Add more form controls as needed
          });
          this.records.push(item);
          data['startDate'] = new Date();
          data['endDate'] = new Date();
          data['ipAddress'] = element.IpAddress;
          data['reason'] = '';
          this.details.push(data);
          this.ipDetails.push(data);
        }
      });
    } else {
      this.details = [...this.ipDetails];
    }
  }

  setVulnDetails() {
    if (!this.vulnDetails?.length) {
      this.details = [];
      this.config.data.forEach((element: any) => {
        let data = { ...element };
        const item = this.fb.group({
          userId: [this.commonService.getUserID()],
          ipAddress: [element.IpAddress],
          startDate: [new Date(), [Validators.required]],
          endDate: [new Date(), [Validators.required]],
          vulnerabilityTitle: [element.name],
          reason: ['', [Validators.required]],
          // Add more form controls as needed
        });
        this.records.push(item);
        data['startDate'] = new Date();
        data['endDate'] = new Date();
        data['ipAddress'] = element.IpAddress;
        data['vulnerabilityTitle'] = element.name;
        data['reason'] = '';
        this.details.push(data);
        this.vulnDetails.push(data);
      });
    } else {
      this.details = [...this.vulnDetails];
    }
  }

  display(control: any, key: string) {
    return control.get(key) ? control.get(key).value : '';
  }

  isIPSelected() {
    return this.riskAcceptedFor === 'ip';
  }

  submit() {
    this.submitted = true;
    if (this.isIPSelected() ? this.ipForm.invalid : this.vulnForm.invalid) {
      return;
    }
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 
        'POST',
        this.isIPSelected() ? 'postIPsRA' : 'postVulnerabilityRA',
        {zoneId: this.zoneId, scannerId: this.scannerId},
        this.isIPSelected() ? this.ipForm.value : this.vulnForm.value
      )
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.messageService.add({
            severity: 'success',
            summary: 'Records Sent for Approval',
          });
          this.dialog.close();
        },
        (err) => {
          this.loaderService.hide();
          console.log(err);
          this.messageService.add({
            severity: 'error',
            summary: err.error?.error?.message
              ? err.error?.error?.message
              : err.error?.error,
            detail: 'Something Went Wrong',
          });
        }
      );
  }

  ngOnDestroy(): void {
    this.details = [];
    this.ipDetails = [];
    this.vulnDetails = [];
  }
}
