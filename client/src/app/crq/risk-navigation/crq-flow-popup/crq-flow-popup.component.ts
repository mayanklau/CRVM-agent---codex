import { Component, Input, OnInit } from '@angular/core';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { Subscription } from 'rxjs';
import { LoaderService } from '../../../services/loader.service';
import { CommonService } from '../../../services/common.service';


interface InputNode {
  id: string;
  label: string;
  field: 'dropdown' | 'number' | 'currency' | 'slider';
  range?: string;
  unit?: string;
}

interface OutputNode {
  id: string;
  label: string;
  type: string;
}

interface FormulaConfig {
  inputs: string[];
  calculate: (values: any) => number;
}

@Component({
  selector: 'app-crq-flow-popup',
  templateUrl: './crq-flow-popup.component.html',
  styleUrl: './crq-flow-popup.component.scss'
})
export class CrqFlowPopupComponent implements OnInit {
//  @Input() targetOutput: string = 'raroc';
  zoneId: number = 1;
  scannerId: number = 1;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  previousScanRefNumber: any;
  private _subscriptions: Subscription[] = [];
  targetOutput: any;

  inputNodes: InputNode[] = [
    { id: 'probability', label: 'Probability', field: 'dropdown', range: '1-4' },
    { id: 'impact', label: 'Impact', field: 'dropdown', range: '1-4' },
    { id: 'threatProtectionLevel', label: 'Threat Protection Level', field: 'dropdown', range: '1-5' },
    { id: 'cpmScore', label: 'CPM Score', field: 'slider', range: '0-10' },
    { id: 'assetValue', label: 'Asset Value', field: 'currency' },
    { id: 'noOfAssets', label: 'Total No of Assets', field: 'number' },
    { id: 'assetReachability', label: 'Asset Reachability', field: 'slider', range: '0-10' },
    { id: 'assetWeight', label: 'Asset Weight', field: 'slider', range: '0-10' },
    { id: 'numberOfPastIncidents', label: 'Past Incidents', field: 'number' },
    { id: 'totalObservedPeriod', label: 'Observed Period', field: 'number', unit: 'years' },
    { id: 'securityControlCost', label: 'Security Control Cost', field: 'currency' },
    { id: 'economicCapital', label: 'Economic Capital', field: 'currency' },
    { id: 'depreciation', label: 'Depreciation', field: 'slider', unit: '%', range: '0-100' },
    { id: 'compensatoryControlAmount', label: 'Compensatory Control', field: 'currency' },
    { id: 'totalYears', label: 'Total Years', field: 'number', unit: 'years' },
    { id: 'assetCriticality', label: 'Asset Criticality', field: 'slider', range: '1-10' },
    { id: 'rto', label: 'RTO', field: 'number', unit: 'hours' },
    { id: 'threatWeight', label: 'Threat Weight', field: 'slider', range: '1-10' },
    { id: 'rpo', label: 'RPO', field: 'number', unit: 'hours' }
  ];

  outputNodes: OutputNode[] = [
    { id: 'qrs', label: 'Risk Score (QRS)', type: 'core' },
    { id: 'tpl', label: 'TPL', type: 'protection' },
    { id: 'reducedRiskScore', label: 'Reduced Risk Score', type: 'improved' },
    { id: 'sle', label: 'SLE', type: 'financial' },
    { id: 'slea', label: 'SLEA', type: 'financial' },
    { id: 'aro', label: 'ARO', type: 'frequency' },
    { id: 'ale', label: 'ALE', type: 'financial' },
    { id: 'alea', label: 'ALEA', type: 'financial' },
    { id: 'cyVarBefore', label: 'CyVaR (Before)', type: 'financial' },
    { id: 'cyVarAfter', label: 'CyVaR (After)', type: 'financial' },
    { id: 'cpre', label: 'CPRE', type: 'reduction' },
    { id: 'rosi', label: 'ROSI', type: 'roi' },
    { id: 'raRosi', label: 'Risk-Adjusted ROSI', type: 'roi' },
    { id: 'raroc', label: 'RAROC', type: 'roi' },
    { id: 'npv', label: 'NPV', type: 'financial' },
    { id: 'wcr', label: 'WCR', type: 'risk' },
    { id: 'cyberSecurityBreachProbability', label: 'Breach Probability', type: 'probability' },
    { id: 'operationalImpact', label: 'Operational Impact', type: 'operations' },
    { id: 'resistanceStrength', label: 'Resistance Strength', type: 'strength' },
    { id: 'resilienceScore', label: 'Resilience Score', type: 'recovery' },
    { id: 'cyberSecuritySavingsRatio', label: 'Savings Ratio', type: 'savings' }
  ];

