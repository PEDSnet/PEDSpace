import { NgIf } from '@angular/common';
import { Component, Input, OnChanges } from '@angular/core';
import MarkdownIt from 'markdown-it';

@Component({
  selector: 'ds-markdown-preview',
  standalone: true,
  imports: [NgIf],
  template: `
    <div class="md-preview-wrap">
      <button type="button" class="btn btn-sm btn-outline-primary"
              (click)="toggle()" [attr.aria-expanded]="show">
        {{ show ? 'Hide preview' : 'Preview' }}
      </button>
      <div *ngIf="show" class="md-preview description-wrapper" aria-live="polite">
        <div *ngIf="html; else empty" [innerHTML]="html"></div>
        <ng-template #empty><em>Nothing to preview yet.</em></ng-template>
      </div>
    </div>`,
})
export class MarkdownPreviewComponent implements OnChanges {
  @Input() value: string;
  show = false;
  html = '';

  private md = new MarkdownIt({ html: false, linkify: true, breaks: false });

  ngOnChanges(): void { if (this.show) { this.render(); } }

  toggle(): void {
    this.show = !this.show;
    if (this.show) { this.render(); }
  }

  private render(): void {
    this.html = this.value ? this.md.render(this.value) : '';
  }
}
