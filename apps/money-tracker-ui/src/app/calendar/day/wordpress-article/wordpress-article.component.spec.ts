import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WordpressArticleComponent } from './wordpress-article.component';
import { WordpressService } from '@clematis-shared/shared-components';

describe('WordpressArticleComponent', () => {
  let component: WordpressArticleComponent;
  let fixture: ComponentFixture<WordpressArticleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WordpressArticleComponent],
      providers: [WordpressService]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WordpressArticleComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
