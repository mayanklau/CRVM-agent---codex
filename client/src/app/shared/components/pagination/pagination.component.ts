import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-pagination',
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.scss',
})
export class PaginationComponent {
  @Input() totalRecords: number = 0;
  @Input() currentPage: number = 0;
  @Input() rowsPerPage: number = 50;
  @Input() rowsPerPageOptions: number[] = [5, 10, 20, 50];

  @Output() pageChange = new EventEmitter<{ page: number; rows: number }>();

  get startRecord(): number {
    return this.totalRecords === 0
      ? 0
      : this.currentPage * this.rowsPerPage + 1;
  }

  get endRecord(): number {
    return Math.min(
      (this.currentPage + 1) * this.rowsPerPage,
      this.totalRecords
    );
  }

  onPageChange(event: { page: number; rows: number }) {
    this.pageChange.emit(event);
  }

  get dropdownOptions() {
  return this.rowsPerPageOptions.map((opt) => ({ label: opt.toString(), value: opt }));
}

}
