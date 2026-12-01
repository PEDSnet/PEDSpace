import { AsyncPipe, CommonModule, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ThemedBadgesComponent } from 'src/app/shared/object-collection/shared/badges/themed-badges.component';
import { Context } from '../../../../../../../app/core/shared/context.model';
import { ViewMode } from '../../../../../../../app/core/shared/view-mode.model';
import { CollectionsComponent } from '../../../../../../../app/item-page/field-components/collections/collections.component';
import { ThemedMediaViewerComponent } from '../../../../../../../app/item-page/media-viewer/themed-media-viewer.component';
import { MiradorViewerComponent } from '../../../../../../../app/item-page/mirador-viewer/mirador-viewer.component';
import { ThemedFileSectionComponent } from '../../../../../../../app/item-page/simple/field-components/file-section/themed-file-section.component';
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
import { DsoEditMenuComponent } from '../../../../../../../app/shared/dso-page/dso-edit-menu/dso-edit-menu.component';
import { MetadataFieldWrapperComponent } from '../../../../../../../app/shared/metadata-field-wrapper/metadata-field-wrapper.component';
import { listableObjectComponent } from '../../../../../../../app/shared/object-collection/shared/listable-object/listable-object.decorator';
import { ThemedResultsBackButtonComponent } from '../../../../../../../app/shared/results-back-button/themed-results-back-button.component';
import { ThemedThumbnailComponent } from '../../../../../../../app/thumbnail/themed-thumbnail.component';
import { ItemPageDescriptionFieldComponent } from '../../field-components/specific-field/description/item-page-description.component';
import { ItemPageExternalPublicationFieldComponent } from '../../field-components/specific-field/external/item-page-external-publication.component';
import { ItemHeroBannerComponent } from '../../item-hero-banner/item-hero-banner.component';
import { Observable, of } from 'rxjs';
import { catchError, map, shareReplay, switchMap } from 'rxjs/operators';
import { inject, OnInit } from '@angular/core';
import { VersionHistoryDataService } from '../../../../../../../app/core/data/version-history-data.service';
import { getFirstSucceededRemoteDataPayload } from '../../../../../../../app/core/shared/operators';
import { PaginatedSearchOptions } from '../../../../../../../app/shared/search/models/paginated-search-options.model';
import { PaginationComponentOptions } from '../../../../../../../app/shared/pagination/pagination-component-options.model';
import { ItemVersionsComponent } from '../../../../../../../app/item-page/versions/item-versions.component';

@listableObjectComponent('Phenotype', ViewMode.StandalonePage, Context.Any, 'PEDSpace')
@Component({
  selector: 'ds-publication',
  styleUrls: ['../../../../../../../app/item-page/simple/item-types/publication/publication.component.scss'],
  templateUrl: './phenotype.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    ItemHeroBannerComponent, ItemPageExternalPublicationFieldComponent,
    ItemPageDescriptionFieldComponent, NgIf, ThemedResultsBackButtonComponent,
    CommonModule, MiradorViewerComponent, ThemedItemPageTitleFieldComponent,
    DsoEditMenuComponent, MetadataFieldWrapperComponent, ThemedThumbnailComponent,
    ThemedMediaViewerComponent, ThemedFileSectionComponent,
    ItemPageDateFieldComponent, ThemedMetadataRepresentationListComponent,
    GenericItemPageFieldComponent, RelatedItemsComponent,
    ItemPageAbstractFieldComponent, ItemPageUriFieldComponent,
    CollectionsComponent, RouterLink, AsyncPipe, TranslateModule,
    ItemPageCcLicenseFieldComponent, ItemPageCitationFieldComponent,
    ItemPageFunderFieldComponent, ThemedBadgesComponent,
    ItemVersionsComponent,
  ],
})
export class PhenotypeComponent extends BaseComponent implements OnInit {
  hasMultipleVersions$: Observable<boolean>;
  private readonly versionHistoryService = inject(VersionHistoryDataService);

  override ngOnInit(): void {
    super.ngOnInit();
    this.hasMultipleVersions$ = this.object?.version
      ? this.object.version.pipe(
          getFirstSucceededRemoteDataPayload(),
          switchMap(version => version.versionhistory.pipe(
            getFirstSucceededRemoteDataPayload(),
          )),
          switchMap(history => this.versionHistoryService.getVersions(
            history.id,
            new PaginatedSearchOptions({
              pagination: Object.assign(new PaginationComponentOptions(), {
                currentPage: 1,
                pageSize: 1,
              }),
            }),
            false,
            true,
          )),
          getFirstSucceededRemoteDataPayload(),
          map(versions => versions.totalElements > 1),
          catchError(() => of(false)),
          shareReplay({ bufferSize: 1, refCount: true }),
        )
      : of(false);
  }
}
