import { TestBed } from '@angular/core/testing';

import { CompanyValidation } from './company-validation';

describe('CompanyValidation', () => {
  let service: CompanyValidation;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CompanyValidation);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
