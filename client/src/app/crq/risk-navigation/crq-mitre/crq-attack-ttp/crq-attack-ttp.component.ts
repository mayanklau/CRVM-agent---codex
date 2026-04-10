import { Component, OnInit } from '@angular/core';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { LoaderService } from '../../../../services/loader.service';
import { CommonService } from '../../../../services/common.service';

@Component({
  selector: 'app-crq-attack-ttp',
  templateUrl: './crq-attack-ttp.component.html',
  styleUrl: './crq-attack-ttp.component.scss'
})
export class CrqAttackTtpComponent implements OnInit {
  threatData: any = [];
  
  constructor(
    private config: DynamicDialogConfig,
    private loaderService: LoaderService,
    private dialogRef: DynamicDialogRef,
    public commonService: CommonService
  ) {}

  ngOnInit(): void {
    this.threatData = this.config.data;
  }

  getKnobValue(threat: any): number {
    const score = parseFloat(threat?.RiskScore);
    return score * 100;
  }

}
