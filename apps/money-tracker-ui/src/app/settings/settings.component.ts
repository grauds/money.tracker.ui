import { Component, OnInit, inject } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatSlideToggleModule, MatSlideToggleChange } from '@angular/material/slide-toggle';
import { EnvironmentService, EnvironmentInterface } from '@clematis-shared/shared-components';

interface IntegrationConfig {
  title: string;
  icon: string;
  fields: { key: string; label: string; type: 'url' | 'password' }[];
}

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.sass'],
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatInputModule,
    MatCardModule,
    MatIconModule,
    MatSnackBarModule,
    MatSlideToggleModule,
  ],
})
export class SettingsComponent implements OnInit {
  private fb = inject(FormBuilder);
  private environmentService = inject(EnvironmentService);
  private snackBar = inject(MatSnackBar);

  settingsForm!: FormGroup;
  saving = false;

  useImmich = false;
  useWordpress = false;

  integrations: IntegrationConfig[] = [
    {
      title: 'WordPress',
      icon: 'description',
      fields: [
        {
          key: 'wordpressUrl',
          label: 'URL',
          type: 'url',
        },
        {
          key: 'wordpressAuthToken',
          label: 'Auth Token (Basic Auth)',
          type: 'password',
        },
      ],
    },
    {
      title: 'Immich',
      icon: 'photo_library',
      fields: [
        {
          key: 'immichUrl',
          label: 'URL',
          type: 'url',
        },
        {
          key: 'immichApiKey',
          label: 'API Key',
          type: 'password',
        },
      ],
    },
  ];

  ngOnInit(): void {
    this.initForm();
    this.loadValues();
    this.loadToggles();
  }

  private loadToggles(): void {
    this.useImmich = this.environmentService.getBooleanConfig('useImmich', true);
    this.useWordpress = this.environmentService.getBooleanConfig('useWordpress', true);
  }

  onUseImmichChange(event: MatSlideToggleChange): void {
    this.useImmich = event.checked;
  }

  onUseWordpressChange(event: MatSlideToggleChange): void {
    this.useWordpress = event.checked;
  }

  private initForm(): void {
    const group: Record<string, any> = {};

    this.integrations.forEach((integration) => {
      integration.fields.forEach((field) => {
        group[field.key] = [''];
      });
    });

    this.settingsForm = this.fb.group(group);
  }

  private loadValues(): void {
    this.integrations.forEach((integration) => {
      integration.fields.forEach((field) => {
        const value = this.environmentService.getValue(
          field.key as keyof EnvironmentInterface,
          ''
        );
        if (value) {
          this.settingsForm.get(field.key)?.setValue(value);
        }
      });
    });
  }

  save(): void {
    if (this.settingsForm.invalid) {
      this.settingsForm.markAllAsTouched();
      return;
    }

    this.saving = true;

    const config: Record<string, string> = {};
    this.integrations.forEach((integration) => {
      integration.fields.forEach((field) => {
        const value = this.settingsForm.get(field.key)?.value;
        config[field.key] = value ?? '';
      });
    });

    // Save toggle states
    config['useImmich'] = this.useImmich ? 'true' : 'false';
    config['useWordpress'] = this.useWordpress ? 'true' : 'false';

    this.environmentService.saveConfigBatch(config);

    this.saving = false;
    this.snackBar.open('Settings saved', 'Close', {
      duration: 3000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
    });
  }

  reset(): void {
    this.integrations.forEach((integration) => {
      integration.fields.forEach((field) => {
        this.environmentService.clearConfig(field.key as keyof EnvironmentInterface);
        this.settingsForm.get(field.key)?.setValue('');
      });
    });

    this.useImmich = true;
    this.useWordpress = true;
    this.environmentService.saveBooleanConfig('useImmich', true);
    this.environmentService.saveBooleanConfig('useWordpress', true);

    this.snackBar.open('Settings reset', 'Close', {
      duration: 3000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
    });
  }

  isFieldModified(key: string): boolean {
    return this.environmentService.hasConfig(key as keyof EnvironmentInterface);
  }
}
