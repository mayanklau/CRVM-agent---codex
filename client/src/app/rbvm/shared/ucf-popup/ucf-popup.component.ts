
import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-ucf-popup',
  templateUrl: './ucf-popup.component.html',
  styleUrl: './ucf-popup.component.scss'
})
export class UcfPopupComponent {
  @Input() visible: boolean = false;
  @Input() header: string = 'Popup';
  @Output() visibleChange = new EventEmitter<boolean>();

  close() {
    this.visible = false;
    this.visibleChange.emit(this.visible);
  }
}

