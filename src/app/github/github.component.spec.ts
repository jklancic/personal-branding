import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { GithubComponent } from './github.component';

describe('GithubComponent', () => {
  const reposUrl = 'https://api.github.com/users/jklancic/repos';

  let component: GithubComponent;
  let fixture: ComponentFixture<GithubComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GithubComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(GithubComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should create', () => {
    httpMock.expectOne(reposUrl).flush([]);
    expect(component).toBeTruthy();
  });

  it('should sort repos by most recently updated', () => {
    const repo = (name: string, updated_at: string) => ({
      name,
      updated_at,
      description: '',
      html_url: '',
      stargazers_count: 0,
      language: 'TypeScript',
    });

    httpMock
      .expectOne(reposUrl)
      .flush([repo('old', '2024-01-01T00:00:00Z'), repo('new', '2026-01-01T00:00:00Z')]);

    expect(component.loading()).toBe(false);
    expect(component.repos().map((r) => r.name)).toEqual(['new', 'old']);
  });

  it('should replace the spinner with the repo cards once loaded', () => {
    const repo = {
      name: 'site',
      updated_at: '2026-01-01T00:00:00Z',
      description: '',
      html_url: 'https://github.com/jklancic/site',
      stargazers_count: 0,
      language: 'TypeScript',
    };
    httpMock.expectOne(reposUrl).flush([repo]);
    fixture.detectChanges();

    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('.loading-container')).toBeNull();
    const links = Array.from(page.querySelectorAll<HTMLAnchorElement>('.repo-name a'));
    expect(links.map((a) => [a.textContent?.trim(), a.href])).toEqual([
      ['site', 'https://github.com/jklancic/site'],
    ]);
  });

  it('should set an error message when the request fails', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    httpMock.expectOne(reposUrl).flush('down', { status: 500, statusText: 'Server Error' });

    expect(component.loading()).toBe(false);
    expect(component.error()).toContain('Failed to load repositories');
  });

  it('should fall back to a default language color', () => {
    httpMock.expectOne(reposUrl).flush([]);
    expect(component.getLanguageColor('TypeScript')).toBe('#2b7489');
    expect(component.getLanguageColor('Brainfuck')).toBe('#858585');
  });
});
