import { TestBed } from '@angular/core/testing';

import { CompanyJob } from './company-job';

describe('CompanyJob', () => {
  let service: CompanyJob;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CompanyJob);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
