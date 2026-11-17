import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Jobs } from './jobs';
import { ExtensionJob } from '../../../models/extension/extension-management';

describe('Extension jobs', () => {
  let http: HttpTestingController;
  const base = 'http://localhost:8080/api/extension/jobs';
  const pending = { id: 1, title: 'Estágio de informática', companyName: 'Empresa A', status: 'PENDING_REVIEW' } as ExtensionJob;
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [Jobs], providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());
  function setup() {
    const fixture = TestBed.createComponent(Jobs);
    fixture.detectChanges();
    http.expectOne(base).flush([pending, { ...pending, id: 2, status: 'PUBLISHED' }]);
    return fixture.componentInstance;
  }
  it('filters by status and search and shows published counts', () => {
    const page = setup();
    expect(page.pending()).toBe(1);
    expect(page.published()).toBe(1);
    expect(page.filtered().length).toBe(1);
    page.search.set('outra empresa');
    expect(page.filtered().length).toBe(0);
    page.search.set('informática'); page.status.set('');
    expect(page.filtered().length).toBe(2);
  });
  it('requires a reason before rejecting and preserves the selection on error', () => {
    const page = setup(); page.selected.set(pending); page.action = 'reject'; page.reason = '  ';
    page.decide(); http.expectNone(base + '/1/reject');
    expect(page.detailError()).toContain('motivo');
    page.reason = 'Prazo inválido'; page.decide();
    const request = http.expectOne(base + '/1/reject');
    expect(request.request.body).toEqual({ reason: 'Prazo inválido' });
    request.flush({ detail: 'Já foi analisada.' }, { status: 409, statusText: 'Conflict' });
    expect(page.busy()).toBe(false);
    expect(page.selected()?.id).toBe(1);
    expect(page.detailError()).toBe('Já foi analisada.');
  });
  it('publishes a pending job, updates counters and reloads its history', () => {
    const page = setup(); page.selected.set(pending); page.decide();
    const request = http.expectOne(base + '/1/approve');
    expect(request.request.method).toBe('PATCH');
    request.flush({ ...pending, status: 'PUBLISHED' });
    http.expectOne(base + '/1/history').flush([]);
    expect(page.pending()).toBe(0);
    expect(page.selected()?.status).toBe('PUBLISHED');
    page.decide(); http.expectNone(base + '/1/approve');
  });
});
