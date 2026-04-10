import { Component, OnInit } from '@angular/core';
import { CommonService } from '../../services/common.service';
import { LoaderService } from '../../services/loader.service';
import { forkJoin } from 'rxjs/internal/observable/forkJoin';
import { Subscription } from 'rxjs';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { MenuItem, MessageService } from 'primeng/api';
import * as ExcelJS from 'exceljs';
import * as FileSaver from 'file-saver';

@Component({
  selector: 'app-attack-mitre',
  templateUrl: './attack-mitre.component.html',
  styleUrl: './attack-mitre.component.scss',
})
export class AttackMitreComponent implements OnInit {
  chartData = [];
  dialogService: any;
  popupData: any;
  associatedIPCounts: any;
  scanner: string = 'tenable';
  zoneId: number = 1;
  scannerId: number = 1;
  previousScanRefNumber: any;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  private _subscriptions: Subscription[] = [];
  isExpanded: boolean = false;
  tactics: any[] = [];
  pdfContent: any;
  display: boolean = false;
  downloadItems: MenuItem[] | undefined;

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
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
        label: 'Export to pdf',
        icon: 'pi pi-file',
        items: [
          {
            label: 'Exclude CVEs',
            icon: 'pi pi-file-excel excel-icon',
            command: () => this.exportToPdf(false),
          },
          {
            label: 'Include CVEs',
            icon: 'pi pi-file-excel excel-icon',
            command: () => this.exportToPdf(true),
          },
        ],
      },
    ];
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
        this.initializeAttackMitre();
        this.reportAttackTTP();
      }
    });
    this._subscriptions.push(zoneScannerSub);
  }

  initializeAttackMitre() {
    this.loaderService.show();
    forkJoin([
      this.commonService.commonApiMethod('assetUrl', 'GET', 'attackChartData', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      }),
      this.commonService.commonApiMethod('assetUrl', 'GET', 'attackIPCount', {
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
  }

  //-----Old pdf which creates 100s mb file
  // downloadPDF(): void {
  //   this.loaderService.show();
  //   const content = document.getElementById('contentToExport');
  //   if (content) {
  //     html2canvas(content, {
  //       scale: 2,
  //       scrollX: 0,
  //       scrollY: -window.scrollY,
  //       useCORS: true,
  //     })
  //       .then((canvas) => {
  //         const imgData = canvas.toDataURL('image/png');
  //         const pdf = new jsPDF('p', 'mm', 'a4');

  //         const pdfWidth = 210;
  //         const pdfHeight = 297;
  //         const imgWidth = pdfWidth;
  //         const imgHeight = (canvas.height * pdfWidth) / canvas.width;

  //         let heightLeft = imgHeight;
  //         let position = 0;

  //         pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
  //         heightLeft -= pdfHeight;

  //         while (heightLeft > 0) {
  //           position = position - pdfHeight;
  //           pdf.addPage();
  //           pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
  //           heightLeft -= pdfHeight;
  //         }

  //         pdf.save('Attack-Mitre.pdf');
  //         this.loaderService.hide();
  //         this.display = false;
  //       })
  //       .catch((err) => {
  //         this.loaderService.hide();
  //         this.display = false;
  //       });
  //   } else {
  //     this.loaderService.hide();
  //     this.display = false;
  //   }
  // }

  async exportToPdf(includeCveDetails = true) {
    const doc = new jsPDF();

    // Define columns based on includeCveDetails
    const columns = includeCveDetails
      ? [
          { header: 'IP Address', dataKey: 'ipAddress' },
          { header: 'Technique ID', dataKey: 'techniqueID' },
          { header: 'Technique Name', dataKey: 'techniqueName' },
          { header: 'Tactic', dataKey: 'tacticName' },
          { header: 'CVE ID', dataKey: 'cveId' },
        ]
      : [
          { header: 'IP Address', dataKey: 'ipAddress' },
          { header: 'Technique ID', dataKey: 'techniqueID' },
          { header: 'Technique Name', dataKey: 'techniqueName' },
          { header: 'Tactic', dataKey: 'tacticName' },
        ];

    // Collect data in the same hierarchical way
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
        collectData(child);
      }
    };

    // Collect data from all tactics (assuming this.tactics exists)
    for (const tactic of this.tactics) {
      collectData(tactic);
    }

    // Flatten data for the table and track spans for merges
    const tableRows: any[] = [];
    const ipRowSpans: { [ip: string]: { start: number; count: number } } = {};
    const tacticRowSpans: { [key: string]: { start: number; count: number } } =
      {};
    let currentRowIndex = 0;

    for (const [ipAddress, tacticMap] of ipMap.entries()) {
      const ipStartRow = currentRowIndex;
      let ipRowCount = 0;

      for (const [tacticName, rows] of tacticMap.entries()) {
        const tacticStartRow = currentRowIndex;
        const tacticRowCount = rows.length;

        for (const row of rows) {
          tableRows.push(row);
          currentRowIndex++;
        }

        // Track tactic span (merged rows)
        tacticRowSpans[`${ipAddress}-${tacticName}`] = {
          start: tacticStartRow,
          count: tacticRowCount,
        };

        ipRowCount += tacticRowCount;
      }

      // Track ip span (merged rows)
      ipRowSpans[ipAddress] = { start: ipStartRow, count: ipRowCount };
    }

    // Generate the table with autoTable, mimicking merged cells by hiding duplicates
    autoTable(doc, {
      head: [columns.map((col) => col.header)],
      body: tableRows,
      columns: columns,
      styles: {
        fontSize: 8,
        cellPadding: 3,
        valign: 'middle',
        lineWidth: 0.1, // border line width
        lineColor: [0, 0, 0],
      },
      didParseCell: (data: any) => {
        const rowIndex = data.row.index;
        const columnIndex = data.column.index;
        const columnKey = columns[columnIndex].dataKey;

        if (columnKey === 'ipAddress') {
          const ipValue = data.cell.text[0];
          const spanInfo = ipRowSpans[ipValue];
          if (spanInfo) {
            if (rowIndex === spanInfo.start) {
              data.cell.styles.valign = 'top';
              // Rowspan not supported in autoTable, so just keep first visible
            } else if (
              rowIndex > spanInfo.start &&
              rowIndex < spanInfo.start + spanInfo.count
            ) {
              data.cell.styles.display = 'none'; // Hide repeated IP cells for vertical merge illusion
            }
          }
        }

        if (columnKey === 'tacticName') {
          // Use ipAddress + tacticName as key to find span
          const ipValue = data.row.raw.ipAddress;
          const tacticValue = data.cell.text[0];
          const key = `${ipValue}-${tacticValue}`;
          const spanInfo = tacticRowSpans[key];
          if (spanInfo) {
            if (rowIndex === spanInfo.start) {
              data.cell.styles.valign = 'top';
            } else if (
              rowIndex > spanInfo.start &&
              rowIndex < spanInfo.start + spanInfo.count
            ) {
              data.cell.styles.display = 'none'; // Hide repeated Tactic cells
            }
          }
        }
      },
      headStyles: {
        fillColor: [30, 30, 30],
        textColor: 255,
        fontStyle: 'bold',
        lineWidth: 0.1,
        lineColor: [0, 0, 0],
      },
      // Remove alternateRowStyles entirely
      margin: { top: 20 },
    });

    doc.save('mitre-techniques.pdf');
  }

  async exportToExcel(includeCveDetails = false) {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('MITRE Techniques');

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
        collectData(child);
      }
    };

    for (const tactic of this.tactics) {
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
    FileSaver.saveAs(new Blob([buffer]), 'mitre-techniques.xlsx');
  }

  reportAttackTTP() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'attackReport', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.tactics = res.payload;
          this.tactics.forEach((tactic) => {
            tactic.technique?.forEach(
              (technique: {
                techniqueName: any;
                ipData: any[];
                child: any[];
              }) => {
                technique.ipData?.forEach((ip) => {});
                if (technique.child?.length > 0) {
                  technique.child.forEach((child) => {
                    child.ipData?.forEach((ip: { ipAddress: any }) => {});
                  });
                }
              }
            );
          });
        },
        (err: any) => {
          this.tactics = [];
        }
      );
  }

  expand() {
    this.isExpanded = !this.isExpanded;
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }

  downloadpage() {
    this.commonService.downloadImage('mitreattack1');
  }
}
