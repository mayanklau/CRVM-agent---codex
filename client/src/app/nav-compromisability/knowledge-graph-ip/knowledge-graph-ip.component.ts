import {
  Component,
  OnInit,
  ElementRef,
  Input,
  SimpleChanges,
} from '@angular/core';
import { CommonService } from '../../services/common.service';
import * as d3 from 'd3';
import { HttpClient } from '@angular/common/http';
import { DialogService } from 'primeng/dynamicdialog';
import { AttackPathListingComponent } from '../attack-path/attack-path-listing/attack-path-listing.component';
import { LoaderService } from '../../services/loader.service';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-knowledge-graph-ip',
  templateUrl: './knowledge-graph-ip.component.html',
  styleUrls: ['./knowledge-graph-ip.component.scss'],
})
export class KnowledgeGraphIpComponent implements OnInit {
  apiData: any;
  private svg: any;
  private width = 200;
  private height = 200;
  @Input() inputIp: string = '10.0.20.47';
  public loading: boolean = false;
  public isKnowledgeGraphVisible: boolean = false;
  ttpLoading: boolean = false;
  ttpError: boolean = false;
  attackTactics: any[] = [];
  compromisibilityScore: any;
  compromisibilityPercentage: any;
  mttr: any;
  riskScore: any;
  tacticSearch: string = '';
  public dataLoadFailed: boolean = false;
  public sidebarDataLoadFailed: boolean = false;

  constructor(
    private elementRef: ElementRef,
    private http: HttpClient,
    private loaderService: LoaderService,
    private dialogService: DialogService,
    private commonService: CommonService,
    public messageService: MessageService,
  ) {}

  ngOnInit(): void {
    if (this.inputIp) this.fetchApiData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (
      changes['inputIp'].previousValue != this.inputIp &&
      changes['inputIp'].previousValue &&
      changes['inputIp'].previousValue != changes['inputIp'].currentValue
    ) {
      this.inputIp = changes['inputIp'].currentValue;
      this.searchData();
    }
  }

  private fetchApiData(): void {
    this.loading = true;
    this.ttpError = false;
    this.loaderService.show();

    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'collectiveVulnCount', {
        zoneId: '1',
        scannerId: '1',
        pageNumber: '2',
        pageSize: '50',
        hostip: this.inputIp,
      })
      .subscribe({
        next: (chartResponse: any) => {
          const scores = chartResponse?.scores ?? [];
          if (!scores.length) {
            this.dataLoadFailed = true;
            this.loading = false;
            return;
          }

          const cytwinRiskScore = parseFloat(scores[0]?.cytwinRiskScore);
          if (isNaN(cytwinRiskScore)) {
            this.dataLoadFailed = true;
            this.loading = false;
            return;
          }

          this.apiData = chartResponse;
          this.riskScore = cytwinRiskScore;
          this.compromisibilityScore =
            chartResponse?.MTTCandCompProb?.[0]
              ?.compromisibilityProbabilityScore || 'No Data Available';
          this.compromisibilityPercentage =
            chartResponse?.MTTCandCompProb?.[0]
              ?.compromisibilityProbabilityPercentage || 'No Data Available';
          this.mttr = chartResponse?.MTTR?.[0]?.MTTR || 'No Data Available';

          this.createCircularGauge(cytwinRiskScore);
          this.addGradients();

          this.dataLoadFailed = false;
          this.loading = false;
          this;
        },
        error: (err) => {
          this.messageService.add({
            key: 'collectiveVulnCount',
            severity: 'error',
            summary: 'Failed to load data',
          });
          this.dataLoadFailed = true;
          this.loading = false;
          
        },
        complete: () => {
          this.loaderService.hide();
        },
      });
    