  formulaConfigs: { [key: string]: FormulaConfig } = {
    qrs: {
      inputs: ['probability', 'impact', 'cpmScore'],
      calculate: (v) => 0.3 * (v.probability / 4) + 0.3 * (v.impact / 4) + 0.4 * (v.cpmScore / 10)
    },
    tpl: {
      inputs: ['threatProtectionLevel'],
      calculate: (v) => v.threatProtectionLevel < 5 ? 1 - (v.threatProtectionLevel / 5) : 1 - 0.998
    },
    reducedRiskScore: {
      inputs: ['probability', 'impact', 'cpmScore', 'threatProtectionLevel'],
      calculate: (v) => {
        const qrs = 0.3 * (v.probability / 4) + 0.3 * (v.impact / 4) + 0.4 * (v.cpmScore / 10);
        const tpl = v.threatProtectionLevel < 5 ? 1 - (v.threatProtectionLevel / 5) : 1 - 0.998;
        return qrs * tpl;
      }
    },
    sle: {
      inputs: ['assetValue', 'noOfAssets', 'assetReachability', 'assetWeight', 'probability', 'impact', 'cpmScore'],
      calculate: (v) => {
        const qrs = 0.3 * (v.probability / 4) + 0.3 * (v.impact / 4) + 0.4 * (v.cpmScore / 10);
        return (v.assetValue / v.noOfAssets) * ((v.assetReachability * v.assetWeight) / 100) * qrs;
      }
    },
    slea: {
      inputs: ['assetValue', 'noOfAssets', 'assetReachability', 'assetWeight', 'probability', 'impact', 'cpmScore', 'threatProtectionLevel'],
      calculate: (v) => {
        const qrs = 0.3 * (v.probability / 4) + 0.3 * (v.impact / 4) + 0.4 * (v.cpmScore / 10);
        const tpl = v.threatProtectionLevel < 5 ? 1 - (v.threatProtectionLevel / 5) : 1 - 0.998;
        const reducedRiskScore = qrs * tpl;
        return (v.assetValue / v.noOfAssets) * ((v.assetReachability * v.assetWeight) / 100) * reducedRiskScore;
      }
    },
    aro: {
      inputs: ['numberOfPastIncidents', 'totalObservedPeriod'],
      calculate: (v) => v.numberOfPastIncidents / (v.totalObservedPeriod || 1)
    },
    ale: {
      inputs: ['assetValue', 'noOfAssets', 'assetReachability', 'assetWeight', 'probability', 'impact', 'cpmScore', 'numberOfPastIncidents', 'totalObservedPeriod'],
      calculate: (v) => {
        const qrs = 0.3 * (v.probability / 4) + 0.3 * (v.impact / 4) + 0.4 * (v.cpmScore / 10);
        const sle = (v.assetValue / v.noOfAssets) * ((v.assetReachability * v.assetWeight) / 100) * qrs;
        const aro = v.numberOfPastIncidents / (v.totalObservedPeriod || 1);
        return sle * aro;
      }
    },
    alea: {
      inputs: ['assetValue', 'noOfAssets', 'assetReachability', 'assetWeight', 'probability', 'impact', 'cpmScore', 'threatProtectionLevel', 'numberOfPastIncidents', 'totalObservedPeriod'],
      calculate: (v) => {
        const qrs = 0.3 * (v.probability / 4) + 0.3 * (v.impact / 4) + 0.4 * (v.cpmScore / 10);
        const tpl = v.threatProtectionLevel < 5 ? 1 - (v.threatProtectionLevel / 5) : 1 - 0.998;
        const reducedRiskScore = qrs * tpl;
        const slea = (v.assetValue / v.noOfAssets) * ((v.assetReachability * v.assetWeight) / 100) * reducedRiskScore;
        const aro = v.numberOfPastIncidents / (v.totalObservedPeriod || 1);
        return slea * aro;
      }
    },
    cyVarBefore: {
      inputs: ['assetValue', 'noOfAssets', 'probability', 'impact', 'cpmScore'],
      calculate: (v) => {
        const qrs = 0.3 * (v.probability / 4) + 0.3 * (v.impact / 4) + 0.4 * (v.cpmScore / 10);
        return (v.assetValue / v.noOfAssets) * qrs;
      }
    },
    cyVarAfter: {
      inputs: ['assetValue', 'noOfAssets', 'probability', 'impact', 'cpmScore', 'threatProtectionLevel'],
      calculate: (v) => {
        const qrs = 0.3 * (v.probability / 4) + 0.3 * (v.impact / 4) + 0.4 * (v.cpmScore / 10);
        const tpl = v.threatProtectionLevel < 5 ? 1 - (v.threatProtectionLevel / 5) : 1 - 0.998;
        const reducedRiskScore = qrs * tpl;
        return (v.assetValue / v.noOfAssets) * reducedRiskScore;
      }
    },
    cpre: {
      inputs: ['assetValue', 'noOfAssets', 'probability', 'impact', 'cpmScore', 'threatProtectionLevel'],
      calculate: (v) => {
        const qrs = 0.3 * (v.probability / 4) + 0.3 * (v.impact / 4) + 0.4 * (v.cpmScore / 10);
        const tpl = v.threatProtectionLevel < 5 ? 1 - (v.threatProtectionLevel / 5) : 1 - 0.998;
        const reducedRiskScore = qrs * tpl;
        const cyVarBefore = (v.assetValue / v.noOfAssets) * qrs;
        const cyVarAfter = (v.assetValue / v.noOfAssets) * reducedRiskScore;
        return cyVarBefore - cyVarAfter;
      }
    },
    rosi: {
      inputs: ['assetValue', 'noOfAssets', 'assetReachability', 'assetWeight', 'probability', 'impact', 'cpmScore', 'threatProtectionLevel', 'numberOfPastIncidents', 'totalObservedPeriod', 'securityControlCost'],
      calculate: (v) => {
        const qrs = 0.3 * (v.probability / 4) + 0.3 * (v.impact / 4) + 0.4 * (v.cpmScore / 10);
        const tpl = v.threatProtectionLevel < 5 ? 1 - (v.threatProtectionLevel / 5) : 1 - 0.998;
        const reducedRiskScore = qrs * tpl;
        const sle = (v.assetValue / v.noOfAssets) * ((v.assetReachability * v.assetWeight) / 100) * qrs;
        const slea = (v.assetValue / v.noOfAssets) * ((v.assetReachability * v.assetWeight) / 100) * reducedRiskScore;
        const aro = v.numberOfPastIncidents / (v.totalObservedPeriod || 1);
        const ale = sle * aro;
        const alea = slea * aro;
        return ((ale - alea - (v.securityControlCost / v.noOfAssets))) / v.securityControlCost;
      }
    },
    raRosi: {
      inputs: ['assetValue', 'noOfAssets', 'assetReachability', 'assetWeight', 'probability', 'impact', 'cpmScore', 'threatProtectionLevel', 'numberOfPastIncidents', 'totalObservedPeriod', 'securityControlCost'],
      calculate: (v) => {
        const qrs = 0.3 * (v.probability / 4) + 0.3 * (v.impact / 4) + 0.4 * (v.cpmScore / 10);
        const tpl = v.threatProtectionLevel < 5 ? 1 - (v.threatProtectionLevel / 5) : 1 - 0.998;
        const reducedRiskScore = qrs * tpl;
        const sle = (v.assetValue / v.noOfAssets) * ((v.assetReachability * v.assetWeight) / 100) * qrs;
        const slea = (v.assetValue / v.noOfAssets) * ((v.assetReachability * v.assetWeight) / 100) * reducedRiskScore;
        const aro = v.numberOfPastIncidents / (v.totalObservedPeriod || 1);
        const ale = sle * aro;
        const alea = slea * aro;
        const rosi = ((ale - alea - (v.securityControlCost / v.noOfAssets))) / v.securityControlCost;
        return rosi * (1 - tpl);
      }
    },
    raroc: {
      inputs: ['assetValue', 'noOfAssets', 'assetReachability', 'assetWeight', 'probability', 'impact', 'cpmScore', 'threatProtectionLevel', 'numberOfPastIncidents', 'totalObservedPeriod', 'economicCapital', 'depreciation'],
      calculate: (v) => {
        const qrs = 0.3 * (v.probability / 4) + 0.3 * (v.impact / 4) + 0.4 * (v.cpmScore / 10);
        const tpl = v.threatProtectionLevel < 5 ? 1 - (v.threatProtectionLevel / 5) : 1 - 0.998;
        const reducedRiskScore = qrs * tpl;
        const sle = (v.assetValue / v.noOfAssets) * ((v.assetReachability * v.assetWeight) / 100) * qrs;
        const slea = (v.assetValue / v.noOfAssets) * ((v.assetReachability * v.assetWeight) / 100) * reducedRiskScore;
        const aro = v.numberOfPastIncidents / (v.totalObservedPeriod || 1);
        const ale = sle * aro;
        const alea = slea * aro;
        return ((ale - alea) - ((v.economicCapital / v.noOfAssets) * (v.depreciation / 100))) / v.economicCapital;
      }
    },
    npv: {
      inputs: ['assetValue', 'noOfAssets', 'assetReachability', 'assetWeight', 'probability', 'impact', 'cpmScore', 'threatProtectionLevel', 'numberOfPastIncidents', 'totalObservedPeriod', 'compensatoryControlAmount', 'depreciation', 'totalYears'],
      calculate: (v) => {
        const qrs = 0.3 * (v.probability / 4) + 0.3 * (v.impact / 4) + 0.4 * (v.cpmScore / 10);
        const tpl = v.threatProtectionLevel < 5 ? 1 - (v.threatProtectionLevel / 5) : 1 - 0.998;
        const reducedRiskScore = qrs * tpl;
        const sle = (v.assetValue / v.noOfAssets) * ((v.assetReachability * v.assetWeight) / 100) * qrs;
        const slea = (v.assetValue / v.noOfAssets) * ((v.assetReachability * v.assetWeight) / 100) * reducedRiskScore;
        const aro = v.numberOfPastIncidents / (v.totalObservedPeriod || 1);
        const ale = sle * aro;
        const alea = slea * aro;
        const ancf = (ale - alea) - (v.compensatoryControlAmount / v.noOfAssets);
        const depreciation = v.depreciation / 100 || 0.01;
        return ancf * (((1 - Math.pow((1 + depreciation), -v.totalYears)) / depreciation));
      }
    },
    wcr: {
      inputs: ['probability', 'impact', 'cpmScore', 'threatWeight'],
      calculate: (v) => {
        const qrs = 0.3 * (v.probability / 4) + 0.3 * (v.impact / 4) + 0.4 * (v.cpmScore / 10);
        return qrs * (v.threatWeight / 10);
      }
    },
    cyberSecurityBreachProbability: {
      inputs: ['probability', 'threatProtectionLevel'],
      calculate: (v) => {
        const tpl = v.threatProtectionLevel < 5 ? 1 - (v.threatProtectionLevel / 5) : 1 - 0.998;
        return (v.probability / 4) * tpl;
      }
    },
    operationalImpact: {
      inputs: ['assetCriticality', 'rto'],
      calculate: (v) => {
        const impactPerHour = v.assetCriticality === 10 ? 0.00025655 : 0.000076955;
        return impactPerHour * v.rto * (v.assetCriticality / 10);
      }
    },
    resistanceStrength: {
      inputs: ['probability', 'impact', 'cpmScore', 'threatProtectionLevel'],
      calculate: (v) => {
        const qrs = 0.3 * (v.probability / 4) + 0.3 * (v.impact / 4) + 0.4 * (v.cpmScore / 10);
        const tpl = v.threatProtectionLevel < 5 ? 1 - (v.threatProtectionLevel / 5) : 1 - 0.998;
        const reducedRiskScore = qrs * tpl;
        return 1 - (reducedRiskScore / (qrs || 1));
      }
    },
    resilienceScore: {
      inputs: ['rto', 'rpo'],
      calculate: (v) => {
        let normalizeRTO = 1 - (0.25 * Math.log10(v.rto * 60 + 1));
        let normalizeRPO = 1 - (0.4 * Math.log10(v.rpo * 60 + 0.1));
        normalizeRTO = Math.max(0, Math.min(1, normalizeRTO));
        normalizeRPO = Math.max(0, Math.min(1, normalizeRPO));
        return (0.6 * normalizeRTO) + (0.4 * normalizeRPO);
      }
    },
    cyberSecuritySavingsRatio: {
      inputs: ['assetValue', 'noOfAssets', 'assetReachability', 'assetWeight', 'probability', 'impact', 'cpmScore', 'threatProtectionLevel', 'numberOfPastIncidents', 'totalObservedPeriod'],
      calculate: (v) => {
        const qrs = 0.3 * (v.probability / 4) + 0.3 * (v.impact / 4) + 0.4 * (v.cpmScore / 10);
        const tpl = v.threatProtectionLevel < 5 ? 1 - (v.threatProtectionLevel / 5) : 1 - 0.998;
        const reducedRiskScore = qrs * tpl;
        const sle = (v.assetValue / v.noOfAssets) * ((v.assetReachability * v.assetWeight) / 100) * qrs;
        const slea = (v.assetValue / v.noOfAssets) * ((v.assetReachability * v.assetWeight) / 100) * reducedRiskScore;
        const aro = v.numberOfPastIncidents / (v.totalObservedPeriod || 1);
        const ale = sle * aro;
        const alea = slea * aro;
        return (ale - alea) / (ale || 1);
      }
    }
  };

