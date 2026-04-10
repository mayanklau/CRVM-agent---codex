import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgPrimeModule } from './app.ngprime.module';
import { NgxBarcode6 } from 'ngx-barcode6';
import { QRCodeModule } from 'angularx-qrcode';
// import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { NgxEchartsModule } from 'ngx-echarts';

@NgModule({
  imports: [
    NgxBarcode6,
    QRCodeModule,
    //  NgxDaterangepickerMd.forRoot()
    NgxEchartsModule.forRoot({
      echarts: () => import('echarts'),
    }),
  ],
  exports: [
    NgPrimeModule,
    FormsModule,
    NgxBarcode6,
    QRCodeModule,
    ReactiveFormsModule,
    // NgxDaterangepickerMd,
    NgxEchartsModule,
  ],
})
export class AppCommonModule {}
