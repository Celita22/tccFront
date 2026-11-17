import { TestBed } from '@angular/core/testing';

import { StudentJobService as StudentJob } from './student-job';

describe('StudentJob', () => {
  let service: StudentJob;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(StudentJob);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
