import { Component, ElementRef, ViewChild, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { CommonService } from '../../../../services/common.service';
import { LoaderService } from '../../../../services/loader.service';
import { MessageService } from 'primeng/api';
import { Subscription } from 'rxjs';
type Threat = {
  ThreatName: string;
  Score: number;
};
type Control = {
  ControlName: string;
  ThreatData: Threat[];
};
@Component({
  selector: 'app-heat-map',
  templateUrl: './heat-map.component.html',
  styleUrl: './heat-map.component.scss',
})
export class HeatMapComponent{
  @ViewChild('mainScroll') mainScrollRef!: ElementRef;
  @ViewChild('xAxisScroll') xAxisScrollRef!: ElementRef;
  @ViewChild('yAxisScroll') yAxisScrollRef!: ElementRef;

  zoneId: number = 1;
  scannerId: number = 1;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  previousScanRefNumber: any;
  controls: any[] = [];
  threats: any[] = [];
  ovrerAllData: Control[] = [];
  heatMapData: [number, number, any][] = [];
  private _subscriptions: Subscription[] = [];
  
  tooltipVisible = false;
  tooltipX = 0;
  tooltipY = 0;
  tooltipContent = {
    threat: '',
    control: '',
    value: 0
  };

  gridData: Map<string, number> = new Map();

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    private messageService: MessageService,
    private cdr: ChangeDetectorRef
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
        this.getAllData();
      }
    });
    this._subscriptions.push(zoneScannerSub);
  }

  setupScrollSync(): void {
    setTimeout(() => {
      const mainScroll = this.mainScrollRef?.nativeElement;
      const xAxisScroll = this.xAxisScrollRef?.nativeElement;
      const yAxisScroll = this.yAxisScrollRef?.nativeElement;
      
      if (mainScroll && xAxisScroll && yAxisScroll) {
        let ticking = false;
        
        mainScroll.addEventListener('scroll', () => {
          if (!ticking) {
            window.requestAnimationFrame(() => {
              xAxisScroll.style.transform = `translateX(-${mainScroll.scrollLeft}px)`;
              yAxisScroll.style.transform = `translateY(-${mainScroll.scrollTop}px)`;
              ticking = false;
            });
            ticking = true;
          }
        }, { passive: true });
      }
    }, 100);
  }

  getAllData() {
    this.loaderService.show();
    this.heatMapData = [];
    this.gridData.clear();
    
    this.commonService.commonHttpMethod('POST','getHeatMapData',false,{
          zoneId: this.zoneId,
          scannerId: this.scannerId,
        },{
          userId: this.commonService.getUserID(),
          controlId: [],
          threatId: [],
          restore: true,
        }).subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.ovrerAllData = res['result'];
        },
        (err: any) => {
          this.loaderService.hide();
        },
        () => {
          this.controls = this.ovrerAllData.map((item) => item.ControlName);
          this.threats = Array.from(
            new Set(
              this.ovrerAllData.flatMap((control: Control) =>
                control.ThreatData.map((threat: Threat) => threat.ThreatName)
              )
            )
          );
          
          this.ovrerAllData.forEach((control) => {
            const controlIndex = this.controls.indexOf(control.ControlName);
            control.ThreatData.forEach((threat: Threat) => {
              const threatIndex = this.threats.indexOf(threat.ThreatName);
              const value = threat.Score + 1 || 1;
              this.heatMapData.push([controlIndex, threatIndex, value]);
              this.gridData.set(`${controlIndex}-${threatIndex}`, value - 1);
            });
          });
          
          this.cdr.detectChanges();
          this.setupScrollSync();
        }
      );
  }

  getCssVariableValue(variableName: string): string {
    return getComputedStyle(document.documentElement)
      .getPropertyValue(variableName)
      .trim();
  }

  getCellColor(value: number): string {
    const colors: { [key: number]: string } = {
      1: this.getCssVariableValue('--blue-500'),
      2: this.getCssVariableValue('--green-400'),
      3: this.getCssVariableValue('--orange-400'),
      4: this.getCssVariableValue('--red-400')
    };
    return colors[value] || this.getCssVariableValue('--neutral-00');
  }

  getCellValue(controlIndex: number, threatIndex: number): number {
    return this.gridData.get(`${controlIndex}-${threatIndex}`) || 0;
  }

  showTooltip(event: MouseEvent, threat: string, control: string, value: number): void {
    this.tooltipVisible = true;
    this.tooltipX = event.clientX + 10;
    this.tooltipY = event.clientY + 10;
    this.tooltipContent = { threat, control, value };
  }

  hideTooltip(): void {
    this.tooltipVisible = false;
  }

  trackByIndex(index: number): number {
    return index;
  }

  downloadpage() {
    this.messageService.add({
      key: 'downloadToast',
      severity: 'info',
      summary: 'Downloading...',
      detail: 'Your download is in progress.',
      sticky: true,
    });
    this.commonService
      .downloadPDF('heat-map', 'Threat Heat Map')
      .then(() => {
        this.messageService.clear('downloadToast');
        this.messageService.add({
          key: 'downloadToast',
          severity: 'success',
          summary: 'Download Complete',
          detail: 'Your PDF has been downloaded successfully.',
          life: 3000,
        });
      })
      .catch((error) => {
        this.messageService.clear('downloadToast');
        this.messageService.add({
          key: 'downloadToast',
          severity: 'error',
          summary: 'Download Failed',
          detail: 'An error occurred while downloading the PDF.',
          life: 3000,
        });
      });
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
