import { TestBed } from '@angular/core/testing';
import { HttpClient, HttpHandler } from '@angular/common/http';

import { BorrowingService } from './borrowing.service';

describe('BorrowingService', () => {
  let service: BorrowingService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: BorrowingService, useValue: {} },
        HttpClient,
        HttpHandler,
      ],
    });
    service = TestBed.inject(BorrowingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
