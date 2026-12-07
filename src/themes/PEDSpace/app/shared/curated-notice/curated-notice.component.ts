import { AsyncPipe, NgIf } from '@angular/common';
import { Component } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Component({
  selector: 'ds-curated-notice',
  standalone: true,
  imports: [NgIf, AsyncPipe, RouterLink],
  template: `
    <a *ngIf="isCurated$ | async"
       class="btn btn-outline-primary btn-sm show-all-btn"
       [routerLink]="['/search']"
       [queryParams]="clearParams$ | async">
      <i class="fas fa-arrow-left" aria-hidden="true"></i> Show all of PEDSpace
    </a>`,
})
export class CuratedNoticeComponent {
  isCurated$: Observable<boolean>;
  clearParams$: Observable<{ [key: string]: string }>;

  constructor(private route: ActivatedRoute) {
    // Show only when a curated configuration is active
    this.isCurated$ = this.route.queryParamMap.pipe(
      map((p) => (p.get('configuration') ?? '').startsWith('curated')),
    );

    // Keep the search text, and explicitly switch back to the default configuration
    this.clearParams$ = this.route.queryParamMap.pipe(
      map((p) => (p.get('query')
        ? { configuration: 'default', query: p.get('query') }
        : { configuration: 'default' })),
    );
  }
}