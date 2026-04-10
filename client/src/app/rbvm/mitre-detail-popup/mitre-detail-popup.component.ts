import { Component } from '@angular/core';
import { DynamicDialogConfig } from 'primeng/dynamicdialog';


@Component({
  selector: 'app-mitre-detail-popup',
  templateUrl: './mitre-detail-popup.component.html',
  styleUrl: './mitre-detail-popup.component.scss'
})
export class MitreDetailPopupComponent {
  header: string = '';
  popupData: any;
  display: boolean = true;

  constructor(public config: DynamicDialogConfig) {}

  ngOnInit(): void {
    this.header = this.config.data.header;
    this.popupData = this.config.data.details;
  }
}
