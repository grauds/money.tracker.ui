import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WpMediaUploaderComponent } from './wp-media-uploader.component';
import { WordpressService } from '@clematis-shared/model';

describe('WpMediaUploaderComponent', () => {
  let component: WpMediaUploaderComponent;
  let fixture: ComponentFixture<WpMediaUploaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WpMediaUploaderComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(WpMediaUploaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
