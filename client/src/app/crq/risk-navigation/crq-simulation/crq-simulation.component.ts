import { Component, ElementRef, ViewChild, AfterViewInit, OnDestroy, OnInit } from '@angular/core';
import * as d3 from 'd3';

interface Node {
  id: string;
  label: string;
  type: 'input' | 'output' | 'intermediate';
  x: number;
  y: number;
  value?: any;
  color: string;
  fieldType?: 'dropdown' | 'number' | 'currency';
  options?: any[];
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  range?: string;
}

interface Link {
  source: string;
  target: string;
  color: string;
}


@Component({
  selector: 'app-crq-simulation',
  templateUrl: './crq-simulation.component.html',
  styleUrl: './crq-simulation.component.scss'
})
export class CrqSimulationComponent implements OnInit {
  @ViewChild('svgContainer', { static: true }) svgContainer!: ElementRef;

  showDialog = false;
  selectedNode: any = null;
  calculated = false;

  formData: any = {
    probability: null,
    impact: null,
    threatProtectionLevel: null,
    cpmScore: null,
    assetValue: null,
    noOfAssets: null,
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

  calculatedResults: any = {
    qrs: 0, tpl: 0, reducedRiskScore: 0, sle: 0, slea: 0,
    aro: 0, ale: 0, alea: 0, cyVarBefore: 0, cyVarAfter: 0,
    cpre: 0, rosi: 0, raRosi: 0, raroc: 0, npv: 0,
    wcr: 0, cyberSecurityBreachProbability: 0, operationalImpact: 0,
    resistanceStrength: 0, resilienceScore: 0, cyberSecuritySavingsRatio: 0
  };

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
    { label: '5', value: 5 }
  ];

  inputNodes = [
    { id: 'probability', label: 'Probability', field: 'dropdown', range: '1-4' },
    { id: 'impact', label: 'Impact', field: 'dropdown', range: '1-4' },
    { id: 'threatProtectionLevel', label: 'Threat Protection Level', field: 'dropdown', range: '1-5' },
    { id: 'cpmScore', label: 'CPM Score', field: 'number', range: '0-10' },
    { id: 'assetValue', label: 'Asset Value', field: 'currency' },
    { id: 'noOfAssets', label: 'Total No of Assets', field: 'number' },
    { id: 'assetReachability', label: 'Asset Reachability', field: 'number', range: '0-10' },
    { id: 'assetWeight', label: 'Asset Weight', field: 'number', range: '0-10' },
    { id: 'numberOfPastIncidents', label: 'Past Incidents', field: 'number' },
    { id: 'totalObservedPeriod', label: 'Observed Period', field: 'number', unit: 'years' },
    { id: 'securityControlCost', label: 'Security Control Cost', field: 'currency' },
    { id: 'economicCapital', label: 'Economic Capital', field: 'currency' },
    { id: 'depreciation', label: 'Depreciation', field: 'number', unit: '%', range: '0-100' },
    { id: 'compensatoryControlAmount', label: 'Compensatory Control', field: 'currency' },
    { id: 'totalYears', label: 'Total Years', field: 'number', unit: 'years' },
    { id: 'assetCriticality', label: 'Asset Criticality', field: 'number', range: '1-10' },
    { id: 'rto', label: 'RTO', field: 'number', unit: 'hours' },
    { id: 'threatWeight', label: 'Threat Weight', field: 'number', range: '1-10' },
    { id: 'rpo', label: 'RPO', field: 'number', unit: 'hours' }
  ];

