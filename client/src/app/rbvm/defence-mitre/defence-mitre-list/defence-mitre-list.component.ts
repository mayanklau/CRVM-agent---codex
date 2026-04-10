import { Component, Input, OnInit } from '@angular/core';
import { DialogService } from 'primeng/dynamicdialog';

@Component({
  selector: 'app-defence-mitre-list',
  templateUrl: './defence-mitre-list.component.html',
  styleUrl: './defence-mitre-list.component.scss',
})
export class DefenceMitreListComponent {
  @Input() searchType?: string;
  @Input() searchResults: any[] = [];
  @Input() id?: string;
}
