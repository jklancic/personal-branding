import { Component, OnInit, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';

import { environment } from '../../environments/environment';

/** One item of the Medium RSS wrapper's `/api/feed/<user>` response; every field may be missing. */
interface FeedItem {
  title?: string;
  link?: string;
  pubDate?: string;
  categories?: string[];
}

interface MediumPost {
  title: string;
  link: string;
  pubDate: string;
  categories: string[];
}

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['./home.component.css'],
})
export class HomeComponent implements OnInit {
  private readonly http = inject(HttpClient);

  readonly mediumPost = signal<MediumPost | null>(null);
  readonly isLoading = signal(true);
  readonly error = signal(false);

  ngOnInit(): void {
    this.fetchMediumPosts();
  }

  /** Loads the latest Medium post through the RSS wrapper (see .context/domain/site-content.md). */
  fetchMediumPosts(): void {
    const url = `${environment.mediumRssWrapperUrl}/api/feed/${environment.mediumUsername}?size=1`;

    this.http.get<FeedItem[]>(url).subscribe({
      next: (response) => {
        const latest = response[0];
        if (latest) {
          this.mediumPost.set({
            title: latest.title ?? 'Untitled',
            link: latest.link ?? '#',
            pubDate: latest.pubDate ?? 'Undefined',
            categories: latest.categories ?? [],
          });
        }
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Failed to fetch RSS feed from Medium Wrapper', error);
        this.error.set(true);
        this.isLoading.set(false);
      },
    });
  }
}
