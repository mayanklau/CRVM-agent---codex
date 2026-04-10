import { Component } from '@angular/core';
import { DynamicDialogConfig } from 'primeng/dynamicdialog';

@Component({
  selector: 'app-atlas-popup',
  templateUrl: './atlas-popup.component.html',
  styleUrl: './atlas-popup.component.scss'
})
export class AtlasPopupComponent {
  header: string = '';
  popupData: any;
  display: boolean = true;

  constructor(public config: DynamicDialogConfig) {}

  ngOnInit(): void {
    this.header = this.config.data.header;
    this.popupData = this.config.data.details;
  }
}
