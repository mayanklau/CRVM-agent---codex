import { Component, EventEmitter, Input, OnInit, Output, OnChanges, SimpleChanges } from '@angular/core';

@Component({
  selector: 'sort-control',
  templateUrl: './sort-control.component.html',
  styleUrls: ['./sort-control.component.scss'],
})
export class SortControlComponent implements OnInit, OnChanges {
  @Input() fields: Array<{ name: string; code: string }> = [];
  @Input() orderOptions: Array<{ name: string; code: string }> = [
    { name: 'Ascending', code: 'ASC' },
    { name: 'Descending', code: 'DESC' },
  ];
  @Input() applyMode: 'immediate' | 'manual' = 'immediate';
  @Input() initialFieldCode?: string;
  @Input() initialOrderCode?: string;

  @Output() sortChange = new EventEmitter<{
    sortField?: string;
    sortOrder?: string;
  }>();

  selectedField?: { name: string; code: string } | null = null;
  selectedOrder?: { name: string; code: string } | null = null;

  private previousFieldCode?: string;
  private previousOrderCode?: string;

  ngOnInit(): void {
    if (this.initialFieldCode) {
      this.selectedField = this.fields.find((f) => f.code === this.initialFieldCode) || null;
      this.previousFieldCode = this.initialFieldCode;
    }
    if (this.initialOrderCode) {
      this.selectedOrder = this.orderOptions.find((o) => o.code === this.initialOrderCode) || null;
      this.previousOrderCode = this.initialOrderCode;
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    let shouldEmit = false;

    if (changes['fields']) {
      const newFields: Array<{ name: string; code: string }> = this.fields || [];

      if (this.initialFieldCode) {
        this.selectedField = newFields.find((f) => f.code === this.initialFieldCode) || null;
      } else if (this.selectedField) {
        const matched = newFields.find((f) => f.code === this.selectedField?.code);
        this.selectedField = matched || null;
        if (!this.selectedField) {
          this.selectedOrder = null;
        }
      } else {
        this.selectedField = null;
      }

      shouldEmit = true;
    }

    if (changes['orderOptions']) {
      const newOrders: Array<{ name: string; code: string }> = this.orderOptions || [];

      if (this.initialOrderCode) {
        this.selectedOrder = newOrders.find((o) => o.code === this.initialOrderCode) || null;
      } else if (this.selectedOrder) {
        const matched = newOrders.find((o) => o.code === this.selectedOrder?.code);
        this.selectedOrder = matched || null;
      } else {
        this.selectedOrder = null;
      }

      shouldEmit = true;
    }

    if (shouldEmit && this.applyMode === 'immediate') {
      this.emitChange();
    }
  }

  onFieldChange(): void {

    if (this.selectedField && !this.selectedOrder) {
      this.selectedOrder =
        this.orderOptions.find((o) => o.code === 'ASC') || null;
    }

    if (!this.selectedField) {
      this.selectedOrder = null;
    }

    if (this.applyMode === 'immediate') {
      this.emitChange();
    }
  }

  onOrderChange(): void {
    if (this.applyMode === 'immediate') {
      this.emitChange();
    }
  }

  emitChange(): void {
    const currentFieldCode = this.selectedField?.code;
    const currentOrderCode = this.selectedOrder?.code;

    if (
      currentFieldCode !== this.previousFieldCode ||
      currentOrderCode !== this.previousOrderCode
    ) {
      this.previousFieldCode = currentFieldCode;
      this.previousOrderCode = currentOrderCode;

      this.sortChange.emit({
        sortField: currentFieldCode,
        sortOrder: currentOrderCode,
      });
    }
  }

  clear(): void {
    this.selectedField = null;
    this.selectedOrder = null;
    this.previousFieldCode = undefined;
    this.previousOrderCode = undefined;
    this.sortChange.emit({ sortField: undefined, sortOrder: undefined });
  }
}
