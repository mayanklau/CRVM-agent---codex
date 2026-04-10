import { Component, ElementRef, ViewChild } from '@angular/core';
import * as echarts from 'echarts';
import { EChartsOption } from 'echarts';

@Component({
  selector: 'app-crq-workflow',
  templateUrl: './crq-workflow.component.html',
  styleUrl: './crq-workflow.component.scss'
})
export class CrqWorkflowComponent {

  chartOption!: EChartsOption;

  data: any = {
    name: 'Root',
    children: [
      {
        name: 'Branch 1',
        children: [
          { name: 'Leaf 1-1' },
          { name: 'Leaf 1-2' }
        ]
      },
      {
        name: 'Branch 2',
        children: [
          {
            name: 'Sub-Branch 2-1',
            children: [
              { name: 'Leaf 2-1-1' },
              { name: 'Leaf 2-1-2' }
            ]
          },
          { name: 'Leaf 2-2' }
        ]
      }
    ]
  };

   // Form data model
  formData = {
    probability: null,
    impact: null,
    threatProtectionLevel:null,
    cpmScore: null,
    assetValue: null,
    noOfAssets:null,
    assetReachability: null,
    assetWeight: null,
    numberOfPastIncidents: null,
    totalObservedPeriod: null,
    securityControlCost: null,
    economicCapital: null,
    depreciation: null,
    compensatoryControlAmount: null,
    totalYears: null,
    assetCriticality: null,
    rto: null,
    threatWeight: null,
    rpo: null
  };

  // Dropdown options
  probabilityOptions = [
    { label: '1', value: 1 },
    { label: '2', value: 2 },
    { label: '3', value: 3 },
    { label: '4', value: 4 }
  ];

  impactOptions = [
    { label: '1', value: 1 },
    { label: '2', value: 2 },
    { label: '3', value: 3 },
    { label: '4', value: 4 }
  ];

  threatProtectionLevelOptions = [
    { label: '1', value: 1 },
    { label: '2', value: 2 },
    { label: '3', value: 3 },
    { label: '4', value: 4 },
    { label: '5', value: 5},
  ];


  // UI state
  showResults = false;

  // Calculated Results
  calculatedResults = {
    qrs: 0,
    tpl: 0,
    reducedRiskScore: 0,
    sle: 0,
    slea: 0,
    aro: 0,
    ale: 0,
    alea: 0,
    cyVarBefore: 0,
    cyVarAfter: 0,
    cpre: 0,
    rosi: 0,
    raRosi: 0,
    raroc: 0,
    npv: 0,
    wcr: 0,
    cyberSecurityBreachProbability: 0,
    operationalImpact: 0,
    resistanceStrength: 0,
    resilienceScore: 0,
    cyberSecuritySavingsRatio: 0
  };

  ngOnInit(): void {
    // this.initChart();
  }

  initChart(): void {
    this.chartOption = {
      tooltip: {
        trigger: 'item',
        triggerOn: 'mousemove',
      },
      series: [
        {
          type: 'tree',
          data: [this.data],
          top: '1%',
          left: '7%',
          bottom: '1%',
          right: '20%',
          symbolSize: 7,
          label: {
            position: 'left',
            verticalAlign: 'middle',
            align: 'right',
            fontSize: 9,
            color: '#ffffff',
          },
          leaves: {
            label: {
              position: 'right',
              verticalAlign: 'middle',
              align: 'left',
              color: '#ffffff',
            },
          },
          lineStyle: {
            color: '#ffe600',
            width: 2,
            curveness: 0.5,
          },
          emphasis: {
            focus: 'descendant',
          },
          expandAndCollapse: true,
          animationDuration: 550,
          animationDurationUpdate: 750,
        },
      ],
    };
  }

onSimulate() {
    console.log('Form Data:', this.formData);
    // Validate form data before showing results
    if (this.validateForm()) {
      this.calculateResults();
      this.showResults = true;
    } else {
      alert('Please fill all required fields correctly');
    }
  }

