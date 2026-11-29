import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AboutComponent } from './about.component';

describe('AboutComponent', () => {
  let component: AboutComponent;
  let fixture: ComponentFixture<AboutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AboutComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AboutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should head every employer card with its company type and emoji', () => {
    const cards = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('.card'));
    const summary = cards.map((card) => ({
      heading: card.querySelector('h3')?.textContent?.replace(/\s+/g, ' ').trim(),
      companies: Array.from(card.querySelectorAll('.experience-company')).map((c) =>
        c.textContent?.trim(),
      ),
    }));

    expect(summary).toEqual([
      { heading: 'Corporation 🏢', companies: ['SAP LeanIX'] },
      { heading: 'Unicorn startup 🦄', companies: ['LeanIX', 'LeanIX'] },
      { heading: 'Startup 🚀', companies: ['GlobaliD', 'GlobaliD', 'GlobaliD'] },
      { heading: 'Small company 🏠', companies: ['GoOpti - Dynamic Shuttle'] },
      { heading: 'Startup 🚀', companies: ['neutrino8'] },
    ]);
  });
});
