import { Component } from '@angular/core';
import { forkJoin, Subscription } from 'rxjs';
import { CommonService } from '../../services/common.service';
import { LoaderService } from '../../services/loader.service';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { Message, MessageService } from 'primeng/api';
@Component({
  selector: 'app-atlas-mitre',
  templateUrl: './atlas-mitre.component.html',
  styleUrl: './atlas-mitre.component.scss'
})
export class AtlasMitreComponent {
  chartData = [];
  techniquename!: any;
  dialogService: any;
  popupData: any;
  associatedIPCounts: any;
  TechData = [];
  zoneId: number = 1;
  scannerId: number = 1;
  previousScanRefNumber: any;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  private _subscriptions: Subscription[] = [];

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    let zoneScannerSub = this.commonService.currentZone.subscribe((zoneId) => {
      this.zoneId = zoneId;
      this.scannerId = Number(this.commonService.currentScanner);
      const newScanRefNumber = Number(this.commonService.currentRefNumber);
      if (
        newScanRefNumber !== this.previousScanRefNumber ||
        this.zoneId !== this.previousZoneId ||
        this.scannerId !== this.previousScannerId
      ) {
        this.previousScanRefNumber = newScanRefNumber;
        this.previousZoneId = this.zoneId;
        this.previousScannerId = this.scannerId;
        this.AtlasMatrix();
      }
    });
    this._subscriptions.push(zoneScannerSub);
  }

  AtlasMatrix(){
    this.loaderService.show();
      this.commonService.commonApiMethod('assetUrl', 'GET', 'atlasChartData', {zoneId: this.zoneId, scannerId: this.scannerId}).subscribe(
      (chartData) => {
        this.chartData = chartData?.payload;
        this.loaderService.hide();
      },
      (error) => {
        this.loaderService.hide();
      }
    );
  }
  
  downloadAMPDF(): void {
    this.messageService.add({ key: 'downloadToast', severity: 'info', summary: 'Processing', detail: 'Generating AM PDF, please wait...' });
  
    const pdf = new jsPDF('p', 'mm', 'a4');
  
    const addDivToPDF = (divId: string, pageIndex: number) => {
      const data = document.getElementById(divId);
      if (data) {
        html2canvas(data, {
          scrollX: 0,
          scrollY: -window.scrollY,
          useCORS: true,
          scale: 2, // Increase resolution for better clarity
        }).then((canvas) => {
          const imgData = canvas.toDataURL('image/png');
          const pdfWidth = 210;
          const pdfHeight = 297;
          const imgWidth = canvas.width / 2; // Account for the scale
          const imgHeight = canvas.height / 2; // Account for the scale
          const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
          const imgScaledWidth = imgWidth * ratio;
          const imgScaledHeight = imgHeight * ratio;
          const xOffset = (pdfWidth - imgScaledWidth) / 2;
          const yOffset = (pdfHeight - imgScaledHeight) / 2;
  
          if (pageIndex > 0) pdf.addPage();
          pdf.addImage(imgData, 'PNG', xOffset, yOffset, imgScaledWidth, imgScaledHeight);
  
          if (pageIndex === 1) {
            pdf.save('Combined-AM-Details.pdf');
            this.messageService.add({ key: 'downloadToast', severity: 'success', summary: 'Success', detail: 'AM PDF generated successfully!' });
          }
        }).catch((err) => {
     
          this.messageService.add({ key: 'downloadToast', severity: 'error', summary: 'Error', detail: 'Failed to generate AM PDF. Please try again.' });
        });
      } else {

        this.messageService.add({ key: 'downloadToast', severity: 'warn', summary: 'Warning', detail: `Content "${divId}" not found for export.` });
      }
    };
  
    addDivToPDF('AM1', 0);
    setTimeout(() => addDivToPDF('AM2', 1), 500);
  }
  
  
  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }

}