    this.ttpLoading = true;
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'attackDetails', {
        hostIp: this.inputIp,
        zoneId: '1',
        scannerId: '1',
      })
      .subscribe({
        next: (sidePanelResponse: any) => {
          const nodes = sidePanelResponse?.data?.nodes ?? [];
          if (!nodes.length) {
            this.sidebarDataLoadFailed = true;
            this.ttpLoading = false;
            return;
          }

          const hostNode = nodes.find((node: any) => node.ip === this.inputIp);
          const ttps = hostNode?.TTPs?.filter((t: any) => t.cves?.length) || [];

          this.attackTactics = ttps.map((tactic: any) => {
            const groups: Record<string, any> = {};

            tactic.cves.forEach((cve: any) => {
              const key = `${cve.attackTechniqueId}-${cve.DefendTechniqueId}`;
              if (!groups[key]) {
                groups[key] = {
                  attackTechniqueId: cve.attackTechniqueId,
                  attackTacticName: cve.attackTacticName,
                  DefendTechniqueId: cve.DefendTechniqueId,
                  DefendTacticName: cve.DefendTacticName,
                  cves: [],
                };
              }
              groups[key].cves.push(cve);
            });

            return { ...tactic, grouped: Object.values(groups) };
          });

          this.sidebarDataLoadFailed = false;
          this.ttpLoading = false;
          this.ttpError = false;

        },
        error: (err) => {
          this.messageService.add({
            key: 'attackDetails',
            severity: 'error',
            summary: 'Failed to load data',
          });
          this.sidebarDataLoadFailed = true;
          this.ttpLoading = false;
          this.ttpError = true

        },
        complete: () => {
          if (!this.loading && !this.ttpLoading) {
          this.loaderService.hide();
          
        }
        },
      });
  }

  private createCircularGauge(score: number): void {
    const maxScore = 10;
    const clampedScore = Math.max(0, Math.min(score, maxScore));
    const percentage = Math.round((clampedScore / maxScore) * 100);

    const radius = 100;
    const innerRadius = 85;

    const centerX = this.width / 2;
    const centerY = this.height / 2;

    const startAngle = -Math.PI / 2;

    d3.select(this.elementRef.nativeElement)
      .select('#chartDiv')
      .select('svg')
      .remove();

    this.svg = d3
      .select(this.elementRef.nativeElement)
      .select('#chartDiv')
      .append('svg')
      .attr('width', this.width)
      .attr('height', this.height)
      .append('g')
      .attr('transform', `translate(${centerX}, ${centerY})`);

    this.svg
      .append('path')
      .attr(
        'd',
        d3
          .arc()
          .innerRadius(innerRadius)
          .outerRadius(radius)
          .startAngle(startAngle)
          .endAngle(startAngle + 2 * Math.PI) as any
      )
      .attr('fill', '#1C2230');

    const defs = this.svg.append('defs');
    const gradient = defs
      .append('linearGradient')
      .attr('id', 'gradient')
      .attr('x1', '0%')
      .attr('y1', '100%')
      .attr('x2', '100%')
      .attr('y2', '0%');

    gradient.append('stop').attr('offset', '0%').attr('stop-color', '#FF6F00');

    gradient
      .append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#FF1744');

    const arc = d3
      .arc()
      .innerRadius(innerRadius)
      .outerRadius(radius)
      .cornerRadius(15)
      .startAngle(startAngle);

    const foreground = this.svg
      .append('path')
      .datum({ endAngle: startAngle })
      .attr('d', arc as any)
      .attr('fill', 'url(#gradient)');

    const targetAngle = startAngle + (percentage / 100) * 2 * Math.PI;

    foreground
      .transition()
      .duration(1500)
      .attrTween('d', function (d: any) {
        const interpolate = d3.interpolate(d.endAngle, targetAngle);
        return function (t: number) {
          d.endAngle = interpolate(t);
          return arc(d);
        };
      });

    const textGroup = this.svg.append('g');

    textGroup
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('y', -10)
      .style('fill', '#ffffff')
      .style('font-size', '2.5vh')
      .style('font-weight', 'bold')
      .text(this.inputIp);

    textGroup
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('y', 15)
      .style('fill', '#7a869a')
      .style('font-size', '1.6vh')
      .text('Asset is');

    const compromiseGroup = textGroup
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('y', 38)
      .style('fill', '#7a869a')
      .style('font-size', '1.6vh');

    compromiseGroup
      .append('tspan')
      .text(`${percentage}%`)
      .style('fill', '#FFA726')
      .style('font-weight', 'bold');

    compromiseGroup
      .append('tspan')
      .text(' compromised')
      .style('fill', '#7a869a');

    const dotsData = [
      { x: -40, y: -30, r: 2 },
      { x: 30, y: 50, r: 3 },
      { x: -20, y: 60, r: 1.5 },
      { x: 50, y: -20, r: 2 },
    ];

    this.svg
      .selectAll('circle.dot')
      .data(dotsData)
      .enter()
      .append('circle')
      .attr('class', 'dot')
      .attr('cx', (d: any) => d.x)
      .attr('cy', (d: any) => d.y)
      .attr('r', (d: any) => d.r)
      .style('fill', '#FF6F00')
      .style('opacity', 0.3);
  }

  private addGradients(): void {
    const defs = this.svg.append('defs');
    const gradients = [
      { id: 'gradient-critical', start: '#FF6A00', end: '#8B0000' },
      { id: 'gradient-probability', start: '#FFB400', end: '#A15D00' },
      { id: 'gradient-mitigation', start: '#B4FF8C', end: '#4A7F5A' },
      { id: 'gradient-malware', start: '#287373', end: '#193E4E' },
      { id: 'gradient-intelligence', start: '#2C3E50', end: '#512E5F' },
    ];

    gradients.forEach((gradient) => {
      const linearGradient = defs
        .append('linearGradient')
        .attr('id', gradient.id)
        .attr('x1', '0%')
        .attr('y1', '0%')
        .attr('x2', '100%')
        .attr('y2', '100%');

      linearGradient
        .append('stop')
        .attr('offset', '0%')
        .attr('stop-color', gradient.start);

      linearGradient
        .append('stop')
        .attr('offset', '100%')
        .attr('stop-color', gradient.end);
    });
  }

  filteredTactics() {
    if (!this.tacticSearch) {
      return this.attackTactics;
    }
    const search = this.tacticSearch.toLowerCase();
    return this.attackTactics.filter((tactic) =>
      tactic.tactic.toLowerCase().includes(search)
    );
  }

  public searchData(): void {
    if (!this.inputIp || this.inputIp.trim() === '') {
      alert('Please enter a valid IP address.');
      return;
    }

    this.loading = true;

    d3.select('#chartDiv').selectAll('*').remove();

    this.fetchApiData();
  }

  openDetailsPopup(ipAddress: string, nodeType: string): void {
    this.dialogService.open(AttackPathListingComponent, {
      header: `Details for ${nodeType}`,
      width: '80%',
      height: '80%',
      data: {
        ipAddress: ipAddress,
        nodeType: this.mapNodeType(nodeType),
      },
    });
  }

  private mapNodeType(nodeName: string): string {
    const typeMap: { [key: string]: string } = {
      'Number of CWEs': 'CWE',
      'Vulnerabilities with patches available': 'Patch',
      'Ransomware Count': 'Ransomware',
      'EPSS Count': 'EPSS',
      'KEV Count': 'KEV',
      'Exploit Code': 'ExploitDB',
    };

    return typeMap[nodeName] || 'Unknown';
  }

  get hasCvesTactics() {
    return this.attackTactics.some(
      (tactic) => tactic.cves && tactic.cves.length > 0
    );
  }

  getProgressSeverityColorClass(score: number): string {
    if (score >= 70 && score <= 100) {
      return 'progress-red';
    } else if (score >= 50 && score < 70) {
      return 'progress-orange';
    } else if (score >= 30 && score < 50) {
      return 'progress-blue';
    } else if (score >= 0 && score < 30) {
      return 'progress-green';
    } else {
      return '';
    }
  }
}
