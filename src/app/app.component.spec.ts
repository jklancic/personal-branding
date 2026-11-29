import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should have the portfolio title', () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance.title).toEqual('Jernej Klancic | Portfolio');
  });

  it('should render the navigation links', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const links = Array.from(compiled.querySelectorAll('.nav-links a')).map((a) =>
      a.textContent?.trim(),
    );
    expect(links).toEqual(['Home', 'About Me', 'GitHub']);
  });

  it('should link the footer to the real profiles', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const hrefs = Array.from(compiled.querySelectorAll<HTMLAnchorElement>('.footer-links a')).map(
      (a) => a.href,
    );
    expect(hrefs).toEqual([
      'https://www.linkedin.com/in/jernej-klancic-profile/',
      'https://github.com/jklancic',
      'https://medium.com/@jernej.klancic',
      'mailto:jernej.klancic@gmail.com',
    ]);
  });
});
