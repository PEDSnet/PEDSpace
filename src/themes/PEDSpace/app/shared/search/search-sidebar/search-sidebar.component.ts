/**
 * The contents of this file are subject to the license and copyright
 * detailed in the LICENSE_ATMIRE and NOTICE_ATMIRE files at the root of the source
 * tree and available online at
 *
 * https://www.atmire.com/software-license/
 */

import {
  AsyncPipe,
  NgIf,
} from '@angular/common';
import {
  Component,
  DoCheck,
  inject,
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import {
  BehaviorSubject,
  Observable,
  of,
} from 'rxjs';
import {
  distinctUntilChanged,
  map,
  switchMap,
} from 'rxjs/operators';

import { DSpaceObjectDataService } from '../../../../../../app/core/data/dspace-object-data.service';
import { getFirstCompletedRemoteData } from '../../../../../../app/core/shared/operators';
import { SearchConfigurationService } from '../../../../../../app/core/shared/search/search-configuration.service';
import { SEARCH_CONFIG_SERVICE } from '../../../../../../app/my-dspace-page/my-dspace-configuration.service';
import { AdvancedSearchComponent } from '../../../../../../app/shared/search/advanced-search/advanced-search.component';
import { ThemedSearchFiltersComponent } from '../../../../../../app/shared/search/search-filters/themed-search-filters.component';
import { ThemedSearchSettingsComponent } from '../../../../../../app/shared/search/search-settings/themed-search-settings.component';
import { SearchSidebarComponent as BaseComponent } from '../../../../../../app/shared/search/search-sidebar/search-sidebar.component';
import { SearchSwitchConfigurationComponent } from '../../../../../../app/shared/search/search-switch-configuration/search-switch-configuration.component';
import { ViewModeSwitchComponent } from '../../../../../../app/shared/view-mode-switch/view-mode-switch.component';
import { PedspaceViewToggleComponent } from '../pedspace-view-toggle/pedspace-view-toggle.component';
import { CuratedNoticeComponent } from 'src/themes/PEDSpace/app/shared/curated-notice/curated-notice.component';


@Component({
  selector: 'ds-themed-search-sidebar',
  styleUrls: ['../../../../../../app/shared/search/search-sidebar/search-sidebar.component.scss'],
  templateUrl: './search-sidebar.component.html',
  providers: [
    {
      provide: SEARCH_CONFIG_SERVICE,
      useClass: SearchConfigurationService,
    },
  ],
  standalone: true,
  imports: [NgIf, ViewModeSwitchComponent, SearchSwitchConfigurationComponent, ThemedSearchFiltersComponent, ThemedSearchSettingsComponent, TranslateModule, AdvancedSearchComponent, AsyncPipe, PedspaceViewToggleComponent, CuratedNoticeComponent],
})
export class SearchSidebarComponent extends BaseComponent implements DoCheck {
  /** UUID of the PEDSnet Studies community — always shows the project toggle. */
  readonly STUDIES_COMMUNITY_UUID = '92eba3a4-d7d3-43bd-b3f9-0f84c68c08f6';

  /** Entity type that also qualifies a scope (e.g. a Collection) to show the toggle. */
  readonly STUDY_ENTITY_TYPE = 'Study';

  private dspaceObjectDataService = inject(DSpaceObjectDataService);

  private scopeId$ = new BehaviorSubject<string>('');
  private lastScope: string;

  /**
   * True when we're inside the Studies community, OR when the current scope
   * (e.g. a Collection) has dspace.entity.type = "Study".
   */
  showProjectToggle$: Observable<boolean> = this.scopeId$.pipe(
    distinctUntilChanged(),
    switchMap((scopeId) => {
      if (!scopeId) {
        return of(false);
      }
      if (scopeId === this.STUDIES_COMMUNITY_UUID) {
        return of(true);
      }
      return this.dspaceObjectDataService.findById(scopeId).pipe(
        getFirstCompletedRemoteData(),
        map((rd) => rd.hasSucceeded && rd.payload?.firstMetadataValue('dspace.entity.type') === this.STUDY_ENTITY_TYPE),
      );
    }),
  );

  /**
   * currentScope (from the base component) isn't itself an Observable, so we
   * watch it via DoCheck and only push into scopeId$ when it actually changes.
   */
  ngDoCheck(): void {
    if (this.currentScope !== this.lastScope) {
      this.lastScope = this.currentScope;
      this.scopeId$.next(this.currentScope ?? '');
    }
  }
}