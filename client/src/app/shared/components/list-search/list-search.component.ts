import {
  Component,
  OnInit,
  OnChanges,
  OnDestroy,
  Input,
  Output,
  EventEmitter,
  SimpleChanges,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
} from '@angular/core';
import { Subject, Subscription } from 'rxjs';
import { SearchFieldDef, getSearchFieldsForType, getDefaultSearchField, } from '../../../rbvm/shared/models/search-config';
import { SolrSearchService, SolrSuggestion, } from '../../../services/solr-search.service';

export interface SearchEvent {
  paramKey: string;
  value: string;
}

@Component({
  selector: 'app-list-search',
  templateUrl: './list-search.component.html',
  styleUrls: ['./list-search.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})

export class ListSearchComponent implements OnInit, OnChanges, OnDestroy {
  @Input() listType!: string;
  @Input() zoneId: number = 1;
  @Input() scannerId: number = 1;
  @Output() search = new EventEmitter<SearchEvent>();
  @Output() clear = new EventEmitter<void>();
  availableFields: SearchFieldDef[] = [];
  selectedField: SearchFieldDef | null = null;
  searchValue: string = '';
  suggestions: SolrSuggestion[] = [];
  showSuggestions: boolean = false;

  private term$ = new Subject<string>();
  private subs: Subscription[] = [];

  constructor(
    private solrService: SolrSearchService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.initFields();
    this.wireAutocomplete();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['listType'] && !changes['listType'].firstChange) {
      this.resetState();
      this.initFields();
      this.rewireAutocomplete();
    }
    if (
      (changes['zoneId'] || changes['scannerId']) &&
      !changes['zoneId']?.firstChange &&
      !changes['scannerId']?.firstChange
    ) {
      this.solrService.clearCache();
    }
  }

  ngOnDestroy(): void {
    this.subs.forEach((s) => s.unsubscribe());
    this.term$.complete();
  }

  get hasSearchConfig(): boolean {
    return this.availableFields.length > 0;
  }

  get currentPlaceholder(): string {
    return this.selectedField?.placeholder ?? 'Search';
  }

  get hasSolrForCurrentField(): boolean {
    if (!this.selectedField?.solrKey) return false;
    return true;
  }

  onFieldChange(): void {
    this.searchValue = '';
    this.suggestions = [];
    this.showSuggestions = false;
    this.rewireAutocomplete();
    this.clear.emit();
  }
  onInput(value: string): void {
    this.searchValue = value;
    if (!value.trim()) {
      this.suggestions = [];
      this.showSuggestions = false;
      this.clear.emit(); 
      return;
    }
    this.term$.next(value);
  }

  onSearchSubmit(): void {
    if (!this.selectedField || !this.searchValue.trim()) return;
    this.showSuggestions = false;
    this.search.emit({
      paramKey: this.selectedField.paramKey,
      value: this.searchValue.trim(),
    });
  }

  onSuggestionSelect(suggestion: SolrSuggestion): void {
    this.searchValue = suggestion.value;
    this.showSuggestions = false;
    if (this.selectedField) {
      this.search.emit({
        paramKey: this.selectedField.paramKey,
        value: suggestion.value,
      });
    }
  }

  onClear(): void {
    this.resetState();
    this.clear.emit();
  }

  onInputBlur(): void {
    setTimeout(() => {
      this.showSuggestions = false;
      this.cdr.markForCheck();
    }, 200);
  }

  onInputFocus(): void {
    if (this.suggestions.length > 0) {
      this.showSuggestions = true;
    }
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      this.onSearchSubmit();
    }
    if (event.key === 'Escape') {
      this.showSuggestions = false;
    }
  }

  private initFields(): void {
    this.availableFields = getSearchFieldsForType(this.listType);
    this.selectedField = getDefaultSearchField(this.listType);
  }

  private resetState(): void {
    this.searchValue = '';
    this.suggestions = [];
    this.showSuggestions = false;
  }

  private wireAutocomplete(): void {
    if (!this.selectedField?.solrKey) return;

    const solrKey = this.selectedField.solrKey;
    const sub = this.solrService
      .autocomplete$(this.term$, solrKey, this.zoneId, this.scannerId)
      .subscribe((suggestions) => {
        this.suggestions = suggestions;
        this.showSuggestions = suggestions.length > 0 && !!this.searchValue.trim();
        this.cdr.markForCheck();
      });

    this.subs.push(sub);
  }

  private rewireAutocomplete(): void {
    this.subs.forEach((s) => s.unsubscribe());
    this.subs = [];
    this.wireAutocomplete();
  }
}