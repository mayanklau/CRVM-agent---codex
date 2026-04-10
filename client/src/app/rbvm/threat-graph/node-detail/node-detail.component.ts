import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-node-detail',
  templateUrl: './node-detail.component.html',
  styleUrl: './node-detail.component.scss',
})
export class NodeDetailComponent {
  @Input() nodeDetails: any;
  @Output() close = new EventEmitter<void>();

  closeDetails() {
    this.close.emit();
  }
}
