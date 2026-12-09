export * from './lib/shared-components.module';

export {
  EnvironmentService,
  ENVIRONMENT,
} from './lib/service/environment.service';
export type { EnvironmentInterface } from './lib/service/environment-interface';

export { SummaryHeaderComponent } from './lib/components/summary-header/summary-header.component';
export { MultirowTableComponent } from './lib/components/multirow-table/multirow-table.component';
export { NewspaperHeaderComponent } from './lib/components/newspaper-header/newspaper-header.component';
export { BreadcrumbsComponent } from './lib/components/breadcrumbs/breadcrumbs.component';
export { DateBreadcrumbsComponent } from './lib/components/date-breadcrumbs/date-breadcrumbs.component';
export { EntityElementComponent } from './lib/components/entity-list/entity-element/entity-element.component';
export { PaginationBarComponent } from './lib/components/pagination-bar/pagination-bar.component';
export { PageSizeComponent } from './lib/components/page-size/page-size.component';
export { PageNotFoundComponent } from './lib/pages/page-not-found/page-not-found.component';
export { EntityComponent } from './lib/components/entity/entity.component';
export { EntityListComponent } from './lib/components/entity-list/entity-list.component';
export { EntityBalanceInfoComponent } from './lib/components/entity/entity-balance-info/entity-balance-info.component';
export { MoneyTypeSelectorComponent } from './lib/components/money-type-selector/money-type-selector.component';
export { DateRangeSelectorComponent } from './lib/components/date-range-selector/date-range-selector.component';
export { StatsTotalsComponent } from './lib/components/stats-totals/stats-totals.component';
export { PhotoUploaderComponent } from './lib/components/photo-uploader/photo-uploader.component';
export { CurrencySpacePipe } from './lib/components/currency-space-pipe/currency-space-pipe';

export { EntityThumbnailComponent } from './lib/components/entity-list/entity-thumbnail/entity-thumbnail.component';
export { EntityNameFilterComponent } from './lib/components/entity-list/entity-name-filter/entity-name-filter.component';
export { EntityIncomeComponent } from './lib/components/entity/entity-income/entity-income.component';
export { EntityExpensesComponent } from './lib/components/entity/entity-expenses/entity-expenses.component';

export { DayLinkComponent } from './lib/components/day-link/day-link.component';
export { BarGaugeComponent, type GaugeItem } from './lib/components/bar-gauge/bar-gauge.component';

export { AccountGroupService } from './lib/service/account-group.service';
export { AccountsService } from './lib/service/accounts.service';
export { BorrowingService } from './lib/service/borrowing.service';
export { SearchService } from './lib/service/search.service';
export { OrganizationsService } from './lib/service/organizations.service';
export { CommoditiesService } from './lib/service/commodities.service';
export { CommodityGroupService } from './lib/service/commodity-group.service';
export { CommodityGroupsService } from './lib/service/commodity-groups.service';
export { OrganizationGroupsService } from './lib/service/organization-groups.service';
export { ExpenseService } from './lib/service/expense.service';
export { ExpenseItemsService } from './lib/service/expense-items.service';
export { IncomeService } from './lib/service/income.service';
export { IncomeItemsService } from './lib/service/income-items.service';
export { InOutService } from './lib/service/in-out.service';
export { LastCommodityService } from './lib/service/last-commodity.service';
export { MoneyExchangeService } from './lib/service/money-exchange.service';
export { MoneyTypeService } from './lib/service/money-type.service';
export { EntityService } from './lib/service/entity.service';
export { ImmichService } from './lib/service/immich.service';
export type { ImmichAsset } from './lib/service/immich.models';

export { DayService } from './lib/service/day.service';
export { StatsService } from './lib/service/stats.service';
export { DashboardService } from './lib/service/dashboard.service';
export { StorageService } from './lib/service/storage.service';
export { WeatherService } from './lib/service/weather.service';
export { WordpressService } from './lib/service/wordpress.service';
export { PurchasePricePointsService } from './lib/service/purchase-price-points.service';

export type { SearchPostProcessingHandler } from './lib/service/search.service';

export { RESOURCE_TYPE } from './lib/service/entity-resource-type.token';
export { PARENT_RESOURCE_TYPE } from './lib/service/entity-resource-type.token';
