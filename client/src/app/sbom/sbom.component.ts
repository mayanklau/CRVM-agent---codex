import { ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { CommonService } from '../services/common.service';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-sbom',
  templateUrl: './sbom.component.html',
  styleUrl: './sbom.component.scss',
})
export class SbomComponent {
  constructor(
    private router: Router,
    private cdRef: ChangeDetectorRef,
    private commonService: CommonService,
    private messageService: MessageService
  ) {}
 
  activeTab: any; 
  showSourceList = false; 
  showSettingsDialog: boolean = false;
  settingsData: any[] = [];
  settingsLoading: boolean = false;
  settingsPageNumber: number = 1;
  settingsPageSize: number = 10;
  settingsTotalRecords: number = 0;

  toggleSourceList() {
    this.showSourceList = !this.showSourceList;
  }

  openSettingsDialog() {
    this.showSettingsDialog = true;
    this.loadSettingsSources(this.settingsPageNumber);
  }

  loadSettingsSources(page: number = 1) {
    this.settingsLoading = true;
    this.settingsPageNumber = page;

    const params = {
      pageNumber: this.settingsPageNumber.toString(),
      pageSize: this.settingsPageSize.toString(),
    };

    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'getSourcesSbom', params, {})
      .subscribe(
        (res: any) => {
          this.settingsLoading = false;
          if (res?.success) {
            this.settingsData = res.payload || [];
            this.settingsTotalRecords = res.netCount || 0;
          } else {
            this.settingsData = [];
            this.settingsTotalRecords = 0;
          }
          this.cdRef.detectChanges();
        },
        (error) => {
          this.settingsLoading = false;
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to load settings data.',
          });
        }
      );
  }
  onSettingsPageChange(event: any) {
    const newPage = event.first / event.rows + 1;
    this.settingsPageSize = event.rows;
    this.loadSettingsSources(newPage);
  }

  softDeleteSource(sourceId: number) {
        this.commonService
          .commonApiMethod('assetUrl', 'PUT', `softDeleteSource`, {sourceId: sourceId})
          .subscribe(
            (res: any) => {
              if (res.success) {
                this.messageService.add({
                  severity: 'success',
                  summary: 'Deleted',
                  detail: 'Source deleted successfully',
                });
                this.loadSettingsSources(this.settingsPageNumber);
              } else {
                this.messageService.add({
                  severity: 'error',
                  summary: 'Error',
                  detail: 'Failed to delete source',
                });
              }
            },
            (error) => {
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'API call failed while deleting source',
              });
            }
          );

  }

}