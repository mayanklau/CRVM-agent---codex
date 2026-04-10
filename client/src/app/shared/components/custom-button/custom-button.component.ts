import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-custom-button',
  templateUrl: './custom-button.component.html',
  styleUrl: './custom-button.component.scss',
})
export class CustomButtonComponent {
  @Input() label = '';
  @Input() type: 'primary' | 'secondary' | 'tertiary' = 'primary';
  @Input() icon = '';
  @Input() disabled = false;
  @Input() ariaLabel?: string;
  @Output() btnClick = new EventEmitter<void>();

  onClick() {
    if (!this.disabled) {
      this.btnClick.emit();
    }
  }
}
