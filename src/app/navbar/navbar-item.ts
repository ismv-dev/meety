import { Component, Input } from '@angular/core';

@Component({
  selector: 'navbar-item',
  imports: [],
  template: `
    <li>
      <a href="{{ href }}" class="navbar-item px-4 py-3 text-lg {{ class }}">{{ text }}</a>
    </li>
`,
})
export class NavbarItemComponent {
  @Input() href: string;
  @Input() text: string;
  @Input() class: string;

  constructor() {
    this.href = '';
    this.text = '';
    this.class = '';
  }
}