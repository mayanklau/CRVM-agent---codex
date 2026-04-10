import { Component, Input } from '@angular/core';
import {
  DynamicDialogConfig,
  DialogService,
  DynamicDialogRef,
} from 'primeng/dynamicdialog';
import { CommonService } from '../../services/common.service';
import { LoaderService } from '../../services/loader.service';
import { asset } from '../shared/models/vulnerability-list';

@Component({
  selector: 'app-upload-preview',
  templateUrl: './upload-preview.component.html',
  styleUrl: './upload-preview.component.scss',
})
export class UploadPreviewComponent {
  tableDetail!: any;
  isAsset: boolean = true;
  listData: any = [];
  totalRecords = 0;

  constructor(
    public config: DynamicDialogConfig,
    private commonService: CommonService,
    private loaderService: LoaderService,
    private dialogService: DialogService,
    private dialogRef: DynamicDialogRef
  ) {}

  ngOnInit(): void {
    this.isAsset = this.config.data.ip;
    this.listData = this.config.data.data.payload;
    this.totalRecords = this.config?.data?.data?.riskAcceptanceCount[0].Count;
  }

  close() {
    this.dialogRef.close();
  }
}
