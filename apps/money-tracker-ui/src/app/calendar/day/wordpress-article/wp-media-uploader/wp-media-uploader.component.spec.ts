import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WpMediaUploaderComponent } from './wp-media-uploader.component';
import { WordpressService } from '@clematis-shared/shared-components';
import { of } from 'rxjs';

describe('WpMediaUploaderComponent', () => {
  let component: WpMediaUploaderComponent;
  let fixture: ComponentFixture<WpMediaUploaderComponent>;

  const mockWordpressService = {
    uploadMedia: jest.fn().mockReturnValue(of({})),
    deleteMedia: jest.fn().mockReturnValue(of({})),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WpMediaUploaderComponent],
      providers: [{ provide: WordpressService, useValue: mockWordpressService }],
    }).compileComponents();

    fixture = TestBed.createComponent(WpMediaUploaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
