import {
  AsyncPipe,
  NgClass,
  NgFor,
  NgIf,
  NgTemplateOutlet,
} from '@angular/common';
import {
  Component,
  HostBinding,
  Inject,
  Input,
  OnChanges,
  SimpleChanges,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

import {
  APP_CONFIG,
  AppConfig,
} from '../../../../config/app-config.interface';
import { environment } from '../../../../environments/environment';
import { BrowseDefinition } from '../../../core/shared/browse-definition.model';
import { MetadataValue } from '../../../core/shared/metadata.models';
import { VALUE_LIST_BROWSE_DEFINITION } from '../../../core/shared/value-list-browse-definition.resource-type';
import { hasValue } from '../../../shared/empty.util';
import { MetadataFieldWrapperComponent } from '../../../shared/metadata-field-wrapper/metadata-field-wrapper.component';
import { MarkdownDirective } from '../../../shared/utils/markdown.directive';
import { ImageField } from '../../simple/field-components/specific-field/image-field';

/**
 * This component renders the configured 'values' into the
 * ds-metadata-field-wrapper component.
 * It puts the given 'separator' between each two values.
 */
@Component({
  selector: 'ds-metadata-values',
  styleUrls: ['./metadata-values.component.scss'],
  templateUrl: './metadata-values.component.html',
  standalone: true,
  imports: [
    MetadataFieldWrapperComponent,
    NgFor,
    NgTemplateOutlet,
    NgIf,
    RouterLink,
    AsyncPipe,
    TranslateModule,
    MarkdownDirective,
    NgClass,
  ],
})
export class MetadataValuesComponent implements OnChanges {

  @ViewChild('isDQCheckRequirementTemplate')
  isDQCheckRequirementTemplate: TemplateRef<any>;

  // Add host binding to apply publisher class when isPublisher is true
  @HostBinding('class.publisher-content')
  get publisherContent() {
    return this.isPublisher;
  }

  constructor(
    @Inject(APP_CONFIG) private appConfig: AppConfig,
    private sanitizer: DomSanitizer,
  ) {
  }

  /**
   * The metadata values to display
   */
  @Input() mdValues: MetadataValue[];

  /**
   * The separator used to split the metadata values (can contain HTML)
   */
  @Input() separator: string;

  /**
   * The label for this iteration of metadata values
   */
  @Input() label: string;

  /**
   * Whether the MarkdownDirective should be used.
   */
  @Input() enableMarkdown = false;

  /**
   * Whether any valid HTTP(S) URL should be rendered as a link
   */
  @Input() urlRegex?;

  /**
   * Whether Markdown should be rendered.
   */
  renderMarkdown;

  /**
   * Input flag to apply special styling
   */
  @Input() isDQCheckRequirement?: boolean = false;

  @Input() browseDefinition?: BrowseDefinition;

  /**
   * Optional ImageField reference displayed inline.
   */
  @Input() img?: ImageField;

  /**
   * Whether metadata should be rendered as a button.
   */
  @Input() renderAsButton = false;

  /**
   * Whether metadata should be rendered as code.
   */
  @Input() renderAsCode = false;

  @Input() fieldName: string;

  @Input() isPublisher = false;

  /**
   * Entity type of the metadata values.
   */
  @Input() entityType: string;

  /**
   * Template string for inserting metadata into a sentence.
   */
  @Input() sentenceTemplate?: string;

  /**
   * Parts of the sentence template split at [value].
   */
  sentenceTemplateParts: string[] | null = null;

  /**
   * Whether metadata should be rendered as a badge.
   */
  @Input() renderAsBadge = false;

  /**
   * Flag to apply citation styling to Markdown.
   */
  @Input() applyCitationStyling = false;

  /**
   * Repository type for styling external links.
   */
  @Input() repo?: 'github' | 'bitbucket';

  /**
   * Type of code snippet to render.
   */
  @Input() codeType?: 'variable' | 'package' = 'package';

  hasValue = hasValue;

  // ============================================================
  // PEDSpace: Expandable code snippets
  // ============================================================

  readonly codePreviewLines = 20;

  private expandedCodeSnippets = new Set<string>();

  isLongCode(value: string): boolean {
    return !!value &&
      value.split(/\r\n|\n|\r/).length > this.codePreviewLines;
  }

  isCodeExpanded(value: string): boolean {
    return this.expandedCodeSnippets.has(value);
  }

  toggleCode(value: string): void {
    if (this.isCodeExpanded(value)) {
      this.expandedCodeSnippets.delete(value);
    } else {
      this.expandedCodeSnippets.add(value);
    }
  }

  getDisplayedCode(value: string): string {
    if (!value) {
      return '';
    }

    if (!this.isLongCode(value) || this.isCodeExpanded(value)) {
      return value;
    }

    return value
      .split(/\r\n|\n|\r/)
      .slice(0, this.codePreviewLines)
      .join('\n');
  }

  // ============================================================
  // Existing component functionality
  // ============================================================

  ngOnChanges(changes: SimpleChanges): void {
    this.renderMarkdown =
      !!this.appConfig.markdown.enabled && this.enableMarkdown;

    // Process the sentenceTemplate
    if (this.sentenceTemplate &&
        this.sentenceTemplate !== '[value]') {
      this.sentenceTemplateParts =
        this.sentenceTemplate.split('[value]');
    } else {
      this.sentenceTemplateParts = null;
    }
  }

  /**
   * Does this metadata value have a configured browse definition?
   */
  hasBrowseDefinition(): boolean {
    return hasValue(this.browseDefinition);
  }

  /**
   * Does this metadata value have a valid URL?
   */
  hasLink(value: MetadataValue): boolean {
    if (hasValue(this.urlRegex)) {
      const pattern = new RegExp(this.urlRegex);
      return pattern.test(value.value);
    }

    return /^https?:\/\/.+/.test(value.value);
  }

  /**
   * Return query parameters for browse links.
   */
  getQueryParams(value) {
    if (!this.browseDefinition) {
      return {};
    }

    const queryParams = { startsWith: value };

    // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
    if (
      this.browseDefinition.getRenderType() ===
      VALUE_LIST_BROWSE_DEFINITION.value
    ) {
      return { value: value };
    }

    return queryParams;
  }

  /**
   * Get the last item in a string separated by '::'.
   */
  getLastItem(value: string): string {
    const parts = value.split('::');
    return parts[parts.length - 1];
  }

  /**
   * Should the metadata value be rendered as a button?
   */
  shouldRenderAsButton(mdValue: MetadataValue): boolean {
    return this.renderAsButton &&
      !this.renderAsBadge &&
      !this.renderAsCode;
  }

  /**
   * Should the metadata value be rendered as code?
   */
  shouldRenderAsCode(mdValue: MetadataValue): boolean {
    return this.renderAsCode &&
      !this.renderAsButton &&
      !this.renderAsBadge;
  }

  /**
   * Check whether a URL is internal.
   */
  hasInternalLink(linkValue: string): boolean {
    return linkValue.startsWith(environment.ui.baseUrl);
  }

  /**
   * Determine button styling.
   */
  getButtonClass(value: string): string {
    if (this.fieldName) {
      if (this.fieldName === 'local.dqcheck.outcomes') {
        return 'btn-response';
      } else if (this.fieldName === 'local.dqcheck.domain') {
        return 'btn-domain';
      } else if (this.fieldName === 'local.dqcheck.resultobs') {
        return 'btn-dq-observation';
      }
    }

    if (value.includes('Data Quality Category')) {
      return 'btn-dq-category';
    } else if (value.includes('Dataset Evaluation Strategy')) {
      return 'btn-dataset-eval-strategy';
    } else if (value.includes('Error Detection Approach')) {
      return 'btn-error-detection-approach';
    } else {
      return 'btn-outline-primary';
    }
  }

  /**
   * Should metadata be rendered as a badge?
   */
  shouldRenderAsBadge(mdValue: MetadataValue): boolean {
    return this.renderAsBadge && !this.renderAsCode;
  }

  /**
   * Determine whether a link opens in the same or a new tab.
   */
  getLinkAttributes(
    urlValue: string,
  ): { target: string, rel: string } {
    if (this.hasInternalLink(urlValue)) {
      return { target: '_self', rel: '' };
    } else {
      return {
        target: '_blank',
        rel: 'noopener noreferrer',
      };
    }
  }

  /**
   * Get repository icon.
   */
  getRepoIcon(repo: string): string {
    switch (repo) {
      case 'github':
        return 'fab fa-github';
      case 'bitbucket':
        return 'fab fa-bitbucket';
      default:
        return 'fas fa-code-branch';
    }
  }

  /**
   * Get repository display text.
   */
  getRepoText(repo: string, urlValue?: string): string {
    const repoName = this.getRepoNameFromUrl(urlValue);

    if (repoName) {
      return repoName;
    }

    switch (repo) {
      case 'github':
        return 'View on GitHub';
      case 'bitbucket':
        return 'View on Bitbucket';
      default:
        return 'View Repository';
    }
  }

  private getRepoNameFromUrl(
    urlValue?: string,
  ): string | null {
    if (!urlValue) {
      return null;
    }

    try {
      const parsedUrl = new URL(urlValue);

      const pathSegments = parsedUrl.pathname
        .split('/')
        .filter((segment) => segment.length > 0);

      if (pathSegments.length === 0) {
        return null;
      }

      const hostname = parsedUrl.hostname.toLowerCase();

      let repoSegment =
        pathSegments[pathSegments.length - 1];

      if (
        hostname === 'github.com' ||
        hostname === 'www.github.com'
      ) {
        repoSegment = pathSegments.length > 1
          ? pathSegments[1]
          : pathSegments[0];

      } else if (
        hostname === 'bitbucket.org' ||
        hostname === 'www.bitbucket.org'
      ) {
        repoSegment =
          pathSegments[0] === 'scm' &&
          pathSegments.length > 2
            ? pathSegments[2]
            : (
              pathSegments.length > 1
                ? pathSegments[1]
                : pathSegments[0]
            );
      }

      repoSegment = repoSegment.replace(/\.git$/i, '');

      return repoSegment || null;

    } catch {
      return null;
    }
  }

  /**
   * Copy text to clipboard using the modern Clipboard API.
   */
  async copyToClipboard(
    text: string,
    event?: Event,
  ): Promise<void> {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);

        this.showCopySuccess(
          event?.target as HTMLElement,
        );
      } else {
        this.fallbackCopyToClipboard(
          text,
          event?.target as HTMLElement,
        );
      }
    } catch (error) {
      console.error(
        'Failed to copy text to clipboard:',
        error,
      );

      this.showCopyError();
    }
  }

  /**
   * Fallback copy method for older browsers.
   */
  private fallbackCopyToClipboard(
    text: string,
    buttonElement?: HTMLElement,
  ): void {
    const textArea = document.createElement('textarea');

    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';

    document.body.appendChild(textArea);

    textArea.focus();
    textArea.select();

    try {
      const successful = document.execCommand('copy');

      if (successful) {
        this.showCopySuccess(buttonElement);
      } else {
        this.showCopyError();
      }

    } catch (error) {
      console.error('Fallback copy failed:', error);
      this.showCopyError();

    } finally {
      document.body.removeChild(textArea);
    }
  }

  /**
   * Show success feedback for copy operation.
   */
  private showCopySuccess(
    buttonElement?: HTMLElement,
  ): void {
    if (buttonElement) {
      buttonElement.classList.add('copied');

      const icon = buttonElement.querySelector('i');

      if (icon) {
        const originalClass = icon.className;

        icon.className = 'fas fa-check';

        setTimeout(() => {
          icon.className = originalClass;
          buttonElement.classList.remove('copied');
        }, 1000);
      }
    }

    console.log(
      'Code copied to clipboard successfully!',
    );
  }

  /**
   * Show error feedback for copy operation.
   */
  private showCopyError(): void {
    console.error(
      'Failed to copy code to clipboard',
    );
  }

  /**
   * Check whether this is a package code field.
   */
  isPackageCodeField(fieldName?: string): boolean {
    return fieldName === 'local.code.package' ||
      fieldName === 'local.package.code';
  }
}