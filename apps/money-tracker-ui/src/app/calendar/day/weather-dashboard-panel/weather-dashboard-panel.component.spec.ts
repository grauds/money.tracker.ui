import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WeatherDashboardPanelComponent } from './weather-dashboard-panel.component';
import { WeatherObservation } from '@clematis-shared/model';

describe('WeatherDashboardPanelComponent', () => {
  let component: WeatherDashboardPanelComponent;
  let fixture: ComponentFixture<WeatherDashboardPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [WeatherDashboardPanelComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(WeatherDashboardPanelComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have weatherData input', () => {
    const testWeather: WeatherObservation = {
      date: '2024-01-01',
      temperature: 20,
      humidity: 65,
      pressure: 1013,
      windSpeed: 5,
      windDirection: 'N',
      condition: 'Sunny',
    } as WeatherObservation;
    component.weatherData = testWeather;
    expect(component.weatherData).toBe(testWeather);
  });

  describe('getWeatherIcon', () => {
    it('should return default sun icon for null condition', () => {
      expect(component.getWeatherIcon(null)).toBe('pi pi-sun');
    });

    it('should return default sun icon for empty string', () => {
      expect(component.getWeatherIcon('')).toBe('pi pi-sun');
    });

    it('should return rain icon for rain condition', () => {
      expect(component.getWeatherIcon('Rain')).toBe('pi pi-cloud-download');
    });

    it('should return rain icon for drizzle condition', () => {
      expect(component.getWeatherIcon('Drizzle')).toBe('pi pi-cloud-download');
    });

    it('should return snow icon for snow condition', () => {
      expect(component.getWeatherIcon('Snow')).toBe('pi pi-cloud');
    });

    it('should return snow icon for ice condition', () => {
      expect(component.getWeatherIcon('Ice')).toBe('pi pi-cloud');
    });

    it('should return thunder icon for thunder condition', () => {
      expect(component.getWeatherIcon('Thunderstorm')).toBe('pi pi-bolt');
    });

    it('should return cloud icon for cloud condition', () => {
      expect(component.getWeatherIcon('Cloudy')).toBe('pi pi-cloud');
    });

    it('should return cloud icon for overcast condition', () => {
      expect(component.getWeatherIcon('Overcast')).toBe('pi pi-cloud');
    });

    it('should return fog icon for fog condition', () => {
      expect(component.getWeatherIcon('Fog')).toBe('pi pi-align-justify');
    });

    it('should return fog icon for mist condition', () => {
      expect(component.getWeatherIcon('Mist')).toBe('pi pi-align-justify');
    });

    it('should return fog icon for haze condition', () => {
      expect(component.getWeatherIcon('Haze')).toBe('pi pi-align-justify');
    });

    it('should return default sun icon for unknown condition', () => {
      expect(component.getWeatherIcon('Windy')).toBe('pi pi-sun');
    });
  });

  describe('getWindRotation', () => {
    it('should return 0deg for null direction', () => {
      expect(component.getWindRotation(null)).toBe('rotate(0deg)');
    });

    it('should return 0deg for empty string', () => {
      expect(component.getWindRotation('')).toBe('rotate(0deg)');
    });

    it('should return correct rotation for N', () => {
      expect(component.getWindRotation('N')).toBe('rotate(0deg)');
    });

    it('should return correct rotation for NE', () => {
      expect(component.getWindRotation('NE')).toBe('rotate(45deg)');
    });

    it('should return correct rotation for E', () => {
      expect(component.getWindRotation('E')).toBe('rotate(90deg)');
    });

    it('should return correct rotation for SE', () => {
      expect(component.getWindRotation('SE')).toBe('rotate(135deg)');
    });

    it('should return correct rotation for S', () => {
      expect(component.getWindRotation('S')).toBe('rotate(180deg)');
    });

    it('should return correct rotation for SW', () => {
      expect(component.getWindRotation('SW')).toBe('rotate(225deg)');
    });

    it('should return correct rotation for W', () => {
      expect(component.getWindRotation('W')).toBe('rotate(270deg)');
    });

    it('should return correct rotation for NW', () => {
      expect(component.getWindRotation('NW')).toBe('rotate(315deg)');
    });

    it('should return correct rotation for NNE', () => {
      expect(component.getWindRotation('NNE')).toBe('rotate(22.5deg)');
    });

    it('should return 0deg for unknown direction', () => {
      expect(component.getWindRotation('XYZ')).toBe('rotate(0deg)');
    });

    it('should handle lowercase direction', () => {
      expect(component.getWindRotation('n')).toBe('rotate(0deg)');
      expect(component.getWindRotation('se')).toBe('rotate(135deg)');
    });
  });
});
