import { Component, OnInit } from '@angular/core';
import { MessageService } from 'primeng/api';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { CommonService } from '../../services/common.service';
import { IntegrationPopupComponent } from './integration-popup/integration-popup.component';
import { FileDataMapperComponent } from './file-data-mapper/file-data-mapper.component';

@Component({
  selector: 'app-integrations',
  templateUrl: './integrations.component.html',
  styleUrl: './integrations.component.scss',
})
export class IntegrationsComponent implements OnInit {
  zoneId: number = 1;
  scannerId: number = 1;
  ref: DynamicDialogRef | undefined;
  mapperRef: DynamicDialogRef | undefined;
  checked: boolean = false;
  isActive = false;

  constructor(
    private commonService: CommonService,
    public dialogService: DialogService,
    public messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.commonService.currentZone.subscribe((zoneId) => {
      this.zoneId = zoneId;
      this.scannerId = Number(this.commonService.currentScanner);
    });
  }

  toggle() {
    this.isActive = !this.isActive;
    // do more stuff when toggled, like emit events or update form
  }

  popup(type = '') {
    this.ref = this.dialogService.open(IntegrationPopupComponent, {
      header: 'Integration',
      closable: true,
      data: type,
    });

    this.ref.onClose.subscribe((res) => {
      if (res) {
        this.openMapper(type, res);
      }
    });
  }

  openMapper(type: string, response: any) {
    console.log("Response", response);
    this.mapperRef = this.dialogService.open(FileDataMapperComponent, {
      header: 'Uploaded Data Preview',
      contentStyle: { overflow: 'auto' },
      data: { type, ...response },
    });

    this.mapperRef.onClose.subscribe((msg) => {
      if (msg) {
        this.messageService.add({
          severity: 'info',
          summary: 'The Data has been Uploaded Successfully.',
          detail: '',
        });
      }
    });
  }
}
