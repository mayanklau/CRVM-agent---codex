import { Component, OnInit } from '@angular/core';
import { CommonService } from '../../services/common.service';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { LoaderService } from '../../services/loader.service';
import { ThemeService } from '../../services/theme.service';
// import { ExploitDetailsPopupComponent } from '../comp-dashboard/exploit-details-popup/exploit-details-popup.component';
import { DialogService } from 'primeng/dynamicdialog';
// import { IpDetailGraphComponent } from '../ip-detail-graph/ip-detail-graph.component';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

@Component({
  selector: 'app-attack-landscape',
  templateUrl: './attack-landscape.component.html',
  styleUrl: './attack-landscape.component.scss',
})
export class AttackLandscapeComponent implements OnInit {
  pieoptions: any;
  riData: any;
  data: any;
  attackSurf: any[] = [];
  assetVuln: any[] = [];
  threatAsset: any[] = [];
  threat: any[] = [];
  zoneId: number = 1;
  scannerId: number = 1;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  lightTheme: boolean = false;
  riskData!: {
    labels: string[];
    datasets: {
      data: any[];
      backgroundColor: string[];
      hoverBackgroundColor: string[];
      borderColor: string[];
      borderWidth: number;
    }[];
  };
  previousScanRefNumber: any;
  compromisabilityData: any;
  pageNumber: number = 1;
  pageSize: number = 30;

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    private themeSeverice: ThemeService,
    public dialogService: DialogService
  ) {
    this.data = {
      labels: ['Logs', 'Files', 'Metrics', 'Traces', 'Thresholds'],
      datasets: [
        {
          data: [16.3, 16.3, 29.1, 7.5, 30.7],
          backgroundColor: [
            '#413F42',
            '#7F8487',
            '#FCC314',
            '#FFDD67',
            '#928E85',
          ],
          borderColor: ['transparent'],
        },
      ],
    };
    this.pieoptions = {
      plugins: {
        legend: {
          position: 'right',
          labels: {
            usePointStyle: true,
            font: {
              size: 9,
            },
            color: '#a1a1aa',
          },
          color: '#a1a1aa',
        },
      },
    };
  }
  private _subscriptions: Subscription[] = [];

  ngOnInit() {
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
        this.attackLandscape();
      }
    });
    this._subscriptions.push(zoneScannerSub);
    this.themeSeverice.themeSubject.subscribe((res: any) => {
      this.lightTheme = res === 'light-theme';
    });
    this.attackLandscape();
  }

  attackLandscape() {
    this.getRiskData();
    this.attackSurface();
    this.assetVulnerability();
    this.activeThreat();
    this.assetThreat();
    this.getTrendingVulnerabilities();
  }

  getRiskData() {
    this.loaderService.show();
    this.commonService
      .commonHttpMethod('GET', 'riskData', true, {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.riData = res.payload[0];
          console.log(this.riData);
          this.riskData = {
            labels: [
              `Logs: ${this.riData.Logs}`,
              `Files:  ${this.riData.Files}`,
              `Metrics:  ${this.riData.Metrics}`,
              `Traces:  ${this.riData.Traces}`,
              `thresholds:  ${this.riData.Thresholds}`,
            ],
            datasets: [
              {
                data: [
                  this.riData.Logs,
                  this.riData.Files,
                  this.riData.Metrics,
                  this.riData.Traces,
                  this.riData.Thresholds,
                ],
                backgroundColor: [
                  '#413F42',
                  '#7F8487',
                  '#FCC314',
                  '#FFDD67',
                  '#3498db',
                ],
                hoverBackgroundColor: [
                  '#413F42',
                  '#7F8487',
                  '#FCC314',
                  '#FFDD67',
                  '#3498db',
                ],
                borderColor: ['rgb(233, 233, 233)'],
                borderWidth: 0,
              },
            ],
          };
          this.loaderService.hide();
        },
        (err: any) => {
          this.loaderService.hide();
        }
      );
  }

  attackSurface() {
    this.loaderService.show();
    this.commonService
      .commonHttpMethod('GET', 'attackSurface', false, {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.attackSurf = res.payload;
        },
        (err) => {
          this.loaderService.hide();
        }
      );
  }

  assetVulnerability() {
    this.loaderService.show();
    this.commonService
      .commonHttpMethod('GET', 'assetVulnerability', false, {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        severity: 'critical',
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.assetVuln = res.payload;
        },
        (err) => {
          this.loaderService.hide();
          this.assetVuln = [];
        }
      );
  }

  activeThreat() {
    this.loaderService.show();
    this.commonService
      .commonHttpMethod('GET', 'activeThreat', false, {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.threat = res.payload;
        },
        (err) => {
          this.loaderService.hide();
        }
      );
  }

  assetThreat() {
    this.loaderService.show();
    this.commonService
      .commonHttpMethod('GET', 'assetThreat', false, {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.threatAsset = res.payload;
        },
        (err) => {
          this.loaderService.hide();
        }
      );
  }

  getTrendingVulnerabilities() {
    this.loaderService.show();
    this.commonService
      .commonHttpMethod('GET', 'trendingVulnerabilities', false, {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res) => {
          this.compromisabilityData = res.payload;
          this.loaderService.hide();
          console.log(res);
        },
        (error) => {
          this.loaderService.hide();
        }
      );
  }

  downloadPDF(): void {
    const data = document.getElementById('contentToExport'); // Element containing the content to export
  
    if (data) {
      const activeThreatCards = document.querySelectorAll<HTMLElement>('.active-threat-card1');

      const originalStyles: { element: HTMLElement; overflow: string; maxHeight: string }[] = [];

      activeThreatCards.forEach((card) => {
        originalStyles.push({
          element: card,
          overflow: card.style.overflowY,
          maxHeight: card.style.maxHeight,
        });
  
        card.style.overflowY = 'visible';
        card.style.maxHeight = '45vh';
      });
  
      // Generate the PDF
      html2canvas(data, {
        scrollX: 0,
        scrollY: -window.scrollY,
        useCORS: true,
      }).then((canvas) => {
        // Restore the original styles
        originalStyles.forEach(({ element, overflow, maxHeight }) => {
          element.style.overflowY = overflow;
          element.style.maxHeight = maxHeight;
        });
  
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4'); // A4 size PDF
  
        const imgWidth = 210; // Width of the PDF page in mm
        const imgHeight = (canvas.height * imgWidth) / canvas.width; // Calculate height to maintain aspect ratio
  
        let heightLeft = imgHeight;
        let position = 0;
  
        // First page
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= 290;
  
        // Add additional pages if content overflows
        while (heightLeft > 0) {
          position = heightLeft - imgHeight;
          pdf.addPage();
          pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
          heightLeft -= 290;
        }
  
        // Save the PDF
        pdf.save('Attack-Landscape.pdf');
      });
    } else {
      console.error('Element with id "contentToExport" not found.');
    }
  }

  showExploitpopup(cveId: string) {
    // this.dialogService.open(ExploitDetailsPopupComponent, {
    //   header: 'Exploit Code Details',
    //   style: { width: '50vw' },
    //   data: { cveId, zoneId: this.zoneId, scannerId: this.scannerId },
    // });
  }

  showIpDetailpopup(ip: string) {
    // this.dialogService.open(IpDetailGraphComponent, {
    //   header: `Attack Knowledge Graph - ${ip}`,
    //   // style: { width: '20vw' },
    //   data: { ip, zoneId: this.zoneId, scannerId: this.scannerId },
    // });
  }
}
