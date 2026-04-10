import { Component } from '@angular/core';
import { CommonService } from '../../../services/common.service';
import { LoaderService } from '../../../services/loader.service';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-kpi-metrics',
  templateUrl: './kpi-metrics.component.html',
  styleUrl: './kpi-metrics.component.scss'
})
export class KpiMetricsComponent {

  xAxisLabels = ['Finance', 'Operations', 'Marketing', 'HR', 'IT Infrastructure', 'Customer Service'];
  yAxisLabels = ['External Exposure', 'Vulnerability Severity', 'Time to Compromise','compromisability'];

  data:any[] = [];
  zoneId: number = 1;
  scannerId: number = 1;
  businessUnitsData:any;

  rangeFilters = [
    { min: 0, max: 1, label: '0–1' },
    { min: 1, max: 2, label: '1–2' },
    { min: 2, max: 3, label: '2–3' },
    { min: 3, max: 4, label: '3–4' },
    { min: 4, max: 5, label: '4–5' },
    { min: 5, max: 6, label: '5–6' },
    { min: 6, max: 7, label: '6–7' },
    { min: 7, max: 8, label: '7–8' },
    { min: 8, max: 9, label: '8–9' },
    { min: 9, max: 10, label: '9–10' },
  ];

  activeRange: { min: number; max: number; label: string } | null = null;

  filterRange(range: { min: number; max: number; label: string }) {
    this.activeRange = range;
  }

  shouldShowCell(value: number | null): boolean {
    if (value === null || value === 0) return false;
    if (!this.activeRange) return true;
    return value >= this.activeRange.min && value <= this.activeRange.max;
  }
  
  getHeatClass(value: any): string {
    if (value === 1) return 'heat-one';
    if (value === 2) return 'heat-two';
    if (value === 3) return 'heat-three';
    if (value === 4) return 'heat-four';
    if (value === 5) return 'heat-five';
    if (value === 6) return 'heat-six';
    if (value === 7) return 'heat-seven';
    if (value === 8) return 'heat-eight';
    if (value === 9) return 'heat-nine';
    if (value === 10) return 'heat-ten';
    return 'hidden-cell';
  }

  clearRange() {
    this.activeRange = null;
  }

    constructor(
          private commonService: CommonService,
          private loaderService: LoaderService,
          private messageService: MessageService
      ){}
  
  ngOnInit() {
    this.getRiskDashboard();
  }

  getRiskDashboard(){
    this.loaderService.show();
    this.commonService.commonApiMethod('rbvmUrl', 'GET', 'getKPIData', {
      zoneId: this.zoneId,
      scannerId: this.scannerId,
    }).subscribe(res => {
      const data = res.payload as Record<string, Record<string, number>>;
      this.data = [];
      this.yAxisLabels = Object.keys(data);

      const allThreats = new Set<string>();
      Object.values(data).forEach((buData) => {
        Object.keys(buData).forEach((threat) => allThreats.add(threat));
      });
      this.xAxisLabels = Array.from(allThreats);

      this.yAxisLabels.forEach((businessUnit, rowIndex) => {
        this.data[rowIndex] = [];
        this.xAxisLabels.forEach((threat, colIndex) => {
          const value = data[businessUnit][threat];
          this.data[rowIndex][colIndex] = value ? Math.floor(value * 10) : 0;
        });
      });

      this.loaderService.hide();
    },
    (err: any) => {
      this.loaderService.hide();
      this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to Fetch KPI data.',
        });
    });
  }  
  
}