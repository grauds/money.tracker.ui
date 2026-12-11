# Money Tracker UI

[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](https://opensource.org/license/mit-0)
[![Docker Image CI](https://github.com/grauds/money.tracker.ui/actions/workflows/docker-image.yml/badge.svg)](https://github.com/grauds/money.tracker.ui/actions/workflows/docker-image.yml)


[Money Tracker](https://dominsoft.ru) application helps with daily financial activities logging 
and provides insights to different budget areas like spending, incomes, 
credits in different currencies - the application will get the archive exchange rates
and will recalculate the numbers on the fly. The dashboard helps visualize the 
current state of the data and financial health.

<img src="./images/application.png" alt="drawing" width="800px" />

## Additional features

1. Built-in catalogs with images of commodities, organizations and their groups.
2. Integration with WordPress to provide diary entries with images for any date (optional).
3. Integration with Clematis Weather service to provide archive weather wallpapers (optional).
4. Integration with Immich to provide photos of any date (optional).
5. Integration with Keycloak for authentication.

## Main features in detail

### <img src="./images/scale-balance.png" alt="drawing" width="25px"/> Balance Monthly

Monthly balance shows how the amount and structure of money changes over time on a monthly basis. 
It is okay for it to go below zero, which only means that the expenses 
surpass the available money. 
Borrowing money usually leads to negative balance numbers. Each month is a bar,
each bar is a collection of accounts.

<img src="./images/balance.png" alt="drawing" width="800px"  />

### <img src="./images/trending-up.png" alt="drawing" width="25px"/> Income

Income report shows the amount of money received over time breaking it down by month
and by income commodities. It also presents the table with the same data underneath.

<img src="./images/income.png" alt="drawing" width="800px"  />


### <img src="./images/trending-down.png" alt="drawing" width="25px"/> Expenses

Expenses report shows the amount of money spent over 
time breaking it down by person and by commodity.
It also presents the table with the same data underneath which
can help select the separate pieces.

<img src="./images/expenses.png" alt="drawing" width="800px"  />

### <img src="./images/shopping-cart.png" alt="drawing" width="25px"/> Journal Of Expenses

It is a simple log of all the expense operations for the database, sorted by time in descending order. The filter also allows specifying a date range.

<img src="./images/users-commodities.png" alt="drawing" width="800px"  />


### <img src="./images/history.png" alt="drawing" width="25px"/> History For A Commodity

The list of expenses with a slightly different representation - all the commodities here are unique and sorted by the last time they were bought. For unique articles like bycicles or houses it may be a single appearance tens of years back. For periodic items like food or clothing it is usually the places at the top of the list.

<img src="./images/last-commodities.png" alt="drawing" width="800px"  />


### <img src="./images/currency-exchange.png" alt="drawing" width="25px"/> Currency Exchange

Currency exchange may come in handy to redistribute the money accross different currencies to avoid exchange rate risks. However, it is often not known exactly how successful the operations were. This chart offers simple analysis for this, yielding the sheer profit or loss calculated as the total amount of money spent to buy a currency to the price of that currency now. The screen below shows that is the same amount of dollars was sold now, it would've bought 1,699.11 roubles more, i.e. dollars are more expensive now.

<img src="./images/currency-exchange-report.png" alt="drawing" width="800px"  />

### <img src="./images/trolley.png" alt="drawing" width="25px"/> Reselling

This chart is useful for those who buy and sell often using the same commodity identifiers. System compares the amount of money for a commodity spent on it with the amount of money received in a operation like reselling or any other.

<img src="./images/reselling-report.png" alt="drawing" width="800px"  />

### Built-in catalogs: lists of commodities, organizations and their groups

The lists of all registered resources with clickable links leading to individual pages for commodities, organizations and their groups.
It is possible to add images to items and use graphical representation of
the items.

<img src="./images/lists.png" alt="drawing" width="800px"  />

### Built-in catalogs: the pages of commodities, organizations and their groups

These pages are templated with the same layout and some common
functionalities. For example, the commodity page shows the list of 
all organizations that this commodity was bought from, total amounts
of money spent and possibly received, and the list of all expenses with this commodity.
It is also possible to add/replace/delete the representational image.

<img src="./images/commodity.png" alt="drawing" width="800px"  />

Commodity group page doesn't offer the presentational images, however,
it shows the list of all commodities in this group and the total 
amount of money spent and received.

<img src="./images/commodity-group.png" alt="drawing" width="800px"  />

The more images are added, the better look of the catalog pages. 
The same is true for the organization group page.

<img src="./images/organization-group.png" alt="drawing" width="800px"  />

Organization page is similar to the commodity page, except for it
shows some additional information like phone number,
description and etc. Possibly, a link to its website and 
an address which can be shown on a map in a new tab.

<img src="./images/organization.png" alt="drawing" width="800px"  />



## Shared libraries

This application uses two Angular Typescript libraries from this repository, see documentation below:

1. [Shared Model Library](./libs/model/README.md) - models the domain from the backend with the helps of entity bound classes and DTOs.
2. [Shared Components Library](./libs/shared-components/README.md) - is focusing on search services and basic search components.

## Quick Start

### Dependencies

This application depends on [Clematis Money Tracker API](https://github.com/grauds/money.tracker.api). Please refer to this project documentation to learn how to install it first.

Once the mentioned backend is running, this application's configuration has to be updated with the new backend URLs.

1. Add another nginx configuration file to [jenkins folder](https://github.com/grauds/money.tracker.ui/blob/df2b918ebf492087f5431b7f42ce43f933b9d6a0/apps/money-tracker-ui/jenkins), better by copying the existing one:

```Bash
cp nginx-default.conf nginx-custom.conf
```

2. Provide the following addresses and ports in 'nginx-custom.conf':
```NGINX
      location ~* ^/auth/(.*) {
           proxy_http_version 1.1;
           proxy_pass https://[Keycloak-API-IP-Address]:[Keycloak-API-Port]/$1;
      }
      location ~* ^/api/ {
           proxy_http_version 1.1;
           proxy_pass http://[Money-Tracker-API-IP-Address]:[Money-Tracker-API-Port];
      }
      location ~* ^/info/(.*) {
           proxy_http_version 1.1;
           proxy_pass http://[Money-Tracker-API-IP-Address]:[Money-Tracker-API-Port]/$1;
      }
```
3. Create your own docker compose file or change the existing one to provide the new mapping. In some cases it is better to provide an absolute path on the left of the column, for example, if the application is built in a dockerized Jenkins.
```Docker
volumes:
    - ./nginx-custom.conf:/etc/nginx/conf.d/default.conf
```

### Build the image

Checkout the code and run the docker build, assuming that your computer has Docker environment installed:

```
git 'https://github.com/grauds/money.tracker.ui.git'
```

```
docker build . -t money.tracker.ui -f Dockerfile
```

Run the image with Docker compose:

```
docker compose build
```

```
docker compose up -d
```

The application will be available at: http://localhost:18082 provided that the port 18082 is mapped in docker compose

## Development

This is an Angular application with Typescript under the hood, the repository uses [nx](https://nx.dev/). Checkout the code and install node dependencies first:

```
npm install
```

```
nx serve
```

The application will be available at: http://localhost:4200 and will automatically reload if you change any of the source files.

### Code scaffolding

Run `nx generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`. See [Angular Docs](https://angular.io/)

### Build

Run `nx run money-tracker-ui:build:production` to build the project for production. The build artifacts will be stored in the `dist/` directory.

### Running unit tests

Run `nx run-many --target=test --all --coverage` to execute the unit tests

## Jenkins Deployment

Please consult Jenkins documentation on how to configure a Pipeline from Jenkinsfile from the root of the repository. Once configured, it can build and deploy a docker container with the app on the same server this Jenkins is installed on.
