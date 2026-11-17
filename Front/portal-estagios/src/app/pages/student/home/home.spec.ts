import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Home } from './home';

describe('Student home', () => {
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
      imports: [Home]
    });
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('loads the profile, opportunities and applications independently', () => {
    const fixture = TestBed.createComponent(Home);
    fixture.detectChanges();
    http.expectOne('http://localhost:8080/api/students/me').flush({ name: 'Celita Domingos', status: 'APPROVED' });
    http.expectOne('http://localhost:8080/api/students/jobs').flush([
      { id: 1, eligible: true, alreadyApplied: false, companyName: 'Empresa', title: 'Estágio' },
      { id: 2, eligible: true, alreadyApplied: true, companyName: 'Empresa', title: 'Estágio' }
    ]);
    http.expectOne('http://localhost:8080/api/students/applications').flush([]);
    fixture.detectChanges();
    expect(fixture.componentInstance.firstName()).toBe('Celita');
    expect(fixture.componentInstance.eligibleJobs()).toBe(1);
    expect(fixture.nativeElement.textContent).toContain('Perfil aprovado');
  });

  it('preserves available sections when loading jobs fails and allows retry', () => {
    const fixture = TestBed.createComponent(Home);
    fixture.detectChanges();
    http.expectOne('http://localhost:8080/api/students/me').flush({ name: 'Celita', status: 'PENDING_REVIEW' });
    http.expectOne('http://localhost:8080/api/students/jobs').flush({}, { status: 500, statusText: 'Error' });
    http.expectOne('http://localhost:8080/api/students/applications').flush([]);
    expect(fixture.componentInstance.jobsError()).toBe(true);
    expect(fixture.componentInstance.profile()?.name).toBe('Celita');
    fixture.componentInstance.loadJobs();
    http.expectOne('http://localhost:8080/api/students/jobs').flush([]);
    expect(fixture.componentInstance.jobsError()).toBe(false);
    expect(fixture.componentInstance.jobsLoading()).toBe(false);
  });

  it('orders recommendations by compatibility and excludes ineligible or applied jobs', () => {
    const fixture = TestBed.createComponent(Home);
    fixture.detectChanges();
    http.expectOne('http://localhost:8080/api/students/me').flush({
      name: 'Celita Domingos',
      course: 'Engenharia Informática',
      academicYear: 5,
      status: 'APPROVED'
    });
    http.expectOne('http://localhost:8080/api/students/jobs').flush([
      { id: 1, eligible: true, alreadyApplied: false, compatibilityScore: 68, recommendationReason: 'Correspondência parcial', companyName: 'Empresa A', title: 'Vaga A' },
      { id: 2, eligible: true, alreadyApplied: false, compatibilityScore: 92, recommendationReason: 'Compatibilidade elevada', companyName: 'Empresa B', title: 'Vaga B' },
      { id: 3, eligible: false, alreadyApplied: false, compatibilityScore: null, recommendationReason: null, companyName: 'Empresa C', title: 'Vaga C' },
      { id: 4, eligible: true, alreadyApplied: true, compatibilityScore: 100, recommendationReason: 'Compatibilidade elevada', companyName: 'Empresa D', title: 'Vaga D' }
    ]);
    http.expectOne('http://localhost:8080/api/students/applications').flush([]);

    fixture.detectChanges();

    expect(fixture.componentInstance.featuredJobs().map(job => job.id)).toEqual([2, 1]);
    expect(fixture.nativeElement.textContent).toContain('Vagas recomendadas para ti');
    expect(fixture.nativeElement.textContent).toContain('92%');
    expect(fixture.nativeElement.textContent).toContain('Engenharia Informática');
    expect(fixture.nativeElement.textContent).toContain('5.º ano');
  });
});
