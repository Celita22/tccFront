import { TestBed } from '@angular/core/testing';

import { StudentApplicationService as StudentApplication } from './student-application';

describe('StudentApplication', () => {
  let service: StudentApplication;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(StudentApplication);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
