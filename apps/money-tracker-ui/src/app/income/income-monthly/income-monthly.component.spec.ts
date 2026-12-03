import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClient, HttpHandler } from '@angular/common/http';
import {
  IncomeItemsService,
  MoneyTypeService,
} from '@clematis-shared/shared-components';
import { of } from 'rxjs';
import { ActivatedRoute, convertToParamMap } from '@angular/router';

import { SharedComponentsModule } from '@clematis-shared/shared-components';
import { IncomeMonthlyComponent } from './income-monthly.component';
import { NgxEchartsModule } from "ngx-echarts";
import { mockResizeObserver } from "../../../mocks/mock_resize_observer";
import { fakeActivatedRoute, mockHateoasService, mockMoneyTypeService } from '../../../test-setup';
import { HateoasResourceService } from '@lagoshny/ngx-hateoas-client';
import { EnvironmentService } from '@clematis-shared/shared-components';

describe('IncomeMonthlyComponent', () => {
  let component: IncomeMonthlyComponent;
  let fixture: ComponentFixture<IncomeMonthlyComponent>;

  const mockIncomeItemsService = {
    getIncomeInCurrency: jest.fn().mockReturnValue(of({ resources: [] })),
  };

  beforeEach(async () => {
    global.ResizeObserver = mockResizeObserver;

    await TestBed.configureTestingModule({
      declarations: [IncomeMonthlyComponent],
      imports: [
        SharedComponentsModule,
        NgxEchartsModule.forRoot({
          echarts: () => import('echarts'),
        }),
      ],
      providers: [
        HttpClient,
        HttpHandler,
        { provide: HateoasResourceService, useValue: mockHateoasService },
        { provide: EnvironmentService, useValue: { getBaseUrl: () => 'http://localhost' } },
        { provide: IncomeItemsService, useValue: mockIncomeItemsService },
        { provide: MoneyTypeService, useValue: mockMoneyTypeService },
        { provide: ActivatedRoute, useValue: fakeActivatedRoute },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(IncomeMonthlyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