  outputNodes = [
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

  ngOnInit(): void {
    setTimeout(() => {
      this.drawGraph(false);
    }, 100);
  }

  handleNodeClick(node: any): void {
    if (this.inputNodes.find(n => n.id === node.id)) {
      this.selectedNode = node;
      this.showDialog = true;
    }
  }

  closeDialog(): void {
    this.showDialog = false;
  }

  saveDialog(): void {
    this.showDialog = false;
    this.drawGraph(this.calculated);
  }

  calculateMetrics(): void {
    const getNumber = (value: any): number => parseFloat(value) || 0;

    const qrs = 0.3 * (getNumber(this.formData.probability) / 4) + 
                0.3 * (getNumber(this.formData.impact) / 4) + 
                0.4 * (getNumber(this.formData.cpmScore) / 10);

    const inputThreatLevel = getNumber(this.formData.threatProtectionLevel);
    const tpl = inputThreatLevel < 5 ? 1 - (inputThreatLevel / 5) : 1 - 0.998;

    const reducedRiskScore = qrs * tpl;

    const sle = (getNumber(this.formData.assetValue) / getNumber(this.formData.noOfAssets)) * 
                ((getNumber(this.formData.assetReachability) * getNumber(this.formData.assetWeight)) / 100) * qrs;

    const slea = (getNumber(this.formData.assetValue) / getNumber(this.formData.noOfAssets)) * 
                 ((getNumber(this.formData.assetReachability) * getNumber(this.formData.assetWeight)) / 100) * 
                 reducedRiskScore;

    const totalObservedPeriod = getNumber(this.formData.totalObservedPeriod) || 1;
    const aro = getNumber(this.formData.numberOfPastIncidents) / totalObservedPeriod;

    const ale = sle * aro;
    const alea = slea * aro;

    const cyVarBefore = (getNumber(this.formData.assetValue) / getNumber(this.formData.noOfAssets)) * qrs;
    const cyVarAfter = (getNumber(this.formData.assetValue) / getNumber(this.formData.noOfAssets)) * reducedRiskScore;

    const cpre = cyVarBefore - cyVarAfter;

    const securityControlCost = getNumber(this.formData.securityControlCost);
    const rosi = ((ale - alea - (securityControlCost / getNumber(this.formData.noOfAssets)))) / securityControlCost;

    const raRosi = rosi * (1 - tpl);

    const economicCapital = getNumber(this.formData.economicCapital) || 1;
    const raroc = ((ale - alea) - ((economicCapital / getNumber(this.formData.noOfAssets)) * 
                  (getNumber(this.formData.depreciation) / 100))) / economicCapital;

    const ancf = (ale - alea) - (getNumber(this.formData.compensatoryControlAmount) / getNumber(this.formData.noOfAssets));
    const depreciation = getNumber(this.formData.depreciation) / 100 || 0.01;
    const totalYears = getNumber(this.formData.totalYears);
    const npv = ancf * (((1 - Math.pow((1 + depreciation), -totalYears)) / depreciation));

    const wcr = qrs * (getNumber(this.formData.threatWeight) / 10);

    const cyberSecurityBreachProbability = (getNumber(this.formData.probability) / 4) * tpl;

    const assetCriticality = getNumber(this.formData.assetCriticality);
    const impactPerHour = assetCriticality === 10 ? 0.00025655 : 0.000076955;
    const operationalImpact = impactPerHour * getNumber(this.formData.rto) * (assetCriticality / 10);

    const qrsForResistance = qrs || 1;
    const resistanceStrength = 1 - (reducedRiskScore / qrsForResistance);

    let normalizeRTO = 1 - (0.25 * Math.log10(getNumber(this.formData.rto) * 60 + 1));
    let normalizeRPO = 1 - (0.4 * Math.log10(getNumber(this.formData.rpo) * 60 + 0.1));
    normalizeRTO = Math.max(0, Math.min(1, normalizeRTO));
    normalizeRPO = Math.max(0, Math.min(1, normalizeRPO));
    const resilienceScore = (0.6 * normalizeRTO) + (0.4 * normalizeRPO);

    const aleForRatio = ale || 1;
    const cyberSecuritySavingsRatio = (ale - alea) / aleForRatio;

    this.calculatedResults = {
      qrs, tpl, reducedRiskScore, sle, slea, aro, ale, alea,
      cyVarBefore, cyVarAfter, cpre, rosi, raRosi, raroc, npv,
      wcr, cyberSecurityBreachProbability, operationalImpact,
      resistanceStrength, resilienceScore, cyberSecuritySavingsRatio
    };

    this.calculated = true;
    this.drawGraph(true);
  }

  drawGraph(showResults: boolean): void {
    const svg = d3.select(this.svgContainer.nativeElement);
    svg.selectAll('*').remove();

    const width = this.svgContainer.nativeElement.clientWidth;
    const height = this.svgContainer.nativeElement.clientHeight;

    const g = svg.append('g');

    const leftX = 250;
    const rightX = width - 300;
    const nodeSpacing = 35;

    // Create input nodes (LEFT SIDE)
    this.inputNodes.forEach((node, i) => {
      const y = 50 + i * nodeSpacing;
      
      const nodeG = g.append('g')
        .attr('transform', `translate(${leftX}, ${y})`)
        .style('cursor', 'pointer')
        .on('click', () => this.handleNodeClick(node));

      nodeG.append('circle')
        .attr('r', 12)
        .attr('fill', '#E6B800')
        .attr('stroke', '#FFD700')
        .attr('stroke-width', 2);

      nodeG.append('text')
        .attr('x', -20)
        .attr('y', 5)
        .attr('fill', '#E6B800')
        .attr('font-size', '13px')
        .attr('font-weight', '500')
        .attr('text-anchor', 'end')
        .text(node.label);

      if (this.formData[node.id]) {
        nodeG.append('text')
          .attr('x', -20)
          .attr('y', 18)
          .attr('fill', '#888')
          .attr('font-size', '10px')
          .attr('text-anchor', 'end')
          .text(`✓ ${this.formData[node.id]}`);
      }
    });

    // Create output nodes (RIGHT SIDE)
    this.outputNodes.forEach((node, i) => {
      const y = 50 + i * nodeSpacing;
      
      const nodeG = g.append('g')
        .attr('transform', `translate(${rightX}, ${y})`);

      let color = '#E6B800';
      if (i < 2) color = '#FF6B35';
      else if (i < 7) color = '#E6B800';
      else if (i < 15) color = '#E6B800';
      else color = '#32CD32';

      nodeG.append('circle')
        .attr('r', 12)
        .attr('fill', color)
        .attr('stroke', color)
        .attr('stroke-width', 2)
        .style('opacity', showResults ? 1 : 0.3);

      nodeG.append('text')
        .attr('x', 20)
        .attr('y', 5)
        .attr('fill', color)
        .attr('font-size', '13px')
        .attr('font-weight', '500')
        .attr('text-anchor', 'start')
        .text(node.label)
        .style('opacity', showResults ? 1 : 0.3);

      if (showResults) {
        const value = this.calculatedResults[node.id];
        const displayValue = node.type === 'financial' || node.type === 'roi' 
          ? `$${value.toFixed(5)}` 
          : value.toFixed(5);
        
        nodeG.append('text')
          .attr('x', 20)
          .attr('y', 18)
          .attr('fill', '#888')
          .attr('font-size', '10px')
          .attr('text-anchor', 'start')
          .text(displayValue);
      }
    });

    this.drawConnections(g, leftX, rightX, nodeSpacing, showResults);

    const zoom: any = d3.zoom()
      .scaleExtent([0.5, 3])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);
  }

