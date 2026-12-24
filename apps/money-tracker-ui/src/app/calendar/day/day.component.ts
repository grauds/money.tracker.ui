import { Component, OnDestroy, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  catchError,
  defaultIfEmpty,
  distinctUntilChanged,
  finalize,
  forkJoin,
  map,
  Observable,
  of,
  Subject,
  switchMap,
  takeUntil,
  tap,
  throwError
} from 'rxjs';

import {
  ExpenseItem,
  MoneyType,
  Utils,
  WeatherObservation,
  WordPressArticle
} from '@clematis-shared/model';
import {
  DayService,
  EntityListComponent,
  ExpenseItemsService,
  IncomeItemsService,
  MoneyTypeService,
  WeatherService,
  WordpressService,
  EnvironmentService,
} from '@clematis-shared/shared-components';
import { DomSanitizer, SafeUrl, Title } from '@angular/platform-browser';
import { ResourceCollection, Sort } from '@lagoshny/ngx-hateoas-client';

import * as _moment from 'moment';
// tslint:disable-next-line:no-duplicate-imports
import { default as _rollupMoment } from 'moment';
const moment = _rollupMoment || _moment;

@Component({
  selector: 'app-day',
  templateUrl: './day.component.html',
  styleUrl: './day.component.sass',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DayComponent implements OnInit, OnDestroy {
  @ViewChild(EntityListComponent) entityList!: EntityListComponent<ExpenseItem>;

  loading = false;
  statsLoading = true;

  incomeCollapsed = true;
  expensesCollapsed = true;

  date: string | undefined = undefined;
  currency: MoneyType;

  incomeSum: number | undefined = undefined;
  displayedIncomeColumns: string[] = [
    'commodity.name',
    'price',
    'organizationname',
  ];

  expensesSum: number | undefined = undefined;
  displayedExpenseColumns: string[] = [
    'commodity.name',
    'price',
    'qty',
    'organizationname',
  ];

  weatherData: WeatherObservation | null = null;
  wpArticle: WordPressArticle[] = [];

  protected useImmich = false;
  protected useWordpress = false;

  currentBlobUrl: string | null = null;
  loadedBackgroundImage: string | null = null;
  imageUrl: SafeUrl | null = null;

  protected destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    protected moneyTypeService: MoneyTypeService,
    protected incomeService: IncomeItemsService,
    protected expensesService: ExpenseItemsService,
    private weatherService: WeatherService,
    private wordpressService: WordpressService,
    private dayService: DayService,
    private environmentService: EnvironmentService,
    private sanitizer: DomSanitizer,
    private title: Title,
  ) {
    this.currency = this.moneyTypeService.getSelectedMoneyType();
    this.moneyTypeService.selectedMoneyType$
      .pipe(
        takeUntil(this.destroy$),
        tap(() => (this.loading = true)),
      )
      .subscribe(() => {
        this.currency = this.moneyTypeService.getSelectedMoneyType();
        if (this.date) {
          this.loadSums().subscribe(() => (this.loading = false));
        }
      });
  }

  ngOnInit(): void {
    this.useImmich = this.environmentService.getBooleanConfig('useImmich', true);
    this.useWordpress = this.environmentService.getBooleanConfig('useWordpress', true);
    this.loading = true;
    this.onInit();
  }

  onInit(): void {
    this.route.paramMap
      .pipe(
        // Listen to ID changes continuously
        map((params) => params.get('date') ?? ''),
        // Only proceed if the date actually changed
        distinctUntilChanged(),
        // Set the loading state before starting the request
        tap((routeDate) => {
          if (!routeDate) {
            routeDate = Utils.formatDate(new Date());
          }
          this.date = routeDate;
          this.title.setTitle(moment(this.date).format('YYYY-MM-DD'));
        }),
        // Cancel previous pending requests if date changes
        switchMap(() => this.loadData()),
        // Clean up subscription when the component destroys
        takeUntil(this.destroy$),
      )
      .subscribe({
        next: () => {
          this.loading = false;
          this.statsLoading = false;
        },
        error: () => {
          this.loading = false;
          this.statsLoading = false;
        },
      });
  }

  canDisplayGallery(): boolean {
    const hasIncome =
      this.incomeSum !== undefined &&
      this.incomeSum > 0;
    const hasExpenses =
      this.expensesSum !== undefined &&
      this.expensesSum > 0;

    return hasIncome || hasExpenses;
  }

  loadSums(): Observable<void> {
    if (this.date) {
      this.loading = true;
      const incomeSum$ = this.dayService
        .getIncomeSumByDay(this.date, this.currency)
        .pipe(
          catchError(() => {
            return of(0);
          }),
          defaultIfEmpty(0),
        );

      const expensesSum$ = this.dayService
        .getExpensesSumByDay(this.date, this.currency)
        .pipe(
          catchError(() => {
            return of(0);
          }),
          defaultIfEmpty(0),
        );

      return forkJoin({
        expensesSum: expensesSum$,
        incomeSum: incomeSum$,
      }).pipe(
        tap((result) => {
          this.expensesSum = result.expensesSum;
          this.incomeSum = result.incomeSum;
        }),
        switchMap(() => {
          return of(undefined);
        }),
        catchError((err) => {
          return throwError(() => err);
        }),
        finalize(() => {
          // This runs on 'complete' and 'error'
          this.loading = false;
        }),
      );
    }
    return of(undefined);
  }

  loadData(): Observable<void> {
    this.clearPreviousData();
    if (this.date) {
      this.loading = true;

      const incomeSum$ = this.dayService
        .getIncomeSumByDay(this.date, this.currency)
        .pipe(
          catchError(() => {
            return of(0);
          }),
          defaultIfEmpty(0),
        );

      const expensesSum$ = this.dayService
        .getExpensesSumByDay(this.date, this.currency)
        .pipe(
          catchError(() => {
            return of(0);
          }),
          defaultIfEmpty(0),
        );

      const weather$: Observable<ResourceCollection<WeatherObservation>> =
        this.weatherService.getDay(this.date).pipe(
          catchError(() => {
            const emptyCollection =
              new ResourceCollection<WeatherObservation>();
            emptyCollection.resources = [];
            return of(emptyCollection);
          }),
          defaultIfEmpty(
            Object.assign(new ResourceCollection<WeatherObservation>(), {
              resources: [],
            }),
          ),
        );

      const wpArticle$: Observable<WordPressArticle[]> = this.useWordpress
        ? this.wordpressService
            .getArticlesByDay(this.date)
            .pipe(
              catchError(() => of([])),
              defaultIfEmpty([]),
            )
        : of([]);

      const immichEnabled = this.useImmich;

      return forkJoin({
        weather: weather$,
        expensesSum: expensesSum$,
        incomeSum: incomeSum$,
        wpArticle: wpArticle$,
      }).pipe(
        tap((result) => {
          const rawResult = result.weather as any;
          if (rawResult?.['_embedded']?.['observations'][0]) {
            this.weatherData = new WeatherObservation(
              rawResult?.['_embedded']?.['observations'][0],
            );
          } else {
            this.weatherData = null;
          }
          if (this.date) {
            this.loadRandomImage(this.date);
          }
          this.expensesSum = result.expensesSum;
          this.incomeSum = result.incomeSum;
          if (this.useWordpress) {
            this.wpArticle = (result.wpArticle || [])
              .map(
              (article: WordPressArticle) => {
                // Extract the original full-size image URL straight from the embedded payload structure
                const mediaItem = article._embedded?.['wp:featuredmedia']?.[0];
                const featuredImageUrl =
                  mediaItem?.media_details?.sizes?.['full']?.source_url ||
                  mediaItem?.source_url ||
                  '';

                return {
                  ...article,
                  featuredImageUrl, // Bound exactly as returned from the API database layer
                  content: {
                    ...article.content,
                    safeRendered: this.sanitizer.bypassSecurityTrustHtml(
                      article.content.rendered,
                    ),
                  },
                  excerpt: {
                    ...article.excerpt,
                    safeRendered: article.excerpt?.rendered
                      ? this.sanitizer.bypassSecurityTrustHtml(
                          article.excerpt.rendered,
                        )
                      : null,
                  },
                };
              },
            );
          } else {
            this.wpArticle = [];
          }
        }),
        switchMap(() => {
          return of(undefined);
        }),
        catchError((err) => {
          this.weatherData = null;
          return throwError(() => err);
        }),
        finalize(() => {
          this.loading = false;
        }),
      );
    }
    return of(undefined);
  }

  /** Re-fetches all day data from the server. Used after article save. */
  refresh(): void {
    this.loadData().subscribe();
  }

  private loadRandomImage(dayString: string): void {
    // Helper to centralize fallback logic
    const handleFallback = (errorContext: string, details?: any) => {
      console.error(`Weather Image Error [${errorContext}]:`, details || '');

      if (this.currentBlobUrl) {
        URL.revokeObjectURL(this.currentBlobUrl);
        this.currentBlobUrl = null;
      }

      this.loadedBackgroundImage = 'none';
      this.imageUrl = '';
    };

    try {
      this.weatherService.getImage(dayString).subscribe({
        next: (blob: Blob) => {
          try {
            // Catch empty or non-existent responses
            if (!blob || blob.size === 0) {
              handleFallback('Empty or missing Blob payload');
              return;
            }

            // Catch invalid image formats (non-image blobs)
            if (!blob.type.startsWith('image/')) {
              handleFallback('Invalid file type', blob.type);
              return;
            }

            // Clean up memory safely
            if (this.currentBlobUrl) {
              URL.revokeObjectURL(this.currentBlobUrl);
            }

            // Catch browser API failures
            this.currentBlobUrl = URL.createObjectURL(blob);
            this.loadedBackgroundImage = `url('${this.currentBlobUrl}')`;
            this.imageUrl = this.sanitizer.bypassSecurityTrustUrl(
              this.currentBlobUrl,
            );
          } catch (runtimeError) {
            // Catches DOM/Sanitizer/URL API crashes
            handleFallback('Browser API Runtime Crash', runtimeError);
          }
        },
        error: (httpError) => {
          // Catches network failures, 404s, 500s, and CORS blocks
          handleFallback('HTTP Network Request Failed', httpError);
        },
      });
    } catch (syncError) {
      // Catches synchronous startup issues before subscription
      handleFallback('Stream Initialization Failed', syncError);
    }
  }

  protected navigateDay(offset: number): void {
    if (this.date) {
      // Parse the current string date (YYYY-MM-DD) safely split by hyphen
      const [year, month, day] = this.date.split('-').map(Number);

      // Create local date object (Month is 0-indexed in JS)
      const currentTarget = new Date(year, month - 1, day);

      // Apply offset (+1 or -1)
      currentTarget.setDate(currentTarget.getDate() + offset);

      // Navigate to the new URL path
      const targetDateString = Utils.formatDate(currentTarget);
      this.router.navigate(['/days', targetDateString]);
    }
  }

  getQueryArguments(): any {
    if (this.date) {
      return {
        startDate: moment(this.date).format('YYYY-MM-DD'),
        endDate: moment(this.date).format('YYYY-MM-DD'),
      };
    }
    return {};
  }

  getQueryName(): string | null {
    return this.date ? 'filtered' : null;
  }

  getSort(): Sort {
    return {
      'commodity.name': 'ASC',
    };
  }

  clearPreviousData() {
    this.incomeSum = 0;
    this.expensesSum = 0;
    this.weatherData = null;
    this.statsLoading = true;
    if (!this.useWordpress) {
      this.wpArticle = [];
    }
  }

  toggleIncome(): void {
    this.incomeCollapsed = !this.incomeCollapsed;
  }

  toggleExpenses(): void {
    this.expensesCollapsed = !this.expensesCollapsed;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
