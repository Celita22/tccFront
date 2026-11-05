import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CompanySidebar } from '../../components/company/company-sidebar/company-sidebar';
import { CompanyHeader } from '../../components/company/company-header/company-header';
@Component({
    selector:'app-company-layout',
    imports:[RouterOutlet,CompanySidebar,CompanyHeader],
    templateUrl:'./company-layout.html',
    styleUrl:'./company-layout.css'})
export class CompanyLayout {}
