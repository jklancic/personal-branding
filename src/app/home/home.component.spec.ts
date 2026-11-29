import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { HomeComponent } from './home.component';
import { environment } from '../../environments/environment';

describe('HomeComponent', () => {
  const feedUrl = `${environment.mediumRssWrapperUrl}/api/feed/${environment.mediumUsername}?size=1`;

  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should create', () => {
    httpMock.expectOne(feedUrl).flush([]);
    expect(component).toBeTruthy();
  });

  it('should show the latest Medium post', () => {
    httpMock.expectOne(feedUrl).flush([
      { title: 'My post', link: 'https://medium.com/p/1', pubDate: '2026-11-01', categories: ['angular'] },
    ]);
    fixture.detectChanges();

    const link = (fixture.nativeElement as HTMLElement).querySelector<HTMLAnchorElement>('.latest-post-link');
    expect(component.isLoading).toBe(false);
    expect(link?.textContent).toContain('My post');
    expect(link?.href).toBe('https://medium.com/p/1');
  });

  it('should show an error when the feed fails to load', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    httpMock.expectOne(feedUrl).flush('down', { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();

    expect(component.error).toBe(true);
    expect((fixture.nativeElement as HTMLElement).querySelector('.blog-status-error')).toBeTruthy();
  });
});
