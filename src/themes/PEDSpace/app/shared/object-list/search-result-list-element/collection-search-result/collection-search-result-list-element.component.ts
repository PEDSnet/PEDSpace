import { NgIf } from '@angular/common';
import {
  Component,
  OnInit,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { getCollectionPageRoute } from '../../../../../../../app/collection-page/collection-page-routing-paths';
import { Context } from '../../../../../../../app/core/shared/context.model';
import { ViewMode } from '../../../../../../../app/core/shared/view-mode.model';
import { ThemedBadgesComponent } from '../../../../../../../app/shared/object-collection/shared/badges/themed-badges.component';
import { CollectionSearchResult } from '../../../../../../../app/shared/object-collection/shared/collection-search-result.model';
import { listableObjectComponent } from '../../../../../../../app/shared/object-collection/shared/listable-object/listable-object.decorator';
import { CollectionSearchResultListElementComponent as BaseComponent } from '../../../../../../../app/shared/object-list/search-result-list-element/collection-search-result/collection-search-result-list-element.component';
import { TruncatableComponent } from '../../../../../../../app/shared/truncatable/truncatable.component';
import { TruncatablePartComponent } from '../../../../../../../app/shared/truncatable/truncatable-part/truncatable-part.component';

@listableObjectComponent(CollectionSearchResult, ViewMode.ListElement, Context.Any, 'PEDSpace')
@Component({
  selector: 'ds-collection-search-result-list-element',
  // Share the Item result stylesheet so all result cards render identically
  styleUrls: ['../item-search-result/item-types/item/item-search-result-list-element.component.scss'],
  templateUrl: './collection-search-result-list-element.component.html',
  standalone: true,
  imports: [NgIf, RouterLink, ThemedBadgesComponent, TruncatableComponent, TruncatablePartComponent],
})
export class CollectionSearchResultListElementComponent extends BaseComponent implements OnInit {
  collectionPageRoute: string;

  ngOnInit(): void {
    super.ngOnInit();
    this.collectionPageRoute = getCollectionPageRoute(this.dso.id);
  }
}