import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectorRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonService } from '../../../../services/common.service';
import { LoaderService } from '../../../../services/loader.service';
import { MessageService } from 'primeng/api';
import { Subscription, Subject } from 'rxjs';
import { takeUntil, debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-create-workflow-internal',
  templateUrl: './create-workflow-internal.component.html',
  styleUrls: ['./create-workflow-internal.component.scss'],
})
export class CreateWorkflowInternalComponent implements OnInit, OnDestroy {
  RequestsForm!: FormGroup;
  submitted = false;
  isSubmitting = false;
  assetlist: any[] = [];
  vulnerabilityList: any[] = [];
  departmentlist: any[] = [];
  technicianlist: any[] = [];
  priorityd: any[] = [];
  zoneId: number = 1;
  scannerId: number = 1;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  previousScanRefNumber: any;
  userEmail: string = '';

  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private loaderService: LoaderService,
    private commonService: CommonService,
    private messageService: MessageService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.initializeZoneScanner();
    this.createForm();
  }

  private initializeZoneScanner(): void {
    this.commonService.currentZone
      .pipe(takeUntil(this.destroy$), distinctUntilChanged())
      .subscribe((zoneId) => {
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
          this.initializeCreateWorkflow();
        }
      });
  }

  private initializeCreateWorkflow(): void {
    this.loadInitialData();
  }

  private loadInitialData(): void {
    this.getUserDetails();
    this.getAssetList();
    this.getDepartment();
    this.getPriorityList();
  }

  private createForm(): void {
    this.RequestsForm = this.fb.group({
      subject: [
        '',
        [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(230),
        ],
      ],
      description: [
        '',
        [
          Validators.required,
          Validators.minLength(10),
          Validators.maxLength(230),
        ],
      ],
      priority: ['', Validators.required],
      requester: ['', [Validators.required, Validators.email]],
      department: ['', Validators.required],
      technician: ['', Validators.required],
      asset: ['', Validators.required],
      vulnerability: ['', Validators.required],
    });

    if (this.userEmail) {
      this.RequestsForm.patchValue({ requester: this.userEmail });
    }
  }

  private getUserDetails(): void {
    this.loaderService.show();
    const id = this.commonService.getItem('id');

    if (!id) {
      this.loaderService.hide();
      return;
    }

    this.commonService
      .commonApiMethod('assetURL','GET', 'getUserDetails',{}, {}, id)
      .subscribe({
        next: (response: any) => {
          this.loaderService.hide();

          if (response?.user?.EmailId) {
            this.userEmail = response.user.EmailId;
            if (this.RequestsForm) {
              this.RequestsForm.patchValue({ requester: this.userEmail });
            }
          }
        },
        error: (error: any) => {
          this.loaderService.hide();
        },
      });
  }

  private getAssetList(): void {
    this.loaderService.show();
    this.commonService
      .commonHttpMethod('GET', 'loadAssetList', true, {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (res: any) => {
          this.assetlist = res.payload || [];
          this.loaderService.hide();
          this.cdr.markForCheck();
        },
        (error) => {
          this.loaderService.hide();
          this.showErrorMessage('Failed to load assets');
          this.cdr.markForCheck();
        }
      );
  }

  private getVulnerabilityList(ipAddress: string): void {
    this.loaderService.show();
    this.commonService
      .commonHttpMethod(
        'GET',
        'loadVulnerabilityList',
        true,
        {
          IpAddress: ipAddress,
          zoneId: this.zoneId,
          scannerId: this.scannerId,
        },
        {}
      )
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (res: any) => {
          this.vulnerabilityList = res.payload || [];
          this.loaderService.hide();
          this.RequestsForm.patchValue({ vulnerability: '' });
          this.cdr.markForCheck();

          if (!this.vulnerabilityList.length) {
            this.showInfoMessage('No vulnerabilities found for this asset');
          }
        },
        (error) => {
          this.loaderService.hide();
          this.vulnerabilityList = [];
          this.showErrorMessage('Failed to load vulnerabilities');
          this.cdr.markForCheck();
        }
      );
  }

  onAssetChange(event: any): void {
    const ipAddress = event.value?.Asset;
    if (ipAddress) {
      setTimeout(() => {
        this.getVulnerabilityList(ipAddress);
      }, 0);
    } else {
      this.vulnerabilityList = [];
      this.RequestsForm.patchValue({ vulnerability: '' });
    }
  }

  private getDepartment(): void {
    this.loaderService.show();
    this.commonService
      .commonHttpMethod('GET', 'loadDepartmentList', true, {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (res: any) => {
          this.departmentlist = res?.payload || [];
          this.loaderService.hide();
          this.cdr.markForCheck();
        },
        (error) => {
          this.loaderService.hide();
          this.showErrorMessage('Failed to load departments');
          this.cdr.markForCheck();
        }
      );
  }

  onDepartmentChange(event: any): void {
    const departmentId = event.value;
    if (departmentId) {
      this.RequestsForm.patchValue({ technician: '' });
      setTimeout(() => {
        this.getTechnicianList(departmentId);
      }, 0);
    } else {
      this.technicianlist = [];
      this.RequestsForm.patchValue({ technician: '' });
    }
  }

  private getPriorityList(): void {
    this.loaderService.show();
    this.commonService
      .commonHttpMethod('GET', 'loadPriorityList', true, {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (res: any) => {
          this.priorityd = (res.payload || []).map((item: any) => ({
            name: item.Priority,
            code: item.Priority,
          }));
          this.loaderService.hide();
          this.cdr.markForCheck();
        },
        (error) => {
          this.loaderService.hide();
          this.showErrorMessage('Failed to load priorities');
          this.cdr.markForCheck();
        }
      );
  }

  private getTechnicianList(departmentId: any): void {
    this.loaderService.show();
    this.commonService
      .commonHttpMethod(
        'GET',
        'getTechnicianList',
        true,
        {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
        },
        {},
        departmentId
      )
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (res: any) => {
          this.technicianlist = res?.payload || [];
          this.loaderService.hide();
          this.cdr.markForCheck();

          if (!this.technicianlist.length) {
            this.showInfoMessage(
              'No technicians available for this department'
            );
          }
        },
        (error) => {
          this.loaderService.hide();
          this.technicianlist = [];
          this.showErrorMessage('Failed to load technicians');
          this.cdr.markForCheck();
        }
      );
  }

  onSubmit(): void {
    this.submitted = true;
    this.markFormGroupTouched(this.RequestsForm);

    if (this.RequestsForm.invalid) {
      this.showValidationErrors();
      return;
    }

    if (this.isSubmitting) {
      return;
    }

    this.isSubmitting = true;
    const formValues = this.RequestsForm.value;

    const requestPayload = {
      request: {
        subject: formValues.subject.trim(),
        description: formValues.description.trim(),
        priority: { name: formValues.priority },
        requester: { email_id: formValues.requester },
        group: {
          name: this.getDepartmentNameById(formValues.department),
          id: formValues.department,
        },
        technician: { email_id: formValues.technician.TechnicianEmail },
        asset: { name: formValues.asset.Asset },
        vulnerability: { name: formValues.vulnerability.vulnerability },
      },
    };

    this.loaderService.show();
    this.commonService
      .commonHttpMethod(
        'POST',
        'sendInternalRequest',
        true,
        { zoneId: this.zoneId, scannerId: this.scannerId },
        requestPayload
      )
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (response: any) => {
          this.loaderService.hide();
          this.isSubmitting = false;

          if (response.message === 'Request created successfully') {
            this.showSuccessMessage(
              'Ticket Created Successfully',
              'Your incident ticket has been created and assigned to the technician'
            );
            setTimeout(() => {
              this.router.navigate(['/cytwin/workflow-internal']);
            }, 1500);
          } else {
            this.showWarningMessage(
              'Ticket Creation Issue',
              response.message || 'Unable to create ticket. Please try again.'
            );
            this.isSubmitting = false;
          }
          this.cdr.markForCheck();
        },
        (error) => {
          this.loaderService.hide();
          this.isSubmitting = false;
          this.showErrorMessage(
            'Failed to create ticket. Please check your connection and try again.'
          );
          this.cdr.markForCheck();
        }
      );
  }

  cancel(): void {
    if (this.RequestsForm.dirty) {
      const confirmCancel = confirm(
        'You have unsaved changes. Are you sure you want to cancel?'
      );
      if (!confirmCancel) {
        return;
      }
    }
    this.router.navigate(['/cytwin/workflow-internal']);
  }

  private getDepartmentNameById(departmentId: number): string {
    const department = this.departmentlist.find(
      (dept: any) => dept.Id === departmentId
    );
    return department ? department.DepartmentName : '';
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.RequestsForm.get(fieldName);
    return !!(
      field &&
      field.invalid &&
      (field.dirty || field.touched || this.submitted)
    );
  }

  getEmailErrorMessage(): string {
    const control = this.RequestsForm.get('requester');
    if (control?.hasError('required')) {
      return 'Requester email is required';
    }
    if (control?.hasError('email')) {
      return 'Please enter a valid email address';
    }
    return '';
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach((key) => {
      const control = formGroup.get(key);
      control?.markAsTouched();
      control?.markAsDirty();
    });
  }

  private showValidationErrors(): void {
    const invalidFields: string[] = [];
    Object.keys(this.RequestsForm.controls).forEach((key) => {
      if (this.RequestsForm.get(key)?.invalid) {
        invalidFields.push(this.getFieldLabel(key));
      }
    });

    if (invalidFields.length > 0) {
      this.showErrorMessage(
        `Please fill in the following required fields: ${invalidFields.join(
          ', '
        )}`
      );
    }
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      subject: 'Subject',
      description: 'Description',
      priority: 'Priority',
      requester: 'Requester Email',
      department: 'Department',
      technician: 'Technician',
      asset: 'Asset',
      vulnerability: 'Vulnerability',
    };
    return labels[fieldName] || fieldName;
  }

  private showSuccessMessage(summary: string, detail: string): void {
    this.messageService.add({
      severity: 'success',
      summary,
      detail,
      life: 3000,
    });
  }

  private showErrorMessage(detail: string): void {
    this.messageService.add({
      severity: 'error',
      summary: 'Error',
      detail,
      life: 5000,
    });
  }

  private showWarningMessage(summary: string, detail: string): void {
    this.messageService.add({
      severity: 'warn',
      summary,
      detail,
      life: 4000,
    });
  }

  private showInfoMessage(detail: string): void {
    this.messageService.add({
      severity: 'info',
      summary: 'Information',
      detail,
      life: 3000,
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
