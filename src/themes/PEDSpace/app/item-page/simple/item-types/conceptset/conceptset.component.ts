import {
  AsyncPipe,
  CommonModule,
  NgIf,
} from '@angular/common';

import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
} from '@angular/core';

import {
  Router,
  RouterLink,
} from '@angular/router';

import { TranslateModule } from '@ngx-translate/core';

import { Observable, of } from 'rxjs';

import {
  catchError,
  map,
  shareReplay,
  switchMap,
} from 'rxjs/operators';

import { RouteService } from '../../../../../../../app/core/services/route.service';
import { VersionHistoryDataService } from '../../../../../../../app/core/data/version-history-data.service';
import { getFirstSucceededRemoteDataPayload } from '../../../../../../../app/core/shared/operators';
import { PaginatedSearchOptions } from '../../../../../../../app/shared/search/models/paginated-search-options.model';
import { PaginationComponentOptions } from '../../../../../../../app/shared/pagination/pagination-component-options.model';

import { Context } from '../../../../../../../app/core/shared/context.model';
import { ViewMode } from '../../../../../../../app/core/shared/view-mode.model';

import { CollectionsComponent } from '../../../../../../../app/item-page/field-components/collections/collections.component';
import { ThemedMediaViewerComponent } from '../../../../../../../app/item-page/media-viewer/themed-media-viewer.component';
import { MiradorViewerComponent } from '../../../../../../../app/item-page/mirador-viewer/mirador-viewer.component';
import { ThemedFileSectionComponent } from '../../../../../../../app/item-page/simple/field-components/file-section/themed-file-section.component';
import { ThemedCsvSpreadsheetComponent } from '../../../../../../../app/item-page/simple/field-components/csv-spreadsheet/themed-csv-spreadsheet.component';
import { ItemPageAbstractFieldComponent } from '../../../../../../../app/item-page/simple/field-components/specific-field/abstract/item-page-abstract-field.component';
import { ItemPageCcLicenseFieldComponent } from '../../../../../../../app/item-page/simple/field-components/specific-field/cc-license/item-page-cc-license-field.component';
import { ItemPageCitationFieldComponent } from '../../../../../../../app/item-page/simple/field-components/specific-field/citation/item-page-citation-field.component';
import { ItemPageDateFieldComponent } from '../../../../../../../app/item-page/simple/field-components/specific-field/date/item-page-date-field.component';
import { ItemPageFunderFieldComponent } from '../../../../../../../app/item-page/simple/field-components/specific-field/funder/item-page-funder-field.component';
import { GenericItemPageFieldComponent } from '../../../../../../../app/item-page/simple/field-components/specific-field/generic/generic-item-page-field.component';
import { ThemedItemPageTitleFieldComponent } from '../../../../../../../app/item-page/simple/field-components/specific-field/title/themed-item-page-field.component';
import { ItemPageUriFieldComponent } from '../../../../../../../app/item-page/simple/field-components/specific-field/uri/item-page-uri-field.component';

import { PublicationComponent as BaseComponent } from '../../../../../../../app/item-page/simple/item-types/publication/publication.component';

import { ThemedMetadataRepresentationListComponent } from '../../../../../../../app/item-page/simple/metadata-representation-list/themed-metadata-representation-list.component';
import { RelatedItemsComponent } from '../../../../../../../app/item-page/simple/related-items/related-items-component';
import { ItemVersionsComponent } from '../../../../../../../app/item-page/versions/item-versions.component';

import { DsoEditMenuComponent } from '../../../../../../../app/shared/dso-page/dso-edit-menu/dso-edit-menu.component';
import { MetadataFieldWrapperComponent } from '../../../../../../../app/shared/metadata-field-wrapper/metadata-field-wrapper.component';
import { listableObjectComponent } from '../../../../../../../app/shared/object-collection/shared/listable-object/listable-object.decorator';
import { ThemedBadgesComponent } from 'src/app/shared/object-collection/shared/badges/themed-badges.component';
import { ThemedResultsBackButtonComponent } from '../../../../../../../app/shared/results-back-button/themed-results-back-button.component';
import { ThemedThumbnailComponent } from '../../../../../../../app/thumbnail/themed-thumbnail.component';

import { ItemPageDescriptionFieldComponent } from '../../field-components/specific-field/description/item-page-description.component';
import { ItemPageExternalPublicationFieldComponent } from '../../field-components/specific-field/external/item-page-external-publication.component';
import { ItemHeroBannerComponent } from '../../item-hero-banner/item-hero-banner.component';


/**
 * Component that represents a Concept Set Item page.
 */
@listableObjectComponent(
  'ConceptSet',
  ViewMode.StandalonePage,
  Context.Any,
  'PEDSpace',
)
@Component({
  selector: 'ds-publication',

  styleUrls: [
    '../../../../../../../app/item-page/simple/item-types/publication/publication.component.scss',
  ],

  templateUrl: './conceptset.component.html',

  changeDetection: ChangeDetectionStrategy.OnPush,

  standalone: true,

  imports: [
    ItemHeroBannerComponent,
    ItemPageExternalPublicationFieldComponent,
    ItemPageDescriptionFieldComponent,
    NgIf,
    ThemedResultsBackButtonComponent,
    CommonModule,
    MiradorViewerComponent,
    ThemedItemPageTitleFieldComponent,
    DsoEditMenuComponent,
    MetadataFieldWrapperComponent,
    ThemedThumbnailComponent,
    ThemedMediaViewerComponent,
    ThemedFileSectionComponent,
    ThemedCsvSpreadsheetComponent,
    ItemPageDateFieldComponent,
    ThemedMetadataRepresentationListComponent,
    GenericItemPageFieldComponent,
    RelatedItemsComponent,
    ItemPageAbstractFieldComponent,
    ItemPageUriFieldComponent,
    CollectionsComponent,
    RouterLink,
    AsyncPipe,
    TranslateModule,
    ItemPageCcLicenseFieldComponent,
    ItemPageCitationFieldComponent,
    ItemPageFunderFieldComponent,
    ItemVersionsComponent,
    ThemedBadgesComponent,
  ],
})

export class ConceptSetComponent extends BaseComponent implements OnInit {

  /**
   * Whether the item has multiple versions.
   * Controls visibility of version navigation and history.
   */
  hasMultipleVersions$: Observable<boolean>;

  constructor(
    protected override routeService: RouteService,
    protected override router: Router,
    private versionHistoryService: VersionHistoryDataService,
  ) {
    super(routeService, router);
  }

  override ngOnInit(): void {
    super.ngOnInit();

    // Only display version navigation when the history
    // contains at least two versions.
    // Page size 1 retrieves the total count efficiently.

    this.hasMultipleVersions$ = this.object?.version
      ? this.object.version.pipe(

          getFirstSucceededRemoteDataPayload(),

          switchMap(version =>
            version.versionhistory.pipe(
              getFirstSucceededRemoteDataPayload(),
            )
          ),

          switchMap(history =>
            this.versionHistoryService.getVersions(
              history.id,

              new PaginatedSearchOptions({
                pagination: Object.assign(
                  new PaginationComponentOptions(),
                  {
                    currentPage: 1,
                    pageSize: 1,
                  },
                ),
              }),

              false,
              true,
            )
          ),

          getFirstSucceededRemoteDataPayload(),

          map(versions => versions.totalElements > 1),

          catchError(() => of(false)),

          shareReplay({
            bufferSize: 1,
            refCount: true,
          }),
        )

      : of(false);
  }

}