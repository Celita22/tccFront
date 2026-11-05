import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ExtensionSidebar } from '../../components/extension/extension-sidebar/extension-sidebar';
import { ExtensionHeader } from '../../components/extension/extension-header/extension-header';

@Component({
    selector:'app-extension-layout',
    imports:[RouterOutlet,ExtensionSidebar,ExtensionHeader],
    templateUrl:'./extension-layout.html',
    styleUrl:'./extension-layout.css'})
export class ExtensionLayout {}
