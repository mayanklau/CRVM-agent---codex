// search-page.component.ts
import { Component, Input } from '@angular/core';
import { CommonService } from '../../services/common.service';
import { Router } from '@angular/router';
import { LoaderService } from '../../services/loader.service';

@Component({
  selector: 'app-search-page',
  templateUrl: './search-page.component.html',
  styleUrls: ['./search-page.component.scss']
})
export class SearchPageComponent {
  searchResult: any;
  @Input() searchedIP: any;

  constructor( 
    private commonService: CommonService,
    private router: Router,
    private loaderService: LoaderService,
    ) {}
    
    public ngOnInit(): void {
      // this.getSearchDetails();
    }

}

