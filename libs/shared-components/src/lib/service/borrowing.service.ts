import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';

import { BorrowingSummary } from '@clematis-shared/model';

import { EnvironmentService } from './environment.service';

@Injectable()
export class BorrowingService {
  environmentService: EnvironmentService;

  constructor(
    private readonly http: HttpClient,
    environmentService: EnvironmentService
  ) {
    this.environmentService = environmentService;
  }

  getSummary(code: string): Observable<BorrowingSummary[]> {
    return this.http.get<{ _embedded: { creditSummaryDTOes: BorrowingSummary[] } }>(
      this.getUrl('/borrowing/summary'),
      { params: { code } }
    ).pipe(
      map((response) => response._embedded?.creditSummaryDTOes ?? [])
    );
  }

  getUrl(url: string): string {
    return this.environmentService.getValue('apiUrl') + url;
  }
}
