import { ChangeDetectorRef, Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { LoaderService } from '../../services/loader.service';
import { CommonService } from '../../services/common.service';
import { MessageService, MenuItem, SelectItem } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import {
  AppRoutes,
  buildCytwinPath,
} from '../../shared/constants/app-routes';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import * as CryptoJS from 'crypto-js';
import { environment } from '../../../environments/environment';
import { sourceListingModel } from '../../rbvm/shared/models/sourceListing';

@Component({
  selector: 'app-source-listing',
  templateUrl: './source-listing.component.html',
  styleUrls: ['./source-listing.component.scss'],
})
export class SourceListingComponent implements OnInit, OnDestroy {
  type: string = 'sourceList';
  pathParam: string = '';
  showDetails: boolean = false;
  allData: any[] = [];
  listData: any[] = [];
  totalRecords: number = 0;
  loading: boolean = false;
  errorLoadingListData: boolean = false;
  items: MenuItem[] = [];
  columns: SelectItem[] = [];
  _selectedColumns: any[] = [];
  model: any;
  pageNumber: number = 1;
  pageSize: number = 17;
  selectedRecords: any[] = [];
  showBreadcrumbs: boolean = true;
  showInventoryOverview = false;
  listingData: Subscription[] = [];
  baseImagePath: string = 'assets/images/';
  vcsForm!: FormGroup;
  showVcsForm = false;
  showAddIntegrationDialog = false;
  selectedVcs = '';
  selectedVcsIcon = '';
  submitted = false;
  vcsTypes = [
    { name: 'GitHub', icon: `${this.baseImagePath}github.png` },
    { name: 'GitLab', icon: `${this.baseImagePath}gitlab.png` },
    { name: 'Bitbucket', icon: `${this.baseImagePath}bitbucket.png` },
    { name: 'Local Repository', icon: `${this.baseImagePath}folder.png` },
  ];

  constructor(
    private route: ActivatedRoute,
    private commonService: CommonService,
    private loaderService: LoaderService,
    private cdRef: ChangeDetectorRef,
    private messageService: MessageService,
    private fb: FormBuilder
  ) {
    this.route.params.subscribe((params) => {
      this.pathParam = params['type'];
    });
  }

  ngOnInit(): void {
    this.model = sourceListingModel;
    this.columns = this.model?.sourceList?.tableHeaders || [];
    this._selectedColumns = [...this.columns];
    this.updateBreadcrumb();
    this.initializeVcsForm();
    this.getAllSourceData();
  }

  getAllSourceData(page: number = 1) {
    this.loading = true;
    this.pageNumber = page;

    const params = {
      pageNumber: this.pageNumber.toString(),
      pageSize: this.pageSize.toString(),
    };

    const subscription = this.commonService
      .commonApiMethod('assetUrl', 'GET', 'getSourcesSbom', params, {})
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.loading = false;
          if (res?.success) {
            this.listData = res.payload || [];
            this.totalRecords = res.netCount || 0;
          } else {
            this.listData = [];
            this.totalRecords = 0;
          }
          this.cdRef.detectChanges();
        },
        (error) => {
          this.errorLoadingListData = true;
          this.loading = false;
          this.loaderService.hide();
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to load source list data.',
          });
        }
      );

    this.listingData.push(subscription);
  }

  onPageChange(event: any) {
    this.pageNumber = event.first / event.rows + 1;
    this.pageSize = event.rows;
    this.getAllSourceData(this.pageNumber);
  }

  updateBreadcrumb() {
    this.items = [
      {
        label: 'Inventory Overview',
        command: () => this.navigateToInventoryOverview(),
      },
      { label: 'Source Listing' },
    ];
  }

  ngOnDestroy(): void {
    this.listingData.forEach((sub) => sub.unsubscribe());
  }

  get selectedColumns(): any[] {
    return this._selectedColumns;
  }

  set selectedColumns(val: any[]) {
    this._selectedColumns = this.columns.filter((col) => val.includes(col));
  }

  navigateToInventoryOverview() {
    this.showInventoryOverview = true;
  }

  openAddIntegrationDialog() {
    this.showAddIntegrationDialog = true;
  }

  initializeVcsForm() {
    this.vcsForm = this.fb.group({
      sourceType: [''],
      token: [''],
      username: [''],
      repoUrl: [''],
      localPath: [''],
      password: [''],
    });
  }

  selectVcs(name: string) {
    this.selectedVcs = name;
    this.selectedVcsIcon =
      this.vcsTypes.find((v) => v.name === name)?.icon || '';
    this.showVcsForm = true;

    this.vcsForm.reset();
    this.vcsForm.patchValue({ sourceType: name });

    if (name === 'Local Repository') {
      this.vcsForm.get('localPath')?.setValidators([Validators.required]);
      this.vcsForm.get('token')?.clearValidators();
      this.vcsForm.get('username')?.clearValidators();
      this.vcsForm.get('repoUrl')?.clearValidators();
      this.vcsForm.get('password')?.clearValidators();
    } else {
      this.vcsForm.get('token')?.setValidators([Validators.required]);
      this.vcsForm.get('username')?.setValidators([Validators.required]);
      this.vcsForm.get('repoUrl')?.setValidators([Validators.required]);
      this.vcsForm.get('localPath')?.clearValidators();
      this.vcsForm.get('password')?.clearValidators();
    }
    this.vcsForm.get('token')?.updateValueAndValidity();
    this.vcsForm.get('username')?.updateValueAndValidity();
    this.vcsForm.get('repoUrl')?.updateValueAndValidity();
    this.vcsForm.get('localPath')?.updateValueAndValidity();
    this.vcsForm.get('password')?.updateValueAndValidity();
  }

  backToSelection() {
    this.showVcsForm = false;
    this.vcsForm.reset();
  }

  closeVcsModal() {
    this.showAddIntegrationDialog = false;
    this.showVcsForm = false;
    this.selectedVcs = '';
    this.vcsForm.reset();
    this.submitted = false;
  }

  onVcsSubmit() {
    if (this.vcsForm.valid && !this.submitted) {
      this.submitted = true;

      this.loaderService.show();

      const processingMessage = this.messageService.add({
        severity: 'info',
        summary: 'Processing',
        detail: 'Your integration is being added. Please wait...',
        life: 0,
        sticky: true,
      });

      const sourceType = this.vcsForm.value.sourceType;
      const formData = this.vcsForm.value;
      let payload: any = {};

      if (sourceType === 'Local Repository') {
        payload = { localPath: formData.localPath || '' };

        const subscription = this.commonService
          .commonApiMethod('AITeamUrl', 'POST', 'scanLocal', {}, payload)
          .subscribe(
            (res: any) => {
              this.loaderService.hide();
              this.submitted = false;
              this.closeVcsModal();

              this.messageService.clear('processing');

              this.messageService.add({
                severity: 'success',
                summary: 'Local Repository Scan',
                detail:
                  res?.message ||
                  'Local repository scan initiated successfully.',
                life: 5000,
              });

              this.getAllSourceData(this.pageNumber);
            },
            (err) => {
              this.loaderService.hide();
              this.submitted = false;

              this.messageService.clear('processing');

              this.messageService.add({
                severity: 'error',
                summary: 'Local Repository Scan Failed',
                detail:
                  err.error?.message || 'Failed to scan the local repository.',
                life: 5000,
              });
            }
          );

        this.listingData.push(subscription);
        return;
      }

      const repoUrl = formData.repoUrl?.trim();
      if (!repoUrl) {
        this.loaderService.hide();
        this.submitted = false;
        this.messageService.clear('processing');

        this.messageService.add({
          severity: 'warn',
          summary: 'Missing Repository URL',
          detail: 'Please provide a valid repository URL before submitting.',
          life: 5000,
        });
        return;
      }

      let encryptedToken = '';
      if (formData.token) {
        encryptedToken = CryptoJS.AES.encrypt(
          formData.token,
          environment.VCS_key,
          { encoding: CryptoJS.enc.Utf8 }
        ).toString();
      }

      payload = {
        urls: [repoUrl],
        token: formData.token || '',
        username: formData.username || '',
        password: formData.password || '',
      };

      console.log('Final Payload:', payload);

      const remoteSubscription = this.commonService
        .commonApiMethod('AITeamUrl', 'POST', 'scanRemote', {}, payload)
        .subscribe(
          (res: any) => {
            this.loaderService.hide();
            this.submitted = false;
            this.closeVcsModal();
            this.messageService.clear('processing');

            if (res && Array.isArray(res) && res[0]?.status === 'success') {
              this.messageService.add({
                severity: 'success',
                summary: `${sourceType} Scan Successful`,
                detail: `${
                  res[0]?.repo || 'Repository'
                } scan completed successfully.`,
                life: 5000,
              });
            } else {
              this.messageService.add({
                severity: 'warn',
                summary: `${sourceType} Scan Failed`,
                detail:
                  res[0]?.error || 'Could not scan the provided repository.',
                life: 5000,
              });
            }

            this.getAllSourceData(this.pageNumber);
          },
          (err) => {
            this.loaderService.hide();
            this.submitted = false;

            this.messageService.clear('processing');

            this.messageService.add({
              severity: 'error',
              summary: 'Scan Error',
              detail: err.error?.message || 'Error triggering repository scan.',
              life: 5000,
            });
          }
        );

      this.listingData.push(remoteSubscription);
    } else {
      console.log('Form is invalid, cannot submit');
      this.messageService.add({
        severity: 'error',
        summary: 'Validation Error',
        detail: 'Please fill all required fields correctly.',
        life: 5000,
      });
    }
  }
}
