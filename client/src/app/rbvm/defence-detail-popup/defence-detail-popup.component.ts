import { Component, OnInit } from '@angular/core';
import { asset } from '../shared/models/vulnerability-list';
import { DynamicDialogConfig } from 'primeng/dynamicdialog';

@Component({
  selector: 'app-defence-detail-popup',
  templateUrl: './defence-detail-popup.component.html',
  styleUrl: './defence-detail-popup.component.scss',
})
export class DefenceDetailPopupComponent implements OnInit {
  header: string = '';
  popupData: any;
  display: boolean = true;

  constructor(public config: DynamicDialogConfig) {}

  ngOnInit(): void {
    this.header = this.config.data.header;
    this.popupData = this.config.data.details;
  }
}