  inputValues: any = {};
  calculatedScore: number | null = null;
  visibleInputs: InputNode[] = [];
  currentOutputLabel: string = '';

  dropdownOptions: any = {
    '1-4': [
      { label: '1 - Low', value: 1 },
      { label: '2 - Medium', value: 2 },
      { label: '3 - High', value: 3 },
      { label: '4 - Critical', value: 4 }
    ],
    '1-5': [
      { label: '1', value: 1 },
      { label: '2', value: 2 },
      { label: '3', value: 3 },
      { label: '4', value: 4 },
      { label: '5', value: 5 }
    ]
  };

  constructor(
    public ref: DynamicDialogRef,
    public config: DynamicDialogConfig,
    private loaderService: LoaderService,
    private commonService: CommonService,
  ) {}


  ngOnInit(): void {
    this.targetOutput = this.config.data.card;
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
        this.updateVisibleInputs();
      }
    });
    this._subscriptions.push(zoneScannerSub);
  }

  getInputsforCrq() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'getInputCrqData', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res) => {
          let data = res.payload
          this.inputValues['noOfAssets'] = data[0].totalAsset;
          this.inputValues['assetValue'] = data[0].assetValue;
          this.inputValues['compensatoryControlAmount'] = data[0].compensatoryControlAmount;
          this.inputValues['compensatoryControlCount'] = data[0].compensatoryControlCount;
          this.inputValues['totalYears'] = data[0].totalYear;
          this.inputValues['depreciation'] = data[0].depreciation;
          this.inputValues['assetReachability'] = data[0].assetReachability;
          this.inputValues['assetWeight'] = data[0].assetWeight;
          this.inputValues['numberOfPastIncidents'] = data[0].numberOfPastIncidents;
          this.inputValues['totalObservedPeriod'] = data[0].totalObservedPeriod;
          this.inputValues['economicCapital'] = data[0].economicCapital;
          this.inputValues['assetCriticality'] = data[0].assetCriticality;
          this.inputValues['rpo'] = data[0].RPO;
          this.inputValues['rto'] = data[0].RTO;
          this.inputValues['securityControlCost'] = data[0].securityControlsCost;
          this.inputValues['threatWeight'] = data[0].threatWeight;
          this.inputValues['threatProtectionLevel'] = data[0].threatProtectionLevel;
          this.inputValues['cpmScore'] = data[0].cytwinRiskScore;
          this.inputValues['probability'] = data[0].probability;
          this.inputValues['impact'] = data[0].impact;
          this.loaderService.hide();
        },
        (err: any) => {
          // error block
          this.loaderService.hide();
        },
        () => {}
      );
  }

  updateVisibleInputs(): void {
    const key = Object.keys(this.formulaConfigs).find(k => k.toLowerCase() === this.targetOutput.toLowerCase());

    const config = key ? this.formulaConfigs[key] : null;
    const outputNode = this.outputNodes.find(n => n.id.toLowerCase() === this.targetOutput.toLowerCase());
    
    if (config && outputNode) {
      this.currentOutputLabel = outputNode.label;
      this.visibleInputs = this.inputNodes.filter(node => config.inputs.includes(node.id));
      
      this.visibleInputs.forEach(input => {
        if (this.inputValues[input.id] === undefined) {
          if (input.field === 'dropdown') {
            this.inputValues[input.id] = 1;
          } else if (input.field === 'slider') {
            const [min] = input.range!.split('-').map(Number);
            this.inputValues[input.id] = min;
          }else if (input.field === 'currency' || input.field === 'number') {
          this.inputValues[input.id] = 0; 
          } else {
            this.inputValues[input.id] = 0;
          }
        }
      });
    }
    this.getInputsforCrq();
  }

  getDropdownOptions(range: string): any[] {
    return this.dropdownOptions[range] || [];
  }

  getSliderRange(range: string): { min: number; max: number } {
    const [min, max] = range.split('-').map(Number);
    return { min, max };
  }

  calculate(): void {
    const config =
      this.formulaConfigs[
        Object.keys(this.formulaConfigs).find(
          (key) => key.toLowerCase() === this.targetOutput.toLowerCase()
        )!
      ];

    if (config) {
      try {
        this.calculatedScore = config.calculate(this.inputValues);
        console.log('Calculation Result:', {
          output: this.targetOutput,
          inputs: this.inputValues,
          result: this.calculatedScore
        });
      } catch (error) {
        console.error('Calculation error:', error);
        this.calculatedScore = null;
      }
    }
  }

  getFormattedScore(): string {
    if (this.calculatedScore === null) return '--';
    
    const output = this.outputNodes.find(o => o.id === this.targetOutput);
    
    if (output?.type === 'financial') {
      return this.formatCurrency(this.calculatedScore)+ '%';
    }
    
    if (output?.type === 'roi' || this.targetOutput === 'cyberSecuritySavingsRatio') {
      return (this.calculatedScore * 100).toFixed(2) + '%';
    }
    
    return this.calculatedScore.toFixed(4);
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  }
}