  calculateResults() {
    // Helper function to get non-null number value
    const getNumber = (value: any): number => value ?? 0;

    // 1. Risk Score (QRS)
    this.calculatedResults.qrs = 
      0.3 * (getNumber(this.formData.probability) / 4) + 
      0.3 * (getNumber(this.formData.impact) / 4) + 
      0.4 * (getNumber(this.formData.cpmScore) / 10);

    // 2. TPL (Threat Protection Level)
    const inputThreatLevel = getNumber(this.formData.threatProtectionLevel);
    if (inputThreatLevel < 5) {
      this.calculatedResults.tpl = 1 - (inputThreatLevel / 5);
    } else {
      this.calculatedResults.tpl = 1 - 0.998;
    }

    // 3. Reduced Risk Score
    this.calculatedResults.reducedRiskScore = 
      this.calculatedResults.qrs * this.calculatedResults.tpl;

    // 4. Single Loss Expectancy (SLE)
    this.calculatedResults.sle = 
      (getNumber(this.formData.assetValue)/getNumber(this.formData.noOfAssets)) * 
      ((getNumber(this.formData.assetReachability) * getNumber(this.formData.assetWeight)) / 100) * 
      this.calculatedResults.qrs;

    // 5. SLEA (after)
    this.calculatedResults.slea = 
      (getNumber(this.formData.assetValue)/getNumber(this.formData.noOfAssets)) * 
      ((getNumber(this.formData.assetReachability) * getNumber(this.formData.assetWeight)) / 100) * 
      this.calculatedResults.reducedRiskScore;

    // 6. Annual Rate of Occurrence (ARO)
    const totalObservedPeriod = getNumber(this.formData.totalObservedPeriod) || 1;
    this.calculatedResults.aro = 
      getNumber(this.formData.numberOfPastIncidents) / totalObservedPeriod;

    // 7. Annual Loss Expectancy (ALE)
    this.calculatedResults.ale = 
      this.calculatedResults.sle * this.calculatedResults.aro;

    // 8. ALEA (after)
    this.calculatedResults.alea = 
      this.calculatedResults.slea * this.calculatedResults.aro;

    // 9. Cyber Value at Risk (Before)
    this.calculatedResults.cyVarBefore = 
      (getNumber(this.formData.assetValue)/getNumber(this.formData.noOfAssets)) * this.calculatedResults.qrs;

    // 10. Cyber Value at Risk (After)
    this.calculatedResults.cyVarAfter = 
     (getNumber(this.formData.assetValue)/getNumber(this.formData.noOfAssets)) * this.calculatedResults.reducedRiskScore;

    // 11. Cyber Protection Risk Exposure (CPRE)
    this.calculatedResults.cpre = 
      this.calculatedResults.cyVarBefore - this.calculatedResults.cyVarAfter;

    // 12. Return on Security Investment (ROSI)
    const securityControlCost = getNumber(this.formData.securityControlCost);
    this.calculatedResults.rosi = 
      ((this.calculatedResults.ale - this.calculatedResults.alea - (getNumber(this.formData.securityControlCost)/getNumber(this.formData.noOfAssets)))) / 
      securityControlCost;

    // 13. Risk-Adjusted ROSI
    this.calculatedResults.raRosi = 
      this.calculatedResults.rosi * (1 - this.calculatedResults.tpl);

    // 14. Risk Adjusted Return on Capital (RAROC)
    const economicCapital = getNumber(this.formData.economicCapital) || 1;
    this.calculatedResults.raroc = 
      ((this.calculatedResults.ale - this.calculatedResults.alea) - 
      ((getNumber(this.formData.economicCapital)/getNumber(this.formData.noOfAssets)) * (getNumber(this.formData.depreciation) / 100))) / 
      economicCapital;

    // 15. Net Present Value (NPV)
    const ancf = (this.calculatedResults.ale - this.calculatedResults.alea) - 
                 (getNumber(this.formData.compensatoryControlAmount)/getNumber(this.formData.noOfAssets));
    const depreciation = getNumber(this.formData.depreciation) / 100 || 0.01;
    const totalYears = getNumber(this.formData.totalYears);
    this.calculatedResults.npv = 
      ancf * (((1 - Math.pow((1 + depreciation), -totalYears)) / depreciation));

    // 16. Weighted Cyber Risk (WCR)
    this.calculatedResults.wcr = 
      this.calculatedResults.qrs * (getNumber(this.formData.threatWeight) / 10);

    // 17. Cybersecurity Breach Probability
    this.calculatedResults.cyberSecurityBreachProbability = 
      (getNumber(this.formData.probability) / 4) * this.calculatedResults.tpl;

    // 18. Operational Impact
    const assetCriticality = getNumber(this.formData.assetCriticality);
    const impactPerHour = assetCriticality === 10 ? 0.00025655 : 0.000076955;
    this.calculatedResults.operationalImpact = 
      impactPerHour * getNumber(this.formData.rto) * (assetCriticality / 10);

    // 19. Resistance Strength
    const qrsForResistance = this.calculatedResults.qrs || 1;
    this.calculatedResults.resistanceStrength = 
      1 - (this.calculatedResults.reducedRiskScore / qrsForResistance);

    // 20. Resilience Score
    let normalizeRTO = 1 - (0.25 * Math.log10(getNumber(this.formData.rto) * 60 + 1));
    let normalizeRPO = 1 - (0.4 * Math.log10(getNumber(this.formData.rpo) * 60 + 0.1));
    
    // Apply constraints
    normalizeRTO = Math.max(0, Math.min(1, normalizeRTO));
    normalizeRPO = Math.max(0, Math.min(1, normalizeRPO));
    
    this.calculatedResults.resilienceScore = 
      (0.6 * normalizeRTO) + (0.4 * normalizeRPO);

    // 21. Cybersecurity Savings Ratio
    const aleForRatio = this.calculatedResults.ale || 1;
    this.calculatedResults.cyberSecuritySavingsRatio = 
      (this.calculatedResults.ale - this.calculatedResults.alea) / aleForRatio;

    console.log('Calculated Results:', this.calculatedResults);
  }

  validateForm(): boolean {
    // 
    return true
  }

  resetForm() {
    this.formData = {
      probability: null,
      impact: null,
      threatProtectionLevel:null,
      cpmScore: null,
      assetValue: null,
      noOfAssets:null,
      assetReachability: null,
      assetWeight: null,
      numberOfPastIncidents: null,
      totalObservedPeriod: null,
      securityControlCost: null,
      economicCapital: null,
      depreciation: null,
      compensatoryControlAmount: null,
      totalYears: null,
      assetCriticality: null,
      rto: null,
      threatWeight: null,
      rpo: null
    };
    this.showResults = false;
  }

}
