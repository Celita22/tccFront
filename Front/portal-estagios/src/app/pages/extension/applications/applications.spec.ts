import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Applications } from './applications';

describe('Extension applications', () => {
  let http: HttpTestingController;
  const base = 'http://localhost:8080/api/extension/applications';
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [Applications], providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());
  it('loads, filters and counts real application states', () => {
    const fixture = TestBed.createComponent(Applications); fixture.detectChanges();
    http.expectOne(base).flush([
      { id: 1, studentName: 'Ana', companyName: 'Empresa', jobTitle: 'Estágio', status: 'ACCEPTED' },
      { id: 2, studentName: 'Paulo', companyName: 'Empresa', jobTitle: 'Estágio', status: 'INTERVIEW_SCHEDULED' }
    ]);
    const page = fixture.componentInstance;
    expect(page.accepted()).toBe(1); expect(page.interviews()).toBe(1);
    page.search.set('ana'); expect(page.filtered().length).toBe(1);
    page.status.set('SUBMITTED'); expect(page.filtered().length).toBe(0);
  });
  it('shows a retryable failure instead of an empty result', () => {
    const fixture = TestBed.createComponent(Applications); fixture.detectChanges();
    http.expectOne(base).flush({}, { status: 500, statusText: 'Error' });
    expect(fixture.componentInstance.error()).toBeTruthy();
    expect(fixture.componentInstance.loading()).toBe(false);
    fixture.componentInstance.load(); http.expectOne(base).flush([]);
    expect(fixture.componentInstance.error()).toBe('');
  });
});
