import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedComponentsModule } from '@clematis-shared/shared-components';
import { HateoasResourceService } from '@lagoshny/ngx-hateoas-client';
import { mockHateoasService, fakeActivatedRoute } from '../../../../test-setup';
import { ActivatedRoute } from '@angular/router';

import { AccountGroupAccountsComponent } from './account-group-accounts.component';

describe('AccountGroupAccountsComponent', () => {
  let component: AccountGroupAccountsComponent;
  let fixture: ComponentFixture<AccountGroupAccountsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AccountGroupAccountsComponent],
      imports: [SharedComponentsModule],
      providers: [
        { provide: HateoasResourceService, useValue: mockHateoasService },
        { provide: ActivatedRoute, useValue: fakeActivatedRoute },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AccountGroupAccountsComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
