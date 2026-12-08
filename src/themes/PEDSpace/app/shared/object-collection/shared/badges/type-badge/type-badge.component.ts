import {
  AsyncPipe,
  NgClass,
  NgIf,
  NgSwitch,
  NgSwitchCase,
  NgSwitchDefault,
} from '@angular/common';
import {
  Component,
  Input,
  OnInit,
} from '@angular/core';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { BrowseDefinitionDataService } from 'src/app/core/browse/browse-definition-data.service';
import { BrowseDefinition } from 'src/app/core/shared/browse-definition.model';
import { getFirstCompletedRemoteData } from 'src/app/core/shared/operators';
import { TypeBadgeComponent as BaseComponent } from 'src/app/shared/object-collection/shared/badges/type-badge/type-badge.component';

@Component({
  selector: 'ds-themed-type-badge',
  styleUrls: ['./type-badge.component.scss'],
  templateUrl: './type-badge.component.html',
  standalone: true,
  imports: [NgIf, NgClass, NgSwitch, NgSwitchCase, NgSwitchDefault, TranslateModule, RouterModule, AsyncPipe],
})
export class TypeBadgeComponent extends BaseComponent implements OnInit {

  @Input() interactive = true;

  browseDefinition$: Observable<BrowseDefinition>;

  constructor(private browseDefinitionDataService: BrowseDefinitionDataService) {
    super();
  }

  ngOnInit() {
    // console.log('this.typeMessage:', this.typeMessage);
    this.initBrowseDefinition();
  }

  private initBrowseDefinition() {
    const fields = ['dspace.entity.type'];
    this.browseDefinition$ = this.browseDefinitionDataService.findByFields(fields).pipe(
      getFirstCompletedRemoteData(),
      map((def) => def.payload),
    );
  }

  getQueryParams(value: string) {
    const actualValue = this.object?.firstMetadataValue('dspace.entity.type') || value;
    return { value: actualValue };
  }

  getCombinedTypeMessage(): string {
    const objectType = this.object?.firstMetadataValue('dspace.entity.type');
    if (objectType && this.typeMessage === 'collection.listelement.badge') {
      return `${objectType.toLowerCase()}.${this.typeMessage}`;
    }
    return this.typeMessage;
  }

    getTypeClass(): string {
    const objectType = this.object?.firstMetadataValue('dspace.entity.type');

      if (this.typeMessage === 'community.listelement.badge') {
      this.interactive = false;   // keeps it a <span>, not a link
      return 'badge-community';
    }

    // Collections: single style, interactive only if the entity type is known
    if (this.typeMessage === 'collection.listelement.badge') {
      if (!objectType) {
        this.interactive = false;
      }
      return this.interactive ? 'badge-collection' : 'badge-collection non-interactive';
    }

    // Items: color by entity type
    const interactiveClass = this.interactive ? '' : 'non-interactive';
    const typeClasses: Record<string, string> = {
      ConceptSet: 'badge-conceptset',
      DQCheck: 'badge-dqcheck',
      Documentation: 'badge-documentation',
      Study: 'badge-study',
      Phenotype: 'badge-phenotype',
      Person: 'badge-person',
      OrgUnit: 'badge-orgunit',
      DQResult: 'badge-dqresult',
      Code: 'badge-code',
      Publication: 'badge-publication',
    };

    return `badge-item ${typeClasses[objectType ?? ''] ?? ''} ${interactiveClass}`.trim();
  }

  shouldBeClickable(): boolean {
    return this.interactive && this.typeMessage !== 'community.listelement.badge';
  }
}