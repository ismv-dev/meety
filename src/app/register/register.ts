import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

export interface CountryCode {
  name: string;
  code: string;
  dialCode: string;
  flag: string;
}

export const passwordMatchValidator: ValidatorFn = (
  control: AbstractControl
): ValidationErrors | null => {
  const password = control.get('password');
  const confirmPassword = control.get('confirmPassword');

  if (!password || !confirmPassword) {
    return null;
  }

  if (confirmPassword.errors && !confirmPassword.errors['passwordMismatch']) {
    return null;
  }

  if (password.value !== confirmPassword.value) {
    confirmPassword.setErrors({ passwordMismatch: true });
    return { passwordMismatch: true };
  } else {
    confirmPassword.setErrors(null);
    return null;
  }
};

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);

  readonly isSubmitting = signal(false);
  readonly isSuccess = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly showPassword = signal(false);
  readonly showConfirmPassword = signal(false);

  toggleShowPassword(): void {
    this.showPassword.update((show) => !show);
  }

  toggleShowConfirmPassword(): void {
    this.showConfirmPassword.update((show) => !show);
  }

  readonly countries: CountryCode[] = [
    { name: 'México', code: 'MX', dialCode: '+52', flag: '🇲🇽' },
    { name: 'Estados Unidos', code: 'US', dialCode: '+1', flag: '🇺🇸' },
    { name: 'España', code: 'ES', dialCode: '+34', flag: '🇪🇸' },
    { name: 'Colombia', code: 'CO', dialCode: '+57', flag: '🇨🇴' },
    { name: 'Argentina', code: 'AR', dialCode: '+54', flag: '🇦🇷' },
    { name: 'Chile', code: 'CL', dialCode: '+56', flag: '🇨🇱' },
    { name: 'Perú', code: 'PE', dialCode: '+51', flag: '🇵🇪' },
    { name: 'Brasil', code: 'BR', dialCode: '+55', flag: '🇧🇷' },
    { name: 'Canadá', code: 'CA', dialCode: '+1', flag: '🇨🇦' },
    { name: 'Alemania', code: 'DE', dialCode: '+49', flag: '🇩🇪' },
    { name: 'Reino Unido', code: 'GB', dialCode: '+44', flag: '🇬🇧' },
    { name: 'Francia', code: 'FR', dialCode: '+33', flag: '🇫🇷' },
    { name: 'Italia', code: 'IT', dialCode: '+39', flag: '🇮🇹' },
    { name: 'Ecuador', code: 'EC', dialCode: '+593', flag: '🇪🇨' },
    { name: 'Venezuela', code: 'VE', dialCode: '+58', flag: '🇻🇪' },
    { name: 'Guatemala', code: 'GT', dialCode: '+502', flag: '🇬🇹' },
    { name: 'Costa Rica', code: 'CR', dialCode: '+506', flag: '🇨🇷' },
    { name: 'Panamá', code: 'PA', dialCode: '+507', flag: '🇵🇦' },
    { name: 'República Dominicana', code: 'DO', dialCode: '+1-809', flag: '🇩🇴' },
    { name: 'Uruguay', code: 'UY', dialCode: '+598', flag: '🇺🇾' },
    { name: 'Paraguay', code: 'PY', dialCode: '+595', flag: '🇵🇾' },
    { name: 'Bolivia', code: 'BO', dialCode: '+591', flag: '🇧🇴' },
    { name: 'El Salvador', code: 'SV', dialCode: '+503', flag: '🇸🇻' },
    { name: 'Honduras', code: 'HN', dialCode: '+504', flag: '🇭🇳' },
    { name: 'Nicaragua', code: 'NI', dialCode: '+505', flag: '🇳🇮' },
    { name: 'Puerto Rico', code: 'PR', dialCode: '+1-787', flag: '🇵🇷' },
    { name: 'Portugal', code: 'PT', dialCode: '+351', flag: '🇵🇹' },
    { name: 'Países Bajos', code: 'NL', dialCode: '+31', flag: '🇳🇱' },
    { name: 'Bélgica', code: 'BE', dialCode: '+32', flag: '🇧🇪' },
    { name: 'Suiza', code: 'CH', dialCode: '+41', flag: '🇨🇭' },
    { name: 'Suecia', code: 'SE', dialCode: '+46', flag: '🇸🇪' },
    { name: 'Noruega', code: 'NO', dialCode: '+47', flag: '🇳🇴' },
    { name: 'Dinamarca', code: 'DK', dialCode: '+45', flag: '🇩🇰' },
    { name: 'Polonia', code: 'PL', dialCode: '+48', flag: '🇵🇱' },
    { name: 'Austria', code: 'AT', dialCode: '+43', flag: '🇦🇹' },
    { name: 'Irlanda', code: 'IE', dialCode: '+353', flag: '🇮🇪' },
    { name: 'Australia', code: 'AU', dialCode: '+61', flag: '🇦🇺' },
    { name: 'Nueva Zelanda', code: 'NZ', dialCode: '+64', flag: '🇳🇿' },
    { name: 'Japón', code: 'JP', dialCode: '+81', flag: '🇯🇵' },
    { name: 'Corea del Sur', code: 'KR', dialCode: '+82', flag: '🇰🇷' },
    { name: 'China', code: 'CN', dialCode: '+86', flag: '🇨🇳' },
    { name: 'India', code: 'IN', dialCode: '+91', flag: '🇮🇳' },
    { name: 'Singapur', code: 'SG', dialCode: '+65', flag: '🇸🇬' },
    { name: 'Emiratos Árabes Unidos', code: 'AE', dialCode: '+971', flag: '🇦🇪' },
    { name: 'Arabia Saudita', code: 'SA', dialCode: '+966', flag: '🇸🇦' },
    { name: 'Israel', code: 'IL', dialCode: '+972', flag: '🇮🇱' },
    { name: 'Turquía', code: 'TR', dialCode: '+90', flag: '🇹🇷' },
    { name: 'Sudáfrica', code: 'ZA', dialCode: '+27', flag: '🇿🇦' },
    { name: 'Egipto', code: 'EG', dialCode: '+20', flag: '🇪🇬' },
    { name: 'Marruecos', code: 'MA', dialCode: '+212', flag: '🇲🇦' },
  ];

  readonly registerForm = this.fb.group(
    {
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      age: ['', [Validators.required, Validators.min(18), Validators.max(120)]],
      email: ['', [Validators.required, Validators.email]],
      countryCode: ['+52', [Validators.required]],
      phone: ['', [Validators.required, Validators.pattern(/^[0-9]{7,15}$/)]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
    },
    { validators: passwordMatchValidator }
  );

  get firstName() {
    return this.registerForm.get('firstName')!;
  }

  get lastName() {
    return this.registerForm.get('lastName')!;
  }

  get age() {
    return this.registerForm.get('age')!;
  }

  get email() {
    return this.registerForm.get('email')!;
  }

  get countryCode() {
    return this.registerForm.get('countryCode')!;
  }

  get phone() {
    return this.registerForm.get('phone')!;
  }

  get password() {
    return this.registerForm.get('password')!;
  }

  get confirmPassword() {
    return this.registerForm.get('confirmPassword')!;
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    const formVal = this.registerForm.getRawValue();

    this.authService
      .register({
        firstName: formVal.firstName || '',
        lastName: formVal.lastName || '',
        age: Number(formVal.age) || 18,
        email: formVal.email || '',
        countryCode: formVal.countryCode || '+52',
        phone: formVal.phone || '',
        password: formVal.password || '',
      })
      .subscribe({
        next: () => {
          this.isSubmitting.set(false);
          this.isSuccess.set(true);
        },
        error: (err: Error) => {
          this.isSubmitting.set(false);
          this.errorMessage.set(err.message);
        },
      });
  }
}

