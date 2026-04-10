import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
//directives
import {
  RbacDeleteDirective,
  RbacReadDirective,
  RbacWriteDirective,
} from './directives/rbac.directive';
//pipes
import {
  RemoveWhitespacePipe,
  TitleFormatPipe,
  DurationFormatPipe,
  FormatNumberShortPipe,
  SlugifyPipe,
} from './pipes/custom-pipes.pipe';
//components
import { ErrorComponent } from './components/error/error.component';
import { UnauthorizedComponent } from './components/unauthorized/unauthorized.component';
import { CustomButtonComponent } from './components/custom-button/custom-button.component';


@NgModule({
  declarations: [
    RbacReadDirective,
    RbacWriteDirective,
    RbacDeleteDirective,
    RemoveWhitespacePipe,
    TitleFormatPipe,
    DurationFormatPipe,
    FormatNumberShortPipe,
    SlugifyPipe,
    ErrorComponent,
    UnauthorizedComponent,
    CustomButtonComponent,
  ],
  imports: [CommonModule],
  exports: [
    ErrorComponent,
    UnauthorizedComponent,
    RbacReadDirective,
    RbacWriteDirective,
    RbacDeleteDirective,
    RemoveWhitespacePipe,
    FormatNumberShortPipe,
    SlugifyPipe,
    TitleFormatPipe,
    DurationFormatPipe,
    CustomButtonComponent,
  ],
})
export class SharedModule {}
