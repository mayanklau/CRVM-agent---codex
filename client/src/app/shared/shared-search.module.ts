import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';

// import { DropdownModule } from 'primeng/dropdown';
// import { InputTextModule } from 'primeng/inputtext';
// import { ButtonModule } from 'primeng/button';

import { ListSearchComponent } from './components/list-search/list-search.component';
import { HighlightPipe } from './pipes/custom-pipes.pipe';
import { ClickOutsideDirective } from './directives/click-outside.directive';
import { SolrSearchService } from '../services/solr-search.service';
import { NgPrimeModule } from '../app.ngprime.module';

@NgModule({
  declarations: [
    ListSearchComponent,
    HighlightPipe,
    ClickOutsideDirective,
  ],
  imports: [
    CommonModule,
    FormsModule,
    HttpClientModule,
    NgPrimeModule,
    // DropdownModule,
    // InputTextModule,
    // ButtonModule,

  ],
  exports: [
    NgPrimeModule,
    ListSearchComponent,
    HighlightPipe,
    ClickOutsideDirective,
  ],
  providers: [
    SolrSearchService, 
  ],
})
export class SharedSearchModule {}