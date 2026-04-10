import { LoaderService } from '../../services/loader.service';
import { Component, OnInit, ElementRef, Input } from '@angular/core';
import { CommonService } from '../../services/common.service';
import { DialogService } from 'primeng/dynamicdialog';
import { DefenceDetailPopupComponent } from '../defence-detail-popup/defence-detail-popup.component';
import { MenuItem, MessageService } from 'primeng/api';
import { filter } from 'rxjs/operators';
import { Router, NavigationEnd } from '@angular/router';
import { forkJoin, Subscription } from 'rxjs';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import * as ExcelJS from 'exceljs';
import * as FileSaver from 'file-saver';
@Component({
  selector: 'app-defence-mitre',
  templateUrl: './defence-mitre.component.html',
  styleUrl: './defence-mitre.component.scss',
})
export class DefenceMitreComponent implements OnInit {
  chartData = [];
  detailsData = [];
  @Input() showSearchResults: boolean = false;
  @Input() associatedIPCounts: { [techniqueId: string]: number } = {};
  searchResults: any[] = [];
  popupData: any[] = [];
  searchQuery: string = '';
  searchCompleted: boolean = false;
  items: any;
  mindMapElement!: ElementRef;
  ransomData: any;
  data: any;
  totalRecords: any;
  TTPdata: any;
  activeItem: any;
  filteredItems: any[] = [];
  tech_name: any[] = [];
  tech_cves: any[] = [];
  scanner: string = 'tenable';
  zoneId: number = 1;
  scannerId: number = 1;
  previousScanRefNumber: any;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  downloadItems: any;
  reportData: any;

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    public dialogService: DialogService,
    private router: Router,
    private messageService: MessageService
  ) {}

  private _subscriptions: Subscription[] = [];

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
        this.intializeDefenceMitre();
      }
    });
    this._subscriptions.push(zoneScannerSub);

    this.downloadItems = [
      {
        label: 'Export to Excel',
        icon: 'pi pi-file-excel excel-icon',
        items: [
          {
            label: 'Exclude CVEs',
            icon: 'pi pi-file-excel excel-icon',
            command: () => this.exportToExcel(false),
          },
          {
            label: 'Include CVEs',
            icon: 'pi pi-file-excel excel-icon',
            command: () => this.exportToExcel(true),
          },
        ],
      },
      {
        label: 'Export pdf image',
        icon: 'pi pi-file',
        command: () => this.downloadPDF(),
      },
    ];
  }

  intializeDefenceMitre() {
    forkJoin([
      this.commonService.commonApiMethod('assetUrl', 'GET', 'defendChartData', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      }),
      this.commonService.commonApiMethod('assetUrl', 'GET', 'defendIpCount', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      }),
    ]).subscribe(
      ([chartData, ipCount]) => {
        this.chartData = chartData.payload;
        this.associatedIPCounts = ipCount?.payload[0];
        this.loaderService.hide();
      },
      (error) => {
        this.loaderService.hide();
      }
    );
    this.getChartData();
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => {
        this.searchCompleted = false;
      });
  }

  onActiveItemChange(event: MenuItem) {
    this.activeItem = event;
  }

  goBack() {
    this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
      this.router.navigate(['/cytwin/defence']);
    });
  }

  getChartData() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'defendReport', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.reportData = res?.payload;
          this.loaderService.hide();
        },
        (err) => {
          this.loaderService.hide();
        }
      );
  }

  async exportToExcel(includeCveDetails = false) {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Defend MITRE Techniques');

    worksheet.columns = includeCveDetails
      ? [
          { header: 'IP Address', key: 'ipAddress', width: 20 },
          { header: 'Technique ID', key: 'techniqueID', width: 20 },
          { header: 'Technique Name', key: 'techniqueName', width: 40 },
          { header: 'Tactic', key: 'tacticName', width: 20 },
          { header: 'CVE ID', key: 'cveId', width: 50 },
        ]
      : [
          { header: 'IP Address', key: 'ipAddress', width: 20 },
          { header: 'Technique ID', key: 'techniqueID', width: 20 },
          { header: 'Technique Name', key: 'techniqueName', width: 40 },
          { header: 'Tactic', key: 'tacticName', width: 20 },
        ];

    const ipMap = new Map<string, Map<string, any[]>>();

    const collectData = (node: any) => {
      for (const ipEntry of node.ipData || []) {
        const tacticMap =
          ipMap.get(ipEntry.ipAddress) || new Map<string, any[]>();

        const row = includeCveDetails
          ? {
              ipAddress: ipEntry.ipAddress,
              techniqueID: node.techniqueID,
              techniqueName: node.techniqueName,
              tacticName: node.tacticName,
              cveId: ipEntry.cveIds ? ipEntry.cveIds.join(', ') : '',
            }
          : {
              ipAddress: ipEntry.ipAddress,
              techniqueID: node.techniqueID,
              techniqueName: node.techniqueName,
              tacticName: node.tacticName,
            };

        const rows = tacticMap.get(node.tacticName) || [];
        rows.push(row);
        tacticMap.set(node.tacticName, rows);
        ipMap.set(ipEntry.ipAddress, tacticMap);
      }

      for (const child of node.child || []) {
        console.log(node, '---node');
        collectData(child);
      }
    };

    for (const tactic of this.reportData) {
      collectData(tactic);
    }

    let currentRowIndex = 2;

    for (const [ipAddress, tacticMap] of ipMap.entries()) {
      const ipStartRow = currentRowIndex;
      let ipRowCount = 0;

      for (const [tacticName, rows] of tacticMap.entries()) {
        const tacticStartRow = currentRowIndex;
        const tacticRowCount = rows.length;

        for (const row of rows) {
          worksheet.addRow(row);
          currentRowIndex++;
        }

        if (tacticRowCount > 1) {
          worksheet.mergeCells(`D${tacticStartRow}:D${currentRowIndex - 1}`);
        }

        ipRowCount += tacticRowCount;
      }

      if (ipRowCount > 1) {
        const mergeRange = `A${ipStartRow}:A${currentRowIndex - 1}`;
        worksheet.mergeCells(mergeRange);
        worksheet.getCell(`A${ipStartRow}`).alignment = {
          vertical: 'top',
          horizontal: 'left',
        };
      }
    }

    const headerRow = worksheet.getRow(1);
    headerRow.font = { bold: true };
    worksheet.autoFilter = {
      from: { row: 1, column: 1 },
      to: { row: 1, column: worksheet.columnCount },
    };

    const buffer = await workbook.xlsx.writeBuffer();
    FileSaver.saveAs(new Blob([buffer]), 'defend-mitre-techniques.xlsx');
  }

  isChildAvailable(data: []): boolean {
    return data?.length ? true : false;
  }

  getIPAssociatedCount(id: string) {
    return this.associatedIPCounts[id];
  }

  getDefenceDetails(techniqueID: any) {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'defendDetailsByTechniqueId', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        defendtechniqueid: techniqueID,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.popupData = res.payload;
          this.dialogService.open(DefenceDetailPopupComponent, {
            header: `Defend TTP Details  Technique ID: ${techniqueID}`,
            data: {
              type: 'defenceDetails',
              details: this.popupData,
            },
            width: '75vw',
            contentStyle: { overflow: 'auto' },
            breakpoints: {
              '960px': '75vw',
              '640px': '90vw',
            },
          });
        },
        (error) => {
          this.loaderService.hide();
          console.error('Error fetching defence details:', error);
        }
      );
  }
  downloadPDF(): void {
    this.messageService.add({
      key: 'downloadToast',
      severity: 'info',
      summary: 'Processing',
      detail: 'Generating combined PDF, please wait...',
    });

    const pdf = new jsPDF('p', 'mm', 'a4');

    const addDivToPDF = (divId: string, pageIndex: number) => {
      const data = document.getElementById(divId);
      if (data) {
        html2canvas(data, {
          scrollX: 0,
          scrollY: -window.scrollY,
          useCORS: true,
        })
          .then((canvas) => {
            const imgData = canvas.toDataURL('image/png');
            const pdfWidth = 210;
            const pdfHeight = 297;
            const imgWidth = canvas.width;
            const imgHeight = canvas.height;
            const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
            const imgScaledWidth = imgWidth * ratio;
            const imgScaledHeight = imgHeight * ratio;
            const xOffset = (pdfWidth - imgScaledWidth) / 2;
            const yOffset = (pdfHeight - imgScaledHeight) / 2;

            if (pageIndex > 0) pdf.addPage();
            pdf.addImage(
              imgData,
              'PNG',
              xOffset,
              yOffset,
              imgScaledWidth,
              imgScaledHeight
            );

            if (pageIndex === 2) {
              pdf.save('Combined-Asset-Details.pdf');
              this.messageService.add({
                key: 'downloadToast',
                severity: 'success',
                summary: 'Success',
                detail: 'PDF generated successfully!',
              });
            }
          })
          .catch((err) => {
            this.messageService.add({
              key: 'downloadToast',
              severity: 'error',
              summary: 'Error',
              detail: 'Failed to generate PDF. Please try again.',
            });
          });
      } else {
        this.messageService.add({
          key: 'downloadToast',
          severity: 'warn',
          summary: 'Warning',
          detail: `Content "${divId}" not found for export.`,
        });
      }
    };

    addDivToPDF('DM1', 0);
    setTimeout(() => addDivToPDF('DM2', 1), 500);
    setTimeout(() => addDivToPDF('DM3', 2), 1000);
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
