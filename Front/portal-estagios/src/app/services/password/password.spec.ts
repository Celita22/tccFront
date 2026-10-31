import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { PasswordService as Password } from './password';

describe('Password', () => {
  let service: Password;

  beforeEach(() => {
    TestBed.configureTestingModule({providers:[provideHttpClient(),provideHttpClientTesting()]});
    service = TestBed.inject(Password);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
