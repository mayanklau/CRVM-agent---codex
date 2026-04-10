import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { LoaderService } from '../../services/loader.service';
import { CommonService } from '../../services/common.service';
import { Subscription } from 'rxjs';
import { IpDetailGraphComponent } from '../attack-visibility/ip-detail-graph/ip-detail-graph.component';
import { DialogService } from 'primeng/dynamicdialog';
import ForceGraph, { GraphData, NodeObject } from 'force-graph';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

@Component({
  selector: 'app-compromisability-list',
  templateUrl: './compromisability-list.component.html',
  styleUrl: './compromisability-list.component.scss',
})
export class CompromisabilityListComponent {
  attackList: any[] = [];
  zoneId: number = 1;
  scannerId: number = 1;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  previousScanRefNumber: any;
  loading: boolean = false;
  attackTechniqueDetails: any; 
  defendTechniqueDetails: any;
  showAttackSidebar: boolean = false;
  showDefendSidebar: boolean = false;

  showMoreBox: boolean = false;

  private _subscriptions: Subscription[] = [];
  pageNumber = 1;
  pageSize = 20;
  totalRecords: any;
  globalMttc: any;

  constructor(
    private http: HttpClient,
    private commonService: CommonService,
    private loaderService: LoaderService,
    public dialogService: DialogService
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
        this.getList();
      }
    });
    this._subscriptions.push(zoneScannerSub);
    this.getGlobalMttc();
  }

  getList(): void {
    if (this.loading) return;
    this.loading = true;
    this.commonService
      .commonApiMethod('assetUrl', 'GET', `attackDefendList`, {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe(
        (res: any) => {
          if (this.pageNumber === 1) {
            this.attackList = res.payload;
          } else {
            this.attackList = [...this.attackList, ...res.payload];
          }

          this.attackList = this.attackList.map((item: any) => {
            if(item.MTTCDays !== undefined ){
              item.MTTCDays = this.convertHoursToHHMMSS(item.MTTCDays);
            }
            if(item.MTTR !== undefined){
              item.MTTR = this.convertHoursToHHMMSS(item.MTTR);
            }
            return item;
          })

          this.totalRecords = res.netCount;
          this.getGraph();
          this.loading = false;
        },
        (err: any) => {
          this.loaderService.hide();
          this.loading = false;
        }
      );
  }
  
  getAttackIdDetails(techniqueId: any): void {
    this.attackTechniqueDetails = [];
    this.commonService
      .commonApiMethod('assetUrl', 'GET', `attackIdDetails`, {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        attacktechniqueid: techniqueId,
      })
      .subscribe(
        (response) => {
          if (response.success === 'True' && Array.isArray(response.payload) && response.payload.length > 0) {
            this.attackTechniqueDetails = response.payload; 
            this.showAttackSidebar = true;
          }
        },
        (error) => {
          this.loaderService.hide();
        }
      );
  } 

  getDefendIdDetails(defendId: any): void {
    this.defendTechniqueDetails = [];

    this.commonService
      .commonApiMethod('assetUrl', 'GET', `defendDetailsByTechniqueId`, {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        defendtechniqueid: defendId,
      })
      .subscribe(
        (response) => {
          if (response.success === 'True' && Array.isArray(response.payload) && response.payload.length > 0) {
            const groupedData = response.payload.reduce((acc: any, curr: any) => {
              const existing = acc.find((item: any) => item.defendTechniqueID === curr.defendTechniqueID);
              if (existing) {
                if (!existing.defendArtifactName.includes(curr.defendArtifactName)) {
                  existing.defendArtifactName.push(curr.defendArtifactName);
                }
                if (!existing.defendArtifactRelationship.includes(curr.defendArtifactRelationship)) {
                  existing.defendArtifactRelationship.push(curr.defendArtifactRelationship);
                }
              } else {
                acc.push({
                  defendTechniqueID: curr.defendTechniqueID,
                  defendTacticName: curr.defendTacticName,
                  defendTechniqueName: curr.defendTechniqueName,
                  defendTechniqueDescription: curr.defendTechniqueDescription,
                  defendArtifactName: [curr.defendArtifactName],
                  defendArtifactRelationship: [curr.defendArtifactRelationship],
                });
              }
              return acc;
            }, []);

            this.defendTechniqueDetails = groupedData;
            this.showDefendSidebar = true;
          }
        },
        (error) => {
          this.loaderService.hide();
        }
      );
  }
  
  getGraph() {
    const ipAddressArray = this.attackList.map(attack => attack.IpAddress);
    const payload = {
        subnetIpCIDR:'',
        sourceIP: '',
        destinationIP: '',
        IPAddressList: ipAddressArray,
    }
    this.commonService.commonApiMethod('netUrl', 'POST', 'networkTopology', {}, payload).subscribe(
        (response: any) => {
          const data = response.result
          this.attackList.forEach((element, idx) => {
            const matchedObject = data.find((item: { sourceIp: any; }) => item.sourceIp === element.IpAddress);
            const destinationObject = matchedObject ? matchedObject.payload.destination : null
            this.attackList[idx]['graphDetails'] = destinationObject;
            this.attackList[idx]['hops'] = matchedObject.payload.hops;
            this.createMiniGraph(this.attackList[idx]['graphDetails'], idx);
            
            
          });
        },
        (err) => console.log(err)
      );
  }

  createMiniGraph(graphData: GraphData, idx: number) {
    if (document.getElementById(`graph-${idx}`) as HTMLElement) {
      const myGraph = ForceGraph();
      myGraph(document.getElementById(`graph-${idx}`) as HTMLElement)
        .width(100)
        .height(60)
        .nodeRelSize(2)
        .nodeAutoColorBy('IpAddress')
        .linkColor(() => 'rgba(45, 66, 255,0.6)')
        .linkDirectionalParticles(1)
        .zoom(0.4)
        .linkDirectionalArrowLength(2)
        .graphData(graphData);
    }
  }

  onScroll(event: any) {
    const scrollPosition = event.target.scrollTop;
    const scrollHeight = event.target.scrollHeight;
    const clientHeight = event.target.clientHeight;

    if (scrollPosition + clientHeight >= scrollHeight - 50) {
      if (this.attackList.length < this.totalRecords) {
        this.pageNumber++;
        this.getList();
      }
    }
  }

  onPageChange(event: any) {
    let currentPage = this.pageNumber;
    let currentPageSize = this.pageSize;
    this.pageNumber = event.first / event.rows + 1;
    this.pageSize = event.rows;
    if (this.pageNumber !== currentPage || this.pageSize !== currentPageSize) {
      this.getList();
    }
  }

  downloadPDF(): void {
    const pdf = new jsPDF('l', 'mm', [841, 594]); // A1 Landscape size
    let currentY = 0;

    const captureDiv = (): Promise<void> => {
      return new Promise((resolve) => {
        const data = document.getElementById('contentToExport');
        if (!data) {
          return resolve();
        }
        html2canvas(data, {
          scrollX: 0,
          scrollY: -window.scrollY,
          useCORS: true,
        }).then((canvas) => {
          const imgData = canvas.toDataURL('image/png');
          const imgWidth = 841; // A1 width in mm
          const imgHeight = (canvas.height * imgWidth) / canvas.width;

          pdf.addImage(imgData, 'PNG', 0, currentY, imgWidth, imgHeight);
          currentY += imgHeight;
          resolve();
        });
      });
    };

    const captureTable = (): Promise<void> => {
      return new Promise<void>((resolve) => {
        const originalPageSize = this.pageSize;
        const totalRecords = this.totalRecords;

        // Temporarily set pageSize to load all rows
        this.pageSize = totalRecords;

        const event = {
          first: 0,
          rows: totalRecords,
          lazyEvent: {},
        };
        this.onPageChange(event);

        setTimeout(() => {
          const table = document.querySelector(
            '.p-datatable-wrapper'
          ) as HTMLElement;
          if (!table) {
            return resolve();
          }

          html2canvas(table, {
            scrollX: 0,
            scrollY: -window.scrollY,
            useCORS: true,
          }).then((canvas) => {
            const tableWidth = 1128.81;
            const tableHeight = 1798.21;

            const pageWidth = 841;
            const pageHeight = 594;

            const scaleWidth = pageWidth / (tableWidth / 3.77953);
            const scaleHeight = pageHeight / (tableHeight / 3.77953);

            const scale = Math.min(scaleWidth, scaleHeight);

            const imgWidth = (tableWidth / 3.77953) * scale;
            const imgHeight = (tableHeight / 3.77953) * scale;

            const pageHeightMM = 594;
            const sliceHeight = pageHeightMM - 10;

            let currentHeight = 0;

            while (currentHeight < imgHeight) {
              const slicePixelHeight = Math.min(
                (sliceHeight * imgHeight) / imgHeight,
                imgHeight - currentHeight
              );

              const sliceCanvas = document.createElement('canvas');
              sliceCanvas.width = canvas.width;
              sliceCanvas.height = slicePixelHeight;
              const sliceCtx = sliceCanvas.getContext('2d')!;
              sliceCtx.drawImage(
                canvas,
                0,
                currentHeight,
                canvas.width,
                slicePixelHeight,
                0,
                0,
                sliceCanvas.width,
                sliceCanvas.height
              );

              const imgData = sliceCanvas.toDataURL('image/png');
              const sliceMMHeight =
                (slicePixelHeight * imgHeight) / canvas.height;

              if (currentY + sliceMMHeight > pageHeightMM) {
                pdf.addPage();
                currentY = 0;
              }

              pdf.addImage(
                imgData,
                'PNG',
                0,
                currentY,
                imgWidth,
                sliceMMHeight
              );
              currentY += sliceMMHeight;

              currentHeight += slicePixelHeight;
            }

            // Restore the original page size
            this.pageSize = originalPageSize;
            this.onPageChange({
              first: 0,
              rows: originalPageSize,
              lazyEvent: {},
            });

            resolve();
          });
        }, 1000); // Wait for data to load
      });
    };

    const captureTablePages = async (): Promise<void> => {
      await captureTable();
    };

    captureDiv()
      .then(() => captureTablePages())
      .then(() => {
        pdf.save('Compormisability-List.pdf');
      });
  }
  
  toggleShowAllAttack(row: any): void {
    row.showAllAttack = !row.showAllAttack; 
  }
 

  toggleShowAllDefend(row: any): void {
    row.showAllDefend = !row.showAllDefend; 
  }

  toggleShowAllCve(row: any): void {
    row.showAllCve = !row.showAllCve; 
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }

  showIpDetailpopup(ip: string) {
    this.dialogService.open(IpDetailGraphComponent, {
      header: `Attack Knowledge Graph - ${ip}`,
      // style: { width: '20vw' },
      data: { ip, zoneId: this.zoneId, scannerId: this.scannerId },
    });
  }


  getGlobalMttc() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'globalMttc', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          const hours = res?.payload?.averageMttcDays || 0;
          this.globalMttc = this.convertHoursToHHMMSS(hours);
        },
        (err: any) => {
          this.loaderService.hide();
          this.globalMttc = '00:00:00';
        }
      );
  }

  convertHoursToHHMMSS(hours: number): string {
    const totalSeconds = Math.floor(hours * 3600);
    const hh = Math.floor(totalSeconds / 3600)
      .toString()
      .padStart(2, '0');
    const mm = Math.floor((totalSeconds % 3600) / 60)
      .toString()
      .padStart(2, '0');
    const ss = (totalSeconds % 60).toString().padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }

}