  drawConnections(g: any, leftX: number, rightX: number, nodeSpacing: number, showResults: boolean): void {
    const connections = [
      { from: 'probability', to: 'qrs', color: '#FF6B35' },
      { from: 'impact', to: 'qrs', color: '#FF6B35' },
      { from: 'cpmScore', to: 'qrs', color: '#FF6B35' },
      { from: 'threatProtectionLevel', to: 'tpl', color: '#FF6B35' },
      { from: 'threatProtectionLevel', to: 'reducedRiskScore', color: '#E6B800' },
      { from: 'probability', to: 'reducedRiskScore', color: '#E6B800' },
      { from: 'impact', to: 'reducedRiskScore', color: '#E6B800' },
      { from: 'cpmScore', to: 'reducedRiskScore', color: '#E6B800' },
      { from: 'assetValue', to: 'sle', color: '#E6B800' },
      { from: 'noOfAssets', to: 'sle', color: '#E6B800' },
      { from: 'assetReachability', to: 'sle', color: '#E6B800' },
      { from: 'assetWeight', to: 'sle', color: '#E6B800' },
      { from: 'probability', to: 'sle', color: '#E6B800' },
      { from: 'impact', to: 'sle', color: '#E6B800' },
      { from: 'cpmScore', to: 'sle', color: '#E6B800' },
      { from: 'assetValue', to: 'slea', color: '#E6B800' },
      { from: 'noOfAssets', to: 'slea', color: '#E6B800' },
      { from: 'assetReachability', to: 'slea', color: '#E6B800' },
      { from: 'assetWeight', to: 'slea', color: '#E6B800' },
      { from: 'probability', to: 'slea', color: '#E6B800' },
      { from: 'impact', to: 'slea', color: '#E6B800' },
      { from: 'cpmScore', to: 'slea', color: '#E6B800' },
      { from: 'threatProtectionLevel', to: 'slea', color: '#E6B800' },
      { from: 'numberOfPastIncidents', to: 'aro', color: '#E6B800' },
      { from: 'totalObservedPeriod', to: 'aro', color: '#E6B800' },
      { from: 'assetValue', to: 'ale', color: '#E6B800' },
      { from: 'noOfAssets', to: 'ale', color: '#E6B800' },
      { from: 'assetReachability', to: 'ale', color: '#E6B800' },
      { from: 'assetWeight', to: 'ale', color: '#E6B800' },
      { from: 'probability', to: 'ale', color: '#E6B800' },
      { from: 'impact', to: 'ale', color: '#E6B800' },
      { from: 'cpmScore', to: 'ale', color: '#E6B800' },
      { from: 'numberOfPastIncidents', to: 'ale', color: '#E6B800' },
      { from: 'totalObservedPeriod', to: 'ale', color: '#E6B800' },
      { from: 'assetValue', to: 'alea', color: '#E6B800' },
      { from: 'noOfAssets', to: 'alea', color: '#E6B800' },
      { from: 'assetReachability', to: 'alea', color: '#E6B800' },
      { from: 'assetWeight', to: 'alea', color: '#E6B800' },
      { from: 'probability', to: 'alea', color: '#E6B800' },
      { from: 'impact', to: 'alea', color: '#E6B800' },
      { from: 'cpmScore', to: 'alea', color: '#E6B800' },
      { from: 'threatProtectionLevel', to: 'alea', color: '#E6B800' },
      { from: 'numberOfPastIncidents', to: 'alea', color: '#E6B800' },
      { from: 'totalObservedPeriod', to: 'alea', color: '#E6B800' },
      { from: 'assetValue', to: 'cyVarBefore', color: '#E6B800' },
      { from: 'noOfAssets', to: 'cyVarBefore', color: '#E6B800' },
      { from: 'probability', to: 'cyVarBefore', color: '#E6B800' },
      { from: 'impact', to: 'cyVarBefore', color: '#E6B800' },
      { from: 'cpmScore', to: 'cyVarBefore', color: '#E6B800' },
      { from: 'assetValue', to: 'cyVarAfter', color: '#E6B800' },
      { from: 'noOfAssets', to: 'cyVarAfter', color: '#E6B800' },
      { from: 'probability', to: 'cyVarAfter', color: '#E6B800' },
      { from: 'impact', to: 'cyVarAfter', color: '#E6B800' },
      { from: 'cpmScore', to: 'cyVarAfter', color: '#E6B800' },
      { from: 'threatProtectionLevel', to: 'cyVarAfter', color: '#E6B800' },
      { from: 'assetValue', to: 'cpre', color: '#E6B800' },
      { from: 'noOfAssets', to: 'cpre', color: '#E6B800' },
      { from: 'probability', to: 'cpre', color: '#E6B800' },
      { from: 'impact', to: 'cpre', color: '#E6B800' },
      { from: 'cpmScore', to: 'cpre', color: '#E6B800' },
      { from: 'threatProtectionLevel', to: 'cpre', color: '#E6B800' },
      { from: 'assetValue', to: 'rosi', color: '#E6B800' },
      { from: 'noOfAssets', to: 'rosi', color: '#E6B800' },
      { from: 'assetReachability', to: 'rosi', color: '#E6B800' },
      { from: 'assetWeight', to: 'rosi', color: '#E6B800' },
      { from: 'probability', to: 'rosi', color: '#E6B800' },
      { from: 'impact', to: 'rosi', color: '#E6B800' },
      { from: 'cpmScore', to: 'rosi', color: '#E6B800' },
      { from: 'threatProtectionLevel', to: 'rosi', color: '#E6B800' },
      { from: 'numberOfPastIncidents', to: 'rosi', color: '#E6B800' },
      { from: 'totalObservedPeriod', to: 'rosi', color: '#E6B800' },
      { from: 'securityControlCost', to: 'rosi', color: '#E6B800' },
      { from: 'assetValue', to: 'raRosi', color: '#E6B800' },
      { from: 'noOfAssets', to: 'raRosi', color: '#E6B800' },
      { from: 'assetReachability', to: 'raRosi', color: '#E6B800' },
      { from: 'assetWeight', to: 'raRosi', color: '#E6B800' },
      { from: 'probability', to: 'raRosi', color: '#E6B800' },
      { from: 'impact', to: 'raRosi', color: '#E6B800' },
      { from: 'cpmScore', to: 'raRosi', color: '#E6B800' },
      { from: 'threatProtectionLevel', to: 'raRosi', color: '#E6B800' },
      { from: 'numberOfPastIncidents', to: 'raRosi', color: '#E6B800' },
      { from: 'totalObservedPeriod', to: 'raRosi', color: '#E6B800' },
      { from: 'securityControlCost', to: 'raRosi', color: '#E6B800' },
      { from: 'assetValue', to: 'raroc', color: '#E6B800' },
      { from: 'noOfAssets', to: 'raroc', color: '#E6B800' },
      { from: 'assetReachability', to: 'raroc', color: '#E6B800' },
      { from: 'assetWeight', to: 'raroc', color: '#E6B800' },
      { from: 'probability', to: 'raroc', color: '#E6B800' },
      { from: 'impact', to: 'raroc', color: '#E6B800' },
      { from: 'cpmScore', to: 'raroc', color: '#E6B800' },
      { from: 'threatProtectionLevel', to: 'raroc', color: '#E6B800' },
      { from: 'numberOfPastIncidents', to: 'raroc', color: '#E6B800' },
      { from: 'totalObservedPeriod', to: 'raroc', color: '#E6B800' },
      { from: 'economicCapital', to: 'raroc', color: '#E6B800' },
      { from: 'depreciation', to: 'raroc', color: '#E6B800' },
      { from: 'assetValue', to: 'npv', color: '#E6B800' },
      { from: 'noOfAssets', to: 'npv', color: '#E6B800' },
      { from: 'assetReachability', to: 'npv', color: '#E6B800' },
      { from: 'assetWeight', to: 'npv', color: '#E6B800' },
      { from: 'probability', to: 'npv', color: '#E6B800' },
      { from: 'impact', to: 'npv', color: '#E6B800' },
      { from: 'cpmScore', to: 'npv', color: '#E6B800' },
      { from: 'threatProtectionLevel', to: 'npv', color: '#E6B800' },
      { from: 'numberOfPastIncidents', to: 'npv', color: '#E6B800' },
      { from: 'totalObservedPeriod', to: 'npv', color: '#E6B800' },
      { from: 'compensatoryControlAmount', to: 'npv', color: '#E6B800' },
      { from: 'depreciation', to: 'npv', color: '#E6B800' },
      { from: 'totalYears', to: 'npv', color: '#E6B800' },
      { from: 'probability', to: 'wcr', color: '#E6B800' },
      { from: 'impact', to: 'wcr', color: '#E6B800' },
      { from: 'cpmScore', to: 'wcr', color: '#E6B800' },
      { from: 'threatWeight', to: 'wcr', color: '#E6B800' },
      { from: 'probability', to: 'cyberSecurityBreachProbability', color: '#32CD32' },
      { from: 'threatProtectionLevel', to: 'cyberSecurityBreachProbability', color: '#32CD32' },
      { from: 'assetCriticality', to: 'operationalImpact', color: '#32CD32' },
      { from: 'rto', to: 'operationalImpact', color: '#32CD32' },
      { from: 'probability', to: 'resistanceStrength', color: '#32CD32' },
      { from: 'impact', to: 'resistanceStrength', color: '#32CD32' },
      { from: 'cpmScore', to: 'resistanceStrength', color: '#32CD32' },
      { from: 'threatProtectionLevel', to: 'resistanceStrength', color: '#32CD32' },
      { from: 'rto', to: 'resilienceScore', color: '#32CD32' },
      { from: 'rpo', to: 'resilienceScore', color: '#32CD32' },
      { from: 'assetValue', to: 'cyberSecuritySavingsRatio', color: '#32CD32' },
      { from: 'noOfAssets', to: 'cyberSecuritySavingsRatio', color: '#32CD32' },
      { from: 'assetReachability', to: 'cyberSecuritySavingsRatio', color: '#32CD32' },
      { from: 'assetWeight', to: 'cyberSecuritySavingsRatio', color: '#32CD32' },
      { from: 'probability', to: 'cyberSecuritySavingsRatio', color: '#32CD32' },
      { from: 'impact', to: 'cyberSecuritySavingsRatio', color: '#32CD32' },
      { from: 'cpmScore', to: 'cyberSecuritySavingsRatio', color: '#32CD32' },
      { from: 'threatProtectionLevel', to: 'cyberSecuritySavingsRatio', color: '#32CD32' },
      { from: 'numberOfPastIncidents', to: 'cyberSecuritySavingsRatio', color: '#32CD32' },
      { from: 'totalObservedPeriod', to: 'cyberSecuritySavingsRatio', color: '#32CD32' }
    ];
    connections.forEach((conn) => {
      const fromNode = this.inputNodes.find((n) => n.id === conn.from);
      const toNode = this.outputNodes.find((n) => n.id === conn.to);

      if (fromNode && toNode) {
        const fromY =
          50 +
          this.inputNodes.findIndex((n) => n.id === conn.from) * nodeSpacing;
        const toY =
          50 +
          this.outputNodes.findIndex((n) => n.id === conn.to) * nodeSpacing;

        const midX = (leftX + rightX) / 2;
        const controlX1 = leftX + (midX - leftX) * 0.7;
        const controlX2 = rightX - (rightX - midX) * 0.7;

        g.append('path')
          .attr(
            'd',
            `M ${
              leftX + 12
            } ${fromY} C ${controlX1} ${fromY}, ${controlX2} ${toY}, ${
              rightX - 12
            } ${toY}`
          )
          .attr('stroke', conn.color)
          .attr('stroke-width', 2.5)
          .attr('fill', 'none')
          .style('opacity', showResults ? 0.5 : 0.15);
      }
    });
  }
}