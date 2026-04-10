import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import {
  debounceTime,
  distinctUntilChanged,
  switchMap,
  catchError,
  map,
  filter,
} from 'rxjs/operators';
import { SolrEndpointKey, SOLR_ENDPOINT_REGISTRY } from '../rbvm/shared/models/search-config';
import { CommonService } from './common.service';

export interface SolrSuggestion {
  label: string;
  value: string;
}

interface SolrRawResult {
  message: string;
  result: Record<string, string[]>[];
}

@Injectable({ providedIn: 'root' })
export class SolrSearchService {
  private cache = new Map<string, SolrSuggestion[]>();

  constructor(private commonService: CommonService) {}

  autocomplete$(
    term$: Observable<string>,
    solrKey: SolrEndpointKey,
    zoneId: number,
    scannerId: number,
    debounceMs = 300,
    minLength = 2,
  ): Observable<SolrSuggestion[]> {
    const endpoint = SOLR_ENDPOINT_REGISTRY[solrKey];
    return term$.pipe(
      debounceTime(debounceMs),
      distinctUntilChanged(),
      filter((q) => q.trim().length >= minLength),
      switchMap((query) => this.fetchSuggestions(solrKey, query, zoneId, scannerId)),
      catchError(() => of([])),
    );
  }
  
  fetchSuggestions(
    solrKey: SolrEndpointKey,
    query: string,
    zoneId: number,
    scannerId: number,
  ): Observable<SolrSuggestion[]> {
    const endpoint = SOLR_ENDPOINT_REGISTRY[solrKey];
    if (!endpoint || !query.trim()) {
      return of([]);
    }
    const cacheKey = `${solrKey}:${zoneId}:${scannerId}:${query.trim()}`;
    if (this.cache.has(cacheKey)) {
      return of(this.cache.get(cacheKey)!);
    }
    return this.commonService
      .commonApiMethod(
        'assetUrl',        
        'GET',
        endpoint.path,
        { zoneId, scannerId, query },
      )
      .pipe(
        map((res: SolrRawResult) => this.transform(res, endpoint.resultKey)),
        map((suggestions) => {
          this.cache.set(cacheKey, suggestions);
          return suggestions;
        }),
        catchError(() => of([])),
      );
  }

  clearCache(): void {
    this.cache.clear();
  }

  private transform(res: SolrRawResult, resultKey: string): SolrSuggestion[] {
    if (!res?.result?.length) return [];
    const seen = new Set<string>();
    const suggestions: SolrSuggestion[] = [];

    for (const item of res.result) {
      const values: string[] = item[resultKey] ?? [];
      for (const v of values) {
        if (v && !seen.has(v)) {
          seen.add(v);
          suggestions.push({ label: v, value: v });
        }
      }
    }
    return suggestions;
  }
}