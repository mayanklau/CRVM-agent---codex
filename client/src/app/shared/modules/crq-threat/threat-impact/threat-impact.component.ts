import { Component } from '@angular/core';
import { CommonService } from '../../../../services/common.service';
import { LoaderService } from '../../../../services/loader.service';
import { DialogService } from 'primeng/dynamicdialog';

interface ThreatDetail {
  risk_score:any;
  probability:any;
  aro:any;
  wcr:any;
  breach:any;
  finance_loss:any;
}

interface ThreatCategory {
  [key: string]: ThreatDetail;
}

interface ThreatData {
  [category: string]: ThreatCategory; 
}


@Component({
  selector: 'app-threat-impact',
  templateUrl: './threat-impact.component.html',
  styleUrl: './threat-impact.component.scss',
})
export class ThreatImpactComponent {
  zoneId: number = 1;
  scannerId: number = 1;
  allThreats: any[] = [];
  selectedThreats: any[] = [];
  allThreatData: ThreatData = {};
  threatData: ThreatData = {};
  showTable: boolean = true;

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    public dialogService: DialogService
  ) {}

  ngOnInit() {
    this.getImpacts();
  }

  getRandomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  getRandomFloat(min: number, max: number): number {
    return Math.random() * (max - min) + min;
  }

  getImpactLabel(impact: number): string {
    if (impact === 1) return 'Low';
    if (impact === 2) return 'Medium';
    if (impact === 3) return 'High';
    if (impact === 4) return 'Critical';
    return 'None';
  }
  getImpacts() {
    this.loaderService.show();
    this.commonService
      .commonHttpMethod('GET', 'threatImpact', false, {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          let data = res.payload;
          this.allThreats = data;

          const color = [
            '#ff4136',
            '#975100',
            '#17706f',
            '#197335',
            '#0a558e',
            '#a04082',
            '#5e36bc',
            '#1275c1',
            '#1f893f',
            '#8965cc',
            '#a40011',
          ];

          this.allThreats = this.allThreats.map((threat) => ({
            ...threat,
            BreachProbability: (threat.BreachProbability * 100),
            Controls:
              threat.Controls?.map((ctrl: any) => ({
                value: ctrl,
                color: color[Math.floor(Math.random() * color.length)],
              })) || [],
          }));

          // const threatCategories = res.payload.map((item: any) => item.ThreatCategory);
          // this.allThreats = threatCategories;
          // this.allThreatData = res.payload;
          
          // const formattedData: any = {};
          // res.payload.forEach((categoryItem:any) => {
          //   const categoryName = categoryItem.ThreatCategory;
          //   formattedData[categoryName] = {};

          //   categoryItem.Threats.forEach((threat: any) => {
          //     formattedData[categoryName][threat.ThreatName] = {
          //       risk_score: parseFloat(threat.RiskScore) || 0,
          //       probability: threat.Probability || '',
          //       aro: parseFloat(threat.ARO) || 0,
          //       wcr: parseFloat(threat.WCR) || 0,
          //       breach: parseFloat(threat.BreachProbability) || 0,
          //       finance_loss: parseFloat(threat.FinancialLoss) || 0,
          //     };
          //   });
          // });
          // this.allThreatData= formattedData
          this.loaderService.hide();
        },
        (err: any) => {
          // error block
          this.loaderService.hide();
        },
        () => {
          this.selectedThreats = this.allThreats;
          this.threatData = this.allThreatData;
        }
      );
  }
  getImpactClass(i: String): string {
    let impact = Number(i.replace('$', ''));
    if (impact >= 0 &&  impact <= 250) return 'low-rounded';
    if (impact > 250 && impact <= 500) return 'medium-rounded';
    if (impact > 500 && impact <= 750) return 'high-rounded';
    if (impact > 750 && impact <= 1000) return 'critical-rounded';
    return '';
  }

  getRandomSeverity(): string {
    const severities = ['Critical', 'High', 'Medium', 'Low'];
    const randomIndex = Math.floor(Math.random() * severities.length);
    return severities[randomIndex];
  }

  onThreatChange(event: any) {
    const filteredThreatData = Object.fromEntries(
      Object.entries(this.allThreatData).filter(([category]) =>
        this.selectedThreats.includes(category)
      )
    );
    this.threatData = filteredThreatData;
  }

  onThreatSelectionChange(selected: any[]) {
    this.selectedThreats = selected;
    this.showTable = selected && selected.length > 0;
  }
}