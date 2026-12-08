import { NgIf } from '@angular/common';
import {
  Component,
  OnInit,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { getCommunityPageRoute } from '../../../../../../../app/community-page/community-page-routing-paths';
import { Context } from '../../../../../../../app/core/shared/context.model';
import { ViewMode } from '../../../../../../../app/core/shared/view-mode.model';
import { ThemedBadgesComponent } from '../../../../../../../app/shared/object-collection/shared/badges/themed-badges.component';
import { CommunitySearchResult } from '../../../../../../../app/shared/object-collection/shared/community-search-result.model';
import { listableObjectComponent } from '../../../../../../../app/shared/object-collection/shared/listable-object/listable-object.decorator';
import { CommunitySearchResultListElementComponent as BaseComponent } from '../../../../../../../app/shared/object-list/search-result-list-element/community-search-result/community-search-result-list-element.component';
import { TruncatableComponent } from '../../../../../../../app/shared/truncatable/truncatable.component';
import { TruncatablePartComponent } from '../../../../../../../app/shared/truncatable/truncatable-part/truncatable-part.component';

@listableObjectComponent(CommunitySearchResult, ViewMode.ListElement, Context.Any, 'PEDSpace')
@Component({
  selector: 'ds-community-search-result-list-element',
  // Share the Item result stylesheet so all result cards render identically
  styleUrls: ['../item-search-result/item-types/item/item-search-result-list-element.component.scss'],
  templateUrl: './community-search-result-list-element.component.html',
  standalone: true,
  imports: [NgIf, RouterLink, ThemedBadgesComponent, TruncatableComponent, TruncatablePartComponent],
})
export class CommunitySearchResultListElementComponent extends BaseComponent implements OnInit {
  communityPageRoute: string;

  ngOnInit(): void {
    super.ngOnInit();
    this.communityPageRoute = getCommunityPageRoute(this.dso.id);
  }
}