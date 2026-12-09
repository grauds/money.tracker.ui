import { ErrorHandler, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { ContentLoaderModule } from '@ngneat/content-loader';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatOptionModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { ReactiveFormsModule } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSortModule } from '@angular/material/sort';

import { LastCommodityService } from './service/last-commodity.service';
import { MoneyExchangeService } from './service/money-exchange.service';
import { CommodityGroupService } from './service/commodity-group.service';
import { MoneyTypeService } from './service/money-type.service';
import { InOutService } from './service/in-out.service';
import { AccountsService } from './service/accounts.service';
import { OrganizationsService } from './service/organizations.service';
import { CommoditiesService } from './service/commodities.service';
import { CommodityGroupsService } from './service/commodity-groups.service';
import { OrganizationGroupsService } from './service/organization-groups.service';
import { ExpenseItemsService } from './service/expense-items.service';
import { ExpenseService } from './service/expense.service';
import { IncomeItemsService } from './service/income-items.service';
import { IncomeService } from './service/income.service';
import { StatsService } from './service/stats.service';
import { BorrowingService } from './service/borrowing.service';
import { EntityService } from './service/entity.service';

import { ImmichService } from './service/immich.service';
import { WordpressService } from './service/wordpress.service';
import { PurchasePricePointsService } from './service/purchase-price-points.service';

import { ErrorDialogService } from './error/error-dialog/error-dialog.service';
import { GlobalErrorHandler } from './error/global-error-handler';
import { ErrorHandlerInterceptor } from './error/error-handler.interceptor';

import { NewspaperHeaderComponent } from './components/newspaper-header/newspaper-header.component'
import { DayLinkComponent } from './components/day-link/day-link.component';
import { PageSizeComponent } from './components/page-size/page-size.component';
import { EntityListComponent } from './components/entity-list/entity-list.component';
import { BreadcrumbsComponent } from './components/breadcrumbs/breadcrumbs.component';
import { DateBreadcrumbsComponent } from './components/date-breadcrumbs/date-breadcrumbs.component';
import { EntityElementComponent } from './components/entity-list/entity-element/entity-element.component';
import { PaginationBarComponent } from './components/pagination-bar/pagination-bar.component';
import { MoneyTypeSelectorComponent } from './components/money-type-selector/money-type-selector.component';
import { ErrorDialogComponent } from './error/error-dialog/error-dialog.component';
import { PageNotFoundComponent } from './pages/page-not-found/page-not-found.component';
import { DateRangeSelectorComponent } from './components/date-range-selector/date-range-selector.component';
import { StatsTotalsComponent } from './components/stats-totals/stats-totals.component';
import { ErrorMessageComponent } from "./error/error-message/error-message.component";
import { PhotoUploaderComponent } from "./components/photo-uploader/photo-uploader.component";
import { CurrencySpacePipe } from "./components/currency-space-pipe/currency-space-pipe";
import { EntityThumbnailComponent } from "./components/entity-list/entity-thumbnail/entity-thumbnail.component";
import { EntityNameFilterComponent } from "./components/entity-list/entity-name-filter/entity-name-filter.component";
import { EntityExpensesComponent } from "./components/entity/entity-expenses/entity-expenses.component";
import { EntityIncomeComponent } from "./components/entity/entity-income/entity-income.component";
import { EntityBalanceInfoComponent } from "./components/entity/entity-balance-info/entity-balance-info.component";

import { NgxEchartsDirective } from 'ngx-echarts';

import { SummaryHeaderComponent } from "./components/summary-header/summary-header.component";
import { MultirowTableComponent } from './components/multirow-table/multirow-table.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    MatIconModule,
    MatPaginatorModule,
    MatTableModule,
    MatGridListModule,
    MatSortModule,
    ContentLoaderModule,
    MatDialogModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatButtonToggleModule,
    MatDatepickerModule,
    MatProgressBarModule,
    MatFormFieldModule,
    MatInputModule,
    MatOptionModule,
    MatSelectModule,
    ReactiveFormsModule,
    ErrorMessageComponent,
    PhotoUploaderComponent,
    CurrencySpacePipe,
    EntityThumbnailComponent,
    NgxEchartsDirective,
    MatTooltipModule,
  ],
  exports: [
    EntityElementComponent,
    BreadcrumbsComponent,
    DateBreadcrumbsComponent,
    EntityListComponent,
    EntityBalanceInfoComponent,
    MoneyTypeSelectorComponent,
    DateRangeSelectorComponent,
    StatsTotalsComponent,
    PhotoUploaderComponent,
    CurrencySpacePipe,
    EntityNameFilterComponent,
    EntityExpensesComponent,
    EntityIncomeComponent,
    EntityThumbnailComponent,
    SummaryHeaderComponent,
    DayLinkComponent,
    NewspaperHeaderComponent,
    MultirowTableComponent,
  ],
  declarations: [
    EntityListComponent,
    EntityBalanceInfoComponent,
    BreadcrumbsComponent,
    DateBreadcrumbsComponent,
    EntityElementComponent,
    PaginationBarComponent,
    PageSizeComponent,
    ErrorDialogComponent,
    PageNotFoundComponent,
    MoneyTypeSelectorComponent,
    DateRangeSelectorComponent,
    StatsTotalsComponent,
    EntityNameFilterComponent,
    EntityExpensesComponent,
    EntityIncomeComponent,
    DayLinkComponent,
    SummaryHeaderComponent,
    NewspaperHeaderComponent,
    MultirowTableComponent,
  ],
  providers: [
    AccountsService,
    OrganizationsService,
    CommoditiesService,
    CommodityGroupService,
    CommodityGroupsService,
    OrganizationGroupsService,
    ExpenseItemsService,
    ExpenseService,
    IncomeItemsService,
    IncomeService,
    InOutService,
    LastCommodityService,
    MoneyExchangeService,
    MoneyTypeService,
    StatsService,
    BorrowingService,
    EntityService,
    ImmichService,
    WordpressService,
    PurchasePricePointsService,
    ErrorDialogService,
    {
      provide: ErrorHandler,
      useClass: GlobalErrorHandler,
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: ErrorHandlerInterceptor,
      multi: true,
    },
  ],
})
export class SharedComponentsModule {}
